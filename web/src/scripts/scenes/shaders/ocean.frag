uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uDeep;
uniform vec3 uShallow;
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform float uFogDensity;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vCrest;
varying float vShoreDist;

void main() {
  float dist = length(cameraPosition - vWorld);
  vec3 V = (cameraPosition - vWorld) / dist;

  // Kapillarwellen als Normalen-Störung, mit Distanz ausgeblendet (gegen Aliasing)
  float detail = 1.0 / (1.0 + dist * 0.035);
  vec2 q = vWorld.xz * 0.7 + vec2(0.12, 0.42) * uTime;
  vec2 q2 = vWorld.xz * 1.9 - vec2(0.3, 0.2) * uTime;
  float n0 = vnoise(q), n1 = vnoise(q + vec2(0.12, 0.0)), n2 = vnoise(q + vec2(0.0, 0.12));
  float m0 = vnoise(q2), m1 = vnoise(q2 + vec2(0.1, 0.0)), m2 = vnoise(q2 + vec2(0.0, 0.1));
  vec3 N = normalize(vNormal + vec3((n0 - n1) * 0.9 + (m0 - m1) * 0.5, 0.0, (n0 - n2) * 0.9 + (m0 - m2) * 0.5) * detail);

  float fresnel = 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  vec3 R = reflect(-V, N);
  vec3 sky = mix(uHorizon, uZenith, pow(clamp(R.y, 0.0, 1.0), 0.45));

  // Flachwasser nahe am Strand: sandig-türkis, dann Tiefsee
  vec3 water = mix(uShallow, uDeep, smoothstep(0.0, 45.0, vShoreDist));
  water += uShallow * max(vCrest, 0.0) * 0.9; // Licht durch die Wellenkämme

  vec3 col = mix(water, sky, fresnel);

  // Sonnen-Glitzerpfad
  float sd = max(dot(R, uSunDir), 0.0);
  col += uSunColor * (pow(sd, 900.0) * 30.0 + pow(sd, 90.0) * 0.8 + pow(sd, 12.0) * 0.08);

  // Schaum: Brandungssaum mit Schwappbewegung + vereinzelte Schaumkronen
  float swash = sin(uTime * 0.7 + vWorld.x * 0.05) * 1.3 + vnoise(vWorld.xz * 0.8 + uTime * 0.3) * 1.4;
  float shoreFoam = smoothstep(2.6, 0.2, vShoreDist + swash) * smoothstep(0.35, 0.7, vnoise(vWorld.xz * 2.2 + vec2(0.0, uTime)));
  float crestFoam = smoothstep(0.2, 0.32, vCrest) * smoothstep(0.55, 0.8, vnoise(vWorld.xz * 1.4 + uTime * 0.2));
  float foamLine = smoothstep(0.6, 0.0, abs(vShoreDist + swash - 0.4)) * 0.8;
  col = mix(col, vec3(0.97, 0.96, 0.93), clamp(shoreFoam + crestFoam * 0.6 + foamLine, 0.0, 1.0));

  // Atmosphärischer Dunst zum Horizont
  float fog = 1.0 - exp(-dist * uFogDensity);
  col = mix(col, uHorizon, fog);

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
