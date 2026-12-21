import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";

const shader = {
  name: "AndalusWater",
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, time: { value: 0 }, rain: { value: 0 }, deep: { value: new THREE.Color("#06222c") }, ripple: { value: 1 } },
  vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
    void main(){ vUv = textureMatrix * vec4(position,1.0); vec4 w = modelMatrix*vec4(position,1.0); vW=w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time, rain, ripple; uniform vec3 deep, color; varying vec4 vUv; varying vec3 vW;
    float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    vec2 rings(vec2 p, float s){ vec2 i=floor(p*s), f=fract(p*s)-0.5; float t=fract(time*0.9+h(i)); vec2 c=(vec2(h(i+1.3),h(i+2.7))-0.5)*0.5; vec2 d=f-c; float r=length(d);
      float w=sin((r-t*0.55)*48.0)*smoothstep(0.09,0.0,abs(r-t*0.55))*(1.0-t); return normalize(d+1e-4)*w; }
    void main(){
      vec2 p=vW.xz;
      vec2 n = vec2(sin(p.y*3.1+time*1.3)+0.6*sin(p.x*5.3-p.y*2.2+time*1.9), cos(p.x*2.7-time*1.1)+0.6*sin(p.y*6.1+time*1.6))*0.0034*ripple;
      float fd = length(p - vec2(0.0,-4.0)); n += normalize(p-vec2(0.0,-4.0)+1e-4)*sin(fd*11.0-time*5.0)*0.009*exp(-fd*0.45)*ripple;
      vec2 rr = vec2(0.0); if(rain>0.0){ rr = rings(p,1.7)+rings(p+3.7,2.6)+rings(p+9.1,3.4); n += rr*0.012; }
      vec4 uv=vUv; uv.xy += n*uv.w;
      vec3 refl = texture2DProj(tDiffuse, uv).rgb;
      vec3 V = normalize(cameraPosition - vW);
      float fres = 0.42 + 0.55*pow(1.0-clamp(V.y,0.0,1.0),3.0);
      vec3 col = mix(deep, refl*1.05, fres) + color*length(rr)*0.25;
      gl_FragColor = vec4(col,1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

/** set <1 before building to render a cheaper reflection */
export const waterQuality = { scale: 1 };
export const makeWater = (w: number, d: number, tint = "#9fc6d8", res = 900 * waterQuality.scale) => {
  const water = new Reflector(new THREE.PlaneGeometry(w, d), { shader, color: new THREE.Color(tint), textureWidth: res, textureHeight: Math.round(res * 1.4), clipBias: 0.003 });
  water.rotation.x = -Math.PI / 2;
  const u = (water.material as THREE.ShaderMaterial).uniforms;
  return { mesh: water, set: (time: number, rain = 0) => { u.time.value = time; u.rain.value = rain; } };
};
