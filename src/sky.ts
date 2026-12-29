import * as THREE from 'three'
import { Sky } from 'three/examples/jsm/objects/Sky.js'
import { celestialGLSL, celestialPhase } from './celestialSky.ts'

// Physical (Preetham) sky. Replaces the gradient dome; driven by the day clock (0 midnight, 0.5 noon).
export function createPhysicalSky(scene: THREE.Scene, studioTitle = false) {
  const legacy: THREE.Object3D[] = []
  scene.traverse((o) => {
    if (o.userData.legacyCelestial) legacy.push(o)
    const m = o as THREE.Mesh
    if (m.isMesh && m.material instanceof THREE.ShaderMaterial && m.geometry instanceof THREE.SphereGeometry && m.geometry.parameters.radius === 200) m.visible = false
  })
  for (const old of legacy) old.removeFromParent()
  const sky = new Sky()
  sky.name = 'celestial-sky'
  sky.scale.setScalar(240)
  sky.userData.ghost = true
  sky.raycast = () => undefined
  sky.renderOrder = -2
  const mat = sky.material as THREE.ShaderMaterial
  mat.fog = false
  mat.depthWrite = false
  mat.uniforms.showSunDisc!.value = 0
  mat.uniforms.gdNight = { value: 0 }
  mat.uniforms.gdMoon = { value: new THREE.Vector3() }
  mat.uniforms.gdAuroraTime = { value: 0 }
  // Calm horizon (no white band glowing behind the buildings) and soft painted clouds that drift with the
  // sky itself: no billboards, so nothing in the sky reads as a flat card moving about.
  mat.uniforms.cloudTime = { value: 0 }
  mat.uniforms.gdDay = { value: 1 }
  mat.fragmentShader = mat.fragmentShader
    .replace('void main() {', `uniform float cloudTime;
		uniform float gdDay;
		float gdHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
		float gdNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
			return mix(mix(gdHash(i), gdHash(i + vec2(1.0, 0.0)), f.x), mix(gdHash(i + vec2(0.0, 1.0)), gdHash(i + vec2(1.0, 1.0)), f.x), f.y); }
		${celestialGLSL}
		void main() {`)
    .replace('gl_FragColor = vec4( texColor, 1.0 );', `// Daytime: lean on a designed gradient (soft blue overhead, pale warm haze at the horizon) so the sky is
			// never a white glare behind the roofs; dawn, dusk and night keep the scattering colours.
			vec3 gdSky = mix(vec3(0.52, 0.59, 0.66), vec3(0.27, 0.43, 0.68), smoothstep(-0.02, 0.5, direction.y));
			texColor = mix(texColor, gdSky, 0.8 * gdDay);
			vec2 gdP = direction.xz / max(direction.y, 0.08) * 0.55 + vec2(cloudTime * 0.006, cloudTime * 0.002);
			float gdN = gdNoise(gdP) * 0.55 + gdNoise(gdP * 2.3 + 7.1) * 0.3 + gdNoise(gdP * 5.1 + 3.7) * 0.15;
			float gdC = smoothstep(0.56, 0.82, gdN) * smoothstep(0.03, 0.22, direction.y) * (1.0 - smoothstep(0.55, 0.95, direction.y));
			float gdL = dot(texColor, vec3(0.299, 0.587, 0.114));
			texColor = mix(texColor, vec3(gdL) * vec3(1.32, 1.3, 1.26) + texColor * 0.12, gdC * 0.72);
			// Dusk is a bounded blue-to-amber gradient, rather than an overexposed scattering hotspot.
            float twilight = (1.0 - gdDay) * (1.0 - gdNight);
            float towards = pow(max(dot(direction, normalize(vSunDirection)), 0.0), 6.0);
            float low = 1.0 - smoothstep(0.00,0.50,direction.y);
            vec3 duskGradient = mix(vec3(0.030,0.065,0.18),vec3(0.26,0.11,0.105),low);
            duskGradient += vec3(0.28,0.13,0.036) * towards * low;
            duskGradient += gdC * vec3(0.045,0.033,0.038);
            texColor = mix(texColor,duskGradient,twilight * 0.98);
            if (gdNight > 0.001) texColor = mix(texColor, gdNightColor(direction), gdNight);
            texColor = gdDiscs(texColor,direction);
            gl_FragColor = vec4( texColor, 1.0 );`)
  mat.fragmentShader = mat.fragmentShader.replace('vec3 direction = normalize( vWorldPosition - cameraPosition );', `vec3 direction = normalize( vWorldPosition - cameraPosition );
    if (gdNight > 0.999) {
      gl_FragColor = vec4(gdDiscs(gdNightColor(direction),direction),1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      return;
    }`)
  if (studioTitle) {
    // The sky shader already produces a display-shaped gradient; filmic grading the
    // dome again wipes the coastal blue out into near-grey. Buildings stay filmic.
    mat.toneMapped = false
    // The coastal palette keeps a blue zenith and warm, sunlit haze only near the horizon.
    // The broad glow is directional and never a flat white or orange overlay.
    mat.fragmentShader = mat.fragmentShader.replace(
      'texColor = mix(texColor, gdSky, 0.8 * gdDay);',
      `vec3 clearBlue = mix(vec3(0.30,0.45,0.63), vec3(0.035,0.19,0.53), smoothstep(-0.035,0.70,direction.y));
      float horizon = 1.0 - smoothstep(-0.015,0.32,direction.y);
      float towardsSun = pow(max(dot(direction, normalize(vSunDirection)), 0.0), 3.0);
      vec3 coastal = mix(clearBlue, vec3(0.64,0.49,0.32), horizon * (0.11 + 0.34 * towardsSun));
      texColor = mix(texColor,coastal,0.95 * gdDay);`)
  }
  const u = mat.uniforms as Record<string, { value: number | THREE.Vector3 }>
  u.turbidity!.value = 1.9
  u.rayleigh!.value = 2.1
  u.mieCoefficient!.value = 0.0016
  u.mieDirectionalG!.value = 0.85
  scene.add(sky)
  const sunDir = new THREE.Vector3()
  const moonDir = new THREE.Vector3()
  return {
    sky,
    sunDir,
    moonDir,
    setPhase(phase: number, follow?: THREE.Vector3) {
      const { elevation: elev, azimuth: az, night: dark, moonElevation, moonAzimuth } = celestialPhase(phase)
      moonDir.setFromSphericalCoords(1, Math.PI / 2 - moonElevation, moonAzimuth)
      ;(u.gdMoon!.value as THREE.Vector3).copy(moonDir)
      u.gdNight!.value = dark
      u.gdAuroraTime!.value = phase * 600
      sunDir.setFromSphericalCoords(1, Math.PI / 2 - elev, az)
      ;(u.sunPosition!.value as THREE.Vector3).copy(sunDir)
      // Night: dim the scattering so the sky goes deep blue-black instead of grey.
      const night = THREE.MathUtils.clamp(-elev * 3, 0, 1)
      u.rayleigh!.value = 2.1 - night * 1.9
      u.cloudTime!.value = performance.now() / 1000
      u.gdDay!.value = THREE.MathUtils.smoothstep(Math.sin(elev), 0.12, 0.5)
      if (follow) sky.position.copy(follow)
    },
  }
}
