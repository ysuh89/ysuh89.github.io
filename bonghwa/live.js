// 배경을 살아 있게: 물결과 윤슬, 흔들리는 풀, 흘러가는 안개와 구름 그림자, 일렁이는 불빛. 그림 한 장과 표시용 그림(물·풀·불빛 | 하늘·거리)으로 계산한다
const LIVE = (() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, on = new Set(), VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}', FS = `precision highp float;
varying vec2 v;uniform sampler2D b,m;uniform float t,hz,snow,cs,fg;uniform vec2 sc,as;uniform vec3 gl,fc;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
vec4 M(vec2 u){return texture2D(m,vec2(clamp(u.x,.004,.996)*.5,u.y));}vec4 N(vec2 u){return texture2D(m,vec2(clamp(u.x,.004,.996)*.5+.5,u.y));}
void main(){vec2 u=(v-.5)*sc+.5;vec4 k=M(u),d=N(u);float dp=clamp((u.y-hz)/(1.-hz),0.,1.),w=smoothstep(.25,.7,k.r),g=k.g;
vec2 pp=vec2(u.x*as.x,u.y*as.y),wp=vec2(pp.x,pp.y*2.6)/(.35+dp);
float a=n(wp*9.+vec2(t*.35,-t*.75)),e=n(wp*21.+vec2(-t*.6,t*.5)),r=sin(wp.y*34.+a*7.-t*1.5);
vec2 q=u+w*vec2((a-.5)*.018+r*.0016,(e-.5)*.007)*(.35+dp);
float gu=sin(t*.55+pp.x*2.2)*.5+.5;q.x+=g*(sin(t*1.9+pp.x*23.+pp.y*11.)*.0011+sin(t*1.1+pp.x*6.)*.0018*gu)*(.5+dp);
if(w>.4&&M(q).r<.35)q=u;vec3 c=texture2D(b,q).rgb;
if(w>.01){float sp=pow(n(wp*vec2(34.,120.)+vec2(t*.9,-t*1.3)),5.)*pow(n(wp*vec2(23.,96.)-vec2(t*.7,t)),4.);c*=1.+w*(a-.5)*.55;c+=w*gl*(sp*2.2+max(0.,r)*.03);
for(int i=0;i<2;i++){vec2 z=wp*(3.2+float(i)*1.7)+float(i)*4.3,ci=floor(z);float ph=t*.34+h(ci+3.)*9.,rd=fract(ph);vec2 o=vec2(h(ci+floor(ph)),h(ci+floor(ph)+9.))*.5+.25;float l=length(fract(z)-o),R=rd*.24;c+=w*gl*(smoothstep(.022,0.,abs(l-R))+.5*smoothstep(.016,0.,abs(l-R*.6)))*(1.-rd)*(1.-rd)*.42;}}
float L=smoothstep(.2,.8,k.b);c*=1.+L*((n(vec2(t*7.,floor(u.x*9.)+floor(u.y*9.)*7.))-.45)*.55);
float sky=smoothstep(.3,.7,d.r),gd=(1.-sky)*smoothstep(hz+.01,hz+.16,u.y);
c*=1.-gd*cs*smoothstep(.46,.66,fb(vec2(pp.x*1.5-t*.045,pp.y*2.6+t*.012)));
c=mix(c,c*1.12+fc*.04,sky*smoothstep(.45,.75,fb(vec2(pp.x*1.6-t*.02,pp.y*4.5))));
float far=smoothstep(.02,.5,d.g)*(1.-sky*.6),mi=fb(vec2(pp.x*2.1+t*.06,pp.y*5.-t*.015)),bd=exp(-pow((u.y-hz-.07)/.11,2.));c=mix(c,fc,clamp((mi-.38)*fg*(bd*1.1+far*.35),0.,.6));
if(snow>0.){for(int i=0;i<3;i++){float s=6.+float(i)*5.;vec2 z=vec2(pp.x*s+sin(t*.5+pp.y*3.+float(i))*.4,pp.y*s-t*(1.5+float(i)*.35)),ci=floor(z);vec2 o=vec2(h(ci),h(ci+5.))*.6+.2;c+=snow*smoothstep(.075,.02,length(fract(z)-o))*step(.45,h(ci+2.))*(.75-float(i)*.16);}}
gl_FragColor=vec4(c,1.);}`;
  let raf = 0, last = 0;
  const img = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; });
  function make(c, o) {
    const G = c.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!G) return null;
    const sh = (k, s) => { const x = G.createShader(k); G.shaderSource(x, s); G.compileShader(x); if (!G.getShaderParameter(x, G.COMPILE_STATUS)) throw G.getShaderInfoLog(x); G.attachShader(P, x); }, P = G.createProgram(); sh(G.VERTEX_SHADER, VS); sh(G.FRAGMENT_SHADER, FS); G.linkProgram(P); G.useProgram(P);
    G.bindBuffer(G.ARRAY_BUFFER, G.createBuffer()); G.bufferData(G.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), G.STATIC_DRAW); const p = G.getAttribLocation(P, 'p'); G.enableVertexAttribArray(p); G.vertexAttribPointer(p, 2, G.FLOAT, false, 0, 0);
    o.im.forEach((i, n) => { G.activeTexture(G.TEXTURE0 + n); G.bindTexture(G.TEXTURE_2D, G.createTexture()); G.texImage2D(G.TEXTURE_2D, 0, G.RGB, G.RGB, G.UNSIGNED_BYTE, i); [[G.TEXTURE_WRAP_S, G.CLAMP_TO_EDGE], [G.TEXTURE_WRAP_T, G.CLAMP_TO_EDGE], [G.TEXTURE_MIN_FILTER, G.LINEAR], [G.TEXTURE_MAG_FILTER, G.LINEAR]].forEach(([a, b]) => G.texParameteri(G.TEXTURE_2D, a, b)); });
    const U = n => G.getUniformLocation(P, n), ar = o.im[0].width / o.im[0].height; G.uniform1i(U('b'), 0); G.uniform1i(U('m'), 1); G.uniform1f(U('hz'), o.hz); G.uniform1f(U('snow'), o.snow || 0); G.uniform1f(U('cs'), o.cs ?? .3); G.uniform1f(U('fg'), o.fog ?? 1); G.uniform3fv(U('gl'), o.gl || [1, .95, .85]); G.uniform3fv(U('fc'), o.fc || [.8, .85, .9]); G.uniform2f(U('as'), o.ax || 1, (o.ax || 1) / ar);
    const ut = U('t'), us = U('sc'); return { c, G, draw(t) { const w = c.clientWidth, h = c.clientHeight; if (!w || !h) return; const k = Math.min(devicePixelRatio || 1, 1.75, Math.sqrt(1.1e6 / (w * h))), W = Math.round(w * k), H = Math.round(h * k); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } G.viewport(0, 0, W, H); const r = w / h; G.uniform2f(us, Math.min(1, r / ar), Math.min(1, ar / r)); G.uniform1f(ut, t); G.drawArrays(G.TRIANGLES, 0, 3); } };
  }
  const tick = n => { raf = 0; for (const x of on) if (!x.c.isConnected) { on.delete(x); x.G.getExtension('WEBGL_lose_context')?.loseContext(); } if (!on.size) return; raf = requestAnimationFrame(tick); if (n - last < 30 || document.hidden) return; last = n; for (const x of on) if (x.c.offsetParent) x.draw(n / 1e3 % 3600); };
  // 못 켜지면(그래픽 미지원, 움직임 줄이기) 뒤에 깔린 그림이 그대로 보인다
  async function start(c, o) { if (calm || !c) return; try { o.im = await Promise.all([img(o.src), img(o.mask)]); if (!c.isConnected) return; const x = make(c, o); if (!x) return c.remove(); c.addEventListener('webglcontextlost', () => { on.delete(x); c.remove(); }); on.add(x); x.draw(performance.now() / 1e3 % 3600); c.classList.add('on'); raf ||= requestAnimationFrame(tick); } catch (e) { c.remove(); } }
  return { start };
})();
