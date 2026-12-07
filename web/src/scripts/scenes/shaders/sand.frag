uniform float uShore;
uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSand;
uniform vec3 uWetSand;
uniform vec3 uHorizon;
uniform vec3 uSkyAmbient;
uniform float uFogDensity;
varying vec3 vWorld;
varying vec3 vNormal;

void main() {
  float dist = length(cameraPosition - vWorld);
  float detail = 1.0 / (1.0 + dist * 0.05);

  // Windrippel im Sand als Normalen-Störung
  float r = sin(vWorld.x * 3.1 + vWorld.z * 1.3 + vnoise(vWorld.xz * 0.6) * 4.0);
  vec3 N = normalize(vNormal + vec3(r * 0.08, 0.0, r * 0.05) * detail);

  float grain = vnoise(vWorld.xz * 18.0) * 0.08 * detail + fbm(vWorld.xz * 0.15) * 0.12;
  vec3 base = uSand * (0.92 + grain);

  // Nasser Sand an der Wasserlinie, mit dem Schwappen synchron
  float wl = waterline(vWorld.x, uShore);
  float swash = sin(uTime * 0.7 + vWorld.x * 0.05) * 1.3;
  float wet = smoothstep(3.5, 0.0, vWorld.z - wl - swash * 0.5);
  base = mix(base, uWetSand, wet * 0.85);

  float diff = max(dot(N, uSunDir), 0.0);
  vec3 col = base * (uSkyAmbient * 0.75 + uSunColor * diff * 1.1);

  // Nasser Sand spiegelt die Sonne
  vec3 V = normalize(cameraPosition - vWorld);
  vec3 H = normalize(V + uSunDir);
  col += uSunColor * pow(max(dot(N, H), 0.0), 120.0) * wet * 1.5;

  float fog = 1.0 - exp(-dist * uFogDensity);
  col = mix(col, uHorizon, fog);

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
