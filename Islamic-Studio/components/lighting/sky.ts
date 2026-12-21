import * as THREE from "three";

export type SkySpec = { top: string; mid: string; horizon: string; stars: number; clouds: number; cloudColor: string };

export const makeSky = (s: SkySpec, sun?: number[]) => {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(s.top) }, mid: { value: new THREE.Color(s.mid) }, hor: { value: new THREE.Color(s.horizon) }, cc: { value: new THREE.Color(s.cloudColor) }, stars: { value: s.stars }, clouds: { value: s.clouds }, time: { value: 0 }, sunDir: { value: new THREE.Vector3(...((sun ?? [0, -1, 0]) as [number, number, number])).normalize() }, sunOn: { value: sun ? 1 : 0 } },
    vertexShader: `varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 top,mid,hor,cc,sunDir; uniform float stars,clouds,time,sunOn; varying vec3 d;
      float h(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); float a=h(vec3(i,1.)),b=h(vec3(i+vec2(1,0),1.)),c=h(vec3(i+vec2(0,1),1.)),e=h(vec3(i+1.,1.)); return mix(mix(a,b,f.x),mix(c,e,f.x),f.y); }
      float fbm(vec2 p){ float v=0.,a=0.5; for(int k=0;k<5;k++){ v+=a*n(p); p*=2.1; a*=0.5; } return v; }
      void main(){
        vec3 v=normalize(d); float y=max(v.y,0.0);
        vec3 col = mix(hor, mid, smoothstep(0.0,0.28,y)); col = mix(col, top, smoothstep(0.22,0.8,y));
        if(sunOn>0.5){ float s=max(dot(v,sunDir),0.0); col += vec3(1.0,0.62,0.3)*(pow(s,900.0)*4.0 + pow(s,12.0)*0.45); }
        if(stars>0.0){ vec3 g=floor(v*230.0); float r=h(g); if(r>0.9935){ vec3 f=fract(v*230.0)-0.5; float tw=0.65+0.35*sin(time*(1.0+h(g+2.0)*2.5)+r*900.0); col += vec3(0.9,0.93,1.0)*smoothstep(0.5,0.05,length(f))*tw*stars*smoothstep(0.03,0.3,y)*(0.4+h(g+5.0)*1.3); } }
        if(clouds>0.0){ vec2 uv=v.xz/(y+0.22); float c=smoothstep(0.62-clouds*0.28,0.95,fbm(uv*1.7+vec2(time*0.014,time*0.005))); col=mix(col,cc,c*min(clouds*1.2,0.92)*smoothstep(0.02,0.2,y)); }
        gl_FragColor=vec4(col,1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(180, 48, 32), mat);
  return { mesh, set: (t: number) => { mat.uniforms.time.value = t; } };
};
