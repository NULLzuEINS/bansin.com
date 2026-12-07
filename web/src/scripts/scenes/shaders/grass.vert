attribute vec3 aOffset;
attribute vec4 aParams; // x: Höhe, y: Breite, z: Drehung, w: Phase
uniform float uTime;
uniform float uWind;
varying float vH;
varying float vTone;
varying vec3 vWorld;

void main() {
  vec3 p = position;
  float t = position.y;
  p.x *= aParams.y;
  p.y *= aParams.x;
  float c = cos(aParams.z), s = sin(aParams.z);
  p.xz = mat2(c, -s, s, c) * p.xz;

  // Strandhafer im Seewind: Grundwelle + Böen-Feld
  float sway = sin(uTime * 1.5 + aOffset.x * 0.35 + aOffset.z * 0.22 + aParams.w) * 0.45
             + sin(uTime * 3.9 + aParams.w * 2.0) * 0.12;
  float gust = vnoise(aOffset.xz * 0.06 + vec2(uTime * 0.35, uTime * 0.1)) * 1.4;
  float bend = (sway + gust) * uWind * t * t * aParams.x * 0.5;
  p.x += bend;
  p.z -= bend * 0.4;
  p.y -= abs(bend) * 0.3 * t;

  vec3 w = aOffset + p;
  vH = t;
  vTone = fract(aParams.w * 7.13);
  vWorld = w;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}
