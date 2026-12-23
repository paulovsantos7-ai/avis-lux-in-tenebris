// Robin: um único modelo, com máquina de estados sobre os clipes nativos e uma camada procedural (olhar, piscar, bicar, carinho).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
const V = THREE.Vector3, Q = THREE.Quaternion, CIMA = new V(0, 1, 0), X = new V(1, 0, 0), Z = new V(0, 0, 1);
const lim = (x, a, b) => Math.min(b, Math.max(a, x)), sorte = (a, b) => a + Math.random() * (b - a), osso = n => THREE.PropertyBinding.sanitizeNodeName(n);
const ang = a => Math.atan2(Math.sin(a), Math.cos(a));

const ESC = .73; // escala natural diante de pedras, flores e tronco
// comportamentos espontâneos: peso, intervalo mínimo (s) e se pedem apoio ao lado
const HABITOS = { olhar: [3, 0], atento: [2, 5], bicar: [2.2, 7], limpar: [1.8, 16], alongar: [1, 26], cantar: [1.2, 20], andar: [2, 9] };
export class Robin {
  constructor(cena, toon) { this.toon = toon; this.raiz = new THREE.Group(); this.corpo = new THREE.Group(); this.raiz.add(this.corpo); cena.add(this.raiz); this.pos = this.raiz.position; this.vel = new V(); this.estado = 'IDLE'; this.t = 0; this.guinada = -.85; this.olhar = new THREE.Vector2(); this.olharV = new THREE.Vector2(); this.alvoOlhar = null; this.pisca = 0; this.proxPisca = 2; this.proxGesto = 4; this.fecha = 0; this.inclina = 0; this.ocio = 0; this.historico = new Set(['IDLE']); this.fila = []; }
  async carregar(base, glb) {
    const tl = new THREE.TextureLoader(), [gltf, cor, rec] = await Promise.all([glb, tl.loadAsync(base + 'robin-cor.webp'), tl.loadAsync(base + 'robin-recorte.webp')]);
    for (const t of [cor, rec]) { t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; } cor.colorSpace = THREE.SRGBColorSpace; rec.channel = 1;
    const m = this.modelo = gltf.scene; m.scale.setScalar(10); this.corpo.add(m);
    m.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false; o.castShadow = true; o.receiveShadow = false;
      const n = o.material.name; o.material = n === 'eyes' ? new THREE.MeshStandardMaterial({ map: cor, roughness: .06, metalness: 0, envMapIntensity: 1.6 })
        : n === 'body' ? this.toon({ map: cor, roughness: .9, envMapIntensity: .8, side: THREE.DoubleSide }, .3) : this.toon({ map: cor, roughness: .78, envMapIntensity: .8, alphaMap: rec, alphaTest: .35, alphaToCoverage: true, side: THREE.DoubleSide }, .3, true); });
    this.mix = new THREE.AnimationMixer(m); this.clip = {}; for (const c of gltf.animations) this.clip[c.name] = this.mix.clipAction(c);
    const pega = n => m.getObjectByName(osso(n)); this.cabeca = pega('Head'); this.bico = pega('Head.Lowerpeck'); this.palp = [];
    const c1 = gltf.animations.find(c => c.name === 'land_idle_A1');
    for (const l of ['L', 'R']) for (let i = 1; i <= 6; i++) { const nome = osso(`EyelidA.${l}.00${i}`), o = m.getObjectByName(nome), tr = c1.tracks.find(t => t.name === nome + '.quaternion'); if (o && tr) this.palp.push({ o, fechada: new Q().fromArray(tr.createInterpolant(new Float32Array(4)).evaluate(.433)).normalize() }); }
    this.brilhos = this.palp.length ? [0, 1].map(() => { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' })); b.scale.setScalar(.0072 * ESC); this.raiz.parent.add(b); return b; }) : [];
    this.soltos = [this.cabeca, this.bico, ...this.palp.map(p => p.o)].map(o => ({ o, q: o.quaternion.clone() }));
    this.cabeca.scale.setScalar(1.02); // proporção natural da espécie
    for (const l of ['L', 'R']) { const o = pega('Eyeball.' + l); if (o) { o.scale.setScalar(1.03); this.olhos = [...(this.olhos ?? []), o]; } } this.tocar('land_idle_A0', 0); this.mix.update(.01); m.updateMatrixWorld(true);
    const b = new THREE.Box3(), v = new V(); m.traverse(o => { if (o.isSkinnedMesh && o.name.includes('body')) { const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i += 3) { o.getVertexPosition(i, v); b.expandByPoint(v.applyMatrix4(o.matrixWorld)); } } });
    this.pe = -(b.min.y - this.pos.y); this.modelo.position.y = this.pe - .035; this.raiz.scale.setScalar(ESC); this.pronto = true;
  }
  tocar(n, fade = .22, { uma = false, vel = 1, de = 0 } = {}) { const a = this.clip[n]; if (!a || this.acao === a && !uma) { if (a) a.timeScale = vel; return; } a.reset(); a.time = de; a.timeScale = vel; a.setLoop(uma ? THREE.LoopOnce : THREE.LoopRepeat); a.clampWhenFinished = true; a.fadeIn(fade).play(); if (this.acao && this.acao !== a) this.acao.fadeOut(fade); this.acao = a; }
  muda(e) { this.aoMudar?.(e, this.estado); this.estado = e; this.t = 0; this.historico.add(e); }
  get livre() { return ['PREEN', 'STRETCH', 'SING', 'IDLE', 'LOOK_AT', 'CURIOUS', 'REST', 'PECK', 'AFFECTION', 'CELEBRATE'].includes(this.estado); }
  get centro() { return this.pos.clone().add(new V(0, .5 * ESC, 0)); }
  acorda() { this.ocio = 0; if (this.estado === 'REST') this.muda('IDLE'); }
  habito(destino) { // sorteio com pesos, intervalo mínimo e sem repetir o último
    const agora = performance.now() / 1000, h = this.visto ??= {}, l = Object.entries(HABITOS).filter(([n, [, c]]) => n !== this.ultimo && agora - (h[n] ?? -99) > c && (n !== 'andar' || destino.apoio)); let s = Math.random() * l.reduce((a, [, [w]]) => a + w, 0), n = l[0][0]; for (const [k, [w]] of l) if ((s -= w) < 0) { n = k; break; }
    this.ultimo = n; h[n] = agora; this.lado = Math.random() < .5 ? -1 : 1;
    if (n === 'olhar') this.muda('LOOK_AT'); else if (n === 'atento') this.tocar(Math.random() < .5 ? 'land_idle_A1' : 'land_idle_A2', .3, { uma: true }); else if (n === 'bicar') { this.muda('PECK'); this.tocar('land_idle_A0'); } else if (n === 'limpar') this.muda('PREEN'); else if (n === 'cantar') this.muda('SING');
    else if (n === 'alongar') { this.muda('STRETCH'); this.tocar('land_fly_start_A', .35, { uma: true, vel: .45 }); } else if (this.apoioFora) { this.passo = lim((this.passo ?? 0) + sorte(.2, .4) * this.lado, -.6, .6); this.desvio = this.apoioFora(this.passo); } else this.desvio = this.desvio ? null : destino.apoio(sorte(.22, .42) * this.lado); }
  carinho() { this.acorda(); if (!this.livre) return false; this.muda('AFFECTION'); this.tocar('land_idle_A0', .3, { vel: .7 }); this.aoCarinho?.(); return true; }
  celebrar() { this.acorda(); if (this.livre) { this.muda('CELEBRATE'); this.tocar('land_fly_start_A', .12, { uma: true, vel: 1.1 }); } else this.fila.push('celebrar'); }
  entrar(espera) { this.espera = espera; this.muda('FLIGHT'); this.tocar('air_fly_A0', .01, { vel: 1.25 }); this.vel.set(0, 0, 0); }
  passear() { // curva única que passa pelo ambiente e termina acima do apoio
    if (!this.livre || this.perto || this.vidro || !this.circuito) return false; const c = this.circuito(this.desvio), p = this.pos.clone(), fim = (c.fim ?? this.ultimoPoleiro).clone();
    const curva = new THREE.CatmullRomCurve3([p, p.clone().add(new V((c.pontos[0].x - p.x) * .25, .5, (c.pontos[0].z - p.z) * .25)), ...c.pontos, fim.add(new V(0, .55, .25))], false, 'centripetal');
    this.rota = { curva, s: 0, total: curva.getLength(), v: .6 }; this.proximo = c; this.muda('FLIGHT'); this.tocar('air_fly_A0', .16, { vel: 1.7 }); return true; }
  bicarTela(ponto) { this.acorda(); if (this.livre) { this.vidro = ponto; this.muda('FLIGHT'); this.tocar('air_fly_A0', .15, { vel: 1.25 }); this.vel.set(0, 1.5, .5); } }

  atualizar(dt, destino, camera, cursor) { // destino: { pos, yaw, pouso }
    if (!this.pronto) return; this.t += dt; this.ocio += dt; const e = this.estado, p = this.pos; let pitch = 0, rola = 0, salto = 0, gira = 0, boca = 0, fecha = 0, achata = 0;
    if (this.espera > 0) { this.espera -= dt; p.y += Math.sin(this.t * 5) * dt * .1; this.mix.update(dt); return; }
    if (this.ultimoPoleiro?.distanceTo(destino.pos) > .05) { this.desvio = this.apoioFora = this.yawFora = null; this.rota = null; } this.ultimoPoleiro = destino.pos.clone(); if (this.rota && this.estado !== 'FLIGHT') this.rota = null;
    if (this.tenta && this.estado === 'IDLE') { if (destino.apoio && !this.desvio) this.desvio = destino.apoio(.26 * this.tenta); this.tenta = 0; }
    if (this.desvio) destino = { ...destino, pos: this.desvio, apoio: this.apoioFora, yaw: this.yawFora ?? destino.yaw };
    const alvo = this.vidro ? { pos: this.vidro(), pouso: false, yaw: 0 } : destino, d = p.distanceTo(alvo.pos), paraCam = Math.atan2(camera.position.x - p.x, camera.position.z - p.z);
    if (this.livre && !this.noVidro && d > .05) { // o poleiro mudou: pula se for perto, voa se for longe
      if (alvo.pouso && d < .9 && Math.abs(alvo.pos.y - p.y) < .3) { this.muda('HOP'); this.de = p.clone(); this.tocar('land_hop_1', .1, { uma: true }); }
      else { this.muda('FLIGHT'); this.tocar('air_fly_A0', .16, { vel: 1.3 }); this.vel.set(0, 2.2, .8); } }
    let yaw = alvo.yaw;
    switch (this.estado) {
      case 'HOP': { const k = Math.min(1, this.t / .5); if (this.desvio && this.de.distanceTo(alvo.pos) > .1) this.yawFora = yaw = Math.atan2(alvo.pos.x - this.de.x, alvo.pos.z - this.de.z + .12); p.lerpVectors(this.de, alvo.pos, k); salto = Math.sin(k * Math.PI) * .22; if (k === 1) { this.muda('IDLE'); this.tocar('land_idle_A0'); } break; }
      case 'FLIGHT': {
        if (this.rota) { const o = this.rota, falta = o.total - o.s, sobe = o.curva.getTangentAt(Math.min(1, o.s / o.total)).y; // acelera, sustenta e freia; bate para subir, plana para descer
          o.v += (Math.min(3.3, .9 + falta * 1.1) - sobe * .7 - o.v) * (1 - Math.exp(-dt * 2.2)); o.s = Math.min(o.total, o.s + o.v * dt); const u = o.s / o.total, antes = p.clone(); o.curva.getPointAt(u, p); this.vel.subVectors(p, antes).divideScalar(Math.max(dt, .001)); const t = o.curva.getTangentAt(u);
          const plana = sobe < .12 && this.t > .8 && falta > 1.2 && this.t % 1.9 > 1.25; salto = plana ? -.05 : Math.sin(this.t * 11) * .025; yaw = Math.atan2(t.x, t.z); rola = lim(ang(yaw - this.guinada) * -1.1, -.7, .7); pitch = lim(-t.y * .55, -.45, .35);
          this.tocar(plana ? 'air_fly_A1' : 'air_fly_A0', .22, { vel: plana ? 1 : 1.45 + Math.max(0, sobe) * .6 }); if (u < 1) break; this.rota = null; this.desvio = this.proximo.fim ?? null; this.apoioFora = this.proximo.apoio ?? null; this.passo = 0; this.yawFora = this.desvio ? this.guinada : null; break; }
        const solto = !!this.rota, ac = alvo.pos.clone().sub(p); if (solto) ac.setLength(6.2).addScaledVector(this.vel, -2.1); else ac.multiplyScalar(d > 5 ? 7 : 5).addScaledVector(this.vel, -4.1); this.vel.addScaledVector(ac, dt).clampLength(0, solto ? 3.1 : 22); p.addScaledVector(this.vel, dt);
        const vh = Math.hypot(this.vel.x, this.vel.z); yaw = vh > .9 && !this.vidro ? Math.atan2(this.vel.x, this.vel.z + vh * .55) : this.vidro ? paraCam : alvo.yaw;
        rola = lim(ang(yaw - this.guinada) * -.7, -.6, .6); pitch = lim(-this.vel.y * .09, -.45, .4); salto = Math.sin(this.t * 9) * .03;
        const plana = solto && this.t > 1 && this.t % 2.3 > 1.65; if (plana) salto = -.04; this.tocar(plana || this.vel.y < -1.2 && d > 1.5 ? 'air_fly_A1' : 'air_fly_A0', .3, { vel: 1.05 + Math.max(0, this.vel.y) * .12 });
        if (this.vidro && d < .12) { this.muda('PECK'); this.noVidro = true; this.toques = 0; }
        else if (!this.vidro && alvo.pouso && d < 1 && this.t > .35) { this.muda('LAND'); this.de = p.clone(); this.tocar('land_fly_end_A', .16, { uma: true, vel: 1.35, de: .1 }); } break; }
      case 'LAND': { const k = Math.min(1, this.t / .62), s = 1 - Math.pow(1 - k, 2.4); p.lerpVectors(this.de, alvo.pos, s); salto = Math.sin(k * Math.PI) * .12; pitch = -.3 * Math.sin(k * Math.PI);
        if (this.t > .85) { this.vel.set(0, 0, 0); this.muda('IDLE'); this.tocar('land_idle_A0', .25); this.aoPousar?.(); } break; }
      case 'PECK': { const n = 3, c = this.t / .3, f = c % 1, g = Math.sin(Math.min(1, f * 1.5) * Math.PI); 
        if (this.noVidro) { yaw = paraCam; p.lerp(alvo.pos, 1 - Math.exp(-dt * 8)); this.corpo.position.z = g * .16; pitch = g * .3; if (Math.floor(c + .67) > this.toques && this.toques < n) { this.toques++; this.aoBicar?.(this.toques); } if (c > n + .4) { this.vidro = null; this.noVidro = false; this.corpo.position.z = 0; this.muda('FLIGHT'); } }
        else { pitch = g * .75; boca = f > .5 ? .25 : 0; if (c > n) this.muda('IDLE'); } break; }
      case 'AFFECTION': { const k = Math.min(1, this.t * 3) * lim((2.3 - this.t) * 2.5, 0, 1); fecha = k; rola = Math.sin(this.t * 5) * .09 * k; achata = .05 * k + Math.sin(this.t * 15) * .008 * k; boca = Math.sin(this.t * 11) > .6 ? .2 * k : 0; yaw = this.guinada + ang(paraCam - this.guinada) * .04; if (this.t > 2.3) this.muda('LOOK_AT'); break; }
      case 'CELEBRATE': { const k = this.t / 1.15; salto = k < 1 ? Math.sin(k * Math.PI) * .75 : 0; gira = k < 1 ? k * k * (3 - 2 * k) * Math.PI * 2 : 0; boca = .3; if (k > .62) this.tocar('land_fly_end_A', .15, { uma: this.acao !== this.clip.land_fly_end_A, vel: 1.4, de: .2 }); if (k > 1.5) { this.muda('LOOK_AT'); this.tocar('land_idle_A0'); } break; }
      case 'PREEN': { const k = lim(Math.min(this.t * 2.5, (3.1 - this.t) * 2.5), 0, 1); this.vira = 1.5 * k * this.lado; this.baixa = (.5 + Math.sin(this.t * 13) * .1 * (Math.sin(this.t * 2.6) > -.3 ? 1 : 0)) * k; boca = Math.sin(this.t * 13) > .3 ? .12 * k : 0; achata = -.03 * k; if (this.t > 3.1) this.muda('IDLE'); break; }
      case 'STRETCH': { const k = Math.sin(Math.min(1, this.t / 1.7) * Math.PI); pitch = .2 * k; achata = -.04 * k; if (this.t > .85 && this.acao === this.clip.land_fly_start_A) this.tocar('land_idle_A0', .6); if (this.t > 1.9) this.muda('LOOK_AT'); break; }
      case 'SING': { const k = lim(Math.min(this.t * 3, (2.4 - this.t) * 3), 0, 1), v = Math.max(0, Math.sin(this.t * 17)) * (Math.sin(this.t * 3.4) > -.25 ? 1 : 0); boca = .3 * v * k; this.baixa = -.3 * k; achata = -.025 * k + v * .012; if (this.t > 2.4) this.muda('IDLE'); break; }
      case 'REST': fecha = .82; achata = .07 + Math.sin(this.t * 1.6) * .012; pitch = .1; break;
      case 'CURIOUS': rola = 0; if (!this.perto && this.t > .8) this.muda('IDLE'); break;
      case 'LOOK_AT': if (this.t > 2.5) this.muda('IDLE'); break;
      default: // IDLE
        if (this.perto) { this.muda('CURIOUS'); break; }
        if (this.fila.length) { this.fila.shift(); this.celebrar(); break; }
        if (this.ocio > 40) { this.muda('REST'); this.tocar('land_idle_A0', .5, { vel: .5 }); break; }
        if ((this.proxVoo = (this.proxVoo ?? sorte(8, 14)) - dt) < 0) { this.proxVoo = this.desvio ? sorte(8, 13) : sorte(9, 20); if (!this.ocupado?.() && this.passear()) break; }
        if ((this.proxGesto -= dt) < 0) { this.proxGesto = sorte(2.2, 6.5); this.habito(destino); }
        else if (this.acao !== this.clip.land_idle_A0 && !this.acao.isRunning()) this.tocar('land_idle_A0', .3);
    }
    this.guinada += ang(yaw - this.guinada) * (1 - Math.exp(-dt * (this.estado === 'FLIGHT' ? 6 : 5)));
    this.raiz.rotation.y = this.guinada + gira; const s = 1 - Math.exp(-dt * 14), c = this.corpo; c.rotation.x += (pitch - c.rotation.x) * s; c.rotation.z += (rola - c.rotation.z) * s; c.position.y += (salto - c.position.y) * Math.min(1, s * 1.6); this.achata = (this.achata ?? 0) + (achata - (this.achata ?? 0)) * s; c.scale.set(1 + this.achata, 1 - this.achata, 1 + this.achata);

    // o mixer só grava quando o valor muda: devolvo a pose dele antes e guardo depois, para a camada procedural não acumular
    for (const l of this.soltos) l.o.quaternion.copy(l.q); this.mix.update(dt); for (const l of this.soltos) l.q.copy(l.o.quaternion); this.raiz.updateMatrixWorld(true);
    // olhar: mola amortecida na cabeça, limitada para não deformar o pescoço
    const h = new V().setFromMatrixPosition(this.cabeca.matrixWorld), voa = !this.livre || this.estado === 'CELEBRATE', foco = cursor || camera.position, dir = foco.clone().sub(h);
    let gx = voa ? 0 : lim(ang(Math.atan2(dir.x, dir.z) - this.guinada), -.95, .95), gy = voa ? 0 : lim(-Math.atan2(dir.y, Math.hypot(dir.x, dir.z)), -.45, .4); if (this.estado === 'REST' || this.estado === 'PECK' || this.estado === 'AFFECTION') { gx *= .3; gy = .1; } if (this.vira) gx = this.vira; if (this.baixa) gy = this.baixa; this.vira = this.baixa = 0;
    this.olharV.x += ((gx - this.olhar.x) * 70 - this.olharV.x * 13) * dt; this.olharV.y += ((gy - this.olhar.y) * 70 - this.olharV.y * 13) * dt; this.olhar.addScaledVector(this.olharV, dt);
    this.inclina += ((this.estado === 'CURIOUS' ? .38 * (Math.sin(this.t * 1.1) > 0 ? 1 : -1) : 0) - this.inclina) * (1 - Math.exp(-dt * 7));
    const qm = new Q().setFromAxisAngle(CIMA, this.guinada + this.olhar.x), giro = new Q().setFromAxisAngle(Z, this.inclina).premultiply(new Q().setFromAxisAngle(X, this.olhar.y)).premultiply(qm).multiply(new Q().setFromAxisAngle(CIMA, -this.guinada));
    const pai = this.cabeca.parent.getWorldQuaternion(new Q()), inv = pai.clone().invert(); this.cabeca.quaternion.premultiply(inv.multiply(giro).multiply(pai));
    if (boca) this.bico.rotateX(boca);
    if ((this.proxPisca -= dt) < 0) { this.pisca = .17; this.proxPisca = Math.random() < .2 ? .3 : sorte(1.8, 4.8); } this.pisca = Math.max(0, this.pisca - dt); this.fecha += (fecha - this.fecha) * (1 - Math.exp(-dt * 12));
    const b = Math.max(this.fecha, Math.sin(this.pisca / .17 * Math.PI)); if (b > .01) for (const l of this.palp) l.o.quaternion.slerp(l.fechada, b);
    // brilho nos olhos: um reflexo de céu preso à superfície, sempre do lado da luz
    this.cabeca.updateMatrixWorld(true); this.olhos.forEach((o, i) => { const c = new V().setFromMatrixPosition(o.matrixWorld), d = camera.position.clone().sub(c).normalize(); d.add(new V(-.28, .5, 0)).normalize(); this.brilhos[i].position.copy(c).addScaledVector(d, .043 * ESC); this.brilhos[i].visible = b < .45; });
  }
}
