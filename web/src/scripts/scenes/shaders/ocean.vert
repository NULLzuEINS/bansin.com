uniform float uTime;
uniform float uShore;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vCrest;
varying float vShoreDist;

// Gerstner-Welle: x,y = Richtung, z = Steilheit, w = Wellenlänge (m)
vec3 gerstner(vec4 wave, vec3 p, float damp, inout vec3 tangent, inout vec3 binormal) {
  float k = 6.28318 / wave.w;
  float c = sqrt(9.8 / k);
  vec2 d = normalize(wave.xy);
  float f = k * (dot(d, p.xz) - c * uTime);
  float st = wave.z * damp;
  float a = st / k;
  tangent += vec3(-d.x * d.x * st * sin(f), d.x * st * cos(f), -d.x * d.y * st * sin(f));
  binormal += vec3(-d.x * d.y * st * sin(f), d.y * st * cos(f), -d.y * d.y * st * sin(f));
  return vec3(d.x * a * cos(f), a * sin(f), d.y * a * cos(f));
}

void main() {
  vec3 p = (modelMatrix * vec4(position, 1.0)).xyz;
  // Zum Ufer hin flacher werden, damit keine Welle durch den Sand sticht.
  float shoreDist = waterline(p.x, uShore) - p.z;
  float damp = smoothstep(0.0, 14.0, shoreDist);

  vec3 tangent = vec3(1.0, 0.0, 0.0);
  vec3 binormal = vec3(0.0, 0.0, 1.0);
  vec3 disp = vec3(0.0);
  // Ostsee: kurze, sanfte Dünung aus Nordost, Richtung Strand (+z)
  disp += gerstner(vec4(0.35, 1.0, 0.075, 19.0), p, damp, tangent, binormal);
  disp += gerstner(vec4(-0.25, 1.0, 0.065, 11.0), p, damp, tangent, binormal);
  disp += gerstner(vec4(0.8, 0.6, 0.05, 6.5), p, damp, tangent, binormal);
  disp += gerstner(vec4(-0.6, 0.8, 0.04, 3.2), p, damp, tangent, binormal);

  p += disp;
  vWorld = p;
  vCrest = disp.y;
  vShoreDist = shoreDist;
  vNormal = normalize(cross(binormal, tangent));
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
