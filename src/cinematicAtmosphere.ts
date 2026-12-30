import * as THREE from 'three'
import { Pass, FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'

// One screen-sized pass, only for desktop High. Integrate an exponentially
// falling ground haze along the visible depth ray (not a white screen wash).
// Speed blur is confined to peripheral pixels of a moving Raceway car.
export class CinematicAtmosphere extends Pass {
  private readonly material: THREE.ShaderMaterial
  private readonly quad: FullScreenQuad
  constructor(camera: THREE.PerspectiveCamera) {
    super()
    this.enabled = false
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: null }, tDepth: { value: null },
        invProjection: { value: camera.projectionMatrixInverse },
        cameraWorld: { value: camera.matrixWorld },
        haze: { value: 0 }, speedBlur: { value: 0 },
        fogLight: { value: new THREE.Color(0xcbb185) },
      },
      vertexShader: 'varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `uniform sampler2D tDiffuse,tDepth;
      uniform mat4 invProjection,cameraWorld;
      uniform float haze,speedBlur; uniform vec3 fogLight; varying vec2 vUv;
      void main(){
        vec4 c=texture2D(tDiffuse,vUv);
        if(speedBlur>0.001){
          vec2 v=vUv-vec2(.5,.5);
          float edge=smoothstep(.23,.68,length(v));
          vec2 stepUV=v*speedBlur*edge;
          c.rgb=c.rgb*.56+texture2D(tDiffuse,clamp(vUv-stepUV,0.,1.)).rgb*.28+
            texture2D(tDiffuse,clamp(vUv-stepUV*2.,0.,1.)).rgb*.16;
        }
        float depth=texture2D(tDepth,vUv).r;
        if(haze>.001 && depth<.99998){
          vec4 p=invProjection*vec4(vUv*2.-1.,depth*2.-1.,1.);
          vec3 ray=(cameraWorld*vec4(p.xyz/p.w,1.)).xyz-cameraWorld[3].xyz;
          float d=min(length(ray),180.);
          vec3 origin=cameraWorld[3].xyz;
          float optical=0.;
          for(int i=0;i<6;i++){
            vec3 at=origin+normalize(ray)*d*((float(i)+.5)/6.);
            optical+=exp(-max(at.y,0.)*.075)*d/6.;
          }
          float amount=min(.16,(1.-exp(-optical*.004))*haze)*smoothstep(18.,60.,d);
          c.rgb=mix(c.rgb,fogLight,amount);
        }
        gl_FragColor=c;
      }`,
      depthTest: false, depthWrite: false, toneMapped: false,
    })
    this.quad = new FullScreenQuad(this.material)
  }
  setConditions(twilight: number, raceSpeed: number, enclosed: boolean, reduced: boolean, tint: THREE.Color) {
    const u = this.material.uniforms
    u.haze!.value = enclosed ? 0 : Math.max(0, Math.min(1, twilight))
    u.speedBlur!.value = reduced || enclosed ? 0 : THREE.MathUtils.smoothstep(Math.abs(raceSpeed), 9, 32) * .017
    u.fogLight!.value.copy(tint)
    this.enabled = u.haze!.value > .015 || u.speedBlur!.value > .001
  }
  override render(renderer: THREE.WebGLRenderer, write: THREE.WebGLRenderTarget, read: THREE.WebGLRenderTarget) {
    this.material.uniforms.tDiffuse!.value = read.texture
    this.material.uniforms.tDepth!.value = read.depthTexture
    renderer.setRenderTarget(this.renderToScreen ? null : write)
    this.quad.render(renderer)
  }
  override dispose() { this.material.dispose(); this.quad.dispose() }
}
