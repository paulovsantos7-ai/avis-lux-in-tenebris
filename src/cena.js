// A mata à noite. Uma variável manda em tudo: `aurora` (0 = trevas, 1 = manhã). A luz do visitante é uma fonte real da cena.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { Robin } from './robin.js';
const V = THREE.Vector3, C = c => new THREE.Color(c), lim = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, suave = (a, b, x) => { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const RUIDO = `float h2(vec2 p){ivec2 i=ivec2(floor(p*8.+.5));uint n=uint(i.x)*1597334677u^uint(i.y)*3812015801u;n=(n^(n>>15))*2246822519u;n^=n>>13;return float(n&65535u)/65535.;}
float rn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return rn(p)*.5+rn(p*2.03+7.)*.28+rn(p*4.1+3.)*.15;}`;

export async function criarCena(tela, progresso) {
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const r = new THREE.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: 'high-performance' });
  r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .05, 200), U = { t: { value: 0 }, aurora: { value: 0 }, luz: { value: new V(0, 0, 1) }, forca: { value: 0 }, contra: { value: C('#8fb0ff') }, nevoa: { value: C('#070b14') }, brasa: { value: C('#ffb15e') }, px: { value: 1 }, vento: { value: 0 }, fase: { value: 0 } };
  const mats = [];
  // material do NATURA: físico, com contraluz nas bordas e penas de normal suavizada
  const toon = (p, contra = .1, pena = false) => { const m = new THREE.MeshStandardMaterial({ roughness: .82, metalness: 0, ...p }); mats.push([m, m.envMapIntensity]); m.onBeforeCompile = s => { s.uniforms.uContra = U.contra;
    s.fragmentShader = 'uniform vec3 uContra;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `float fr = pow(1. - saturate(abs(dot(normalize(vViewPosition), normal))), 3.2), ls = dot(normal, directionalLights[0].direction);\noutgoingLight += uContra * diffuseColor.rgb * fr * ${(contra * 4).toFixed(2)} * (.35 * smoothstep(-.4, .8, normal.y) + 1.05 * smoothstep(-.35, .75, ls));\n#include <opaque_fragment>`);
    if (pena) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(mix(normal, vec3(0., .55, .83), .22));'); }; m.customProgramCacheKey = () => contra + '|' + pena; return m; };

  const base = 'assets/', tl = new THREE.TextureLoader(), gl = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  let feitos = 0; const conta = p => p.then(v => { progresso?.(++feitos / 5); return v; }), tex = n => conta(tl.loadAsync(base + n)).then(t => { t.colorSpace = THREE.SRGBColorSpace; return t; });
  const pRobin = conta(gl.loadAsync(base + 'robin.glb')), [tCeu, tMata, gG, gN] = await Promise.all([tex('ceu-tarde.webp'), tex('mata.webp'), conta(gl.loadAsync(base + 'galho.glb')), conta(gl.loadAsync(base + 'ninho.glb'))]);
  tCeu.wrapS = THREE.RepeatWrapping; tCeu.generateMipmaps = false; tCeu.minFilter = THREE.LinearFilter;
  { const g = new THREE.PMREMGenerator(r), e = tCeu.clone(); e.mapping = THREE.EquirectangularReflectionMapping; e.needsUpdate = true; cena.environment = g.fromEquirectangular(e).texture; g.dispose(); }

  // céu: noite com estrelas que se dissolve no céu fotográfico
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(90, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { ...U, mapa: { value: tCeu } }, vertexShader: 'varying vec3 q0;void main(){q0=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D mapa;uniform float t,aurora;varying vec3 q0;${RUIDO}
    void main(){ float th=atan(q0.x,-q0.z); vec2 u=vec2(.5+th/1.92,min(1.6,q0.y/length(q0.xz)*.84+.29)); vec3 noite=mix(vec3(.046,.060,.132),vec3(.014,.019,.056),smoothstep(.2,.95,u.y)); vec2 g=u*vec2(210.,88.),c=floor(g),f=fract(g)-.5; float k=h2(c),b=h2(c+9.1);
    vec2 o=(vec2(b,h2(c+3.7))-.5)*.6; noite+=vec3(.75,.85,1.)*step(.955,k)*smoothstep(.09,.0,length(f-o))*(.35+.65*sin(t*(.6+b*2.)+k*90.)*.5+.3)*smoothstep(.3,.62,u.y);
    noite+=vec3(.026,.032,.056)*fbm(normalize(q0).xz*4.+q0.y*.03+t*.006); vec3 dia=textureLod(mapa,vec2(.71+th/6.28319,.05+clamp(u.y,0.,1.15)*.8),0.).rgb; float h=smoothstep(.75,.2,u.y);
    vec3 alva=mix(vec3(.20,.40,.48),vec3(.92,.74,.47),h*h*.72); float a=smoothstep(.02,.55,aurora),d=smoothstep(.5,1.,aurora); dia=pow(dia,vec3(.82))*mix(vec3(1.12,1.02,.86),vec3(.90,1.02,1.08),smoothstep(.2,.9,u.y))+vec3(.24,.19,.11)*h; vec3 q=mix(mix(noite,alva*.82,a),dia,d);
    q+=vec3(1.,.74,.42)*pow(max(0.,1.-length((u-vec2(.62,.24+aurora*.1))*vec2(2.4,1.8))),3.)*(a*.75+d*.2); gl_FragColor=vec4(q,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }));
  ceu.frustumCulled = false; ceu.renderOrder = -10; cena.add(ceu);

  // mata em planos: silhuetas do atlas de árvores, cada fileira mais tomada pela névoa
  let semente = 9; const rnd = () => (semente = semente * 16807 % 2147483647) / 2147483647; rnd();
  const plano = (mapa, w, h, prof, extra = {}) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...U, mapa: { value: mapa }, prof: { value: prof }, foco: { value: extra.foco ?? 0 } }, vertexShader: `varying vec2 u;varying vec3 w;uniform float t,prof,vento,fase;void main(){u=uv;${extra.inst ? 'vec3 c=instanceMatrix[3].xyz;vec2 v=normalize(cameraPosition.xz-c.xz);vec4 p=vec4(c+vec3(v.y,0.,-v.x)*position.x*length(instanceMatrix[0].xyz)+vec3(0.,position.y*length(instanceMatrix[1].xyz),0.),1.);' : 'vec4 p=modelMatrix*vec4(position,1.);'}p.x+=(sin(t*.5+p.x*.7)*.035+sin(fase+p.x*.35+p.z*.3)*vento*.16)*uv.y*uv.y*(1.+prof*1.4);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `uniform sampler2D mapa;uniform float aurora,prof,forca,foco;uniform vec3 nevoa,luz,brasa;varying vec2 u;varying vec3 w;
    void main(){vec4 q=texture2D(mapa,u);if(q.a<.02)discard;vec3 noite=vec3(.015,.020,.045),dia=pow(q.rgb,vec3(.8))*vec3(.98,1.12,.86);vec3 c=mix(noite,dia,smoothstep(.08,.85,aurora));float d=length((w-luz)*vec3(1.,1.,.55));c+=q.rgb*brasa*forca*1.1/(1.+d*d*2.2);c=mix(c,nevoa,prof*mix(.8,.7,aurora));gl_FragColor=vec4(c,q.a*smoothstep(1.4,4.5,length(w.xz-cameraPosition.xz)));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
  [[-34, .92, 92, 9], [-24, .74, 66, 9.5], [-15, .5, 34, 9]].forEach(([z, prof, n, alt], k) => { const porTipo = [[], [], [], []]; for (let i = 0; i < n; i++) porTipo[Math.floor(rnd() * 3.4)].push(i);
    porTipo.forEach((l, tipo) => { if (!l.length) return; const g = new THREE.PlaneGeometry(1, 1), uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setX(i, (uv.getX(i) * .98 + .01 + tipo) / 4); const im = new THREE.InstancedMesh(g, plano(tMata, 1, 1, prof, { inst: true }), l.length), o = new THREE.Object3D();
      l.forEach((i, j) => { const h = alt * (.75 + rnd() * .75) * (tipo === 3 ? .45 : 1), rr = -z - rnd() * 2; let th = (i / n - .5) * Math.PI * 2 + (rnd() - .5) * 3 / rr; if (k === 2 && Math.abs(th) < .3) th += .43 * Math.sign(th || 1); o.position.set(Math.sin(th) * rr, h / 2 - 4.6, -Math.cos(th) * rr); o.rotation.y = -th; o.scale.set(h, h, 1); o.updateMatrix(); im.setMatrixAt(j, o.matrix); }); im.frustumCulled = false; im.renderOrder = -8 + k; cena.add(im); }); });

  // névoa volumétrica aproximada: véus de ruído que a luz do visitante acende
  const veus = new THREE.Group(); cena.add(veus); // os distantes cercam a clareira; os próximos giram com o olhar
  for (const [z, y, w, h, a, o] of [[-28, -1, 0, 15, .85, -7], [-19, -2, 0, 11, .7, -6], [-9, -2.1, 40, 8, .55, -4], [-2.2, -1.5, 16, 5, .4, -2]]) { const m = new THREE.Mesh(w ? new THREE.PlaneGeometry(w, h) : new THREE.CylinderGeometry(-z, -z, h, 48, 1, true), new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, uniforms: { ...U, a: { value: a }, z: { value: z } }, vertexShader: 'varying vec2 u;varying vec3 w;void main(){u=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `uniform float t,a,z,forca,aurora;uniform vec3 nevoa,luz,brasa;varying vec2 u;varying vec3 w;${RUIDO}
    void main(){float n=fbm(vec2(w.x*.16+w.z*.05,w.y*.34+w.z*.15)+vec2(t*.022+z,t*.008));float b=smoothstep(0.,.3,u.y)*smoothstep(1.,.35,u.y)${w ? '*smoothstep(0.,.15,u.x)*smoothstep(1.,.85,u.x)' : ''};float d=length((w-luz)*vec3(1.,1.,.32));vec3 c=nevoa*(1.25+n)+brasa*forca*.42*n/(1.+d*d*.9);gl_FragColor=vec4(c,b*a*smoothstep(.12,.72,n)*mix(1.,.75,aurora)${w ? '' : '*smoothstep(1.,7.,length(w.xz-cameraPosition.xz))'});\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); m.position.set(0, y, z); m.renderOrder = o; if (w) veus.add(m); else { m.position.z = 0; cena.add(m); } }

  { const m = new THREE.Mesh(new THREE.CircleGeometry(30, 48), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `uniform float t,forca,aurora;uniform vec3 nevoa,luz,brasa;varying vec3 w;${RUIDO}
    void main(){float r=length(w.xz-cameraPosition.xz),n=fbm(w.xz*.42+vec2(t*.035,t*.02)),k=fbm(w.xz*1.3-t*.03);float d=length((w-luz)*vec3(1.,.45,1.));vec3 c=nevoa*mix(.35,1.75,smoothstep(.2,.7,n*.7+k*.35))+brasa*forca*.3*k/(1.+d*d*.35);gl_FragColor=vec4(c,smoothstep(30.,12.,r)*.9);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); m.rotation.x = -Math.PI / 2; m.position.y = -4.5; m.renderOrder = -9; m.onBeforeRender = () => { m.position.x = cam.position.x; m.position.z = cam.position.z; }; cena.add(m); }

  // galho e poleiros medidos na própria casca
  const galho = gG.scene; galho.position.set(1.05, 0, 0); galho.scale.set(9.4, 7.2, 7.2); galho.rotation.set(0, Math.PI + .1, .05); galho.traverse(m => { if (m.isMesh) { const v = m.material; m.material = toon({ map: v.map, normalMap: v.normalMap, roughness: .95, side: THREE.DoubleSide, envMapIntensity: .9 }, .14); m.castShadow = m.receiveShadow = true; } }); cena.add(galho); galho.updateMatrixWorld(true);
  const raio = new THREE.Raycaster(), topo = (x, z = 0) => { let m = -9; for (const d of [-.09, 0, .09]) { raio.set(new V(x + d, 50, z), new V(0, -1, 0)); m = Math.max(m, raio.intersectObject(galho, true)[0]?.point.y ?? -9); } return m; };
  galho.position.y -= topo(0); galho.updateMatrixWorld(true);
  const casca = x => { const y = topo(x); return y > -1 ? new V(x, y + .015, 0) : null; }, poleiros = [-.62, 0, .95, 1.7].map(casca).filter(Boolean);

  const lar = new V(-13.5, .35, 13.5), ninho = gN.scene; { const g = galho.clone(); g.position.copy(galho.position).add(lar).add(new V(.1, -.2, 0)); cena.add(g); g.updateMatrixWorld(true); const m = toon({ color: '#8d7350', roughness: .96, side: THREE.DoubleSide, envMapIntensity: .8 }, .16);
    ninho.traverse(o => { if (o.isMesh) { o.material = m; o.frustumCulled = false; } }); ninho.scale.multiplyScalar(1.02); ninho.position.copy(lar).add(new V(0, .1, 0)); cena.add(ninho); const cx = new THREE.Box3().setFromObject(ninho); ninho.position.y += lar.y - .1 - cx.min.y; ninho.userData.g = g; }
  const berco = lar.clone().add(new V(0, .1, 0));

  // luzes: lua/sol (com sombra), céu, a luz do visitante e as quatro brasas
  const astro = new THREE.DirectionalLight('#9db8ff', .6); astro.castShadow = true; astro.shadow.mapSize.set(1024, 1024); Object.assign(astro.shadow.camera, { left: -2.6, right: 2.6, top: 2.4, bottom: -1.6, near: 1, far: 16 }); astro.shadow.bias = -.0006; astro.shadow.normalBias = .02; cena.add(astro, astro.target);
  const hemi = new THREE.HemisphereLight('#6f8cd8', '#0a0f0c', .1), vela = new THREE.PointLight('#ffb669', 0, 4.6, 1.9), brasaL = new THREE.PointLight('#ff9a4a', 0, 6, 1.6); cena.add(hemi, vela, brasaL);
  const clarao = cor => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.07, 'rgba(255,240,205,.95)'); g.addColorStop(.16, 'rgba(255,186,100,.36)'); g.addColorStop(.45, 'rgba(255,140,60,.08)'); g.addColorStop(1, 'rgba(255,120,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const x2 = new THREE.CanvasTexture(c); x2.colorSpace = THREE.SRGBColorSpace; return x2; }, tC = clarao();
  const brilho = s => { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: tC, toneMapped: false, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); o.scale.setScalar(s); o.renderOrder = 8; o.userData.s = s; cena.add(o); return o; };
  const lume = brilho(.62), guia = brilho(.36), brasas = [0, 1, 2, 3].map(() => { const b = brilho(.3); b.userData.k = 0; return b; });

  // poeira e pólen: só existem onde há luz
  { const n = 700, p = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { p.set([(rnd() - .5) * 13, (rnd() - .4) * 4.4, (rnd() - .5) * 13], i * 3); s[i] = rnd(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 1));
    const o = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U, vertexShader: `attribute float s;uniform float t,forca,aurora,px,vento,fase;uniform vec3 luz;varying float b;void main(){vec3 p=position;p.x+=sin(t*.17+s*40.)*.5+sin(fase*.6+s*30.)*vento*.35;p.y+=mod(t*(.02+s*.035)+s*4.,4.4)-2.2;p.z+=cos(t*.13+s*70.)*.4;p.xz=mod(p.xz-cameraPosition.xz+6.5,13.)-6.5+cameraPosition.xz;vec3 d=p-luz;float l=length(d);p+=normalize(d)*.16*exp(-l*2.4);b=forca*1.1/(1.+l*l*5.)+aurora*.16+.012*step(.9,s)*(1.+sin(t*1.3+s*200.));vec4 v=viewMatrix*vec4(p,1.);gl_PointSize=(1.6+s*3.4)*px*3.6/-v.z;gl_Position=projectionMatrix*v;}`, fragmentShader: 'varying float b;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.76,.45)*b*smoothstep(.5,.05,d),1.);}' })); o.frustumCulled = false; o.renderOrder = 7; cena.add(o); }

  const robin = new Robin(cena, toon); await robin.carregar(base, pRobin);
  robin.modelo.traverse(o => { if (o.isMesh && o.material.name === '' && !mats.some(m => m[0] === o.material)) mats.push([o.material, o.material.envMapIntensity]); }); robin.brilhos.forEach(b => b.material.transparent = true);

  // câmera: tomadas interpoladas por mola crítica, com respiração e paralaxe
  const T = { pos: new V(0, .5, 5), alvo: new V(0, .4, 0), fov: 30 }, at = { pos: new V(.5, .75, 6.6), alvo: new V(0, .5, 0), fov: 30 }, vel = { pos: new V(), alvo: new V(), fov: 0 }; let rapidez = 1.3, desloca = new THREE.Vector2(), deslocaAt = new THREE.Vector2(), par = new THREE.Vector2();
  const mola = (a, v, b, w, dt) => { const x = Math.exp(-w * dt), d = a.clone().sub(b), k = v.clone().addScaledVector(d, w).multiplyScalar(dt); v.sub(k.clone().multiplyScalar(w)).multiplyScalar(x); a.copy(b).add(d.add(k).multiplyScalar(x)); };
  let W = 1, H = 1, dpr = Math.min(devicePixelRatio || 1, 1.75), lento = 0;
  const medir = () => { W = innerWidth; H = innerHeight; r.setPixelRatio(dpr); r.setSize(W, H, false); cam.aspect = W / H; U.px.value = dpr; }; medir(); addEventListener('resize', medir);

  const O = { y: 0, p: 0, z: 1, vy: 0, vp: 0, mao: false, livre: 99, volta: false, sugere: 0, segue: 0, ys: 0 }, seg = new V(), frente = new V(0, 0, 1), dir2 = new V(1, 0, 0), ancora = new V(); let yawCam = 0;
  const M = { lar, berco, O, frente, cena, cam, robin, U, poleiros, casca, brasas, guia, vela, lume, calmo, p: 0, fauna: {}, luzAlvo: new V(.9, .5, .7), luzPos: new V(2.4, .9, .7), luzVel: 0, forcaAlvo: 0, auroraAlvo: 0, aurora: 0, revela: 0,
    rajada: x => M.voando ? .45 : M.mudo ? 0 : Math.max(0, Math.sin(U.t.value * .37 + x * .2)) ** 3, naTela(p) { const q = p.clone().project(cam); return { x: (q.x * .5 + .5) * W, y: (.5 - q.y * .5) * H }; },
    // ponto do cursor num plano logo à frente do Robin
    noMundo(x, y, z = .62) { const d = new V(x / W * 2 - 1, 1 - y / H * 2, .5).unproject(cam).sub(cam.position).normalize(), n = frente, k = (z + ancora.dot(n) - cam.position.dot(n)) / Math.min(-.2, d.dot(n)); return cam.position.clone().addScaledVector(d, lim(k, .5, 14)); },
    // deslocamento visto da câmera: direita, cima, na direção de quem olha
    ao(c, x, y, z = 0) { return c.clone().addScaledVector(dir2, x).add(new V(0, y, 0)).addScaledVector(frente, z); }, get yaw() { return yawCam; }, porUnidade: d => H / (2 * Math.tan(cam.fov * Math.PI / 360) * d),
    girar(dx, dy) { O.vy = -dx / Math.min(W, 1100) * 2.9 / .016 * .28 + O.vy * .65; O.vp = dy / H * 2 / .016 * .35 + O.vp * .65; O.y -= dx / Math.min(W, 1100) * 2.9; O.p += dy / H * 2; O.livre = 0; O.volta = false; }, aproximar(k) { O.z = lim(O.z * k, .5, 1.55); O.livre = 0; O.volta = false; }, reconciliar() { O.volta = true; },
    noVidro: (x = .5, y = .5, dist = 1.15) => { const d = new V(x * 2 - 1, 1 - y * 2, .5).unproject(cam).sub(cam.position).normalize(); return cam.position.clone().addScaledVector(d, dist); },
    tomada(pos, alvo, fov = 30, w = 1.3, corta = false) { T.pos.set(...pos); T.alvo.set(...alvo); T.fov = fov; rapidez = w; if (corta) { at.pos.copy(T.pos); at.alvo.copy(T.alvo); at.fov = fov; } }, desviar(x, y) { desloca.set(x, y); }, cursor(x, y) { par.set(x, y); },
    passo(dt, destino, foco) { const t = U.t.value += dt; M.aurora += lim(M.auroraAlvo - M.aurora, -dt * .4, dt * (M.auroraAlvo > .8 ? .13 : .1)); const a = M.aurora, d = suave(.42, 1, a), e = suave(0, .5, a); U.aurora.value = a;
      { M.calado = mix(M.calado ?? 0, M.mudo ? 1 : 0, 1 - Math.exp(-dt * 1.6)); const alvo = M.rajada(0) * .55 * (1 - M.calado) + (robin.estado === 'FLIGHT' ? .8 : 0) + Math.min(.7, Math.abs(O.vy) * .3) + (M.sopro ?? 0); U.vento.value += (alvo - U.vento.value) * (1 - Math.exp(-dt * 1.3)); U.fase.value += dt * (.9 + U.vento.value * 1.6); M.sopro = Math.max(0, (M.sopro ?? 0) - dt * .6); }
      const antes = M.luzPos.clone(); M.luzPos.lerp(M.luzAlvo, 1 - Math.exp(-dt * 9)); M.luzVel = mix(M.luzVel, antes.distanceTo(M.luzPos) / Math.max(dt, .001), .2); U.luz.value.copy(M.luzPos); const treme = 1 + Math.sin(t * 11) * .03 + Math.sin(t * 6.3 + 1) * .045; U.forca.value += (M.forcaAlvo * mix(1, .3, d) - U.forca.value) * (1 - Math.exp(-dt * 3)); const f = U.forca.value * treme;
      const junto = lim(M.luzPos.distanceTo(robin.centro) / 1.15, 0, 1); vela.position.copy(M.luzPos); vela.position.z += (1 - junto) * .7; vela.intensity = f * mix(1.5, 3.2, junto); lume.position.copy(M.luzPos); lume.material.opacity = Math.max(d * .85, Math.min(1, f)); lume.scale.setScalar(.62 * treme);
      let soma = 0; const c = robin.centro; brasas.forEach((b, i) => { const k = b.userData.k = mix(b.userData.k, b.userData.aceso ? 1 : 0, 1 - Math.exp(-dt * 1.4)); soma += k; const g = t * (.24 + i * .05) + i * 1.571, raioB = .95 + .12 * Math.sin(t * .5 + i); const q = new V(c.x + Math.cos(g) * raioB, c.y + .32 + Math.sin(t * .6 + i * 2) * .22, c.z + Math.sin(g) * .75 - .1); b.position.lerp(q, 1 - Math.exp(-dt * (k > .9 ? 3 : 1.6))); b.material.opacity = k * .9 * mix(1, .45, d) * (1 - .92 * M.calado); }); brasaL.position.set(c.x - .7, c.y + .75, .9); brasaL.intensity = soma * .34 * (1 - d * .6);
      astro.color.set('#a3b9f5').lerp(C('#ffdcae'), e).lerp(C('#fff1dc'), d * .85); astro.intensity = mix(mix(.75 + M.revela * .5, 2.3, e), 3.1, d); const ps = new V(1.9, 3.2, -4.2).lerp(new V(3.2, 3.1, 3.2), Math.max(d, e * .35)); astro.position.copy(ps).add(astro.target.position.set(.4 + (M.longe ? robin.pos.x : 0), M.longe ? robin.pos.y : .2, M.longe ? robin.pos.z : 0)); astro.target.updateMatrixWorld();
      hemi.color.set('#7892e6').lerp(C('#bfe0dc'), e).lerp(C('#f2f4ee'), d); hemi.groundColor.set('#141b33').lerp(C('#54614c'), e).lerp(C('#a3977c'), d); hemi.intensity = mix(mix(.55 + M.revela * .3, 1.25, e), 1.7, d); for (const [m, k] of mats) m.envMapIntensity = k * mix(mix(.14, .5, e), .95, d); robin.brilhos.forEach(b => b.material.opacity = mix(.45, 1, d));
      U.contra.value.set('#8fa9f5').lerp(C('#ffe2b6'), e).multiplyScalar(mix(.75 + M.revela * .6, 1.25, e)); U.nevoa.value.set('#1a2139').lerp(C('#98ae9a'), e).lerp(C('#efe6d2'), d); r.toneMappingExposure = mix(1.2, 1.02, d);
      if (M.voando) robin.espera = 1; else if (robin.espera) robin.espera = 0; robin.atualizar(dt, destino, cam, foco); robin.brilhos.forEach(b => { if (M.voando) b.visible = false; }); ninho.visible = ninho.userData.g.visible = cam.position.distanceTo(lar) < 24; galho.visible = cam.position.length() < 26;
      deslocaAt.lerp(desloca, 1 - Math.exp(-dt * 2.6)); mola(at.pos, vel.pos, T.pos, rapidez, dt); mola(at.alvo, vel.alvo, T.alvo, rapidez, dt); { const x = Math.exp(-rapidez * dt), q = at.fov - T.fov, k = (vel.fov + q * rapidez) * dt; vel.fov = (vel.fov - k * rapidez) * x; at.fov = T.fov + (q + k) * x; }
      // reconciliação: a coreografia só retoma o quadro depois que a mão solta, e pelo caminho mais curto
      O.livre += dt; if (!O.mao) { O.y += O.vy * dt; O.p += O.vp * dt; } { const x = Math.exp(-dt * (O.mao ? 14 : 2.8)); O.vy *= x; O.vp *= x; }
      if (O.volta && !O.mao && O.livre > 2.6) { const w = 1 - Math.exp(-dt * Math.min(.9, (O.livre - 2.6) * .5)), a = Math.round(O.y / (2 * Math.PI)) * 2 * Math.PI; O.y += (a - O.y) * w; O.p -= O.p * w; O.z += (1 - O.z) * w; if (Math.abs(a - O.y) + Math.abs(O.p) + Math.abs(1 - O.z) < .01) O.volta = false; }
      const v = calmo ? 0 : 1, fino = lim(1.25 / cam.aspect, 1, 1.85), q = at.pos.clone().sub(at.alvo), raioC = q.length() * mix(1, fino, .45) * O.z, el0 = Math.asin(q.y / q.length()); O.p = lim(O.p, -.16 - el0, .66 - el0); O.ys += (O.y - O.ys) * (1 - Math.exp(-dt * 11));
      const fora = Math.min(1, Math.abs(Math.sin(O.ys / 2)) * 1.6 + Math.abs(1 - O.z)), quer = robin.centro.sub(at.alvo).multiplyScalar(O.segue * mix(.35, .9, fora)).clampLength(0, 1.5); seg.lerp(quer, 1 - Math.exp(-dt * 1.5)); // nunca perde o Robin de vista
      yawCam = Math.atan2(q.x, q.z) + O.ys + O.sugere; const el = el0 + O.p, foco2 = at.alvo.clone().add(seg); cam.position.set(Math.sin(yawCam) * Math.cos(el), Math.sin(el), Math.cos(yawCam) * Math.cos(el)).multiplyScalar(raioC).add(foco2);
      frente.set(Math.sin(yawCam), 0, Math.cos(yawCam)); dir2.set(frente.z, 0, -frente.x); ancora.copy(foco2); cam.position.addScaledVector(dir2, (par.x * .16 + Math.sin(t * .21) * .05) * v); cam.position.y += (-par.y * .08 + Math.sin(t * .29 + 1) * .03) * v;
      { const p = cam.position, piso = .75 * (1 - suave(.35, 1.5, Math.abs(p.z))) * suave(-2.6, -1.4, p.x) * (1 - suave(5, 6.2, p.x)); if (piso > .02) p.y = Math.max(p.y, piso); } // passa por cima do galho, nunca por dentro
      cam.fov = at.fov; cam.setViewOffset(W, H, -deslocaAt.x * W, -deslocaAt.y * H, W, H); cam.lookAt(foco2); cam.updateMatrixWorld(); ceu.position.copy(cam.position); veus.rotation.y = yawCam; veus.position.set(foco2.x, 0, foco2.z);
      r.render(cena, cam);
      if (dt > .03) lento++; else lento = Math.max(0, lento - .5); if (lento > 45 && dpr > .8) { dpr = Math.max(.75, dpr * .8); lento = 0; medir(); } },
  };
  Object.defineProperty(M, 'dpr', { get: () => dpr }); return M;
}
