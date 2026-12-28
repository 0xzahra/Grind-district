// Original procedural celestial scenery. No remote texture, geometry or light budget.
// Phase follows the game's established clock; this is a fictional city's sky, not an ephemeris.
export function celestialPhase(phase: number) {
  const elevation = Math.sin((phase - 0.25) * Math.PI * 2) * (Math.PI / 2.3)
  const azimuth = Math.PI * 0.85 + (phase - 0.5) * Math.PI
  const smooth = (v: number, a: number, b: number) => {
    const x = Math.max(0, Math.min(1, (v - a) / (b - a))); return x * x * (3 - 2 * x)
  }
  const night = 1 - smooth(Math.sin(elevation), -0.15, 0.10)
  // A stylized waxing moon remains above the horizon, including during daylight.
  const moonElevation = 0.28 + night * 0.16 + 0.055 * Math.sin(phase * Math.PI * 2)
  return { elevation, azimuth, night, moonElevation, moonAzimuth: azimuth + 0.92 }
}

export const celestialGLSL = /* glsl */`
  uniform float gdNight;
  uniform vec3 gdMoon;
  uniform float gdAuroraTime;
  // Small, stable stars in spherical cells; derivative AA keeps them readable on phones.
  float gdStar(vec2 coord, float density, float salt) {
    vec2 cell = floor(coord), f = fract(coord);
    float h = gdHash(cell + salt);
    vec2 center = vec2(0.22 + 0.56 * gdHash(cell + salt + 13.0),
                       0.22 + 0.56 * gdHash(cell + salt + 31.0));
    float bright = gdHash(cell + salt + 107.0);
    float radius = mix(0.025, 0.068, pow(bright, 5.0));
    float aa = clamp(length(fwidth(coord)) * 0.30, 0.018, 0.09);
    return (1.0 - smoothstep(radius, radius + aa, length(f - center))) * step(1.0 - density, h) * (0.12 + 0.88 * pow(bright, 3.0));
  }
  vec3 gdNightColor(vec3 direction) {
    float height = smoothstep(-0.02, 0.65, direction.y);
    vec3 c = mix(vec3(0.015, 0.025, 0.053), vec3(0.003, 0.007, 0.022), height);
    float horizon = smoothstep(0.015, 0.24, direction.y);
    vec2 v = vec2(atan(direction.z, direction.x) / 6.2831853 + 0.5, asin(clamp(direction.y,-1.0,1.0)) / 3.14159265 + 0.5);
    // The tilted galactic plane winds across the sky, with irregular dust lanes and a brighter star core.
    float plane = abs(dot(direction, normalize(vec3(0.75, 0.35, -0.20))));
    float lane = exp(-plane * plane * 68.0);
    float knots = gdNoise(v * vec2(35.0, 23.0)) * 0.62 + gdNoise(v * vec2(86.0, 58.0) + 11.7) * 0.38;
    float dust = smoothstep(0.24, 0.79, knots);
    float core = lane * (0.32 + dust * 0.68) * (0.5 + 0.5 * max(0.0, dot(direction,normalize(vec3(-0.6,0.63,-0.5)))));
    c += horizon * (vec3(0.065, 0.074, 0.138) * core + vec3(0.040, 0.030, 0.047) * pow(core, 3.0));
    float stars = gdStar(v * vec2(176.0,88.0), 0.21, 71.0) * 0.72;
    float fine = gdStar(v * vec2(410.0,205.0), 0.07 + lane * 0.63, 39.0) * (0.27 + core * 0.40);
    c += horizon * (vec3(0.75,0.85,1.0)*stars + vec3(0.81,0.79,1.0)*fine);
    // Two quiet, translucent aurora curtains; sky-only radiance, no point lights or bloom dependency.
    float az = atan(direction.z, direction.x);
    float region = smoothstep(-0.35, 0.76, dot(normalize(vec3(direction.x,0.0,direction.z)+vec3(0.0001,0.0,0.0)), normalize(vec3(-0.38,0.0,-0.92))));
    float wave = sin(az * 3.0 + gdAuroraTime * 0.04) * 0.065 + sin(az * 7.0 - gdAuroraTime * 0.025) * 0.027;
    float edge = 0.19 + wave;
    float curtain = direction.y - edge;
    float strands = 0.36 + 0.64 * gdNoise(vec2(az * 41.0, direction.y * 5.0 + gdAuroraTime * 0.012));
    float silk = smoothstep(-0.025,0.018,curtain) * exp(-max(curtain,0.0) * 9.5) * (1.0-smoothstep(0.18,0.32,curtain));
    float upperDistance = (direction.y - (edge + 0.115 + 0.027*sin(az*5.0))) * 11.0;
    float upper = exp(-upperDistance*upperDistance);
    c += region * horizon * strands * (vec3(0.009,0.16,0.093)*silk + vec3(0.052,0.026,0.095)*upper*0.55);
    return c;
  }
  vec3 gdDiscs(vec3 c, vec3 direction) {
    float s = dot(direction, normalize(vSunDirection));
    float sunRadius = 0.019;
    float solar = smoothstep(cos(sunRadius*1.22),cos(sunRadius*0.90),s) * smoothstep(-0.025,0.015,vSunDirection.y);
    float warm = 1.0-smoothstep(0.06,0.5,vSunDirection.y);
    float halo = exp(-max(0.0,1.0-s)*450.0) * smoothstep(-0.04,0.035,vSunDirection.y);
    c += mix(vec3(0.14,0.105,0.047),vec3(0.19,0.072,0.025),warm)*halo;
    c = mix(c,mix(vec3(1.0,0.88,0.65),vec3(1.0,0.57,0.22),warm),solar);
    float m = dot(direction, gdMoon);
    float moonRadius = 0.025;
    float disc = smoothstep(cos(moonRadius*1.10),cos(moonRadius*0.95),m);
    if(disc > 0.0) {
      vec3 right = normalize(cross(vec3(0.0,1.0,0.0),gdMoon));
      vec3 up = normalize(cross(gdMoon,right));
      vec2 p = vec2(dot(direction,right),dot(direction,up))/moonRadius;
      float z = sqrt(max(0.0,1.0-dot(p,p)));
      float light = smoothstep(-0.045,0.06,dot(vec3(p,z),normalize(vec3(-0.6,0.22,0.92))));
      float craters = gdNoise(p*5.8+16.3)*0.65+gdNoise(p*13.7+2.1)*0.35;
      float surface = 0.64 + 0.34 * smoothstep(0.16,0.72,craters);
      vec3 lunar = mix(c,vec3(0.92,0.95,0.96)*mix(0.88 + surface * 0.12,surface,gdNight), mix(0.74,0.97,gdNight));
      c = mix(c,lunar,disc*light);
    }
    return c;
  }
`
