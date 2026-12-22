// ============================================================================
// GregSnap: the point of it. Seven moon blooms are asleep; a trail of orbs leads past all of them. Swim up to one and it
// opens and lights its part of the garden. All seven wake the star whale. Orbs and stone rings give a push.
// Progress is kept in localStorage.abyssalGame = "<bloom bits>,<orb bits>".
// ============================================================================
const wk = new Float32Array(8), awake = new Uint8Array(8), orbGone = new Uint8Array(400);
let boost = 0, nAwake = 0, nGot = 0, toastT = 0, gateT = 0, orbN = 0, orbT = 0, whaleIn = 0, orbDirty = 0;
const HUE = BLOOMS.map((b) => 'rgb(' + b[2].split(',').map((v) => round(70 + 185 * v)) + ')');
const elPips = $('pp'), elOrb = $('oc'), elMark = $('mk'), elDist = $('md'), elToast = $('to'), elBig = $('tb'), elSmall = $('ts');
elPips.innerHTML = HUE.map((c) => `<i style="--c:${c}"></i>`).join('');
const savePlay = () => { let a = '', b = ''; for (let i = 0; i < 7; i++) a += awake[i]; for (let i = 0; i < nOrb; i++) b += orbGone[i]; keep('abyssalGame', a + ',' + b); $('again').hidden = false; };
const hud7 = () => { for (let i = 0; i < 7; i++) elPips.children[i].className = awake[i] ? 'on' : ''; elOrb.textContent = nGot + '/' + nOrb; };
const toast = (big, small, c, secs = 4) => { elBig.textContent = big; elSmall.textContent = small; elToast.style.setProperty('--c', c); elToast.className = 'on'; toastT = secs; };
const setOrb = (i, v) => { orbD[i * 8 + 7] = v; orbDirty = 1; };
{
  let s = []; try { s = (localStorage.abyssalGame || '').split(','); } catch {}
  for (let i = 0; i < 7; i++) if (s[0] && s[0][i] === '1') { awake[i] = wk[i] = 1; nAwake++; }
  if (s[1] && s[1].length === nOrb) for (let i = 0; i < nOrb; i++) if (s[1][i] === '1') { orbGone[i] = 1; nGot++; orbD[i * 8 + 7] = 1; }
  Q.writeBuffer(ibOrb, 0, orbD);
  if (nAwake > 6) wk[7] = whaleIn = 1;
  $('again').hidden = !nAwake && !nGot;
  $('again').onclick = () => { keep('abyssalGame', ''); location.reload(); };
  hud7();
}
function wakeUp(i) {
  awake[i] = 1; nAwake++; boost = 1; snd.wake?.(nAwake); hud7(); savePlay();
  if (nAwake > 6) { whaleIn = 1; toast('The garden is awake', 'Look up. The star whale came back.', '#bff8ff', 9); snd.whale?.(); }
  else toast(BLOOMS[i][3], nAwake + ' of 7 awake', HUE[i]);
}
function play(dt) {
  const x = F[CX], y = F[CY], z = F[CZ];
  boost *= exp(-dt * 0.75); if (toastT > 0 && (toastT -= dt) <= 0) elToast.className = '';
  for (let i = 0; i < 7; i++) if (awake[i]) { if (wk[i] < 1) wk[i] = min(1, wk[i] + dt / 3.2); }
  if (whaleIn && wk[7] < 1) wk[7] = min(1, wk[7] + dt / 14);
  // the nearest sleeping bloom, and waking it
  let bi = -1, bd = 1e9;
  for (let i = 0; i < 7; i++) if (!awake[i]) { const d = hypot(BLOOMS[i][0] - x, LIFE.by[i] + 2.5 - y, BLOOMS[i][1] - z); if (d < 7.5) wakeUp(i); else if (d < bd) { bd = d; bi = i; } }
  // orbs: caught ones swell and fade
  orbT -= dt; if (orbT < 0) orbN = 0;
  for (let i = 0; i < nOrb; i++) {
    const o = i * 8;
    if (orbGone[i]) { if (orbD[o + 7] < 1) setOrb(i, min(1, orbD[o + 7] + dt * 2.5)); continue; }
    const dx = orbD[o] - x, dy = orbD[o + 1] - y, dz = orbD[o + 2] - z, d2 = dx * dx + dy * dy + dz * dz;
    if (d2 > 36) continue;
    if (d2 < 3.4) { orbGone[i] = 1; nGot++; setOrb(i, 0.01); boost = max(boost, min(1, boost + 0.22)); snd.orb?.(orbN++); orbT = 4; hud7(); savePlay(); if (nGot === nOrb) toast('Every light found', nOrb + ' of ' + nOrb, '#ffd76a', 6); }
    else { const k = min(1, dt * 26 / d2); orbD[o] -= dx * k; orbD[o + 1] -= dy * k; orbD[o + 2] -= dz * k; orbDirty = 1; } // drawn to you
  }
  if (orbDirty) { Q.writeBuffer(ibOrb, 0, orbD, 0, nOrb * 8); orbDirty = 0; }
  // stone rings: a push when you pass through
  gateT -= dt;
  if (gateT < 0) for (let i = 0; i < LIFE.gates.length; i += 5) { const dx = x - LIFE.gates[i], dy = y - LIFE.gates[i + 1], dz = z - LIFE.gates[i + 2]; if (dx * dx + dy * dy + dz * dz < 16 && abs(dx * LIFE.gates[i + 3] + dz * LIFE.gates[i + 4]) < 0.8) { boost = 2; gateT = 2; snd.gate?.(); } }
  // marker: sits on the bloom, or on the edge of the screen nearest to it
  if (bi < 0) { elMark.style.opacity = 0; return; }
  const dx = BLOOMS[bi][0] - x, dy = LIFE.by[bi] + 3 - y, dz = BLOOMS[bi][1] - z, f = dx * F[FX] + dy * F[FY] + dz * F[FZ];
  let u = (dx * F[RX] + dz * F[RZ]) / (TANH * W / H), v = (dx * F[UX] + dy * F[UY] + dz * F[UZ]) / TANH;
  if (f > 0.1) { u /= f; v /= f; } else { const l = max(abs(u), abs(v), 1e-3); u = u / l * 9; v = v / l * 9; }
  const m = max(abs(u) / 0.84, abs(v) / 0.74), off = m > 1; if (off) { u /= m; v /= m; }
  const iw = canvas.clientWidth, ih = canvas.clientHeight;
  elMark.style.opacity = bd < 14 ? 0 : 1; elMark.style.transform = `translate(${(iw * (0.5 + u / 2)).toFixed(1)}px,${(ih * (0.5 - v / 2)).toFixed(1)}px)`;
  elMark.style.setProperty('--c', HUE[bi]); elMark.className = off ? 'off' : ''; elMark.firstElementChild.style.transform = off ? `rotate(${atan2(u * iw, v * ih).toFixed(2)}rad)` : '';
  const ds = round(bd) + ' m'; if (elDist.textContent !== ds) elDist.textContent = ds;
}
// GregSnap tests: abyssal.html?debug
if (location.search.includes('debug')) window.__ab = { sound, get snd() { return snd; }, audio: () => ({ AC, OUT }), device, ctx, FMT, F, POSES, render, lookAt, LIFE, BLOOMS, flyPts, wk, awake, play, wakeUp, collide, UB, set: (o) => { if ('menu' in o) ui(o.menu); }, get: () => ({ boost, nAwake, nGot, nOrb, W, H, TANH, LV, POSH, pix }) };
