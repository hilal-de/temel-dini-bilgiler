// 3D sahneler (three.js r128). Her ünite için öğretici bir model.
window.Scenes = (function () {
  const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const C = { cob: 0x2a52d6, tq: 0x2fd0d6, gold: 0xd6a21e, red: 0xe0563f, white: 0xf3f6ff, ok: 0x3ddc97, ink: 0x0b1440 };

  function label(text, opt = {}) {
    const fs = opt.size || 44, pad = 18;
    const c = document.createElement('canvas'), g = c.getContext('2d');
    g.font = `700 ${fs}px Inter, sans-serif`;
    const w = Math.ceil(g.measureText(text).width) + pad * 2, h = fs + pad * 1.4;
    c.width = w; c.height = h;
    g.font = `700 ${fs}px Inter, sans-serif`;
    g.fillStyle = opt.bg || 'rgba(10,20,64,.82)';
    const r = h / 2; g.beginPath(); g.moveTo(r, 0); g.arcTo(w, 0, w, h, r); g.arcTo(w, h, 0, h, r); g.arcTo(0, h, 0, 0, r); g.arcTo(0, 0, w, 0, r); g.fill();
    g.fillStyle = opt.color || '#fff'; g.textBaseline = 'middle'; g.textAlign = 'center';
    g.fillText(text, w / 2, h / 2 + 2);
    const t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearFilter;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
    const k = (opt.scale || 1) * 0.0092; s.scale.set(w * k, h * k, 1); s.renderOrder = 10;
    return s;
  }
  const mat = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .55, metalness: .1 }, o));

  const builders = {
    // Ünite: Hayatın Anlamı — insan ve etrafında dönen değerler
    human(S) {
      const g = new THREE.Group();
      const body = mat(C.white, { emissive: 0x223377, emissiveIntensity: .25 });
      const head = new THREE.Mesh(new THREE.SphereGeometry(.42, 32, 32), body); head.position.y = 1.55;
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(.42, .55, 1.4, 32), body); torso.position.y = .45;
      const armL = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, 1.2, 16), body); armL.position.set(-.72, .55, 0); armL.rotation.z = .5;
      const armR = armL.clone(); armR.position.x = .72; armR.rotation.z = -.5;
      const heart = new THREE.Mesh(new THREE.SphereGeometry(.16, 16, 16), mat(C.red, { emissive: C.red, emissiveIntensity: .6 })); heart.position.set(-.12, .7, .42);
      g.add(head, torso, armL, armR, heart);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, .12, 64), mat(C.cob)); base.position.y = -.35; g.add(base);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.3, .03, 8, 120), mat(C.gold, { emissive: C.gold, emissiveIntensity: .5 })); ring.rotation.x = Math.PI / 2; ring.position.y = .6; g.add(ring);
      const orb = new THREE.Group(); orb.position.y = .6; g.add(orb);
      ['Akıl', 'İrade', 'Sorumluluk', 'Emanet', 'Halife', 'İlke'].forEach((t, i, a) => {
        const an = i / a.length * Math.PI * 2;
        const s = new THREE.Mesh(new THREE.SphereGeometry(.13, 16, 16), mat(C.tq, { emissive: C.tq, emissiveIntensity: .7 }));
        s.position.set(Math.cos(an) * 2.3, 0, Math.sin(an) * 2.3); orb.add(s);
        const l = label(t, { scale: .8 }); l.position.set(Math.cos(an) * 2.3, .42, Math.sin(an) * 2.3); orb.add(l);
      });
      const top = label('Eşrefimahlukat', { bg: 'rgba(214,162,30,.95)', color: '#1a1200', scale: .9 }); top.position.y = 2.45; g.add(top);
      S.scene.add(g); S.cam.position.set(0, 2.2, 6.2);
      S.tick = t => { orb.rotation.y = t * .35; heart.scale.setScalar(1 + Math.sin(t * 4) * .12); };
    },
    // Ünite: Birlikte Yaşamanın İlkeleri — aile çekirdeğinden toplum ağına
    family(S) {
      const g = new THREE.Group();
      const house = new THREE.Group();
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.1, .8, 1.1), mat(C.white)); box.position.y = .4;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(.95, .7, 4), mat(C.red)); roof.position.y = 1.15; roof.rotation.y = Math.PI / 4;
      house.add(box, roof); g.add(house);
      const lab = label('Aile', { bg: 'rgba(194,51,31,.95)' }); lab.position.y = 1.9; g.add(lab);
      const vals = ['Adalet', 'Kardeşlik', 'Yardımlaşma', 'Güven', 'Barış', 'Merhamet', 'İstişare'];
      const nodes = [];
      vals.forEach((t, i) => {
        const an = i / vals.length * Math.PI * 2, R = 2.6, y = .3 + Math.sin(i * 1.7) * .5;
        const p = new THREE.Vector3(Math.cos(an) * R, y, Math.sin(an) * R);
        const m = new THREE.Mesh(new THREE.SphereGeometry(.22, 20, 20), mat(C.tq, { emissive: C.tq, emissiveIntensity: .5 })); m.position.copy(p); g.add(m); nodes.push(m);
        const l = label(t, { scale: .75 }); l.position.copy(p).add(new THREE.Vector3(0, .45, 0)); g.add(l);
        const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, .6, 0), p]);
        g.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color: C.gold, transparent: true, opacity: .7 })));
      });
      for (let i = 0; i < nodes.length; i++) {
        const geo = new THREE.BufferGeometry().setFromPoints([nodes[i].position, nodes[(i + 1) % nodes.length].position]);
        g.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color: C.tq, transparent: true, opacity: .45 })));
      }
      const threat = label('Gıybet · Haset · Fitne', { bg: 'rgba(80,20,20,.85)', scale: .7 }); threat.position.set(0, -1.45, 0); g.add(threat);
      S.scene.add(g); S.cam.position.set(0, 2.6, 6.4);
      S.tick = t => { g.rotation.y = t * .18; nodes.forEach((n, i) => n.scale.setScalar(1 + Math.sin(t * 2 + i) * .15)); };
    },
    // Ünite: İslam Hukuku — mizan (adalet terazisi) ve dört delil
    scale(S) {
      const g = new THREE.Group(), gold = mat(C.gold, { metalness: .6, roughness: .3 });
      const post = new THREE.Mesh(new THREE.CylinderGeometry(.08, .12, 2.6, 16), gold); post.position.y = .3; g.add(post);
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(.9, 1.1, .2, 40), gold); foot.position.y = -1; g.add(foot);
      const beam = new THREE.Group(); beam.position.y = 1.6; g.add(beam);
      beam.add(new THREE.Mesh(new THREE.BoxGeometry(3.4, .08, .08), gold));
      const pans = [-1, 1].map(sx => {
        const p = new THREE.Group(); p.position.x = sx * 1.65; beam.add(p);
        for (const a of [0, 2.1, 4.2]) {
          const ch = new THREE.Mesh(new THREE.CylinderGeometry(.01, .01, 1.1, 4), gold);
          ch.position.set(Math.cos(a) * .25, -.55, Math.sin(a) * .25); ch.rotation.z = Math.cos(a) * .2; p.add(ch);
        }
        const pan = new THREE.Mesh(new THREE.CylinderGeometry(.6, .35, .14, 32), gold); pan.position.y = -1.1; p.add(pan);
        const l = label(sx < 0 ? 'Hak' : 'Sorumluluk', { scale: .75 }); l.position.y = -.65; p.add(l);
        return p;
      });
      const srcs = ['Kur\'an', 'Sünnet', 'İcma', 'Kıyas'];
      srcs.forEach((t, i) => {
        const x = -2.25 + i * 1.5;
        const col = new THREE.Mesh(new THREE.BoxGeometry(1.1, .5, .7), mat(i < 2 ? C.cob : C.tq)); col.position.set(x, -1.55, .6); g.add(col);
        const l = label(t, { scale: .7 }); l.position.set(x, -1.55, 1.1); g.add(l);
      });
      const t1 = label('Adalet', { bg: 'rgba(214,162,30,.95)', color: '#1a1200' }); t1.position.y = 2.25; g.add(t1);
      S.scene.add(g); S.cam.position.set(0, .8, 6.6);
      S.tick = t => { const a = Math.sin(t * .9) * .12; beam.rotation.z = a; pans.forEach(p => p.rotation.z = -a); g.rotation.y = Math.sin(t * .25) * .5; };
    },
    // Ünite: Helal Kazanç — yükselen helal sütunları, sönen zararlı uygulamalar
    coins(S) {
      const g = new THREE.Group();
      const coinG = new THREE.CylinderGeometry(.42, .42, .1, 40);
      const good = ['Helal kazanç', 'Tasarruf', 'İnfak'], bad = ['Faiz', 'İhtikâr', 'Rüşvet'];
      const stacks = [];
      good.forEach((t, i) => {
        const s = new THREE.Group(); s.position.set(-2.1 + i * 1.05, -1, -.2); g.add(s);
        const n = 6 + i * 3;
        for (let k = 0; k < n; k++) { const c = new THREE.Mesh(coinG, mat(C.gold, { metalness: .7, roughness: .3 })); c.position.y = k * .11; c.rotation.y = k; s.add(c); }
        const l = label(t, { scale: .62 }); l.position.y = n * .11 + .35; s.add(l); stacks.push(s);
      });
      const bads = [];
      bad.forEach((t, i) => {
        const s = new THREE.Group(); s.position.set(1.2 + i * 1.0, -1, .4); g.add(s);
        const c = new THREE.Mesh(new THREE.BoxGeometry(.55, .55, .55), mat(C.red, { emissive: C.red, emissiveIntensity: .25 })); c.position.y = .3; s.add(c);
        const x1 = new THREE.Mesh(new THREE.BoxGeometry(.75, .08, .08), mat(0xffffff)); x1.rotation.z = .8; x1.position.set(0, .3, .3); s.add(x1);
        const x2 = x1.clone(); x2.rotation.z = -.8; s.add(x2);
        const l = label(t, { scale: .62, bg: 'rgba(120,25,15,.9)' }); l.position.y = 1; s.add(l); bads.push(c);
      });
      const floor = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, .1, 64), mat(C.cob)); floor.position.y = -1.08; g.add(floor);
      S.scene.add(g); S.cam.position.set(0, 1.6, 6.4);
      S.tick = t => { g.rotation.y = Math.sin(t * .3) * .6; stacks.forEach((s, i) => s.children.forEach((c, k) => { if (c.isMesh) c.rotation.y = t * (1 + i * .3) + k; })); bads.forEach((b, i) => b.rotation.y = t * .6 + i); };
    },
    // Ünite: İman — altı sütunlu iman yapısı (amentü)
    pillars(S) {
      const g = new THREE.Group();
      const names = ['Allah', 'Melekler', 'Kitaplar', 'Peygamberler', 'Ahiret', 'Kader'];
      const R = 1.9;
      names.forEach((t, i) => {
        const an = i / 6 * Math.PI * 2 + Math.PI / 6;
        const col = new THREE.Mesh(new THREE.CylinderGeometry(.18, .22, 2.2, 24), mat(C.white)); col.position.set(Math.cos(an) * R, .2, Math.sin(an) * R); g.add(col);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(.5, .14, .5), mat(C.gold, { metalness: .5 })); cap.position.set(col.position.x, 1.36, col.position.z); g.add(cap);
        const l = label(t, { scale: .72 }); l.position.set(Math.cos(an) * (R + .55), .2, Math.sin(an) * (R + .55)); g.add(l);
      });
      const base = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, .3, 6), mat(C.cob)); base.position.y = -1; g.add(base);
      const roof = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, .2, 6), mat(C.tq)); roof.position.y = 1.52; g.add(roof);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(1.1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), mat(C.tq, { emissive: C.tq, emissiveIntensity: .15 })); dome.position.y = 1.6; g.add(dome);
      const top = label('İman', { bg: 'rgba(214,162,30,.95)', color: '#1a1200' }); top.position.y = 3.0; g.add(top);
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(.45), mat(C.gold, { emissive: C.gold, emissiveIntensity: .7 })); core.position.y = .2; g.add(core);
      S.scene.add(g); S.cam.position.set(0, 2.6, 8.2);
      S.tick = t => { g.rotation.y = t * .22; core.rotation.y = -t * 1.2; core.rotation.x = t * .6; };
    },
    // Ünite: Namaz — güneşin gökteki yolu ve beş vakit
    sun(S) {
      const g = new THREE.Group();
      const ground = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, .12, 64), mat(0x1c2f78)); ground.position.y = -1; g.add(ground);
      const arcPts = []; for (let i = 0; i <= 64; i++) { const a = Math.PI * i / 64; arcPts.push(new THREE.Vector3(-Math.cos(a) * 3, -1 + Math.sin(a) * 2.8, 0)); }
      const arc = new THREE.Line(new THREE.BufferGeometry().setFromPoints(arcPts), new THREE.LineDashedMaterial({ color: C.gold, dashSize: .12, gapSize: .08 }));
      arc.computeLineDistances(); g.add(arc);
      const vakit = [['Sabah', .02], ['Öğle', .5], ['İkindi', .72], ['Akşam', .98], ['Yatsı', 1.12]];
      vakit.forEach(([t, f]) => {
        const a = Math.PI * Math.min(f, 1);
        const night = f > 1, y = night ? -.95 : -1 + Math.sin(a) * 2.8, x = night ? 1.5 : -Math.cos(a) * 3, z = night ? 1.8 : 0;
        const m = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 12), mat(night ? 0x8fa6ff : C.tq, { emissive: night ? 0x3a50c0 : C.tq, emissiveIntensity: .8 })); m.position.set(x, y, z); g.add(m);
        const l = label(t, { scale: .7 }); l.position.set(x + (t === 'Akşam' ? .35 : 0), y + .38, z); g.add(l);
      });
      // cami
      const mq = new THREE.Group(); mq.position.set(0, -.94, .6); g.add(mq);
      const body = new THREE.Mesh(new THREE.BoxGeometry(1, .5, .7), mat(C.white)); body.position.y = .25; mq.add(body);
      const dm = new THREE.Mesh(new THREE.SphereGeometry(.34, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(C.white)); dm.position.y = .5; mq.add(dm);
      for (const x of [-.65, .65]) { const mn = new THREE.Mesh(new THREE.CylinderGeometry(.05, .06, 1.1, 10), mat(C.white)); mn.position.set(x, .55, 0); mq.add(mn); const cn = new THREE.Mesh(new THREE.ConeGeometry(.07, .2, 10), mat(C.tq)); cn.position.set(x, 1.2, 0); mq.add(cn); }
      const sun = new THREE.Mesh(new THREE.SphereGeometry(.28, 32, 32), new THREE.MeshBasicMaterial({ color: 0xffd25a })); g.add(sun);
      const glow = new THREE.PointLight(0xffd25a, 1.2, 8); sun.add(glow);
      const cap = label('Günde 5 vakit · 17 rekât farz', { bg: 'rgba(214,162,30,.95)', color: '#1a1200', scale: .8 }); cap.position.set(0, 3.05, -.6); g.add(cap);
      S.scene.add(g); S.cam.position.set(0, 1.3, 7.6);
      S.tick = t => { const f = (t * .08) % 1, a = Math.PI * f; sun.position.set(-Math.cos(a) * 3, -1 + Math.sin(a) * 2.8, 0); g.rotation.y = Math.sin(t * .2) * .35; };
    },
    // Ünite: Oruç ve Zekât — hilal ve kırkta bir
    moon(S) {
      const g = new THREE.Group();
      const moon = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 48), new THREE.MeshStandardMaterial({ color: 0xf3ecd2, roughness: .9 })); moon.position.set(-1.6, .8, 0); g.add(moon);
      const ml = label('Ramazan hilali', { scale: .7 }); ml.position.set(-1.6, 2.15, 0); g.add(ml);
      S.amb.intensity = .08;
      const sunL = new THREE.DirectionalLight(0xffffff, 1.6); g.add(sunL);
      const grid = new THREE.Group(); grid.position.set(1.5, -.6, 0); g.add(grid);
      const cg = new THREE.CylinderGeometry(.16, .16, .06, 24);
      let hl;
      for (let i = 0; i < 40; i++) {
        const isZ = i === 39;
        const c = new THREE.Mesh(cg, mat(isZ ? C.tq : C.gold, { metalness: .6, roughness: .35, emissive: isZ ? C.tq : 0x000000, emissiveIntensity: isZ ? .8 : 0 }));
        c.position.set((i % 8) * .38 - 1.33, Math.floor(i / 8) * .38, 0); c.rotation.x = Math.PI / 2; grid.add(c); if (isZ) hl = c;
      }
      const zl = label('Zekât = 40\'ta 1 (%2,5)', { bg: 'rgba(11,138,147,.95)', scale: .7 }); zl.position.set(1.5, 1.6, 0); g.add(zl);
      S.scene.add(g); S.cam.position.set(0, .6, 6.4);
      S.tick = t => { const a = t * .5; sunL.position.set(Math.cos(a) * 5 - 1.6, .8, Math.sin(a) * 5); sunL.target = moon; hl.position.z = .25 + Math.sin(t * 3) * .2; g.rotation.y = Math.sin(t * .25) * .3; };
    },
    // Ünite: Hac ve Kurban — Kâbe ve tavaf halkası
    kaaba(S) {
      const g = new THREE.Group();
      const floor = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, .1, 80), mat(0x7d88a8)); floor.position.y = -1.05; g.add(floor);
      const k = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.5, 1.1), mat(0x15161c, { roughness: .8 })); k.position.y = -.25; g.add(k);
      const band = new THREE.Mesh(new THREE.BoxGeometry(1.32, .12, 1.12), mat(C.gold, { metalness: .7, roughness: .3, emissive: C.gold, emissiveIntensity: .25 })); band.position.y = .15; g.add(band);
      const door = new THREE.Mesh(new THREE.BoxGeometry(.28, .5, .02), mat(C.gold, { metalness: .7 })); door.position.set(.3, -.25, .56); g.add(door);
      const stone = new THREE.Mesh(new THREE.SphereGeometry(.08, 16, 16), mat(0x3a2a1a)); stone.position.set(.66, -.6, .56); g.add(stone);
      const sl = label('Hacerülesved', { scale: .6 }); sl.position.set(1.1, -.2, .9); g.add(sl);
      const kl = label('Kâbe', { bg: 'rgba(214,162,30,.95)', color: '#1a1200' }); kl.position.y = 1.05; g.add(kl);
      // tavaf parçacıkları
      const N = 180, pos = new Float32Array(N * 3), rad = [], ang = [];
      for (let i = 0; i < N; i++) { rad.push(1.3 + Math.random() * 1.6); ang.push(Math.random() * Math.PI * 2); }
      const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffffff, size: .09 })); g.add(pts);
      const tl = label('Tavaf: 7 şavt, Kâbe solda', { scale: .65 }); tl.position.set(0, -.35, 2.2); g.add(tl);
      // Safa - Merve
      const hills = [['Safa', -2.7], ['Merve', 2.7]].map(([t, x]) => { const h = new THREE.Mesh(new THREE.ConeGeometry(.35, .5, 20), mat(0xb98a5a)); h.position.set(x, -.8, -2.3); g.add(h); const l = label(t, { scale: .6 }); l.position.set(x, -.2, -2.3); g.add(l); return h; });
      const sa = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 12), mat(C.tq, { emissive: C.tq, emissiveIntensity: .9 })); g.add(sa);
      const said = label('Sa\'y: 7 kez', { scale: .55, bg: 'rgba(11,138,147,.95)' }); said.position.set(2.7, .25, -2.3); g.add(said);
      S.scene.add(g); S.cam.position.set(0, 3.2, 7.4);
      S.tick = t => {
        for (let i = 0; i < N; i++) { const a = ang[i] + t * (.9 / rad[i]); pos[i * 3] = Math.cos(a) * rad[i]; pos[i * 3 + 1] = -.95; pos[i * 3 + 2] = -Math.sin(a) * rad[i]; }
        pg.attributes.position.needsUpdate = true;
        sa.position.set(Math.sin(t * .8) * 2.6, -.7, -2.3);
        g.rotation.y = Math.sin(t * .18) * .5;
      };
    },
    // Ana sayfa — İslam geometrik yıldızı ve sekiz ünite
    star(S) {
      const g = new THREE.Group();
      const shape = new THREE.Shape();
      for (let i = 0; i < 16; i++) { const r = i % 2 ? .78 : 1.25, a = i / 16 * Math.PI * 2; i ? shape.lineTo(Math.cos(a) * r, Math.sin(a) * r) : shape.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
      const geo = new THREE.ExtrudeGeometry(shape, { depth: .3, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 2 }); geo.center();
      const star = new THREE.Mesh(geo, mat(C.gold, { metalness: .65, roughness: .28, emissive: 0x3a2a00, emissiveIntensity: .4 })); g.add(star);
      const inner = new THREE.Mesh(new THREE.TorusGeometry(.55, .06, 12, 60), mat(C.tq, { emissive: C.tq, emissiveIntensity: .6 })); inner.position.z = .25; g.add(inner);
      const orbit = new THREE.Group(); g.add(orbit);
      (window.D ? D.units : []).forEach((u, i) => {
        const an = i / 8 * Math.PI * 2, R = 2.55;
        const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.17, 0), mat(u.book === 1 ? 0x7f9bff : C.tq, { emissive: u.book === 1 ? 0x2a52d6 : C.tq, emissiveIntensity: .6 }));
        m.position.set(Math.cos(an) * R, Math.sin(an) * R * .55, Math.sin(an) * .8); orbit.add(m);
        const l = label(u.title.replace('Adaletin Teminatı: ', ''), { scale: .55 }); l.position.copy(m.position).add(new THREE.Vector3(0, .34, 0)); orbit.add(l);
      });
      S.scene.add(g); S.cam.position.set(0, 0, 6.3);
      S.tick = t => { star.rotation.z = t * .25; star.rotation.y = Math.sin(t * .5) * .35; inner.rotation.x = t * .8; orbit.rotation.z = Math.sin(t * .15) * .08; };
    }
  };

  function mount(el, type) {
    if (!window.THREE) { el.insertAdjacentHTML('beforeend', '<div class="fallback">3D görünüm yüklenemedi; özet aşağıda.</div>'); return { destroy() { } }; }
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
    catch (e) { el.insertAdjacentHTML('beforeend', '<div class="fallback">Bu cihazda 3D desteklenmiyor; özet aşağıda.</div>'); return { destroy() { } }; }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    el.prepend(renderer.domElement);
    const S = { scene: new THREE.Scene(), cam: new THREE.PerspectiveCamera(45, 1, .1, 100), tick: null };
    S.amb = new THREE.AmbientLight(0xffffff, .55); S.scene.add(S.amb);
    const dl = new THREE.DirectionalLight(0xffffff, .9); dl.position.set(3, 5, 4); S.scene.add(dl);
    const rim = new THREE.DirectionalLight(0x6fe7ff, .35); rim.position.set(-4, 2, -3); S.scene.add(rim);
    (builders[type] || builders.star)(S);
    const pivot = new THREE.Group(); S.scene.children.slice().forEach(o => { if (o.type === 'Group') { S.scene.remove(o); pivot.add(o); } }); S.scene.add(pivot);
    S.cam.lookAt(0, .3, 0);
    let rotY = 0, rotX = 0, drag = null, vis = true, raf = 0, t0 = performance.now(), dead = false;
    function size() { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); S.cam.aspect = w / h; S.cam.fov = w < 520 ? 55 : 45; S.cam.updateProjectionMatrix(); }
    const ro = new ResizeObserver(size); ro.observe(el); size();
    const io = new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis) loop(); }); io.observe(el);
    const c = renderer.domElement;
    c.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, ry: rotY, rx: rotX }; c.setPointerCapture(e.pointerId); c.style.cursor = 'grabbing'; });
    c.addEventListener('pointermove', e => { if (!drag) return; rotY = drag.ry + (e.clientX - drag.x) * .01; rotX = Math.max(-.6, Math.min(.6, drag.rx + (e.clientY - drag.y) * .006)); if (RM) draw(); });
    const up = () => { drag = null; c.style.cursor = 'grab'; }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    function draw() { const t = RM ? 2 : (performance.now() - t0) / 1000; if (S.tick) S.tick(t); pivot.rotation.y = rotY; pivot.rotation.x = rotX; renderer.render(S.scene, S.cam); }
    function loop() { if (dead || !vis) return; cancelAnimationFrame(raf); draw(); if (!RM) raf = requestAnimationFrame(loop); }
    loop();
    return {
      destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); S.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); renderer.dispose(); renderer.forceContextLoss && renderer.forceContextLoss(); }
    };
  }
  return { mount };
})();
