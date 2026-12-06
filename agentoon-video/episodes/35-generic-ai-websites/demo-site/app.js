// stage switch: ?stage=0..5  (cumulative improvements; default = 5)
(function(){
  var q=new URLSearchParams(location.search).get('stage');var n=q===null?5:Math.max(0,Math.min(5,+q||0));
  document.documentElement.className='st'+n;
  // billing toggle (aria-pressed buttons)
  var seg=document.querySelectorAll('.seg button');
  seg.forEach(function(b){b.addEventListener('click',function(){seg.forEach(function(x){x.setAttribute('aria-pressed',x===b)});
    document.querySelectorAll('.price b').forEach(function(p){p.textContent=p.dataset[b.dataset.p]})})});
  // card spotlight
  document.querySelectorAll('.card').forEach(function(c){c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')})});
  // shader (stage 5)
  var cv=document.getElementById('shader');if(n<5||!cv)return;
  var gl=cv.getContext('webgl',{antialias:false,powerPreference:'low-power'});if(!gl)return;
  var vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var fs='precision mediump float;uniform vec2 r;uniform float t;'+
  'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}'+
  'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}'+
  'void main(){vec2 u=gl_FragCoord.xy/r.y;float v=0.;vec2 q=u*2.2;for(int k=0;k<4;k++){v+=n(q+vec2(t*.05,t*.03)*float(k+1))*(.5/float(k+1));q*=1.9;}'+
  'float c=abs(sin(v*18.+t*.2));float l=smoothstep(.0,.06,c)*.5+.5;'+
  'vec3 paper=vec3(.953,.933,.894);vec3 ink=vec3(.847,.263,.122);gl_FragColor=vec4(mix(ink,paper,l),1.);}';
  function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}
  var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr);
  var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  var loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  var ur=gl.getUniformLocation(pr,'r'),ut=gl.getUniformLocation(pr,'t');
  function size(){var d=Math.min(devicePixelRatio||1,1.5);cv.width=innerWidth*d*.5;cv.height=innerHeight*d*.5;gl.viewport(0,0,cv.width,cv.height)}
  size();addEventListener('resize',size);
  var rm=matchMedia('(prefers-reduced-motion: reduce)');var t0=performance.now();
  function frame(){gl.uniform2f(ur,cv.width,cv.height);gl.uniform1f(ut,rm.matches?3:(performance.now()-t0)/1000);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);if(!rm.matches&&!document.hidden)requestAnimationFrame(frame);}
  frame();rm.addEventListener('change',function(){if(!rm.matches)frame()});document.addEventListener('visibilitychange',function(){if(!document.hidden&&!rm.matches)frame()});
})();
