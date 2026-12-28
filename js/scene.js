/* The 3D background: a wooden cross on a hilltop above the valley, with paper lanterns drifting round it,
   by starlight in the dark theme and at first light in the light one. Away from the home page the hill
   folds away, and the gold dust drifts behind the wishes or settles around the wish form.
   Shared goals add to it: light behind the cross, great stars, a lit path, valley lamps, northern lights and fireworks.
   Everything on the page works without this file. */
window.makeScene = function (canvas, reduced) {
  const T = window.THREE;
  const CAM = 14, FOV = 45, FALL = 16;
  const CROSS = { beam: 2.75, span: 2.1, top: 5, foot: -2.75, w: .225 }, FRAME = { top: 5.35, foot: -4.5, half: 2.7 };   // in the scene's own units; FRAME is what must fit on the home page
  const small = Math.min(innerWidth, innerHeight) < 600;
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  // Always drawn at full sharpness. A slow device gets fewer particles first, and never drops below 2x.
  let ratio = Math.min(devicePixelRatio || 1, small ? 2.5 : 2);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.z = CAM;

  let seedN = 7;                                       // the same scene every time
  const rnd = (a = 1, b = 0) => { seedN = (seedN * 16807) % 2147483647; return b + seedN / 2147483647 * (a - b); };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const step = (x, lo, hi) => { x = clamp((x - lo) / (hi - lo), 0, 1); return x * x * (3 - 2 * x); };

  const U = {
    uTime: { value: 0 }, uTree: { value: 1 }, uFrame: { value: 0 }, uLit: { value: 0 }, uShow: { value: 0 }, uNight: { value: 0 },
    uScroll: { value: 0 }, uVel: { value: 0 }, uSpin: { value: 0 }, uPx: { value: 1 }, uScale: { value: 1 }, uFlash: { value: 0 },
    uStar: { value: 0 }, uBlow: { value: 0 }, uDone: { value: [0, 0, 0, 0, 0] },
    uGold: { value: 0 }, uPath: { value: 0 }, uAurora: { value: 0 }, uValley: { value: 0 }, uZoom: { value: 1 }, uHalf: { value: new T.Vector2(1, 1) },
    uCandle: { value: 0 }, uFlame: { value: 1 }, uLean: { value: 0 }, uOut: { value: 99 }, uAspect: { value: 1 },
    uAt: { value: new T.Vector3() }, uPtr: { value: new T.Vector3(99, 99, 0) }, uBurst: { value: new T.Vector3(0, 0, 9) },
  };
  const COMMON = `
    uniform float uTime,uTree,uFrame,uLit,uShow,uNight,uScroll,uVel,uSpin,uPx,uScale,uFlash,uGold; uniform vec3 uAt,uPtr,uBurst;
    vec3 around(vec3 p){ float c=cos(uSpin),n=sin(uSpin); return vec3(p.x*c+p.z*n,p.y,p.z*c-p.x*n)*uScale+uAt; }
    vec3 fixedAt(vec3 p){ return p*uScale+uAt; }`;

  /* ---------- reflections: a dark room with soft windows and a string of lights ---------- */
  {
    const room = new T.Scene();
    room.add(new T.Mesh(new T.BoxGeometry(20, 20, 20), new T.MeshBasicMaterial({ color: 0x0b1220, side: T.BackSide })));
    const panel = (c, k, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
    panel(0xfff6e6, 9, 4, 7, -6, 4, 7); panel(0xffd9a0, 4, 1.6, 8, 8, 1, 4); panel(0xdfeaf5, 3, 9, 3, 0, 9, 0); panel(0x9fb0d0, .8, 14, 5, 0, -8, 3); panel(0xffe2b8, 3, 3, 5, 2, 2, -9);
    const dot = new T.SphereGeometry(.16, 8, 6), hot = new T.MeshBasicMaterial({ color: new T.Color(0xffc97a).multiplyScalar(26) });
    for (let i = 0; i < 46; i++) { const m = new T.Mesh(dot, hot), a = i * 2.4; m.position.set(Math.cos(a) * 7, -6 + i * .27, Math.sin(a) * 7); room.add(m); }
    const pm = new T.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(room, .015).texture;
    pm.dispose();
  }
  const key = new T.DirectionalLight(0xdfe6f5, 1); key.position.set(-6, 6, 7); scene.add(key);
  const behind = new T.PointLight(0xffc36e, 0, 0, 0); scene.add(behind);   // the warm light behind the cross catches its edges

  const glow = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };

  /* ---------- the sky, the far ridges and the hill: two layers, one behind the cross and one in front of its foot ---------- */
  const LAND = `precision highp float;
    uniform float uTime,uNight,uTree,uShow,uScale,uZoom,uStar,uValley,uFlash; uniform vec3 uAt; uniform vec2 uHalf; varying vec2 v;
    float hash(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
    float n1(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(hash(vec2(i,7.)),hash(vec2(i+1.,7.)),f); }
    float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y); }
    float ridge(float x,float k){ return n1(x*k)*.55+n1(x*k*2.3+9.)*.26+n1(x*k*5.1+3.)*.12+n1(x*k*13.+5.)*.045+n1(x*k*31.)*.018; }
    vec2 here(){ return (v*uHalf-uAt.xy)/uScale; }`;
  const layer = (order, z, frag) => {
    const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ ...glow, depthTest: z > 0, uniforms: U,
      vertexShader: `varying vec2 v; void main(){ v=position.xy; gl_Position=vec4(position.xy,${z.toFixed(4)},1.); }`, fragmentShader: LAND + frag }));
    m.frustumCulled = false; m.renderOrder = order; scene.add(m); return m;
  };
  const land = layer(-4, .9995, `
    void main(){
      vec2 p=here(), q=p*pow(uZoom,.55), w=v*uHalf; float px=fwidth(q.y), on=uTree*uShow; q.y-=(1.-uTree)*1.6;
      vec4 o=vec4(0.);
      // stars, only at night
      vec2 g=w*3.1*pow(1./uZoom,.25), c=floor(g), f=fract(g)-.5; float h=hash(c+3.), hb=hash(c+41.);
      vec2 off=(vec2(hash(c+11.),hash(c+23.))-.5)*.7; float d=length(f-off)/fwidth(g.x), mag=smoothstep(.62,1.,h);
      float st=mag*(.35+.65*hb)*smoothstep(1.+1.5*mag,.2,d)*(.75+.25*sin(uTime*(.6+hb*1.7)+h*90.))*uNight*smoothstep(-1.4,1.6,q.y);
      o+=vec4(mix(vec3(.78,.86,1.),vec3(1.,.92,.78),hb)*st,st*.6);
      // the first light low in the sky
      float low=exp(-max(q.y+1.7,0.)*.62)*exp(-q.x*q.x*.022);
      vec3 dawn=mix(vec3(.98,.74,.46),vec3(.50,.33,.24),uNight); float da=low*mix(.62,.50,uNight)*(1.+uStar*.25);
      o=vec4(dawn*da,da*mix(.85,.45,uNight))+o*(1.-da*.6);
      // three ridges, each nearer and darker, with mist lying between them
      for(int i=0;i<3;i++){
        float k=float(i), top=-1.75-.62*k+ridge(q.x+k*17.3+4.,.30+.10*k)*(1.25-.20*k)-.22*smoothstep(3.,0.,abs(q.x))*k, a=smoothstep(-px,px,top-q.y), deep=top-q.y;
        vec3 night=mix(vec3(.105,.135,.235),vec3(.030,.042,.090),k*.5), day=mix(vec3(.74,.755,.80),vec3(.40,.455,.56),k*.5);
        vec3 s=mix(day,night,uNight); float haze=smoothstep(0.,.95,deep)*(.62-.12*k)*(.8+.4*noise(vec2(q.x*.7+uTime*.012,q.y*2.+k)));
        s=mix(s,mix(vec3(.93,.90,.87),vec3(.150,.165,.250),uNight),haze);
        s+=vec3(.55,.34,.14)*exp(-deep*7.)*low*.34*mix(.4,1.,uNight);              // the ridge catches the light behind it
        o=mix(o,vec4(s,1.),a);
        if(i>0){                                                                    // lamps of homes in the valley
          vec2 e=q*vec2(7.5,11.)+k*31.,ec=floor(e),ef=fract(e)-.5; float r=hash(ec+k),near=smoothstep(.42,.75,noise(ec*.16+k*5.));
          float lamp=step(1.-near*.62,r)*step(.10,deep)*smoothstep(1.25,.5,deep), all=hash(ec+77.);
          float shine=lamp*smoothstep(all*.8-.05,all*.8+.15,uValley*1.0+.16)*(.85+.15*sin(uTime*(1.+all)+r*60.));
          vec2 u=(ef-(vec2(hash(ec+5.),hash(ec+8.))-.5)*.92)/vec2(7.5,11.); float l=length(u);
          float core=smoothstep(max(px*1.5,.017),px*.4,l), air=exp(-l*l*900.)*.5;
          o.rgb+=mix(vec3(.62,.34,.06),vec3(1.,.70,.32),uNight)*(core+air)*shine*mix(.55,1.,uNight);
        }
      }
      float t=smoothstep(0.,.8,on); gl_FragColor=o*t;
    }`);
  const hill = layer(-1, 0, `
    void main(){
      vec2 p=here(); p.y-=(1.-uTree)*-2.2; float px=fwidth(p.y);
      float crest=${(CROSS.foot + .17).toFixed(2)}-.030*p.x*p.x-.10*smoothstep(0.,2.6,abs(p.x))+(n1(p.x*1.7+3.)-.5)*.10;
      float blade=n1(p.x*26.)*.055+n1(p.x*61.+4.)*.050*step(.35,n1(p.x*9.)), top=crest+blade, deep=crest-p.y;
      float a=smoothstep(-px,px,top-p.y); if(a<.002) discard;
      float turf=noise(vec2(p.x*34.+p.y*9.,p.y*13.))*.6+noise(vec2(p.x*90.,p.y*30.))*.4;
      vec3 night=mix(vec3(.034,.045,.080),vec3(.016,.026,.060),smoothstep(0.,1.6,deep)), day=mix(vec3(.30,.34,.38),vec3(.21,.255,.32),smoothstep(0.,1.6,deep));
      vec3 c=mix(day,night,uNight)*(.72+.56*turf);
      float pool=exp(-p.x*p.x*.42)*exp(-max(deep+.05,0.)*2.1)*(.55+.45*uStar+uFlash*.4);
      c+=vec3(.62,.40,.17)*pool*(.25+.75*turf)*mix(.35,.62,uNight);                // light from behind spills over the grass
      float t=a*smoothstep(0.,.6,uTree*uShow); gl_FragColor=vec4(c*t,t);
    }`);

  /* ---------- the cross: two weathered timbers ---------- */
  const cross = new T.Group();
  {
    const W = 256, H = 2048, c = document.createElement('canvas'), b = document.createElement('canvas'); c.width = b.width = W; c.height = b.height = H;
    const g = c.getContext('2d'), k = b.getContext('2d');
    g.fillStyle = '#6d5138'; g.fillRect(0, 0, W, H); k.fillStyle = '#808080'; k.fillRect(0, 0, W, H);
    const fibre = (n, wide, dark) => { for (let i = 0; i < n; i++) {     // grain that wanders a little as it runs up the beam
      const x = rnd(W), y = rnd(H, -300), l = rnd(900, 160), v = rnd(), w = rnd(wide, .5), bend = rnd(9, -9), up = rnd() > .5 && !dark;
      for (const [q, col] of [[g, up ? `rgba(${168 + 40 * v | 0},${128 + 30 * v | 0},${88 + 24 * v | 0},.20)` : `rgba(${38 + 24 * v | 0},${25 + 16 * v | 0},${15 + 10 * v | 0},${dark ? .75 : .24})`], [k, up ? 'rgba(200,200,200,.22)' : `rgba(20,20,20,${dark ? .85 : .25})`]]) {
        q.strokeStyle = col; q.lineWidth = w; q.beginPath(); q.moveTo(x, y); q.bezierCurveTo(x + bend, y + l * .3, x - bend, y + l * .7, x + bend * .4, y + l); q.stroke();
      }
    } };
    fibre(1500, 3, false); fibre(46, 3.4, true);
    for (let i = 0; i < 5; i++) { const x = rnd(W - 40, 40), y = rnd(H); for (let r = 26; r > 2; r -= 3) { g.strokeStyle = `rgba(44,28,16,${.5 - r * .012})`; g.lineWidth = 1.8; g.beginPath(); g.ellipse(x, y, r * .55, r * 1.25, 0, 0, 7); g.stroke(); } }   // knots
    const tex = (n, colour) => { const t = new T.CanvasTexture(n); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / .8, 1 / 9); t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); if (colour) t.colorSpace = T.SRGBColorSpace; return t; };
    const wood = new T.MeshStandardMaterial({ map: tex(c, true), bumpMap: tex(b), bumpScale: 1.6, transparent: true, roughness: .86, metalness: 0, envMapIntensity: .30 });
    const timber = (w, h, d) => {                      // a beam with slightly worn edges
      const e = .022, q = new T.Shape(), x = w / 2 - e, y = h / 2 - e; q.moveTo(-x, -y); q.lineTo(x, -y); q.lineTo(x, y); q.lineTo(-x, y); q.closePath();
      const m = new T.ExtrudeGeometry(q, { depth: d - 2 * e, bevelEnabled: true, bevelThickness: e, bevelSize: e, bevelSegments: 2 }); m.translate(0, 0, -d / 2 + e);
      const P = m.attributes.position, M = m.attributes.normal, uv = m.attributes.uv;   // the grain runs along the beam on every side
      for (let i = 0; i < P.count; i++) uv.setXY(i, Math.abs(M.getX(i)) > Math.abs(M.getZ(i)) ? P.getZ(i) + .37 : P.getX(i), P.getY(i) + 4.4);
      return new T.Mesh(m, wood);
    };
    const post = timber(CROSS.w * 2, CROSS.top - CROSS.foot + .3, .36), beam = timber(CROSS.w * 1.94, CROSS.span * 2, .33);
    post.renderOrder = beam.renderOrder = -1.5; cross.userData.wood = wood;
    post.position.y = (CROSS.top + CROSS.foot - .3) / 2; beam.rotation.z = Math.PI / 2; beam.position.set(0, CROSS.beam, .05);
    cross.add(post, beam); scene.add(cross);
  }

  /* ---------- paper lanterns drifting round the cross ---------- */
  const balls = [], B = 26, sheets = [[1, [44, 20]], [2, [30, 26]], [3, [66, 22]], [4, [150, 40]]].map(([n, hue]) => {
    const t = new T.CanvasTexture(window.lanternPaper(n, hue)); t.anisotropy = 4; return t;
  });
  const blank = new T.DataTexture(new Uint8Array(4), 1, 1); blank.needsUpdate = true;
  const sheet = new T.PlaneGeometry(2 * 116 / 82, 2 * 150 / 82), today = new Date(), secret = (today.getMonth() * 31 + today.getDate()) * 7 % B;   // the golden lantern moves to a new place every day and never carries a name
  for (let i = 0; i < B; i++) {
    const a = i / B * 6.2832 + rnd(.16, -.16), r = i % 2 ? rnd(4.2, 3.4) : rnd(3.2, 2.4), y = -1.6 + 5.5 * ((i * .38197 + .5 * (i % 2)) % 1) + rnd(.25, -.25), size = rnd(.27, .19);
    const uOn = { value: 0 }, uName = { value: blank }, m = new T.Mesh(sheet, new T.ShaderMaterial({ ...glow,
      uniforms: { uNight: U.uNight, uTime: U.uTime, uMap: { value: sheets[i === secret ? 3 : i % 3] }, uName, uOn, uGilt: { value: i === secret ? 1 : 0 }, uS: { value: rnd() } },
      vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform sampler2D uMap,uName; uniform float uNight,uTime,uOn,uGilt,uS; varying vec2 v;
        void main(){ vec4 t=texture2D(uMap,v); vec3 c=t.rgb; float body=smoothstep(.70,.95,t.a), air=1.-body;
          c=mix(c,dot(c,vec3(.4,.5,.1))*vec3(1.35,1.10,.46),uGilt*.75);
          c*=(.93+.07*sin(uTime*3.1+uS*50.)*sin(uTime*1.9+uS*20.))*mix(.94,1.18,uOn);
          vec2 q=(v-vec2(.5,.50))/vec2(.62,.24)+.5; float ink=(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)?texture2D(uName,q).a*uOn:0.;
          c=mix(c,vec3(.23,.05,.05),ink);
          float a=body*t.a+air*t.a*mix(.45,1.,uNight)*(1.+uOn*.35); a=min(a,1.);
          gl_FragColor=vec4(c*a,a*mix(1.,mix(.45,1.,body),uNight)); }` }));
    m.renderOrder = 3; m.frustumCulled = false; scene.add(m);
    balls.push({ p: [Math.cos(a) * r, y, Math.sin(a) * r * .8], size, s: rnd(), m, uOn, uName });
  }

  /* ---------- soft points: gold dust round the cross, and sparks that rise through the air ---------- */
  const DUST = small ? 620 : 1100, SPARKS_UP = small ? 300 : 560, N = DUST + SPARKS_UP;
  const pos = new Float32Array(N * 3), field = new Float32Array(N * 3), frame = new Float32Array(N * 3), data = new Float32Array(N * 3), around = [];
  for (let i = 0; i < N; i++) {
    const kind = i < DUST ? 1 : 2;
    let p = [0, 0, 0], size;
    if (kind === 1) {                                  // a loose scarf of gold winding up round the cross
      const h = rnd(), a = h * 6.2832 * 1.7 + rnd(.6, -.6), r = 1.5 + 1.5 * Math.sin(h * 3.1) + rnd(.22, -.22) + Math.pow(rnd(), 4) * 1.4;
      p = [Math.cos(a) * r, h * 7.4 - 2.6 + rnd(.2, -.2), Math.sin(a) * r]; size = .16 + Math.pow(rnd(), 3) * .42;
    } else { const big = rnd() > .93; size = big ? rnd(5.5, 2.6) : .3 + Math.pow(rnd(), 2) * .75; }
    pos.set(p, i * 3); field.set([rnd(12, -12), rnd(FALL), kind === 2 && size > 2 ? rnd(6, 1) : rnd(5, -10)], i * 3); data.set([rnd(), kind, size], i * 3);
    const g = rnd(6.2832), q = Math.pow(rnd(), 1.7) * .34; around.push([rnd(), Math.cos(g) * q, Math.sin(g) * q, rnd(.3, -.3)]);
  }
  // shuffle so that drawing only the first part still draws some of everything
  const geo = new T.BufferGeometry(), order = Array.from({ length: N }, (_, i) => i);
  for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd(i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  geo.setIndex(order);
  for (const [n, a] of [['position', pos], ['aField', field], ['aFrame', frame], ['aData', data]]) geo.setAttribute(n, new T.BufferAttribute(a, 3));
  const points = new T.Points(geo, new T.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader: `${COMMON}
      attribute vec3 aField,aFrame,aData; varying vec4 vC; varying float vK,vSoft;
      void main(){
        float s=aData.x,k=aData.y; vK=k;
        vec3 f=aField;
        f.y=mod(f.y+uTime*(.10+.22*s)+uScroll*(.5+.9*s),${FALL}.)-${FALL / 2}.;
        f.x+=sin(uTime*.35+s*40.)*.5+uVel*sin(f.y*.8+s*6.)*.8;
        vec3 t=position;
        if(k>.5&&k<1.5){ float a=uTime*.22; t=vec3(t.x*cos(a)-t.z*sin(a),t.y+sin(uTime*.6+s*30.)*.07,t.x*sin(a)+t.z*cos(a)); }
        t=around(t);
        vec3 g=aFrame; g.xy+=vec2(sin(uTime*.7+s*50.),cos(uTime*.6+s*70.))*.05;
        float wt=smoothstep(s*.45,s*.45+.55,uTree), wf=smoothstep(s*.45,s*.45+.55,uFrame);
        vec3 p=f;
        if(k<1.5){ p=mix(mix(f,t,wt),g,wf); p.xy+=(sin(wt*3.1416)+sin(wf*3.1416))*vec2(cos(s*31.),sin(s*31.))*.9; }
        vec4 mv=viewMatrix*vec4(p,1.);
        float near=0.;
        if(k>.5){
          float z=${CAM}./max(-mv.z,1.); vec2 q=mv.xy*z,d=q-uPtr.xy; float l=length(d)+1e-4;
          near=smoothstep(1.8,0.,l)*uPtr.z; mv.xy+=d/l*near*.95;
          d=q-uBurst.xy; l=length(d)+1e-4; float b=exp(-pow((l-uBurst.z*7.)*1.,2.))*exp(-uBurst.z*1.7); mv.xy+=d/l*b*1.3;
        }
        gl_Position=projectionMatrix*mv;
        float tw=.72+.28*sin(uTime*(1.+s*1.8)+s*60.), far=smoothstep(-24.,-12.,mv.z);
        vSoft=k>1.5?clamp((aData.z-.9)/1.8,0.,1.):0.;
        if(k<1.5){ vC=vec4(mix(vec3(0.530,0.389,0.000),vec3(0.916,0.771,0.477),uNight),far*tw*uShow*mix(.75,1.,uNight)); gl_PointSize=max(aData.z*uPx*.12*mix(1.,clamp(uScale,.55,2.),wt)*(1.+near*.5)/-mv.z,2.2); }
        else { vC=vec4(mix(vec3(0.640,0.560,0.400),vec3(0.960,0.860,0.660),uNight),far*uShow*mix(mix(.5,.8,uNight),mix(.06,.06,uNight),vSoft)); gl_PointSize=max(aData.z*uPx*.12/-mv.z,2.); if(vSoft>.5) vC.rgb=mix(vec3(0.669,0.564,0.353),vec3(0.917,0.789,0.534),uNight);
          vC.rgb=mix(vC.rgb,mix(vec3(.74,.47,.08),vec3(1.,.78,.30),uNight),uGold); gl_PointSize*=1.+uGold*.7*(1.-vSoft); }
      }`,
    fragmentShader: `
      uniform float uNight; varying vec4 vC; varying float vK,vSoft;
      void main(){
        float r=length(gl_PointCoord-.5)*2.; if(r>1.) discard;
        float a; vec3 c=vC.rgb; float cover=1.;
        if(vK<1.5){ a=smoothstep(1.,.25,r); c=mix(c,vec3(1.,.95,.82),smoothstep(.45,0.,r)*uNight*.7); cover=mix(1.,.5,uNight); }
        else { a=mix(pow(1.-r*r,1.6),smoothstep(1.,.82,r)*(.7+.4*r),vSoft); cover=mix(1.,mix(1.,.1,uNight),vSoft); }
        a*=vC.a; gl_FragColor=vec4(c*a,a*cover);
      }`,
  }));
  points.frustumCulled = false; points.renderOrder = 2;
  scene.add(points);

  // the light behind the cross
  const halo = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ ...glow, uniforms: U,
    vertexShader: 'varying vec2 v; void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float uNight,uLit,uTree,uShow,uFlash,uStar,uTime; varying vec2 v;
      void main(){ float r=length(v), t=atan(v.y,v.x), edge=pow(max(0.,1.-r),2.);
        float ray=.5+.5*(sin(t*7.+uTime*.05)*.5+sin(t*13.-uTime*.07+1.)*.3+sin(t*23.+uTime*.04+2.)*.2); ray=pow(ray,2.2);
        float a=(exp(-r*r*7.)*.42+exp(-r*r*42.)*(.30+.40*uStar)+edge*ray*(.10+.42*uStar))*edge*2.*smoothstep(0.,1.,uLit)*uTree*uShow*(1.+uFlash*.7)*mix(.62,.72,uNight); a=min(a,1.);
        gl_FragColor=vec4(mix(vec3(1.,.72,.36),vec3(1.,.93,.78),clamp(a*1.1,0.,1.))*a,a*mix(.9,.55,uNight)); }` }));
  halo.renderOrder = -3; scene.add(halo);

  /* ---------- five great stars, for the second shared goal ---------- */
  const five = new T.BufferGeometry();
  five.setAttribute('position', new T.Float32BufferAttribute([0, 1, 2, 3, 4].flatMap(i => {
    return [[-2.75, 4.35, -1], [2.5, 4.75, -1], [-1.55, 1.1, -1], [2.95, 2.0, -1], [1.45, .35, -1]][i];
  }), 3));
  five.setAttribute('aI', new T.Float32BufferAttribute([0, 1, 2, 3, 4], 1));
  const lights = new T.Points(five, new T.ShaderMaterial({ ...glow, uniforms: U,
    vertexShader: `${COMMON} uniform float uDone[5]; attribute float aI; varying float vOn;
      void main(){ vOn=uDone[int(aI+.5)]*uTree*uShow; vec4 mv=viewMatrix*vec4(fixedAt(position),1.); gl_Position=projectionMatrix*mv;
        gl_PointSize=uPx*1.35*clamp(uScale,.4,2.)*(.94+.06*sin(uTime*2.+aI*2.))*vOn/-mv.z; }`,
    fragmentShader: `uniform float uNight; varying float vOn; void main(){ vec2 p=(gl_PointCoord-.5)*2.; float r=length(p); if(r>1.) discard;
        float core=smoothstep(.13,.07,r), halo=pow(1.-r,3.)*.75, ray=(exp(-abs(p.x)*60.)+exp(-abs(p.y)*60.))*pow(1.-r,2.)*.6;
        float a=min(1.,core+halo+ray)*vOn; gl_FragColor=vec4(mix(mix(vec3(.93,.62,.18),vec3(.62,.76,1.),uNight),vec3(1.,.98,.94),clamp(core+ray,0.,1.))*a,a*mix(mix(.7,.1,uNight),1.,core)); }` }));
  lights.frustumCulled = false; lights.renderOrder = -2; scene.add(lights);

  /* ---------- a path of small lights winding up the hill to the cross, for the third shared goal ---------- */
  const STEPS = small ? 300 : 460, rp = new Float32Array(STEPS * 3), rh = new Float32Array(STEPS * 3);
  for (let i = 0; i < STEPS; i++) {                     // from the foot of the cross (0) down towards the reader (1), wider as it comes nearer
    const t = i / STEPS, side = i % 2 ? 1 : -1, wide = .10 + .42 * t * t;
    rp.set([Math.sin(t * 5.2) * (.12 + 1.15 * t) + side * wide + rnd(.03, -.03), CROSS.foot + .12 - 2.6 * Math.pow(t, 1.15), .3], i * 3); rh.set([1 - t, rnd(), t], i * 3);
  }
  const pathGeo = new T.BufferGeometry(); pathGeo.setAttribute('position', new T.BufferAttribute(rp, 3)); pathGeo.setAttribute('aH', new T.BufferAttribute(rh, 3));
  const path = new T.Points(pathGeo, new T.ShaderMaterial({ ...glow, depthTest: false, uniforms: U,
    vertexShader: `${COMMON} uniform float uPath; attribute vec3 aH; varying float vA,vHot;
      void main(){ vec4 mv=viewMatrix*vec4(fixedAt(position),1.); gl_Position=projectionMatrix*mv;
        float run=pow(.5+.5*sin(aH.x*11.-uTime*1.1),5.); vHot=run; vA=smoothstep(aH.x-.04,aH.x+.02,uPath*1.06)*uTree*uShow*(.50+.50*run)*(.85+.15*sin(uTime*3.+aH.y*60.));
        gl_PointSize=max(uPx*(.07+.10*aH.z+.05*run)*clamp(uScale,.5,2.4)/-mv.z,2.5); }`,
    fragmentShader: 'uniform float uNight; varying float vA,vHot; void main(){ float r=length(gl_PointCoord-.5)*2.; if(r>1.) discard; float a=(smoothstep(.42,.2,r)+pow(1.-r,2.)*.6)*vA; vec3 c=mix(mix(vec3(.96,.70,.30),vec3(1.,.86,.52),vHot),mix(vec3(1.,.66,.22),vec3(1.,.93,.72),vHot),uNight); gl_FragColor=vec4(c*a,a*mix(.7,.3,uNight)); }' }));
  path.frustumCulled = false; path.renderOrder = 0; path.visible = false; scene.add(path);

  /* ---------- northern lights, for the fifth shared goal ---------- */
  const aurora = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ ...glow, depthTest: false, uniforms: U,
    vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float uTime,uAurora,uNight,uTree,uShow; varying vec2 v;
      float veil(float x,float k,float s){ float t=uTime*s; return .34+.16*sin(x*3.1*k+t)+.08*sin(x*7.3*k-t*1.4+k)+.04*sin(x*15.*k+t*2.1); }
      vec3 band(vec2 p,float k,float s,vec3 low,vec3 high){
        float d=p.y-veil(p.x,k,s); float up=smoothstep(0.,.05,d)*exp(-max(d,0.)*4.6);
        float fold=.55+.45*sin(p.x*34.*k+sin(p.x*9.+uTime*s*2.)*3.+uTime*s*3.); fold*=.6+.4*sin(p.x*71.*k-uTime*s*2.);
        return mix(low,high,clamp(d*2.6,0.,1.))*up*(.35+.65*max(fold,0.)); }
      void main(){
        vec3 c=band(v,1.,.16,vec3(.10,.95,.58),vec3(.55,.20,.62))+band(v+vec2(.4,.10),.7,.11,vec3(.12,.72,.66),vec3(.85,.28,.42))*.8;
        float a=uAurora*uTree*uShow*smoothstep(0.,.12,v.x)*smoothstep(1.,.88,v.x)*smoothstep(1.,.75,v.y);
        c*=a*mix(.55,.62,uNight); gl_FragColor=vec4(c,max(c.r,max(c.g,c.b))*mix(.75,.12,uNight)); }` }));
  aurora.renderOrder = -5; aurora.frustumCulled = false; aurora.visible = false; scene.add(aurora);

  /* ---------- fireworks, for the last shared goal and for midnight ---------- */
  const SHELLS = 5, SPARKS = small ? 170 : 260, FN = SHELLS * SPARKS, fd = new Float32Array(FN * 3), fk = new Float32Array(FN * 2);
  for (let i = 0; i < FN; i++) { const y = rnd(1, -1), a = rnd(6.2832), r = Math.sqrt(1 - y * y), k = rnd(1.05, .82); fd.set([Math.cos(a) * r * k, y * k, Math.sin(a) * r * k], i * 3); fk.set([Math.floor(i / SPARKS), rnd()], i * 2); }
  const fireGeo = new T.BufferGeometry(); fireGeo.setAttribute('position', new T.BufferAttribute(fd, 3)); fireGeo.setAttribute('aK', new T.BufferAttribute(fk, 2));
  const shells = Array.from({ length: SHELLS }, () => new T.Vector4(0, 0, 0, 9)), shellHue = Array.from({ length: SHELLS }, () => new T.Vector4(1, .7, .4, 1));
  const fire = new T.Points(fireGeo, new T.ShaderMaterial({ ...glow, uniforms: { ...U, uShell: { value: shells }, uHue: { value: shellHue } },
    vertexShader: `${COMMON} uniform vec4 uShell[${SHELLS}],uHue[${SHELLS}]; attribute vec2 aK; varying vec4 vC;
      void main(){ int i=int(aK.x+.5); vec4 s=uShell[i],h=uHue[i]; float t=s.w;
        vec3 p=s.xyz+position*h.w*(1.-exp(-t*2.6)); p.y-=t*t*.28*h.w;
        vec4 mv=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;
        float a=smoothstep(0.,.05,t)*smoothstep(1.6+aK.y,.5,t)*(t>1.?.55+.45*sin(uTime*24.+aK.y*90.):1.);
        vC=vec4(mix(vec3(1.,.96,.86),h.rgb,smoothstep(.0,.5,t)),a*uShow); gl_PointSize=max(uPx*(.07+.06*aK.y)*mix(1.5,.8,min(t,1.))/-mv.z,2.4); }`,
    fragmentShader: 'uniform float uNight; varying vec4 vC; void main(){ float r=length(gl_PointCoord-.5)*2.; if(r>1.) discard; float a=(smoothstep(.45,.15,r)+pow(1.-r,2.)*.5)*vC.a; gl_FragColor=vec4(mix(vC.rgb*vC.rgb*.72,vC.rgb,uNight)*a,a*mix(.95,.2,uNight)); }' }));
  fire.frustumCulled = false; fire.renderOrder = 4; fire.visible = false; scene.add(fire);
  let shellN = 0;
  const HUES = [[1, .68, .26], [.80, .88, 1], [1, .86, .58], [.46, .62, 1]];   // gold, silver, champagne and blue

  /* ---------- writing in gold dust ---------- */
  const INK = small ? 3200 : 5200, inkTo = new Float32Array(INK * 3), inkFrom = new Float32Array(INK * 3), inkBorn = new Float32Array(INK * 2).fill(-1);
  const inkGeo = new T.BufferGeometry();
  inkGeo.setAttribute('position', new T.BufferAttribute(inkTo, 3)); inkGeo.setAttribute('aFrom', new T.BufferAttribute(inkFrom, 3)); inkGeo.setAttribute('aBorn', new T.BufferAttribute(inkBorn, 2));
  const ink = new T.Points(inkGeo, new T.ShaderMaterial({ ...glow, uniforms: { ...U, uClock: { value: 0 } },
    vertexShader: `${COMMON} uniform float uBlow,uClock; attribute vec3 aFrom; attribute vec2 aBorn; varying float vA,vS;
      void main(){ vS=aBorn.y; float t=clamp((uClock-aBorn.x)/(.35+.55*vS),0.,1.), e=1.-pow(1.-t,3.);
        vec3 p=mix(aFrom,position,e); p.xy+=vec2(sin(uTime*1.3+vS*50.),cos(uTime*1.1+vS*70.))*.012;
        p+=vec3(sin(vS*40.)*1.6+1.2,cos(vS*63.)*1.2+.9,sin(vS*90.))*uBlow*uBlow*2.2;
        vec4 mv=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;
        vA=step(0.,aBorn.x)*(1.-uBlow)*smoothstep(0.,.2,t)*(.7+.3*sin(uTime*(2.+vS*4.)+vS*60.)); gl_PointSize=max(uPx*(.035+.07*vS*vS*vS)*(1.+(1.-e))/-mv.z,2.4); }`,
    fragmentShader: 'uniform float uNight; varying float vA,vS; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,.2,r)*vA; vec3 c=mix(mix(vec3(0.447,0.329,0.021),vec3(0.642,0.475,0.000),vS),mix(vec3(0.887,0.698,0.281),vec3(0.965,0.897,0.766),vS),uNight); gl_FragColor=vec4(c*a,a*mix(1.,.45,uNight)); }' }));
  ink.frustumCulled = false; ink.renderOrder = 4; ink.visible = false; scene.add(ink);
  let inkN = 0, inkLast = null, clock = 0;

  /* ---------- the glint on a lantern that was tapped ---------- */
  const glint = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ ...glow, depthTest: false, uniforms: { uK: { value: 0 } },
    vertexShader: 'varying vec2 v; void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform float uK; varying vec2 v; void main(){ float r=length(v), a=(pow(max(0.,1.-r),5.)+(exp(-abs(v.x)*42.)+exp(-abs(v.y)*42.))*pow(max(0.,1.-r),2.))*uK; a=min(a,1.); gl_FragColor=vec4(vec3(1.,.95,.84)*a,a*.5); }' }));
  glint.renderOrder = 5; glint.visible = false; scene.add(glint);

  /* ---------- wishes: a lantern with the sender's name on it ---------- */
  function nameplate(name) {
    const c = document.createElement('canvas'), W = 512, H = 256, x = c.getContext('2d');
    c.width = W; c.height = H; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff';
    const words = name.split(/\s+/), half = Math.ceil(words.length / 2);
    const lines = name.length > 11 && words.length > 1 ? [words.slice(0, half).join(' '), words.slice(half).join(' ')] : [name];
    let px = lines.length > 1 ? 104 : 150;
    const font = () => { x.font = `400 ${px}px Marcellus, "Noto Sans", serif`; };
    font(); while (px > 34 && Math.max(...lines.map(l => x.measureText(l).width)) > W - 44) { px -= 4; font(); }
    lines.forEach((l, i) => x.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * px * 1.02));
    const t = new T.CanvasTexture(c); t.anisotropy = 4; return t;
  }
  function label(b, name) {
    if (b.lit) { b.lit.map.dispose(); b.uName.value = blank; b.lit = null; }
    b.uOn.value = name ? 1 : 0; if (!name) return;
    b.uName.value = nameplate(name); b.lit = { name, map: b.uName.value };
  }
  let rung = null, plain = false;                      // plain: no names, for a picture that leaves the site

  /* ---------- candlelight: a wax candle in front of the dimmed hill ---------- */
  const candle = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ ...glow, depthTest: false, uniforms: U,
    vertexShader: 'varying vec2 v; void main(){ v=position.xy; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `precision highp float; uniform float uTime,uCandle,uFlame,uLean,uOut,uAspect; varying vec2 v;
      float hash(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y); }
      float drip(vec2 p,float x,float len,float w){ p.x-=x; p.y+=clamp(-p.y,0.,len); float d=length(p*vec2(1.,.8))/w; return smoothstep(1.,.0,d*d); }
      float drips(vec2 p){ p.x+=.0022*sin(p.y*70.+p.x*90.); return max(max(drip(p,-.056,.074,.0120),drip(p,-.030,.026,.0150)),max(drip(p,.022,.128,.0125),max(drip(p,.041,.060,.0140),drip(p,.066,.036,.0090)))); }
      void lay(inout vec4 o,vec3 c,float a){ o.rgb=mix(o.rgb,c,a); o.a=max(o.a,a); }
      void main(){
        vec2 p=v*vec2(uAspect,1.)*.5; const float R=.078, TOP=-.185; float px=fwidth(p.y)*1.2;
        float fl=noise(vec2(uTime*2.1,3.))*.6+noise(vec2(uTime*5.3,9.))*.4, L=uFlame*(.90+.12*fl);
        vec2 heart=vec2(uLean*.045,TOP+.115); float d=length((p-heart)*vec2(1.,.86));
        vec4 o=vec4(vec3(1.,.46,.15)*(exp(-d*5.2)*.34+exp(-d*15.)*.62)*L, mix(.93,.70,exp(-d*d*9.)*L));
        o.rgb+=(hash(p*911.+fract(uTime))-.5)*.012;                                        // keeps the wide glow free of bands

        // wax
        float rim=TOP+.005*sin(p.x*61.)+.004*noise(vec2(p.x*70.,2.)), nx=p.x/R, bow=sqrt(max(0.,1.-nx*nx));
        float h=rim-.011*bow-p.y;                                                          // depth below the near edge of the rim
        float inside=smoothstep(px,-px,abs(p.x)-R)*smoothstep(-px,px,rim+.013*bow-p.y);
        if(inside>0.){
          vec2 q0=vec2(p.x,p.y-TOP+.012); float dr=drips(q0), lean=dr-drips(q0+vec2(.0035,-.004));
          float dd=max(h,0.), side=pow(bow,.7);
          vec3 c=vec3(.80,.60,.46)*(.05+.05*side);
          c+=L*vec3(1.,.50,.20)*exp(-dd*8.5)*(.32+.55*side)*.95;                           // light carried down inside the wax
          c+=L*vec3(1.,.66,.36)*exp(-dd*34.)*.38*side;
          c*=.94+.12*noise(p*vec2(26.,9.));
          c+=(L*.9+.05)*exp(-dd*7.)*vec3(1.,.70,.46)*(dr*.10+lean*.34);
          if(h<0.){                                                                        // the melted pool on top
            vec2 e=vec2(nx,(p.y-rim)/.0125); float r=length(e);
            vec3 pool=vec3(.98,.60,.27)*(.05+.80*L)*(.72+.28*(1.-r)); pool+=L*vec3(1.,.86,.6)*exp(-(p.x-uLean*.01)*(p.x-uLean*.01)*7200.)*.7*smoothstep(1.,.2,r);
            c=mix(pool,vec3(1.,.74,.48)*(.06+.94*L),smoothstep(.74,.95,r));
          }
          lay(o,c,inside);
        }
        // wick
        float wy=(p.y-TOP+.004)/.034, wx=.0035*sin(max(wy,0.)*2.6);
        float wick=smoothstep(.0026+px,.0026-px*.5,abs(p.x-wx))*step(0.,wy)*smoothstep(1.02,.96,wy);
        float ember=smoothstep(.62,1.,wy)*max(uFlame*.9,exp(-uOut*.9));
        lay(o,mix(vec3(.05,.025,.02)+L*vec3(.12,.04,.01),vec3(1.,.36,.08),ember),wick);

        // flame
        float tall=.185*(.93+.09*fl)*sqrt(max(uFlame,0.))*(1.-.22*min(abs(uLean),1.4)), t=(p.y-TOP-.016)/max(tall,.001);
        if(t>0.&&t<1.&&uFlame>.01){
          float cx=uLean*.105*pow(t,1.55)+(noise(vec2(t*2.2-uTime*2.4,1.))-.5)*.017*t*t, hw=.058*pow(t,.46)*pow(1.-t,.80)*(.55+.45*uFlame), q=abs(p.x-cx)/max(hw,.0004);
          float body=smoothstep(1.,.38,q)*smoothstep(0.,.07,t);
          vec3 c=mix(vec3(1.,.36,.05),vec3(1.,.74,.30),smoothstep(1.,.62,q)); c=mix(c,vec3(1.,.95,.76),smoothstep(.80,.18,q)*smoothstep(.16,.42,t)*smoothstep(1.05,.55,t));
          float low=smoothstep(.27,.06,t); c=mix(c,vec3(.20,.30,.92)*.75,low*smoothstep(.15,.9,q)*.85);
          float dark=smoothstep(.6,.0,q)*smoothstep(.30,.10,t); c=mix(c,vec3(.62,.27,.08),dark*.75);
          lay(o,c,body*mix(1.,.60,max(low,dark))*min(1.,uFlame*1.6));
        }
        // smoke after it is put out
        if(uOut<7.){
          float y=p.y-TOP-.03, rise=uOut*.13, s=smoothstep(rise,rise-.10,y)*step(0.,y);
          float x=p.x-wx-(noise(vec2(y*7.-uTime*.9,4.))-.5)*.16*min(y*3.2,1.)-(noise(vec2(y*19.-uTime*1.7,7.))-.5)*.035*min(y*4.,1.), w=.0028+y*.040;
          float a=(exp(-x*x/(w*w))*.5+exp(-(x-w*.9*sin(y*22.-uTime*1.2))*(x-w*.9*sin(y*22.-uTime*1.2))/(w*w*.12))*.35)*s*smoothstep(0.,.25,uOut)*smoothstep(6.5,2.5,uOut)*exp(-y*3.2);
          o.rgb+=vec3(.62,.58,.60)*a*.55; o.a=max(o.a,a*.5);
        }
        gl_FragColor=vec4(o.rgb,min(o.a,1.))*uCandle;
      }` }));
  candle.frustumCulled = false; candle.renderOrder = 20; candle.visible = false; scene.add(candle);

  /* ---------- layout ---------- */
  const base = { s: 1, x: 0, y: 0 }, home = { s: 1, x: 0, y: 0 }, zoom = { z: 1, x: 0, y: 0 };
  let W = 1, H = 1, visW = 1, visH = 1;
  const toWorld = (x, y) => [(x / W - .5) * visW, -(y / H - .5) * visH];
  let slotNow = null;
  function resize(slot) { slotNow = slot; fit(innerWidth, innerHeight, slot, ratio); }
  function fit(w, h, slot, ratio) {
    W = w; H = h; U.uAspect.value = W / H;
    renderer.setPixelRatio(ratio); renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix();
    visH = 2 * Math.tan(FOV * Math.PI / 360) * CAM; visW = visH * W / H;
    U.uPx.value = H * ratio * 1.2;
    const sw = slot.width / W * visW, sh = slot.height / H * visH;
    const foot = slot.height < 300 ? -3 : FRAME.foot;  // on a short screen the hill runs on behind the buttons
    const s = home.s = Math.min(sh / (FRAME.top - foot), sw / (FRAME.half * 2), 1.5);
    const [x, y] = toWorld(slot.left + slot.width / 2, slot.top + slot.height / 2);
    home.x = x; home.y = y - (FRAME.top + foot) / 2 * s; U.uHalf.value.set(visW / 2, visH / 2);
    place();
    aurora.position.set(0, visH * .32, -3); aurora.scale.set(visW * 1.6, visH * .78, 1);
  }
  function place() {
    Object.assign(base, home); U.uZoom.value = zoom.z;
    U.uScale.value = base.s * zoom.z; U.uAt.value.set(base.x * zoom.z + zoom.x, base.y * zoom.z + zoom.y, 0);
  }
  /* Settle the gold dust around a rectangle given in screen pixels */
  function garland(r) {
    const [x0, y0] = toWorld(r.left, r.top), [x1, y1] = toWorld(r.right, r.bottom), w = x1 - x0, h = y0 - y1, total = 2 * (w + h);
    for (let i = 0; i < N; i++) {
      const a = around[i]; let d = a[0] * total, x, y;
      if (d < w) { x = x0 + d; y = y0; } else if ((d -= w) < h) { x = x1; y = y0 - d; } else if ((d -= h) < w) { x = x1 - d; y = y1; } else { x = x0; y = y1 + d - w; }
      frame[i * 3] = x + a[1]; frame[i * 3 + 1] = y + a[2]; frame[i * 3 + 2] = a[3];
    }
    geo.attributes.aFrame.needsUpdate = true;
  }

  /* ---------- input ---------- */
  const ptr = { x: 99, y: 99, on: 0 };
  let spinV = 0, scrollTo = 0, night = -1;
  const api = {
    U, resize, garland, reduced, renderer,
    point(x, y, on) { if (on) [ptr.x, ptr.y] = toWorld(x, y); if (on && U.uPtr.value.x > 50) { U.uPtr.value.x = ptr.x; U.uPtr.value.y = ptr.y; } ptr.on = on ? 1 : 0; },
    burst(x, y) { if (reduced()) return; const [a, b] = toWorld(x, y); U.uBurst.value.set(a, b, 0); },
    spin(v) { spinV = clamp(spinV + v, -6, 6); },
    scroll(y, v) { scrollTo = y / H * 2.2; U.uVel.value += (clamp(v / 40, -1, 1) - U.uVel.value) * .3; },
    zoom, toWorld,
    /* The numbers on the loading screen, moved by app.js and then taken away */
    years() { return window.makeYears(T, scene, U, visW, visH, small); },
    hold: false,                                       // true while a new wish is being shown: the lanterns stop drifting
    lanterns: balls.length - 1,                         // how many can carry a name
    secret,
    /* Names for the lanterns, newest first */
    names(list) { const spread = balls.map((_, i) => i * 7 % balls.length).filter(i => i !== secret); balls.forEach((b, i) => { const n = list[spread.indexOf(i)] || ''; if ((b.lit?.name || '') !== n) label(b, n); }); },
    nameAt(i) { return balls[i]?.lit?.name || ''; },
    /* Light the lantern that is nearest the reader. Returns it with the zoom that brings it to the middle. */
    lightUp(name, z = 3.6) {
      let i = -1, top = -9;
      balls.forEach((b, k) => { if (!b.w || k === secret) return; const v = b.w[2] / U.uScale.value - Math.abs(b.p[1] - .6) * .7 - (b.lit ? .5 : 0); if (v > top) { top = v; i = k; } });
      if (i < 0) i = 0;
      const b = balls[i], a = U.uSpin.value, s = base.s * z;
      label(b, name); b.uOn.value = 0; b.grow = 1; b.front = 0;
      return { i, b, on: b.uOn, x: -base.x * z - (b.p[0] * Math.cos(a) + b.p[2] * Math.sin(a)) * s, y: -base.y * z - b.p[1] * s, z };
    },
    /* Zoom to z, keeping the point that was under (x0, y0) under the finger at (x, y) */
    pinch(from, x0, y0, z, x, y) {
      const [ax, ay] = toWorld(x0, y0), [bx, by] = toWorld(x, y), lx = base.s * 3 * z, ly = base.s * 4 * z;
      zoom.z = clamp(z, .85, 3.6);
      zoom.x = bx - (ax - from.x) / from.z * zoom.z; zoom.y = by - (ay - from.y) / from.z * zoom.z;
      zoom.x = clamp(zoom.x, -lx - base.x * zoom.z, lx - base.x * zoom.z); zoom.y = clamp(zoom.y, -ly - base.y * zoom.z, ly - base.y * zoom.z);
    },
    /* The lantern nearest to a tap, or -1 */
    pick(x, y) {
      const [px, py] = toWorld(x, y), reach = Math.max(28 / H * visH, 0); let best = -1, d = 9;
      balls.forEach((b, i) => {
        if (!b.w) return;
        const k = CAM / (CAM - b.w[2]), l = Math.hypot(b.w[0] * k - px, b.w[1] * k - py);
        if (l < Math.max(reach, b.size * U.uScale.value * 1.3) && l < d) { d = l; best = i; }
      });
      return best;
    },
    ring(i, push) { balls[i].hit = { t: 0, a: push || .8 }; rung = balls[i]; },
    shake() { for (const b of balls) b.hit = { t: 0, a: Math.random() * 1.2 - .6 }; },
    inkAt(x, y) {
      const [wx, wy] = toWorld(x, y), d = inkLast ? Math.hypot(wx - inkLast[0], wy - inkLast[1]) : 0, n = inkLast ? Math.ceil(d / .011) : 8;
      U.uBlow.value = 0; ink.visible = true;
      for (let i = 1; i <= Math.min(n, 400); i++) {
        const u = i / n, k = inkN++ % INK, g = Math.random() * 6.2832, q = Math.pow(Math.random(), 2) * .1;
        const ex = inkLast ? inkLast[0] + (wx - inkLast[0]) * u : wx, ey = inkLast ? inkLast[1] + (wy - inkLast[1]) * u : wy;
        inkTo.set([ex + Math.cos(g) * q, ey + Math.sin(g) * q, (Math.random() - .5) * .2], k * 3);
        const f = Math.random() * 6.2832, r = 1 + Math.random() * 2.4;
        inkFrom.set([ex + Math.cos(f) * r, ey + Math.sin(f) * r, Math.random() * 2], k * 3);
        inkBorn.set([clock, Math.random()], k * 2);
      }
      inkLast = [wx, wy];
      for (const a of ['position', 'aFrom', 'aBorn']) inkGeo.attributes[a].needsUpdate = true;
    },
    inkUp() { inkLast = null; },
    inkGone() { inkBorn.fill(-1); inkGeo.attributes.aBorn.needsUpdate = true; ink.visible = false; inkN = 0; U.uBlow.value = 0; },
    get inked() { return inkN; },
    /* Send up a firework. With no place given, it opens somewhere above the middle of the screen. */
    firework(x = (Math.random() - .5) * visW * .8, y = visH * (.1 + Math.random() * .3), size = 1.5 + Math.random() * .9, hue = Math.floor(Math.random() * HUES.length)) {
      if (reduced()) return;
      const i = shellN++ % SHELLS; shells[i].set(x, y, -1.5, 0); shellHue[i].set(...HUES[hue], size * Math.min(1, visW / 9 + .35)); fire.visible = true;
    },
    get crossAt() { return [U.uAt.value.x, U.uAt.value.y + CROSS.beam * U.uScale.value]; },
    /* Draw the cross and the hill by themselves at w by h pixels, inside `slot`, and hand the canvas to `use`. The screen never shows it. */
    portrait(w, h, slot, use) {
      const want = { uTree: 1, uShow: 1, uLit: 1, uFrame: 0, uNight: 1, uScroll: 0, uVel: 0, uSpin: .4, uFlash: 0, uCandle: 0, uStar: Math.max(.45, U.uStar.value) };
      const kept = {}, z = { ...zoom }, spun = spinV, to = scrollTo, light = api.light, burst = U.uBurst.value.z, on = U.uPtr.value.z;
      for (const k in want) { kept[k] = U[k].value; U[k].value = want[k]; }
      Object.assign(zoom, { z: 1, x: 0, y: 0 }); spinV = scrollTo = 0; plain = api.light = true; U.uBurst.value.z = 9; U.uPtr.value.z = 0;
      try { fit(w, h, slot, 1); render(0); use(canvas); }
      finally {
        for (const k in want) U[k].value = kept[k];
        Object.assign(zoom, z); spinV = spun; scrollTo = to; plain = false; api.light = light; U.uBurst.value.z = burst; U.uPtr.value.z = on;
        resize(slotNow); render(0);
      }
    },
    light: false,                                      // true while the wish form is open: draw every other frame
    render,
  };

  /* ---------- drawing ---------- */
  const v = new T.Vector3();
  let slow = 0, frames = 0, share = 1;
  function render(dt) {
    dt = Math.min(dt, .05);
    const still = reduced();
    if (!still) { U.uTime.value += dt; if (!api.hold) U.uSpin.value += (.045 + spinV) * dt; }
    else if (!api.hold) U.uSpin.value += spinV * dt;   // with reduced motion the lanterns move only when a finger moves them
    spinV *= Math.exp(-dt * 1.7);
    U.uScroll.value += (scrollTo - U.uScroll.value) * (1 - Math.exp(-dt * 6));
    U.uVel.value *= Math.exp(-dt * 2.5);
    U.uBurst.value.z += dt; place();
    clock += dt; ink.material.uniforms.uClock.value = clock;
    if (fire.visible) { let on = false; for (const q of shells) { q.w += dt; if (q.w < 2.7) on = true; } fire.visible = on; }
    const p = U.uPtr.value, e = 1 - Math.exp(-dt * 9);
    p.x += (ptr.x - p.x) * e; p.y += (ptr.y - p.y) * e; p.z += (ptr.on - p.z) * (1 - Math.exp(-dt * 5));
    U.uOut.value += dt; candle.visible = U.uCandle.value > .002;
    if (night !== U.uNight.value) { night = U.uNight.value; renderer.toneMappingExposure = 1.1 - night * .2; key.intensity = 2.4 - night * 1.5; }

    const t = U.uTime.value, wT = U.uTree.value, s = U.uScale.value, at = U.uAt.value, show = U.uShow.value, c = Math.cos(U.uSpin.value), n = Math.sin(U.uSpin.value);
    const there = wT * show > .002;
    path.visible = there && U.uPath.value > .001; aurora.visible = there && U.uAurora.value > .001;
    land.visible = hill.visible = cross.visible = halo.visible = there;
    for (const b of balls) b.m.visible = there;
    if (there) {
      balls.forEach(b => {
        v.set(b.p[0] * c + b.p[2] * n, b.p[1] + (still || api.hold ? 0 : Math.sin(t * .42 + b.s * 40) * .13), b.p[2] * c - b.p[0] * n).multiplyScalar(s).add(at);
        const dx = v.x - p.x, dy = v.y - p.y, l = Math.hypot(dx, dy) + 1e-3, k = Math.max(0, 1 - l / 1.4) * p.z;
        v.x += dx / l * k * .2; v.y += dy / l * k * .1;
        let sw = (still ? 0 : Math.sin(t * .7 + b.s * 20) * .05) - spinV * .06 + dx / l * k * .3;
        if (b.hit) { b.hit.t += dt; sw += Math.sin(b.hit.t * 6) * b.hit.a * .5 * Math.exp(-b.hit.t * 1.5); if (b.hit.t > 4) b.hit = null; }
        b.w = [v.x, v.y, v.z];
        v.z += (b.front || 0) * s;
        const far = clamp(.86 + b.p[2] * c * .03, .7, 1), grown = Math.max(1e-4, b.size * s * far * (b.lit ? 1.25 : 1) * (b.grow || 1) * step(wT * show, b.s * .4, b.s * .4 + .6));
        b.m.position.copy(v); b.m.rotation.z = sw; b.m.scale.setScalar(grown);
        if (b.lit && plain) { b.m.material.uniforms.uName.value = blank; } else if (b.lit) b.uName.value = b.lit.map;
      });
      const g = step(wT, 0, .8);
      cross.position.set(at.x, at.y - (1 - g) * 2.2 * s, 0); cross.scale.setScalar(Math.max(1e-4, s)); cross.userData.wood.opacity = g * show; cross.rotation.y = -.20 + clamp(spinV, -3, 3) * .05;
      halo.position.set(at.x, at.y + CROSS.beam * s, -1.2 * s); halo.scale.setScalar((9 + 3 * U.uStar.value) * s);
      behind.position.set(at.x + 1.6 * s, at.y + (CROSS.beam + 1.4) * s, -2.2 * s); behind.intensity = (2.6 + 2.4 * U.uStar.value + U.uFlash.value * 2) * U.uLit.value;
    }
    const h = rung?.hit;
    glint.visible = !!(there && h && h.t < .9);
    if (glint.visible) { glint.position.set(rung.w[0] - rung.size * s * .3, rung.w[1] + rung.size * s * .35, rung.w[2] + rung.size * s * 1.1); glint.scale.setScalar(rung.size * s * (6 + h.t * 3)); glint.rotation.z = h.t * .5; glint.material.uniforms.uK.value = Math.sin(Math.min(1, h.t / .9) * Math.PI); }
    lights.visible = there;
    renderer.render(scene, camera);
    if (++frames > 45 && !api.light && (share > .4 || ratio > 2)) {
      slow = slow * .95 + dt * .05;
      if (slow > .028) {
        if (share > .4) { share -= .2; geo.setDrawRange(0, Math.round(N * share)); }
        else { ratio = 2; renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); U.uPx.value = H * ratio * 1.2; }
        slow = 0; frames = 0;
      }
    }
  }
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  return api;
};
