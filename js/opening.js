/* The numbers on the loading screen: gold dust gathers into the old year, its last figure turns to the new one,
   and then it all lifts away as sparks while the light comes up behind the cross.
   Used once by scene.js while the site opens, then taken away. */
window.makeYears = function (T, scene, U, visW, visH, small) {
  const N = { uClock: { value: 0 }, uTurn: { value: 0 }, uGone: { value: 0 }, uGlow: { value: 0 } };   // moved by the timeline in app.js
  const [from, to] = window.SITE.years, same = from.slice(0, -1), W = 1000, H = 400;
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = W; c.height = H;
  g.font = '400 330px Marcellus, Georgia, serif'; g.textBaseline = 'middle';
  const all = Math.max(g.measureText(from).width, g.measureText(to).width), x0 = (W - all) / 2, x1 = x0 + g.measureText(same).width;
  const dots = (text, x) => {                          // the pixels a piece of text covers
    g.clearRect(0, 0, W, H); g.fillText(text, x, H * .54); const d = g.getImageData(0, 0, W, H).data, out = [];
    for (let i = 0; i < W * H; i++) if (d[i * 4 + 3] > 120) out.push(i);
    return out;
  };
  const stay = dots(same, x0), old = dots(from.slice(-1), x1), fresh = dots(to.slice(-1), x1);
  const C = small ? 11000 : 17000, keep = Math.round(C * stay.length / (stay.length + fresh.length)), k = Math.min(visW * .80, visH * .62) / all;
  const a = new Float32Array(C * 3), b = new Float32Array(C * 3), seed = new Float32Array(C * 3);
  const spot = (list, u) => { const i = list[Math.floor(u * list.length)]; return [(i % W + Math.random() - W / 2) * k, (H * .5 - Math.floor(i / W) - Math.random()) * k + visH * .05, 0]; };
  for (let i = 0; i < C; i++) {
    const last = i >= keep, u = last ? (i - keep + Math.random()) / (C - keep) : (i + Math.random()) / keep, p = spot(last ? old : stay, u);
    a.set(p, i * 3); b.set(last ? spot(fresh, Math.random()) : p, i * 3); seed.set([Math.random(), Math.random(), last ? 1 : 0], i * 3);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(a, 3)); geo.setAttribute('aTo', new T.BufferAttribute(b, 3)); geo.setAttribute('aSeed', new T.BufferAttribute(seed, 3));
  const dust = new T.Points(geo, new T.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    uniforms: { uTime: U.uTime, uPx: U.uPx, ...N },
    vertexShader: `uniform float uTime,uPx,uClock,uTurn,uGone,uGlow; attribute vec3 aTo,aSeed; varying vec4 vC;
      void main(){
        float s=aSeed.x,z=aSeed.y,last=aSeed.z, side=(position.x/${(all * k).toFixed(3)}+.5);
        float e=clamp((uClock-side*.7-s*.5)/1.3,0.,1.); e=1.-pow(1.-e,3.);             // drifts in from all around, left to right
        float t=clamp(uTurn*1.6-s*.6,0.,1.); t=t*t*(3.-2.*t); float loose=sin(t*3.1416)*last;
        vec2 p=mix(position.xy,aTo.xy,t*last); float ang=z*6.2832+(1.-e)*2.4;
        p+=vec2(cos(ang),sin(ang)*.8)*(1.-e)*(.5+2.8*s);
        ang=z*6.2832+t*2.; p+=vec2(cos(ang)*.8,sin(ang)+.25)*loose*(.18+.75*s*s);       // the last figure comes apart and settles again
        p+=vec2(sin(uTime*1.3+z*50.),cos(uTime*1.1+s*70.))*.006;
        float o=clamp((uGone-side*.35-s*.7)/1.5,0.,1.); p+=vec2(sin(z*30.+o*3.)*.55*o,o*o*(2.2+2.6*z)+o*.3);   // and all of it rises away
        gl_Position=projectionMatrix*viewMatrix*vec4(p,0.,1.);
        float tw=.72+.28*sin(uTime*(2.+z*4.)+s*60.), hot=smoothstep(.80,1.,z)*.8+loose*.5+uGlow*last*.45;
        vC=vec4(mix(mix(vec3(.80,.56,.22),vec3(.98,.80,.46),s),vec3(1.,.96,.86),min(1.,hot)),smoothstep(0.,.3,e)*(1.-smoothstep(.35,1.,o))*tw);
        gl_PointSize=max(uPx*(.026+.030*z*z*z+.03*loose+.03*o)/${(14).toFixed(1)},2.); }`,
    fragmentShader: 'varying vec4 vC; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,.35,r)*vC.a; gl_FragColor=vec4(vC.rgb*a,a*.55); }',
  }));
  dust.frustumCulled = false; dust.renderOrder = 8; scene.add(dust);
  return { U: N, remove() { scene.remove(dust); geo.dispose(); dust.material.dispose(); } };
};
