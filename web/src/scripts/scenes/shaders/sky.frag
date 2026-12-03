uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform float uTime;
varying vec3 vDir;

void main() {
  vec3 d = normalize(vDir);
  float h = max(d.y, 0.0);
  vec3 col = mix(uHorizon, uZenith, pow(h, 0.42));

  float s = max(dot(d, uSunDir), 0.0);
  col += uSunColor * (pow(s, 6.0) * 0.22 + pow(s, 80.0) * 0.55);
  col = mix(col, vec3(1.0, 0.96, 0.88) * 3.0, smoothstep(0.99955, 0.99975, s));

  // Hohe Federwolken (Cirrus), langsam ziehend
  if (d.y > 0.0) {
    vec2 uv = d.xz / (d.y + 0.15) * 1.1 + vec2(uTime * 0.006, uTime * 0.002);
    float c = fbm(uv * vec2(0.9, 3.2));
    c = smoothstep(0.52, 0.86, c) * smoothstep(0.0, 0.3, d.y);
    vec3 cloud = mix(vec3(1.0, 0.98, 0.95), uSunColor * 1.2, pow(s, 3.0) * 0.7);
    col = mix(col, cloud, c * 0.5);
  }
  col = mix(col, uHorizon, smoothstep(0.03, -0.04, d.y));

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
