uniform float uShore;
varying vec3 vWorld;
varying vec3 vNormal;

float sandHeight(vec2 p) {
  float shore = uShore + sin(p.x * 0.04) * 2.0;
  float base = (p.y - shore) * 0.07 - 0.3;
  float gap = 1.0 - 0.85 * exp(-(p.x * p.x) / 40.0);
  float rz = (p.y - 32.0) / 5.5; // pow() mit negativer Basis ist in GLSL undefiniert
  float ridge = exp(-rz * rz) * 2.8 * gap * (0.85 + 0.15 * sin(p.x * 0.13));
  float lumps = (fbm(p * 0.08) - 0.5) * 0.9 * smoothstep(14.0, 26.0, p.y);
  return base + ridge + lumps;
}

void main() {
  vec3 p = (modelMatrix * vec4(position, 1.0)).xyz;
  p.y = sandHeight(p.xz);
  float e = 0.25;
  float hx = sandHeight(p.xz + vec2(e, 0.0)) - sandHeight(p.xz - vec2(e, 0.0));
  float hz = sandHeight(p.xz + vec2(0.0, e)) - sandHeight(p.xz - vec2(0.0, e));
  vNormal = normalize(vec3(-hx, 2.0 * e, -hz));
  vWorld = p;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
