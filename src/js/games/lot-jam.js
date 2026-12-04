  /* ===== Lot Jam: slide cars out of the way so the red car can leave (inspired by sliding-car puzzles) ===== */
  function makeJam(sk) {
    const KEY = 'lotjam', N = 6, LV = [".C.F...C.FDE.CAADEB.JJ..B.GHII..GHKK", "....I.FFFJI.AA.JDKCBH.DKCBHG.E..HG.E", "GG..F..DDDFB.AAM.B.CKM.HICKEEHIJJJLL", "FF..HIN.KKHINAADCJEE.DCJM.BB..MGGLL.", "....B..DD.BEAA.FBEI..F.HICC..HI.GGG.", "IG..JJIGBBB.DAAK.LD..KHLDC.KHF.CEE.F", "LLDDHMGGKKHM.AA..MEJJCCCEBFFF..B.III", "BB.J....FJGKAAFHGK..FHD..I..D..ICCEE", "DD.KKK..GG.HI.AAEHIJJ.EHBBC.....CFFF", "BBB.....GDDCAAG.HCKFFFHIKEEEHI..JJ..", "GG.HHHJJCCB.AAIEB...IE.....EDD.FF...", "MHBBB.MH..FFAA.IKNJGGIKNJ.LLEDJ.CCED", "KKHH.DFFFE.DLAAE..LGG.IIJ..CBBJ..CMM", "..FFG...JJGCAA.IGC..HIDD..HI.EBBH..E", "BII..FB.J..FAAJG...H.G...HCCEE...DD.", ".HHHLIBB.ELI.AAE.IFJJDDDFMMGGG.CC.KK", "..D.JJ..DKKGIAAMCGIFFMC..LLHHB.EEE.B", "..HHHGNNDD.GAAB..CMMBFFCIEELLCI.JJKK", "HMIIGGHM.FFJ.MAA.JBBNNDL.KK.DLEEECC.", "FLMMDDFL.CHH.AACK.JJJ.KGBBBIIGNNEE..", ".BBBKKICC.EEIAA.GF..D.GF..DJJH.....H", "DBBBMMD.JJ.LAAFH.LEEFHGG.IICCC..KK..", ".K..LLEKGGCMEAA.CM.FNNCDJFBIIDJ.B.HH", "BB.HHE..F..EAAF...D.F...DGGI.JCCCI.J", "M.INJJM.INFBAA..FBGGEEE.DDD.KKHHCCLL", ".D.BB..DHHK.AAJCKI..JC.IMGG.LFM.EELF", ".EEJJ.KKLH..AALH.DFF.H.DIMGCC.IMGBBB", "..DDD.BBMJ.IAAMJCIL...CHLFF.KHGGEEK.", "...BGC..DBGCAADJI.E.DJI.EH.KK..HFF..", "GG..E.J.LLEBJAACEBMMKC..IHK.DDIH.FFF", "JBKKEEJBFHHLAAF..L..DDCL.IIIC.GG....", "MDD.E.M.KKE.JAABEFJCHB.FJCHGG...IILL", ".DD...G.HHB.GLAABKGLJJBK.LFECCIIFE..", "DLMMKCDL.HKCAABH..J.BINNJFFI...GGEEE", "FHHE..F..EG.FAA.G..CCCGI..JDDIKKJBB.", "JJGKC...GKC..AA.CEB.F..EBIFDD..IHHH.", "GGCEHH..CEJJAAC.B.L.FFB.LDD...KK.III", "...DDD..GIK.AAGIK.LF..CCLFBJJE..BHHE", ".CCKF....KF...AAFLGG.B.LIEHBDDIEH.JJ", ".JJ.CE...BCEAAIB.EKDIHLLKD.HFFMMGG..", "GLLHHKG.C.BKAAC.B.JJ..B.DDDE.F.IIE.F", "HHLED...LEDBAAI.DB.FICC.GF.KK.G.JJ..", "F.IIHHF.JKBBAAJKC..DD.C..GGGCL...EEL", "EEEDMCKK.DMCAAG..FH.GBBFH.JJLF.II.L.", "HHHB.J.DDBGJ.AANG.LLMN.FI.MEEFI.CCKK", ".DDDMMJJFH.GAAFHBGKLLHBEKII.BE.CCC.E"];
    const PAL = ['#3a86ff', '#ffbe0b', '#8338ec', '#06d6a0', '#fb5607', '#4cc9f0', '#ff70a6', '#70e000', '#9d4edd', '#e9c46a', '#2a9d8f', '#f4a261', '#577590', '#90be6d', '#bc6c25'];
    const parse = s => { const m = {}; for (let i = 0; i < 36; i++) { const ch = s[i]; if (ch === '.') continue; (m[ch] = m[ch] || []).push(i); } return Object.keys(m).sort().map((k, j) => { const p = m[k], hz = p[1] - p[0] === 1; return { id: k, x: p[0] % N, y: (p[0] / N) | 0, len: p.length, hz, col: k === 'A' ? '#e63946' : PAL[j % PAL.length], off: 0 }; }); };
    return Object.assign({
      sk, hold: true, title: 'Lot Jam', how: 'Drag cars along their lane. Clear a path so the red car can drive out the exit on the right.', fsAspect: 0.7,
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      lvl: QG.load(KEY, 0), cars: [], drag: null, moves: 0, won: 0, hist: [], btns: {},
      geom() { this.cs = Math.floor(Math.min((this.w - 50) / N, (this.h - 230) / N)); this.bx = (this.w - this.cs * N) / 2; this.by = 110 + Math.max(0, (this.h - 240 - this.cs * N) / 2); const y = this.by + this.cs * N + 24; this.btns = { undo: { x: this.w / 2 - 125, y, w: 110, h: 40 }, rs: { x: this.w / 2 + 15, y, w: 110, h: 40 } }; },
      layout() { this.geom(); },
      reset() { if (!LV.length) return; this.cars = parse(LV[Math.min(this.lvl, LV.length - 1)]); this.moves = 0; this.won = 0; this.hist = []; this.drag = null; this.geom(); if (this.state !== 'run') this.state = 'ready'; },
      enter() { if (!this.cars.length) this.reset(); },
      occ(skip) { const o = new Array(36).fill(null); this.cars.forEach(c => { if (c === skip) return; for (let k = 0; k < c.len; k++) o[(c.y + (c.hz ? 0 : k)) * N + c.x + (c.hz ? k : 0)] = c; }); return o; },
      range(car) { const o = this.occ(car); let lo = 0, hi = 0; if (car.hz) { while (car.x + lo - 1 >= 0 && !o[car.y * N + car.x + lo - 1]) lo--; while (car.x + car.len + hi < N && !o[car.y * N + car.x + car.len + hi]) hi++; if (car.id === 'A' && car.x + car.len + hi === N) hi += 3; } else { while (car.y + lo - 1 >= 0 && !o[(car.y + lo - 1) * N + car.x]) lo--; while (car.y + car.len + hi < N && !o[(car.y + car.len + hi) * N + car.x]) hi++; } return [lo, hi]; },
      carAt(p) { const x = (p[0] - this.bx) / this.cs, y = (p[1] - this.by) / this.cs; return this.cars.find(c => x >= c.x && x < c.x + (c.hz ? c.len : 1) && y >= c.y && y < c.y + (c.hz ? 1 : c.len)); },
      bind(cv) {
        cv.addEventListener('pointerdown', e => {
          if (this.kick()) return; const p = ptrPos(cv, e);
          if (this.won) { if (this.won > 1) { this.lvl++; QG.save(KEY, this.lvl); this.reset(); this.state = 'run'; } return; }
          if (QG.hit(this.btns.undo, p)) { const h = this.hist.pop(); if (h) { this.cars.forEach((c, i) => { c.x = h[i][0]; c.y = h[i][1]; }); this.moves = Math.max(0, this.moves - 1); } return; }
          if (QG.hit(this.btns.rs, p)) { this.reset(); this.state = 'run'; return; }
          const car = this.carAt(p); if (!car) return; this.drag = { car, sx: p[0], sy: p[1], r: this.range(car), snap: this.cars.map(c => [c.x, c.y]) }; try { cv.setPointerCapture(e.pointerId); } catch (_) {}
        });
        cv.addEventListener('pointermove', e => { const d = this.drag; if (!d) return; const p = ptrPos(cv, e), v = (d.car.hz ? p[0] - d.sx : p[1] - d.sy) / this.cs; d.car.off = clamp(v, d.r[0], d.r[1]); });
        ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => {
          const d = this.drag; if (!d) return; this.drag = null; const k = Math.round(d.car.off); d.car.off = 0;
          if (k) { if (d.car.hz) d.car.x += k; else d.car.y += k; this.moves++; this.hist.push(d.snap); sfx(220, 0.05, 0.05, 'triangle'); }
          if (d.car.id === 'A' && d.car.x + d.car.len > N - 0) { this.won = 0.01; this.score = this.lvl + 1; JING('win'); } else if (d.car.id === 'A' && d.car.x + d.car.len === N) { this.won = 0.01; this.score = this.lvl + 1; JING('win'); }
        }));
      },
      tick(dt) { this.decay(dt); if (this.won) this.won += dt; },
      car(c, car, x, y, wd, ht) {
        const r = Math.min(wd, ht) * 0.22; c.fillStyle = 'rgba(0,0,0,.28)'; QG.rr(c, x + 3, y + 5, wd, ht, r); c.fill();
        c.fillStyle = car.col; QG.rr(c, x, y, wd, ht, r); c.fill();
        c.fillStyle = 'rgba(255,255,255,.18)'; QG.rr(c, x + 3, y + 3, wd - 6, ht * 0.25, r * 0.6); c.fill();
        c.fillStyle = 'rgba(20,30,50,.55)'; const m = Math.min(wd, ht) * 0.2; if (car.hz) { QG.rr(c, x + wd * 0.18, y + m, wd * 0.16, ht - 2 * m, 3); c.fill(); QG.rr(c, x + wd - wd * 0.34, y + m, wd * 0.16, ht - 2 * m, 3); c.fill(); } else { QG.rr(c, x + m, y + ht * 0.18, wd - 2 * m, ht * 0.16, 3); c.fill(); QG.rr(c, x + m, y + ht - ht * 0.34, wd - 2 * m, ht * 0.16, 3); c.fill(); }
        if (car.id === 'A') { c.fillStyle = '#fff3c4'; if (car.hz) { c.fillRect(x + wd - 5, y + ht * 0.18, 4, 5); c.fillRect(x + wd - 5, y + ht - ht * 0.18 - 5, 4, 5); } }
      },
      draw() {
        const c = this.ctx, w = this.w, cs = this.cs, bx = this.bx, by = this.by, F = s => QG.F(s, '"Oswald",sans-serif', 600);
        if (!LV.length) return;
        QG.T(c, 'LOT ' + (this.lvl + 1), w / 2, 36, QG.F(26, '"Anton",sans-serif'), '#ffffff'); QG.T(c, this.moves + ' moves', w / 2, 68, F(13), 'rgba(255,255,255,.7)');
        QG.rr(c, bx - 10, by - 10, cs * N + 20, cs * N + 20, 12); c.fillStyle = '#2b2d33'; c.fill(); c.fillStyle = '#3a3d45'; c.fillRect(bx, by, cs * N, cs * N);
        c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 2; for (let k = 1; k < N; k++) { c.setLineDash([cs * 0.3, cs * 0.2]); c.beginPath(); c.moveTo(bx + k * cs, by); c.lineTo(bx + k * cs, by + cs * N); c.moveTo(bx, by + k * cs); c.lineTo(bx + cs * N, by + k * cs); c.stroke(); } c.setLineDash([]);
        c.fillStyle = '#3a3d45'; c.fillRect(bx + cs * N, by + 2 * cs, 14, cs); c.fillStyle = '#ffd60a'; for (let k = 0; k < 3; k++) { c.beginPath(); const yy = by + 2 * cs + cs * 0.2 + k * cs * 0.25; c.moveTo(bx + cs * N + 2, yy); c.lineTo(bx + cs * N + 10, yy + cs * 0.1); c.lineTo(bx + cs * N + 2, yy + cs * 0.2); c.fill(); }
        c.save(); c.beginPath(); c.rect(bx - 2, by - 2, cs * N + (this.won ? w : 4), cs * N + 4); c.clip();
        this.cars.forEach(car => { let x = bx + car.x * cs + (car.hz ? car.off * cs : 0), y = by + car.y * cs + (car.hz ? 0 : car.off * cs); if (this.won && car.id === 'A') x += this.won * this.won * 900; this.car(c, car, x + 4, y + 4, (car.hz ? car.len : 1) * cs - 8, (car.hz ? 1 : car.len) * cs - 8); });
        c.restore();
        QG.btn(c, this.btns.undo, '↶ Undo', { fill: 'rgba(255,255,255,.12)', fg: '#fff', font: F(14), r: 10 }); QG.btn(c, this.btns.rs, '⟳ Restart', { fill: 'rgba(255,255,255,.12)', fg: '#fff', font: F(14), r: 10 });
        if (this.won > 0.4) { c.fillStyle = 'rgba(20,22,28,.8)'; c.fillRect(0, this.h * 0.4, w, 110); QG.T(c, 'Out of the lot!', w / 2, this.h * 0.4 + 44, QG.F(30, '"Anton",sans-serif'), '#ffd60a'); QG.T(c, this.moves + ' moves  ·  tap for the next lot', w / 2, this.h * 0.4 + 80, F(13), '#ffffff'); }
        endVeil(this);
      }
    }, MIX);
  }
  skin('lotjam', { bg: ['#4a4e69', '#22223b'], pat: 'none', fg: '#ffffff', dim: '#c9ada7', panel: '#2b2d33', pfg: '#ffffff', dark: true, line: '#ffd60a', lw: 0, r: 10, pal: ['#e63946', '#ffd60a', '#3a86ff', '#06d6a0'], good: '#ffd60a', bad: '#e63946', font: '"Anton","Oswald",sans-serif', fw: 400, fs: 1, mono: '"Oswald",sans-serif', mw: 500, ms: 1, veil: 'rgba(34,34,59,.78)', vfg: '#ffffff', slide: '#22223b', sbgc: '#22223b', sfg: '#ffffff', sdim: '#c9ada7', stag: '#ffd60a', tsize: 30, tfw: 400, tls: '.02em', tcase: 'uppercase', frame: '' });
  NEW_SLIDES.push(mk(makeJam(SKINS.lotjam), 'Lot Jam', SKINS.lotjam, 'Somebody parked you in. Slide the other cars up, down and sideways until the red car can get out. Every lot is harder than the last.', '#parkingjam #slidingpuzzle #brainteaser', 13.3e9, 2.0e9, 2.4e9, 'jam'));

