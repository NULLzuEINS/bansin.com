uniform vec3 uSunColor;
uniform vec3 uHorizon;
uniform vec3 uBase;
uniform vec3 uTip;
uniform float uFogDensity;
varying float vH;
varying float vTone;
varying vec3 vWorld;

void main() {
  vec3 col = mix(uBase, uTip, smoothstep(0.0, 1.0, vH));
  col *= 0.8 + vTone * 0.35;
  // Gegenlicht: Spitzen leuchten im tiefen Sonnenlicht
  col += uSunColor * pow(vH, 3.0) * 0.35;
  float dist = length(cameraPosition - vWorld);
  col = mix(col, uHorizon, 1.0 - exp(-dist * uFogDensity));
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
