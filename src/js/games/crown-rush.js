  /* ===== Crown Rush: tower-rush card battler (inspired by Clash Royale; original cast and art) ===== */
  function makeCrownRush(sk) {

const W = 18, H = 30, RIVER = 15, BRIDGES = [3.5, 14.5];
const OUT = '#1d1a2e';
const TEAM = {
  blue: {main:'#3d8bff', dark:'#1f5fd1', light:'#8ec0ff'},
  red:  {main:'#ff4b55', dark:'#c42a35', light:'#ff9aa0'}
};

const CARDS = {
  greg:     {name:'Big Greg',  cost:5, kind:'troop', hp:2600, dmg:170, hit:1.5, range:0.8, speed:0.85, r:0.75, targets:'buildings', count:1, desc:'Huge tank. Ignores troops and walks straight at towers.'},
  intern:   {name:'Interns',      cost:2, kind:'troop', hp:300,  dmg:75,  hit:1.1, range:0.6, speed:1.45, r:0.38, targets:'ground', count:2, desc:'Two cheap interns. Overworked, underpaid, surprisingly scrappy.'},
  coffee:   {name:'Coffee Thrower',cost:3,kind:'troop', hp:340,  dmg:115, hit:1.2, range:5,   speed:1.1,  r:0.42, targets:'both', count:1, proj:'coffee', desc:'Lobs hot coffee from range. Hits air and ground.'},
  pigeons:  {name:'Pigeon Flock', cost:3, kind:'troop', hp:110,  dmg:45,  hit:1.0, range:0.5, speed:2.0,  r:0.3,  targets:'both', count:4, fly:true, desc:'Four fast flying pigeons. Fragile but annoying.'},
  skater:   {name:'Skater Kid',   cost:3, kind:'troop', hp:640,  dmg:140, hit:1.0, range:0.7, speed:2.0,  r:0.45, targets:'ground', count:1, desc:'Fast melee. Kickflips into your lane.'},
  mallcop:  {name:'Mall Cop',     cost:4, kind:'troop', hp:1150, dmg:185, hit:1.2, range:0.8, speed:1.05, r:0.55, targets:'ground', count:1, desc:'Sturdy melee fighter with a very serious hat.'},
  drone:    {name:'Camera Drone', cost:3, kind:'troop', hp:460,  dmg:85,  hit:1.0, range:3.5, speed:1.5,  r:0.45, targets:'both', count:1, fly:true, proj:'laser', desc:'Flying shooter. Ground troops can\'t touch it.'},
  replyguys:{name:'Reply Guys',   cost:5, kind:'troop', hp:500,  dmg:105, hit:1.0, range:3,   speed:1.15, r:0.42, targets:'both', count:3, proj:'text', desc:'Three guys who fire hot takes from range.'},
  doggo:    {name:'Golden Doggo', cost:4, kind:'troop', hp:950,  dmg:200, hit:1.1, range:0.7, speed:1.8,  r:0.55, targets:'ground', count:1, desc:'A very good boy with a very hard bite.'},
  server:   {name:'Server Rack',  cost:4, kind:'building', hp:1050, dmg:80, hit:0.8, range:6, r:0.9, targets:'both', life:35, proj:'bolt', desc:'Defensive building that zaps anything nearby. Lasts 35s.'},
  galaxy:   {name:'Galaxy Bomb',  cost:4, kind:'spell', radius:2.5, dmg:480, desc:'Drops a swirling galaxy. Big area damage, even on towers.'},
  lag:      {name:'Lag Spike',    cost:2, kind:'spell', radius:3, dmg:90, stun:2.5, desc:'Freezes everything in the zone for 2.5 seconds.'}
};
const ALL = Object.keys(CARDS);
const DEFAULT_DECK = ['greg','intern','coffee','pigeons','skater','mallcop','galaxy','lag'];
const BOT_NAMES = ['jordan_k22','mikeyplays','bri.nguyen','tylerrr_','sam_o','dez4real','kayla.mp4','noahgames','luis_r','ash_b','chris_77','big_dre'];

function loadDeck(){
  try { const d = JSON.parse(localStorage.getItem('gregsnap_crownrush_v1')||'null');
    if (Array.isArray(d) && d.length===8 && d.every(k=>CARDS[k])) return d; } catch(e){}
  return DEFAULT_DECK.slice();
}
function saveDeck(d){ try { localStorage.setItem('gregsnap_crownrush_v1', JSON.stringify(d)); } catch(e){} }
const shuffle = a => { a=a.slice(); for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];} return a; };
const dist = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));

function beep(freq, dur, type, vol){ try { sfx(freq, dur, vol||0.04, type||'square'); } catch(e){} }

function engine(){
  let ctx = null;

  let cw=0, chh=0, dpr=1, tile=20, ox=0, oy=0, uiTop=0;
  let screen = 'menu';        // menu | deck | battle | result
  let deck = loadDeck();
  let deckSel = deck.slice();
  let infoCard = null;
  let G = null;                // battle state
    let buttons = [];            // clickable regions for current frame
  let pointer = {x:0,y:0,down:false,drag:null,moved:false,sx:0,sy:0};
  let t = 0;

  function resize(w, h){
    cw = Math.max(200, w); chh = Math.max(300, h);
    const uiH = Math.max(120, chh*0.2);
    const topH = 40;
    tile = Math.min(cw/W, (chh-uiH-topH)/H);
    ox = (cw - tile*W)/2; oy = topH;
    uiTop = oy + tile*H;
  }

  /* ---------- battle setup ---------- */
  function makeTower(team, kind, x, y){
    const max = kind==='king' ? 2400 : 1400;
    return {team, kind, x, y, hp:max, max, r: kind==='king'?1.45:1.15, range: kind==='king'?7:7.5,
            dmg: kind==='king'?60:52, hit:0.8, cd:0, active: kind!=='king', isTower:true, isBuilding:true, flash:0};
  }
  function newBattle(){
    const botDeck = shuffle(ALL).slice(0,8);
    G = {
      time: 180, over:false, overtime:false, result:null,
      units: [], projs: [], fx: [], texts: [],
      towers: [
        makeTower('blue','left',3.5,25.2), makeTower('blue','right',14.5,25.2), makeTower('blue','king',9,27.4),
        makeTower('red','left',3.5,4.8),   makeTower('red','right',14.5,4.8),   makeTower('red','king',9,2.6)
      ],
      p: {team:'blue', elixir:5, queue: shuffle(deck), crowns:0},
      b: {team:'red', elixir:5, queue: shuffle(botDeck), crowns:0, think:2, name: BOT_NAMES[Math.random()*BOT_NAMES.length|0]},
      selected: -1, banner: 1.6, shake: 0
    };
  }
  const hand = side => side.queue.slice(0,4);
  function cycle(side, idx){ const k = side.queue.splice(idx,1)[0]; side.queue.push(k); }

  function spawn(team, key, x, y){
    const c = CARDS[key];
    if (c.kind === 'spell'){
      G.fx.push({type:key, x, y, r:c.radius, t:0, dur: key==='galaxy'?0.9:0.6, team, hitDone:false});
      return;
    }
    const n = c.count||1;
    for (let i=0;i<n;i++){
      const a = (i/n)*Math.PI*2 + 0.4, off = n>1 ? 0.55 : 0;
      G.units.push({
        key, team, x: clamp(x+Math.cos(a)*off, 0.5, W-0.5), y: y+Math.sin(a)*off,
        hp:c.hp, max:c.hp, r:c.r, cd:0.6, target:null, stun:0, flash:0, deploy:0.7,
        fly: !!c.fly, isBuilding: c.kind==='building', life: c.life||0, face: team==='blue'?-1:1,
        walk: Math.random()*6, atk:0
      });
    }
    G.fx.push({type:'drop', x, y, t:0, dur:0.4, team});
    beep(team==='blue'?520:380, 0.08, 'triangle', 0.05);
  }

  const enemiesOf = team => {
    const out = [];
    for (const u of G.units) if (u.team!==team && u.hp>0) out.push(u);
    for (const tw of G.towers) if (tw.team!==team && tw.hp>0) out.push(tw);
    return out;
  };
  function canHit(attackerTargets, e){
    if (attackerTargets === 'buildings') return !!e.isBuilding;
    if (attackerTargets === 'ground') return !e.fly;
    return true;
  }
  const sideOf = y => y < RIVER ? 'red' : 'blue';

  function inRange(a, range, e){ return dist(a,e) - (e.r||0.4) - (a.r||0) <= range; }

  function acquire(u, c){
    const es = enemiesOf(u.team).filter(e => canHit(c.targets, e));
    let best=null, bd=1e9;
    if (c.targets !== 'buildings'){
      for (const e of es){ if (e.isTower) continue; const d = dist(u,e); if (d < 5.5 + c.range && d < bd){ bd=d; best=e; } }
    }
    if (!best){
      for (const e of es){ if (!e.isBuilding) continue;
        if (e.isTower && e.kind==='king'){
          // only go for king once a side tower on our path is down, unless it's the only one left
        }
        let d = dist(u,e);
        if (e.isTower && e.kind==='king') d += 3; // prefer side towers
        if (d < bd){ bd=d; best=e; } }
    }
    return best;
  }

  function damage(e, amt, src){
    if (!e || e.hp<=0) return;
    e.hp -= amt; e.flash = 0.12;
    if (e.isTower && e.kind==='king') e.active = true;
    if (e.hp <= 0){
      e.hp = 0;
      puff(e.x, e.y, e.isTower?18:8, e.isTower?1.4:0.7);
      if (e.isTower){
        const winner = e.team==='blue' ? G.b : G.p;
        if (e.kind==='king'){ winner.crowns = 3; }
        else {
          winner.crowns = Math.min(3, winner.crowns+1);
          const k = G.towers.find(t=>t.team===e.team && t.kind==='king'); if (k) k.active = true;
        }
        G.texts.push({x:e.x, y:e.y, s:'👑', t:0, big:true});
        G.shake = 0.4; beep(140, 0.35, 'sawtooth', 0.07);
        if (winner.crowns >= 3 || (G.overtime && winner.crowns>0)) endBattle();
      }
    }
  }
  function puff(x,y,n,s){ for(let i=0;i<n;i++) G.fx.push({type:'puff', x, y, vx:(Math.random()-0.5)*4*s, vy:(Math.random()-0.5)*4*s, t:0, dur:0.5+Math.random()*0.3, s}); }

  function endBattle(){
    if (G.over) return;
    G.over = true;
    G.result = G.p.crowns > G.b.crowns ? 'win' : G.p.crowns < G.b.crowns ? 'lose' : 'draw';
    beep(G.result==='win'?660:220, 0.4, 'triangle', 0.06);
    if (G.result==='win'){ try { if (typeof addGal==='function') addGal(8 + G.p.crowns*4); } catch(e){} }
    setTimeout(()=>{ if (G && G.over) screen = 'result'; }, 1400);
  }

  /* ---------- simulation ---------- */
  function step(dt){
    if (!G || G.over) { if (G) updateFx(dt); return; }
    G.banner = Math.max(0, G.banner - dt);
    G.time -= dt;
    if (G.time <= 0){
      if (!G.overtime && G.p.crowns === G.b.crowns){ G.overtime = true; G.time = 60; G.texts.push({x:9,y:15,s:'OVERTIME',t:0,big:true}); }
      else { G.time = 0; endBattle(); return; }
    }
    const rate = (G.overtime || G.time < 60) ? 2/2.8 : 1/2.8;
    G.p.elixir = Math.min(10, G.p.elixir + rate*dt);
    G.b.elixir = Math.min(10, G.b.elixir + rate*dt);
    botThink(dt);

    for (const u of G.units){
      if (u.hp<=0) continue;
      const c = CARDS[u.key];
      u.flash = Math.max(0,u.flash-dt); u.atk = Math.max(0,u.atk-dt);
      if (u.deploy>0){ u.deploy -= dt; continue; }
      if (u.isBuilding){ u.life -= dt; u.hp -= (u.max/c.life)*dt; if (u.hp<=0){ u.hp=0; puff(u.x,u.y,8,0.8); continue; } }
      if (u.stun>0){ u.stun -= dt; continue; }
      u.cd -= dt;
      if (u.target && (u.target.hp<=0 || !inRange(u, c.range, u.target) && u.locked)) { u.target=null; u.locked=false; }
      if (!u.locked) u.target = acquire(u, c);
      const tg = u.target;
      if (!tg) continue;
      if (inRange(u, c.range, tg)){
        u.locked = true;
        if (u.cd <= 0){
          u.cd = c.hit; u.atk = 0.2;
          if (c.proj) G.projs.push({type:c.proj, x:u.x, y:u.y-0.3, tg, dmg:c.dmg, sp:c.proj==='coffee'?9:14, team:u.team});
          else { damage(tg, c.dmg, u); beep(200+Math.random()*80, 0.03, 'square', 0.02); }
        }
        u.face = tg.x < u.x ? -1 : 1;
      } else if (!u.isBuilding){
        let tx = tg.x, ty = tg.y;
        if (!u.fly && sideOf(u.y) !== sideOf(ty)){
          const bx = BRIDGES.reduce((a,b)=> Math.abs(u.x-a)+Math.abs(tx-a) <= Math.abs(u.x-b)+Math.abs(tx-b) ? a : b);
          if (Math.abs(u.x-bx) > 0.35 || Math.abs(u.y-RIVER) > 1.6){ tx = bx; ty = RIVER; }
          else { tx = bx; ty = u.team==='blue' ? RIVER-2 : RIVER+2; }
        }
        const dx = tx-u.x, dy = ty-u.y, d = Math.hypot(dx,dy)||1;
        const sp = c.speed * dt;
        u.x += dx/d*sp; u.y += dy/d*sp; u.walk += dt*c.speed*6;
        if (Math.abs(dx) > 0.05) u.face = dx<0?-1:1;
      }
    }
    // separation
    const us = G.units.filter(u=>u.hp>0);
    for (let i=0;i<us.length;i++){ const a = us[i]; if (a.isBuilding) continue;
      for (let j=0;j<us.length;j++){ if (i===j) continue; const b = us[j]; if (a.fly!==b.fly) continue;
        const dx=a.x-b.x, dy=a.y-b.y, d=Math.hypot(dx,dy), m=(a.r+b.r)*0.9;
        if (d>0 && d<m){ const push=(m-d)*(b.isBuilding?1:0.5); a.x+=dx/d*push; a.y+=dy/d*push; } }
      if (!a.fly){
        for (const tw of G.towers){ if (tw.hp<=0) continue; const dx=a.x-tw.x, dy=a.y-tw.y, d=Math.hypot(dx,dy), m=a.r+tw.r;
          if (d>0 && d<m){ a.x+=dx/d*(m-d); a.y+=dy/d*(m-d); } }
        // river: stay out unless on a bridge
        if (Math.abs(a.y-RIVER) < 0.75 && !BRIDGES.some(bx=>Math.abs(a.x-bx)<0.9)){
          a.y = a.y < RIVER ? RIVER-0.75 : RIVER+0.75;
        }
      }
      a.x = clamp(a.x, 0.4, W-0.4); a.y = clamp(a.y, 0.4, H-0.4);
    }
    // towers
    for (const tw of G.towers){
      if (tw.hp<=0) continue; tw.flash = Math.max(0,tw.flash-dt);
      if (!tw.active) continue;
      tw.cd -= dt;
      if (!tw.target || tw.target.hp<=0 || !inRange(tw, tw.range, tw.target)){
        tw.target = null; let bd=1e9;
        for (const e of G.units){ if (e.team===tw.team||e.hp<=0) continue; const d=dist(tw,e); if (inRange(tw,tw.range,e) && d<bd){bd=d; tw.target=e;} }
      }
      if (tw.target && tw.cd<=0){ tw.cd = tw.hit; G.projs.push({type:'arrow', x:tw.x, y:tw.y-1, tg:tw.target, dmg:tw.dmg, sp:16, team:tw.team}); }
    }
    // projectiles
    for (const p of G.projs){
      if (p.done) continue;
      const dx=p.tg.x-p.x, dy=p.tg.y-p.y, d=Math.hypot(dx,dy);
      if (d < 0.3 || p.tg.hp<=0){ if (p.tg.hp>0) damage(p.tg, p.dmg); p.done=true; continue; }
      p.x += dx/d*p.sp*dt; p.y += dy/d*p.sp*dt; p.ang = Math.atan2(dy,dx);
    }
    G.projs = G.projs.filter(p=>!p.done);
    G.units = G.units.filter(u=>u.hp>0);
    updateFx(dt);
  }

  function updateFx(dt){
    G.shake = Math.max(0, G.shake-dt);
    for (const f of G.fx){
      f.t += dt;
      if (f.type==='puff'){ f.x+=f.vx*dt; f.y+=f.vy*dt; f.vx*=0.9; f.vy*=0.9; }
      if ((f.type==='galaxy'||f.type==='lag') && !f.hitDone && f.t >= f.dur*0.55){
        f.hitDone = true; const c = CARDS[f.type];
        for (const e of enemiesOf(f.team)){
          if (dist(f,e) - (e.r||0) <= f.r){
            damage(e, e.isTower ? Math.round(c.dmg*0.35) : c.dmg);
            if (c.stun && !e.isTower) e.stun = c.stun;
            if (c.stun && e.isTower) e.cd = c.stun;
          }
        }
        G.shake = Math.max(G.shake, f.type==='galaxy'?0.25:0.1);
        beep(f.type==='galaxy'?90:900, 0.25, f.type==='galaxy'?'sawtooth':'sine', 0.06);
      }
    }
    G.fx = G.fx.filter(f=>f.t<f.dur);
    for (const tx of G.texts) tx.t += dt;
    G.texts = G.texts.filter(tx=>tx.t<1.4);
  }

  function botThink(dt){
    const b = G.b; b.think -= dt;
    if (b.think > 0) return;
    b.think = 0.6 + Math.random()*1.4;
    const h = hand(b);
    // react to threats on our side
    const threats = G.units.filter(u=>u.team==='blue' && u.y < RIVER+1);
    let idx = -1, x, y;
    if (threats.length){
      const th = threats.reduce((a,c)=> c.y<a.y?c:a);
      const tough = threats.filter(u=>Math.hypot(u.x-th.x,u.y-th.y)<3).length;
      const options = h.map((k,i)=>({k,i})).filter(o=>CARDS[o.k].cost <= b.elixir);
      if (!options.length) return;
      let pick = null;
      if (tough>=3) pick = options.find(o=>o.k==='galaxy' || o.k==='lag');
      if (!pick && th.fly) pick = options.find(o=>['coffee','drone','replyguys','server','pigeons'].includes(o.k));
      if (!pick) pick = options.find(o=>CARDS[o.k].kind!=='spell' && CARDS[o.k].targets!=='buildings') || options[0];
      idx = pick.i;
      const c = CARDS[pick.k];
      if (c.kind==='spell'){ x = th.x; y = th.y; }
      else if (c.kind==='building'){ x = 9; y = 8; }
      else { x = clamp(th.x + (Math.random()-0.5)*2, 1, W-1); y = clamp(th.y - 2.5, 1, RIVER-1.2); }
    } else {
      if (b.elixir < 6.5 + Math.random()*3) return;
      const options = h.map((k,i)=>({k,i})).filter(o=>CARDS[o.k].cost <= b.elixir && CARDS[o.k].kind==='troop');
      if (!options.length) return;
      const pick = options[Math.random()*options.length|0]; idx = pick.i;
      const lane = Math.random()<0.5 ? 0 : 1;
      x = lane ? 14.5 + (Math.random()-0.5)*2 : 3.5 + (Math.random()-0.5)*2;
      y = CARDS[pick.k].targets==='buildings' ? 8 + Math.random()*4 : 3 + Math.random()*8;
    }
    if (idx<0) return;
    const key = h[idx];
    b.elixir -= CARDS[key].cost; cycle(b, idx); spawn('red', key, x, y);
  }

  /* ---------- input ---------- */
  function toWorld(px,py){ return {x:(px-ox)/tile, y:(py-oy)/tile}; }
  function validDrop(key, w){
    if (w.x<0||w.x>W||w.y<0||w.y>H) return false;
    if (CARDS[key].kind==='spell') return true;
    let minY = RIVER+0.9;
    // pocket: if an enemy side tower is down, you can deploy deeper on that lane
    const el = G.towers.find(t=>t.team==='red'&&t.kind==='left'), er = G.towers.find(t=>t.team==='red'&&t.kind==='right');
    if (el.hp<=0 && w.x < 9) minY = 9;
    if (er.hp<=0 && w.x >= 9) minY = 9;
    return w.y >= minY && w.y <= H-0.3;
  }
  function tryDeploy(px,py){
    if (!G || G.over || G.selected<0) return false;
    const key = hand(G.p)[G.selected], c = CARDS[key], w = toWorld(px,py);
    if (!validDrop(key,w)) return false;
    if (G.p.elixir < c.cost){ G.texts.push({x:w.x,y:w.y,s:'Not enough elixir',t:0}); return true; }
    G.p.elixir -= c.cost; cycle(G.p, G.selected); G.selected = -1;
    spawn('blue', key, clamp(w.x,0.5,W-0.5), w.y);
    return true;
  }
  function hitButton(x,y){ for (let i=buttons.length-1;i>=0;i--){ const b=buttons[i]; if (x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h) return b; } return null; }

  function onDown(p){
    pointer = {x:p.x,y:p.y,sx:p.x,sy:p.y,down:true,drag:null,moved:false};
    const b = hitButton(p.x,p.y);
    if (screen==='battle'){
      if (b && b.card!=null){ G.selected = (G.selected===b.card ? -1 : b.card); pointer.drag = b.card; return; }
      if (G.selected>=0 && tryDeploy(p.x,p.y)) { return; }
    }
    if (b){ b.fn(); }
  }
  function onMove(p){
    pointer.x=p.x; pointer.y=p.y;
    if (Math.hypot(p.x-pointer.sx, p.y-pointer.sy) > 8) pointer.moved = true;
  }
  function onUp(){
    if (screen==='battle' && pointer.drag!=null && pointer.moved){
      if (!tryDeploy(pointer.x,pointer.y) && pointer.y < uiTop) G.selected = -1;
    }
    pointer.down=false; pointer.drag=null;
  }

  /* ---------- drawing helpers ---------- */
  const X = x => ox + x*tile, Y = y => oy + y*tile;
  function rr(x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
  function blob(x,y,r,fill,lw){ ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fillStyle=fill; ctx.fill(); ctx.lineWidth=lw||Math.max(2,r*0.16); ctx.strokeStyle=OUT; ctx.stroke(); }
  function ell(x,y,rx,ry,fill,stroke){ ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2); ctx.fillStyle=fill; ctx.fill(); if(stroke){ctx.lineWidth=Math.max(2,rx*0.12);ctx.strokeStyle=OUT;ctx.stroke();} }
  function eyes(x,y,s,face,angry){
    for (const k of [-1,1]){
      const ex = x + k*s*0.36 + face*s*0.12;
      ell(ex, y, s*0.2, s*0.24, '#fff', true);
      ell(ex + face*s*0.06, y + s*0.03, s*0.09, s*0.11, OUT);
    }
    if (angry){ ctx.strokeStyle=OUT; ctx.lineWidth=Math.max(2,s*0.1); ctx.beginPath();
      ctx.moveTo(x-s*0.58+face*s*0.12, y-s*0.32); ctx.lineTo(x-s*0.15+face*s*0.12, y-s*0.2);
      ctx.moveTo(x+s*0.58+face*s*0.12, y-s*0.32); ctx.lineTo(x+s*0.15+face*s*0.12, y-s*0.2); ctx.stroke(); }
  }
  function txt(s,x,y,size,fill,align,stroke){
    ctx.font = `900 ${size}px "Lilita One","Arial Black",Impact,sans-serif`;
    ctx.textAlign = align||'center'; ctx.textBaseline='middle';
    ctx.lineJoin='round'; ctx.lineWidth = Math.max(2,size*0.22); ctx.strokeStyle = stroke||OUT;
    ctx.strokeText(s,x,y); ctx.fillStyle=fill||'#fff'; ctx.fillText(s,x,y);
  }

  /* ---------- character art ---------- */
  function drawChar(key, team, x, y, s, face, walk, atk, flash, fly){
    const T = TEAM[team];
    const bob = Math.sin(walk)*s*0.08, lean = atk>0 ? face*s*0.15 : 0;
    ctx.save();
    if (!fly) ell(x, y+s*0.85, s*0.75, s*0.25, 'rgba(0,0,0,0.25)');
    else ell(x, y+s*1.6, s*0.6, s*0.2, 'rgba(0,0,0,0.18)');
    ctx.translate(x+lean, y+bob - (fly ? s*0.7 : 0));
    const body = flash>0 ? '#fff' : null;
    switch(key){
      case 'greg': {
        // greg body
        rr(-s*0.95,-s*0.2,s*1.9,s*1.15,s*0.5); ctx.fillStyle=body||'#7b7f8c'; ctx.fill(); ctx.lineWidth=s*0.13; ctx.strokeStyle=OUT; ctx.stroke();
        ctx.fillStyle=T.main; rr(-s*0.35,s*0.2,s*0.7,s*0.35,s*0.12); ctx.fill(); ctx.stroke();
        // hood
        blob(0,-s*0.55,s*0.78,body||'#6b6f7c',s*0.13);
        blob(face*s*0.08,-s*0.48,s*0.56,body||'#f2c9a0',s*0.1);
        eyes(face*s*0.08,-s*0.5,s*0.55,face,true);
        // strings
        ctx.strokeStyle=T.light; ctx.lineWidth=s*0.08; ctx.beginPath(); ctx.moveTo(-s*0.2,-s*0.05); ctx.lineTo(-s*0.24,s*0.25); ctx.moveTo(s*0.2,-s*0.05); ctx.lineTo(s*0.24,s*0.25); ctx.stroke();
        // fists
        blob(-s*0.95, s*0.45 + (atk>0?-s*0.3:0), s*0.28, body||'#f2c9a0');
        blob(s*0.95, s*0.45, s*0.28, body||'#f2c9a0');
        break; }
      case 'intern': case 'skater': case 'mallcop': case 'coffee': case 'replyguys': {
        const skin = ['#f2c9a0','#c98f5f','#8d5a3b','#f7d7b5'][(key.length+ (team==='blue'?1:0))%4];
        // body
        rr(-s*0.55,-s*0.05,s*1.1,s*0.95,s*0.35); ctx.fillStyle=body||T.main; ctx.fill(); ctx.lineWidth=s*0.14; ctx.strokeStyle=OUT; ctx.stroke();
        // head
        blob(0,-s*0.5,s*0.58,body||skin,s*0.13);
        eyes(face*s*0.05,-s*0.5,s*0.55,face,key==='mallcop');
        if (key==='intern'){
          ctx.strokeStyle='#ffd23f'; ctx.lineWidth=s*0.1; ctx.beginPath(); ctx.moveTo(-s*0.25,-s*0.02); ctx.lineTo(0,s*0.35); ctx.lineTo(s*0.25,-s*0.02); ctx.stroke();
          rr(-s*0.14,s*0.3,s*0.28,s*0.3,s*0.05); ctx.fillStyle='#fff'; ctx.fill(); ctx.lineWidth=s*0.07; ctx.strokeStyle=OUT; ctx.stroke();
          // messy hair
          ctx.fillStyle='#3a2a1e'; ctx.beginPath(); ctx.arc(0,-s*0.82,s*0.42,Math.PI,0); ctx.fill(); ctx.lineWidth=s*0.1; ctx.stroke();
        }
        if (key==='skater'){
          // backwards cap
          ctx.fillStyle=T.dark; ctx.beginPath(); ctx.arc(0,-s*0.78,s*0.5,Math.PI,0); ctx.fill(); ctx.lineWidth=s*0.12; ctx.strokeStyle=OUT; ctx.stroke();
          rr(-face*s*0.85 - s*0.25,-s*0.85,s*0.5,s*0.16,s*0.08); ctx.fill(); ctx.stroke();
          // board
          rr(-s*0.85,s*0.85,s*1.7,s*0.2,s*0.1); ctx.fillStyle='#e8a33d'; ctx.fill(); ctx.stroke();
          blob(-s*0.55,s*1.1,s*0.1,'#eee'); blob(s*0.55,s*1.1,s*0.1,'#eee');
        }
        if (key==='mallcop'){
          ctx.fillStyle='#2b2f4a'; rr(-s*0.6,-s*1.12,s*1.2,s*0.38,s*0.1); ctx.fill(); ctx.lineWidth=s*0.12; ctx.strokeStyle=OUT; ctx.stroke();
          rr(-s*0.75,-s*0.82,s*1.5,s*0.14,s*0.06); ctx.fill(); ctx.stroke();
          ctx.fillStyle='#ffd23f'; ctx.beginPath(); ctx.arc(0,-s*0.95,s*0.12,0,Math.PI*2); ctx.fill(); ctx.lineWidth=s*0.05; ctx.stroke();
          // flashlight
          rr(face*s*0.5,s*0.25,face*s*0.45,s*0.18,s*0.05); ctx.fillStyle='#333'; ctx.fill(); ctx.stroke();
          if (atk>0){ ctx.fillStyle='rgba(255,240,150,0.6)'; ctx.beginPath(); ctx.moveTo(face*s*0.95,s*0.34); ctx.lineTo(face*s*1.8,s*0.05); ctx.lineTo(face*s*1.8,s*0.65); ctx.fill(); }
        }
        if (key==='coffee'){
          // beanie
          ctx.fillStyle='#8a5a3c'; ctx.beginPath(); ctx.arc(0,-s*0.75,s*0.5,Math.PI,0); ctx.fill(); ctx.lineWidth=s*0.12; ctx.strokeStyle=OUT; ctx.stroke();
          blob(0,-s*1.25,s*0.12,'#c47a4a');
          // cup
          const cy = atk>0 ? -s*0.4 : s*0.2;
          rr(face*s*0.55,cy,s*0.36,s*0.45,s*0.06); ctx.fillStyle='#fff'; ctx.fill(); ctx.lineWidth=s*0.08; ctx.stroke();
          ctx.fillStyle='#7a4a2a'; ctx.fillRect(face*s*0.55+s*0.02,cy+s*0.15,s*0.32,s*0.12);
          ctx.fillStyle=T.main; rr(face*s*0.5,cy-s*0.08,s*0.46,s*0.12,s*0.04); ctx.fill(); ctx.stroke();
        }
        if (key==='replyguys'){
          // glasses + phone
          ctx.strokeStyle=OUT; ctx.lineWidth=s*0.08;
          ctx.strokeRect(face*s*0.05-s*0.5,-s*0.66,s*0.38,s*0.3); ctx.strokeRect(face*s*0.05+s*0.12,-s*0.66,s*0.38,s*0.3);
          ctx.fillStyle='#4a3020'; ctx.beginPath(); ctx.arc(0,-s*0.84,s*0.4,Math.PI*1.05,Math.PI*1.95); ctx.fill();
          rr(face*s*0.45,s*0.05,s*0.3,s*0.5,s*0.06); ctx.fillStyle='#222'; ctx.fill(); ctx.stroke();
          ctx.fillStyle=atk>0?'#7ef':'#4ad'; ctx.fillRect(face*s*0.45+s*0.05,s*0.1,s*0.2,s*0.36);
        }
        break; }
      case 'pigeons': {
        const flap = Math.sin(walk*2.5)*s*0.4;
        ctx.fillStyle=body||'#9aa3b5';
        ctx.beginPath(); ctx.moveTo(-s*0.2,0); ctx.quadraticCurveTo(-s*0.9,-s*0.2-flap,-s*1.0,s*0.2); ctx.closePath(); ctx.fill(); ctx.lineWidth=s*0.12; ctx.strokeStyle=OUT; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(s*0.2,0); ctx.quadraticCurveTo(s*0.9,-s*0.2-flap,s*1.0,s*0.2); ctx.closePath(); ctx.fill(); ctx.stroke();
        ell(0,0,s*0.55,s*0.48,body||'#b7bfcf',true);
        ell(0,s*0.05,s*0.3,s*0.22,T.main);
        blob(face*s*0.3,-s*0.45,s*0.32,body||'#7c86a0',s*0.1);
        ell(face*s*0.38,-s*0.5,s*0.09,s*0.1,'#fff',true);
        ctx.fillStyle='#ff9a2e'; ctx.beginPath(); ctx.moveTo(face*s*0.58,-s*0.45); ctx.lineTo(face*s*0.82,-s*0.38); ctx.lineTo(face*s*0.58,-s*0.32); ctx.fill(); ctx.lineWidth=s*0.06; ctx.stroke();
        break; }
      case 'drone': {
        const spin = walk*8;
        for (const [ax,ay] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
          ctx.strokeStyle=OUT; ctx.lineWidth=s*0.14; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(ax*s*0.75,ay*s*0.5); ctx.stroke();
          ctx.save(); ctx.translate(ax*s*0.75,ay*s*0.5); ctx.rotate(spin*(ax*ay));
          ell(0,0,s*0.42,s*0.1,'rgba(220,230,255,0.75)',true); ctx.restore();
        }
        rr(-s*0.5,-s*0.3,s*1.0,s*0.6,s*0.2); ctx.fillStyle=body||T.main; ctx.fill(); ctx.lineWidth=s*0.13; ctx.strokeStyle=OUT; ctx.stroke();
        blob(face*s*0.15,s*0.25,s*0.22,'#222',s*0.08); blob(face*s*0.15,s*0.25,s*0.09,atk>0?'#ff4':'#e33',s*0.04);
        break; }
      case 'doggo': {
        const leg = Math.sin(walk*1.5)*s*0.18;
        for (const lx of [-0.45,0.45]){ rr(lx*s - s*0.1, s*0.25+ (lx>0?leg:-leg), s*0.22, s*0.5, s*0.08); ctx.fillStyle=body||'#d79a3d'; ctx.fill(); ctx.lineWidth=s*0.1; ctx.strokeStyle=OUT; ctx.stroke(); }
        ell(0,s*0.1,s*0.85,s*0.5,body||'#e8ae4c',true);
        ctx.strokeStyle=OUT; ctx.lineWidth=s*0.16; ctx.beginPath(); ctx.moveTo(-face*s*0.8,0); ctx.quadraticCurveTo(-face*s*1.2,-s*0.5+leg,-face*s*1.0,-s*0.7); ctx.stroke();
        ctx.strokeStyle=body||'#e8ae4c'; ctx.lineWidth=s*0.08; ctx.stroke();
        blob(face*s*0.6,-s*0.4,s*0.48,body||'#efbb5c',s*0.12);
        ell(face*s*0.35,-s*0.75,s*0.18,s*0.3,body||'#c98a30',true);
        ell(face*s*0.95,-s*0.3,s*0.2,s*0.15,'#f7d7a0',true);
        blob(face*s*1.1,-s*0.36,s*0.08,OUT,1);
        ell(face*s*0.68,-s*0.5,s*0.09,s*0.11,OUT);
        // collar
        ctx.strokeStyle=T.main; ctx.lineWidth=s*0.14; ctx.beginPath(); ctx.arc(face*s*0.6,-s*0.4,s*0.42,face>0?1.9:0.4,face>0?2.7:1.2); ctx.stroke();
        if (atk>0){ ctx.fillStyle='#fff'; txt('WOOF', face*s*1.4,-s*1.0,s*0.4,'#fff'); }
        break; }
      case 'server': {
        rr(-s*0.7,-s*1.3,s*1.4,s*2.0,s*0.15); ctx.fillStyle=body||'#2f3446'; ctx.fill(); ctx.lineWidth=s*0.12; ctx.strokeStyle=OUT; ctx.stroke();
        for (let i=0;i<4;i++){ rr(-s*0.55,-s*1.15+i*s*0.45,s*1.1,s*0.34,s*0.06); ctx.fillStyle='#454b61'; ctx.fill(); ctx.lineWidth=s*0.06; ctx.stroke();
          for (let j=0;j<3;j++){ const on = ((t*4+i+j*2)|0)%3!==0; ctx.fillStyle = on ? (j===0?T.light:'#5f6') : '#234'; ctx.fillRect(-s*0.42+j*s*0.2,-s*1.04+i*s*0.45,s*0.1,s*0.1); } }
        ctx.fillStyle=T.main; rr(-s*0.75,-s*1.45,s*1.5,s*0.25,s*0.08); ctx.fill(); ctx.lineWidth=s*0.1; ctx.stroke();
        // antenna
        ctx.strokeStyle=OUT; ctx.lineWidth=s*0.1; ctx.beginPath(); ctx.moveTo(0,-s*1.45); ctx.lineTo(0,-s*1.9); ctx.stroke();
        blob(0,-s*1.95,s*0.12, atk>0?'#ff6':'#9cf', s*0.06);
        break; }
    }
    ctx.restore();
  }

  function drawCardArt(key, x, y, s, team){
    const c = CARDS[key];
    if (key==='galaxy'){
      const g = ctx.createRadialGradient(x,y,0,x,y,s*1.1); g.addColorStop(0,'#fff'); g.addColorStop(0.25,'#f6c'); g.addColorStop(0.6,'#73f'); g.addColorStop(1,'rgba(40,10,90,0)');
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,s*1.1,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,0.8)'; ctx.lineWidth=s*0.08;
      for (let a=0;a<2;a++){ ctx.beginPath(); for (let i=0;i<30;i++){ const r=i/30*s, an=i*0.35+a*Math.PI+t; ctx.lineTo(x+Math.cos(an)*r, y+Math.sin(an)*r*0.7); } ctx.stroke(); }
      return;
    }
    if (key==='lag'){
      blob(x,y,s*0.85,'#bfe9ff',s*0.12);
      ctx.strokeStyle='#2a6fd6'; ctx.lineWidth=s*0.12;
      ctx.beginPath(); ctx.arc(x,y,s*0.5,-Math.PI*0.5, -Math.PI*0.5 + (t*3%(Math.PI*2))); ctx.stroke();
      txt('LAG', x, y+s*0.05, s*0.45, '#fff', 'center', '#1a3a7a');
      return;
    }
    const n = c.count||1;
    if (n>1){ for (let i=0;i<Math.min(n,3);i++){ const ax = x + (i-(Math.min(n,3)-1)/2)*s*0.6; drawChar(key, team, ax, y + (i%2)*s*0.15, s*0.55, 1, i, 0, 0, false); } }
    else drawChar(key, team, x, y+ (key==='server'?s*0.3:0), key==='greg'?s*0.62:s*0.72, 1, 0, 0, 0, false);
  }

  /* ---------- arena ---------- */
  function drawArena(){
    // grass
    for (let gy=0; gy<H; gy++) for (let gx=0; gx<W; gx++){
      ctx.fillStyle = (gx+gy)%2 ? '#7ccf4f' : '#86d957';
      ctx.fillRect(X(gx), Y(gy), tile+0.5, tile+0.5);
    }
    // deploy zone tint while placing
    if (G && G.selected>=0){
      const key = hand(G.p)[G.selected];
      if (CARDS[key].kind!=='spell'){
        ctx.fillStyle='rgba(255,60,60,0.18)'; ctx.fillRect(X(0),Y(0),tile*W,tile*(RIVER+0.9));
        const el = G.towers.find(t=>t.team==='red'&&t.kind==='left'), er = G.towers.find(t=>t.team==='red'&&t.kind==='right');
        ctx.fillStyle='#86d957';
        if (el.hp<=0){ ctx.fillStyle='rgba(255,255,255,0.15)'; ctx.fillRect(X(0),Y(9),tile*9,tile*(RIVER+0.9-9)); }
        if (er.hp<=0){ ctx.fillStyle='rgba(255,255,255,0.15)'; ctx.fillRect(X(9),Y(9),tile*9,tile*(RIVER+0.9-9)); }
      }
    }
    // lanes (dirt paths)
    ctx.fillStyle='rgba(214,180,110,0.55)';
    for (const bx of BRIDGES){ rr(X(bx-0.8),Y(4),tile*1.6,tile*22,tile*0.6); ctx.fill(); }
    rr(X(3.5),Y(1.2),tile*11,tile*1.4,tile*0.6); ctx.fill();
    rr(X(3.5),Y(27.4),tile*11,tile*1.4,tile*0.6); ctx.fill();
    // river
    ctx.fillStyle='#2f9be0'; ctx.fillRect(X(0),Y(RIVER-0.75),tile*W,tile*1.5);
    ctx.fillStyle='#55b8f2'; ctx.fillRect(X(0),Y(RIVER-0.75),tile*W,tile*0.3);
    ctx.strokeStyle='rgba(255,255,255,0.5)'; ctx.lineWidth=Math.max(1,tile*0.08);
    for (let i=0;i<9;i++){ const wx = ((i*2.3 + t*0.6)%W); ctx.beginPath(); ctx.arc(X(wx),Y(RIVER+0.15),tile*0.3,Math.PI*1.1,Math.PI*1.9); ctx.stroke(); }
    ctx.fillStyle='#5aa83a'; ctx.fillRect(X(0),Y(RIVER-0.95),tile*W,tile*0.2); ctx.fillRect(X(0),Y(RIVER+0.75),tile*W,tile*0.2);
    // bridges
    for (const bx of BRIDGES){
      rr(X(bx-1),Y(RIVER-1.1),tile*2,tile*2.2,tile*0.2); ctx.fillStyle='#b97a3e'; ctx.fill(); ctx.lineWidth=Math.max(2,tile*0.12); ctx.strokeStyle=OUT; ctx.stroke();
      ctx.strokeStyle='rgba(60,30,10,0.5)'; ctx.lineWidth=Math.max(1,tile*0.06);
      for (let i=1;i<5;i++){ ctx.beginPath(); ctx.moveTo(X(bx-1),Y(RIVER-1.1+i*0.44)); ctx.lineTo(X(bx+1),Y(RIVER-1.1+i*0.44)); ctx.stroke(); }
    }
    // decorative bushes & rocks along edges
    const deco = [[0.6,8],[17.3,9.5],[0.7,20],[17.2,21.5],[0.8,13],[17.1,17]];
    for (const [dx,dy] of deco){ blob(X(dx),Y(dy),tile*0.45,'#3f9a35'); blob(X(dx+0.25),Y(dy-0.25),tile*0.3,'#55b844'); }
  }

  function drawTower(tw){
    const T = TEAM[tw.team], s = tile, x = X(tw.x), y = Y(tw.y);
    if (tw.hp<=0){
      ell(x,y+s*0.4,s*1.2,s*0.6,'#6b6258',true);
      for (let i=0;i<5;i++) blob(x+(i-2)*s*0.4, y+s*0.2+(i%2)*s*0.25, s*0.25, '#8e857a');
      return;
    }
    const king = tw.kind==='king', w = king?3.0:2.3, h = king?2.6:2.2;
    const fl = tw.flash>0;
    ell(x, y+s*h*0.45, s*w*0.55, s*0.45, 'rgba(0,0,0,0.25)');
    // stone base
    rr(x-s*w/2, y-s*h*0.35, s*w, s*h*0.85, s*0.3); ctx.fillStyle = fl?'#fff':'#c9c2b6'; ctx.fill(); ctx.lineWidth=Math.max(2,s*0.14); ctx.strokeStyle=OUT; ctx.stroke();
    ctx.strokeStyle='rgba(0,0,0,0.15)'; ctx.lineWidth=Math.max(1,s*0.07);
    for (let i=1;i<3;i++){ ctx.beginPath(); ctx.moveTo(x-s*w/2+s*0.15, y-s*h*0.35+i*s*h*0.28); ctx.lineTo(x+s*w/2-s*0.15, y-s*h*0.35+i*s*h*0.28); ctx.stroke(); }
    // roof / platform
    rr(x-s*w*0.58, y-s*h*0.62, s*w*1.16, s*h*0.34, s*0.2); ctx.fillStyle = fl?'#fff':T.main; ctx.fill(); ctx.lineWidth=Math.max(2,s*0.14); ctx.strokeStyle=OUT; ctx.stroke();
    for (let i=0;i<4;i++){ rr(x-s*w*0.5+i*s*w*0.33-s*0.15, y-s*h*0.82, s*0.32, s*0.28, s*0.06); ctx.fillStyle=T.dark; ctx.fill(); ctx.lineWidth=Math.max(1.5,s*0.08); ctx.stroke(); }
    if (king){
      // HQ dish with G
      blob(x, y-s*h*0.95, s*0.7, fl?'#fff':'#e9edf5', s*0.12);
      txt('G', x, y-s*h*0.95, s*0.8, T.main);
      if (!tw.active){ txt('z', x+s*0.9, y-s*h*1.3 - Math.sin(t*2)*s*0.15, s*0.5, '#fff'); }
    } else {
      // little defender on top
      const face = tw.target ? (tw.target.x<tw.x?-1:1) : 1;
      drawChar('intern', tw.team, x, y-s*h*0.95, s*0.42, face, 0, tw.cd>tw.hit-0.15?0.1:0, 0, false);
    }
    // flag
    ctx.strokeStyle=OUT; ctx.lineWidth=Math.max(1.5,s*0.08); ctx.beginPath(); ctx.moveTo(x+s*w*0.45,y-s*h*0.6); ctx.lineTo(x+s*w*0.45,y-s*h*1.35); ctx.stroke();
    ctx.fillStyle=T.light; ctx.beginPath(); const fw = Math.sin(t*5)*s*0.08;
    ctx.moveTo(x+s*w*0.45,y-s*h*1.35); ctx.lineTo(x+s*w*0.45+s*0.6,y-s*h*1.22+fw); ctx.lineTo(x+s*w*0.45,y-s*h*1.08); ctx.fill(); ctx.stroke();
    // hp bar
    hpBar(x, y + s*h*0.62, s*w*0.9, s*0.38, tw.hp/tw.max, tw.team, Math.ceil(tw.hp));
  }

  function hpBar(x,y,w,h,f,team,num){
    rr(x-w/2,y,w,h,h/2); ctx.fillStyle='#2a2438'; ctx.fill(); ctx.lineWidth=Math.max(1.5,h*0.2); ctx.strokeStyle=OUT; ctx.stroke();
    if (f>0){ rr(x-w/2+h*0.15,y+h*0.15,(w-h*0.3)*f,h*0.7,h*0.35); ctx.fillStyle=TEAM[team].main; ctx.fill(); }
    if (num!=null && h>9) txt(String(num), x, y+h/2, h*0.75, '#fff');
  }

  function drawUnit(u){
    const s = tile*u.r*1.45, x = X(u.x), y = Y(u.y);
    ctx.save();
    if (u.deploy>0){ ctx.globalAlpha = 0.5 + 0.5*(1-u.deploy/0.7); }
    drawChar(u.key, u.team, x, y, s, u.face, u.walk, u.atk, u.flash, u.fly);
    ctx.restore();
    if (u.stun>0){ ctx.fillStyle='rgba(160,220,255,0.45)'; ctx.beginPath(); ctx.arc(x,y-(u.fly?s*0.7:0),s*1.2,0,Math.PI*2); ctx.fill(); }
    if (u.hp < u.max || u.isBuilding){
      hpBar(x, y - s*(u.fly?2.3:1.55) - (u.isBuilding?s*0.8:0), Math.max(tile*1.1, s*1.6), Math.max(4,tile*0.2), u.hp/u.max, u.team);
    }
  }

  function drawProj(p){
    const x = X(p.x), y = Y(p.y), s = tile;
    ctx.save(); ctx.translate(x,y); ctx.rotate(p.ang||0);
    if (p.type==='arrow'){ ctx.strokeStyle=OUT; ctx.lineWidth=Math.max(2,s*0.12); ctx.beginPath(); ctx.moveTo(-s*0.4,0); ctx.lineTo(s*0.3,0); ctx.stroke(); ctx.fillStyle='#ddd'; ctx.beginPath(); ctx.moveTo(s*0.45,0); ctx.lineTo(s*0.2,-s*0.12); ctx.lineTo(s*0.2,s*0.12); ctx.fill(); }
    else if (p.type==='coffee'){ ctx.rotate(-(p.ang||0) + t*12); rr(-s*0.15,-s*0.2,s*0.3,s*0.4,s*0.05); ctx.fillStyle='#fff'; ctx.fill(); ctx.lineWidth=Math.max(1.5,s*0.07); ctx.strokeStyle=OUT; ctx.stroke(); ctx.fillStyle='#7a4a2a'; ctx.fillRect(-s*0.12,-s*0.18,s*0.24,s*0.1); }
    else if (p.type==='laser'){ ctx.fillStyle='#ff4040'; rr(-s*0.35,-s*0.06,s*0.7,s*0.12,s*0.06); ctx.fill(); }
    else if (p.type==='bolt'){ ctx.strokeStyle=TEAM[p.team].light; ctx.lineWidth=Math.max(2,s*0.12); ctx.beginPath(); ctx.moveTo(-s*0.4,0); ctx.lineTo(-s*0.1,-s*0.15); ctx.lineTo(s*0.1,s*0.15); ctx.lineTo(s*0.4,0); ctx.stroke(); }
    else if (p.type==='text'){ ctx.rotate(-(p.ang||0)); rr(-s*0.4,-s*0.25,s*0.8,s*0.5,s*0.15); ctx.fillStyle='#fff'; ctx.fill(); ctx.lineWidth=Math.max(1.5,s*0.07); ctx.strokeStyle=OUT; ctx.stroke(); txt('!?',0,0,s*0.35,TEAM[p.team].main,'center','#fff'); }
    ctx.restore();
  }

  function drawFx(f){
    const k = f.t/f.dur, x = X(f.x), y = Y(f.y);
    if (f.type==='puff'){ ctx.globalAlpha = 1-k; blob(x,y,tile*0.35*f.s*(1+k),'#f4f0e8', Math.max(1,tile*0.06)); ctx.globalAlpha=1; }
    else if (f.type==='drop'){ ctx.strokeStyle=TEAM[f.team].light; ctx.globalAlpha=1-k; ctx.lineWidth=tile*0.15; ctx.beginPath(); ctx.ellipse(x,y,tile*(0.5+k*1.2),tile*(0.25+k*0.6),0,0,Math.PI*2); ctx.stroke(); ctx.globalAlpha=1; }
    else if (f.type==='galaxy'){
      const r = tile*f.r, fall = k<0.55 ? (1-k/0.55) : 0;
      if (k<0.55){ drawCardArt('galaxy', x, y - fall*tile*6, tile*0.9, f.team); ell(x,y,r*(1-fall*0.6),r*0.5*(1-fall*0.6),'rgba(80,0,120,0.25)'); }
      else { const e = (k-0.55)/0.45; ctx.globalAlpha = 1-e; const g = ctx.createRadialGradient(x,y,0,x,y,r*(0.6+e*0.6)); g.addColorStop(0,'#fff'); g.addColorStop(0.3,'#f6c'); g.addColorStop(0.7,'#73f'); g.addColorStop(1,'rgba(60,0,140,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r*(0.6+e*0.6),0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1; }
    }
    else if (f.type==='lag'){
      const r = tile*f.r; ctx.globalAlpha = k<0.55 ? k/0.55*0.7 : (1-k)/0.45*0.7;
      ctx.fillStyle='#bfe9ff'; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle='#2a6fd6'; ctx.lineWidth=tile*0.15; ctx.stroke();
      ctx.globalAlpha=1; if (k>0.5) txt('LAG', x, y, tile*0.9, '#fff', 'center', '#1a3a7a');
    }
  }

  /* ---------- HUD ---------- */
  function drawTop(){
    ctx.fillStyle='#2b2140'; ctx.fillRect(0,0,cw,oy);
    const m = Math.floor(Math.max(0,G.time)/60), s = Math.floor(Math.max(0,G.time)%60);
    txt(G.b.name, 10, oy/2, Math.min(16,oy*0.42), TEAM.red.light, 'left');
    rr(cw/2-46, 5, 92, oy-10, 10); ctx.fillStyle='#1a1428'; ctx.fill();
    txt(`${m}:${String(s).padStart(2,'0')}`, cw/2, oy/2, oy*0.48, G.overtime||G.time<60 ? '#ffd23f' : '#fff');
    const cs = Math.min(18, oy*0.45);
    for (let i=0;i<3;i++){ ctx.globalAlpha = i < G.b.crowns ? 1 : 0.25; txt('👑', cw-14-i*cs*1.2, oy/2, cs, '#fff','center'); }
    ctx.globalAlpha = 1;
  }

  function drawHUD(){
    const top = uiTop, h = chh - top;
    const g = ctx.createLinearGradient(0,top,0,chh); g.addColorStop(0,'#3a2c55'); g.addColorStop(1,'#22183a');
    ctx.fillStyle=g; ctx.fillRect(0,top,cw,h);
    ctx.fillStyle='#5b4687'; ctx.fillRect(0,top,cw,3);
    // your crowns
    const cs = Math.min(16, h*0.12);
    for (let i=0;i<3;i++){ ctx.globalAlpha = i < G.p.crowns ? 1 : 0.25; txt('👑', 14+i*cs*1.2, top+cs*0.9, cs, '#fff'); }
    ctx.globalAlpha=1;
    // elixir bar
    const barH = Math.max(14, h*0.14), barY = chh - barH - 8, pad = 10;
    const nextW = Math.min(cw*0.15, h*0.45);
    const bx = pad + nextW + 8, bw = cw - bx - pad;
    rr(bx, barY, bw, barH, barH/2); ctx.fillStyle='#160f26'; ctx.fill(); ctx.lineWidth=2.5; ctx.strokeStyle=OUT; ctx.stroke();
    const f = G.p.elixir/10;
    if (f>0){ rr(bx+2, barY+2, (bw-4)*f, barH-4, (barH-4)/2); const eg = ctx.createLinearGradient(0,barY,0,barY+barH); eg.addColorStop(0,'#ff8cf5'); eg.addColorStop(1,'#c02fd1'); ctx.fillStyle=eg; ctx.fill(); }
    ctx.strokeStyle='rgba(0,0,0,0.35)'; ctx.lineWidth=1.5;
    for (let i=1;i<10;i++){ ctx.beginPath(); ctx.moveTo(bx+bw*i/10, barY+3); ctx.lineTo(bx+bw*i/10, barY+barH-3); ctx.stroke(); }
    // elixir drop + number
    const dx = bx - 2, dy = barY + barH/2;
    ctx.beginPath(); ctx.moveTo(dx, dy-barH*0.95); ctx.quadraticCurveTo(dx+barH*0.85, dy+barH*0.1, dx, dy+barH*0.75); ctx.quadraticCurveTo(dx-barH*0.85, dy+barH*0.1, dx, dy-barH*0.95);
    ctx.fillStyle='#e24ff0'; ctx.fill(); ctx.lineWidth=2.5; ctx.strokeStyle=OUT; ctx.stroke();
    txt(String(Math.floor(G.p.elixir)), dx, dy+barH*0.08, barH*0.8, '#fff');
    if (G.overtime || G.time<60) txt('2x', bx+bw-16, barY-8, 12, '#ffd23f');

    // cards
    const handKeys = hand(G.p), next = G.p.queue[4];
    const cardsTop = top + cs*1.8, cardsH = barY - cardsTop - 8;
    const cw4 = (cw - pad*2 - nextW - 8 - 3*6)/4;
    const cardW = Math.min(cw4, cardsH*0.78), cardH = cardW/0.78;
    const startX = pad + nextW + 8 + (cw - pad*2 - nextW - 8 - (cardW*4+18))/2;
    // next
    const nW = Math.min(nextW, cardW*0.65), nH = nW/0.78;
    txt('Next', pad + nextW/2, cardsTop + cardsH - nH - 8, 11, '#c9b8ff');
    drawCard(next, pad + (nextW-nW)/2, cardsTop + cardsH - nH, nW, nH, false, false);
    for (let i=0;i<4;i++){
      const key = handKeys[i];
      let x = startX + i*(cardW+6), y = cardsTop + (cardsH-cardH)/2;
      const sel = G.selected===i;
      if (sel) y -= 10;
      if (sel && pointer.down && pointer.drag===i && pointer.moved){
        if (pointer.y < uiTop){
          // ghost on arena
          const w = toWorld(pointer.x, pointer.y), ok = validDrop(key, w);
          ctx.globalAlpha = 0.55;
          if (CARDS[key].kind==='spell'){ ctx.fillStyle='rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.arc(pointer.x,pointer.y,tile*CARDS[key].radius,0,Math.PI*2); ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.stroke(); }
          else drawCardArt(key, pointer.x, pointer.y, tile*0.9, 'blue');
          ctx.globalAlpha = 1;
          if (!ok) txt('✕', pointer.x, pointer.y-tile*1.4, tile, '#ff5a5a');
        } else { x = pointer.x - cardW/2; y = pointer.y - cardH/2; }
      }
      drawCard(key, x, y, cardW, cardH, sel, G.p.elixir < CARDS[key].cost);
      buttons.push({x:startX + i*(cardW+6), y:cardsTop, w:cardW, h:cardsH, card:i, fn:()=>{}});
    }
  }

  function drawCard(key, x, y, w, h, sel, dim){
    const c = CARDS[key];
    const frame = c.kind==='spell' ? '#7d4fd6' : c.kind==='building' ? '#4c6d8f' : '#e09a2e';
    rr(x, y, w, h, w*0.12); ctx.fillStyle=frame; ctx.fill(); ctx.lineWidth=Math.max(2,w*0.05); ctx.strokeStyle = sel ? '#fff' : OUT; ctx.stroke();
    rr(x+w*0.08, y+w*0.08, w*0.84, h-w*0.16, w*0.08);
    const g = ctx.createLinearGradient(0,y,0,y+h); g.addColorStop(0,'#9fd7ff'); g.addColorStop(1,'#4a8fd8'); ctx.fillStyle=g; ctx.fill();
    ctx.save(); rr(x+w*0.08, y+w*0.08, w*0.84, h-w*0.16, w*0.08); ctx.clip();
    drawCardArt(key, x+w/2, y+h*0.5, w*0.38, 'blue');
    ctx.restore();
    if (w > 46) txt(c.name.length>11? c.name.split(' ')[0] : c.name, x+w/2, y+h-w*0.2, Math.min(12,w*0.16), '#fff');
    // cost bubble
    const r = w*0.2;
    ctx.beginPath(); ctx.arc(x+w*0.12, y+w*0.12, r, 0, Math.PI*2); ctx.fillStyle='#e24ff0'; ctx.fill(); ctx.lineWidth=Math.max(1.5,r*0.2); ctx.strokeStyle=OUT; ctx.stroke();
    txt(String(c.cost), x+w*0.12, y+w*0.13, r*1.25, '#fff');
    if (dim){ rr(x, y, w, h, w*0.12); ctx.fillStyle='rgba(20,10,40,0.5)'; ctx.fill(); }
  }

  function button(label, x, y, w, h, color, fn, size){
    const pressed = pointer.down && pointer.sx>=x && pointer.sx<=x+w && pointer.sy>=y && pointer.sy<=y+h;
    const dy = pressed ? 3 : 0;
    rr(x, y+5, w, h, h*0.3); ctx.fillStyle='rgba(0,0,0,0.35)'; ctx.fill();
    rr(x, y+dy, w, h, h*0.3); ctx.fillStyle=color; ctx.fill(); ctx.lineWidth=3; ctx.strokeStyle=OUT; ctx.stroke();
    rr(x+5, y+dy+4, w-10, h*0.35, h*0.18); ctx.fillStyle='rgba(255,255,255,0.25)'; ctx.fill();
    txt(label, x+w/2, y+h/2+dy, size||h*0.42, '#fff');
    buttons.push({x,y,w,h,fn});
  }

  /* ---------- screens ---------- */
  function drawMenu(){
    const g = ctx.createLinearGradient(0,0,0,chh); g.addColorStop(0,'#4fb0ff'); g.addColorStop(0.55,'#7ccf4f'); g.addColorStop(1,'#4c9a32');
    ctx.fillStyle=g; ctx.fillRect(0,0,cw,chh);
    // floating clouds
    for (let i=0;i<4;i++){ const cx = ((i*137 + t*12) % (cw+120)) - 60, cy = 40 + i*36; ctx.fillStyle='rgba(255,255,255,0.8)'; for (const [a,b,r] of [[0,0,18],[18,-6,22],[38,0,16]]){ ctx.beginPath(); ctx.arc(cx+a,cy+b,r,0,Math.PI*2); ctx.fill(); } }
    const s = Math.min(cw, chh*0.6);
    txt('CROWN', cw/2, chh*0.17, s*0.15, '#ffd23f', 'center');
    txt('RUSH', cw/2, chh*0.17 + s*0.14, s*0.17, '#fff', 'center');
    // showcase characters
    const by = chh*0.47;
    drawChar('greg','blue', cw/2, by, s*0.12, 1, t*3, 0, 0, false);
    drawChar('doggo','blue', cw/2 - s*0.3, by+s*0.05, s*0.09, 1, t*4, 0, 0, false);
    drawChar('drone','red', cw/2 + s*0.3, by - s*0.05, s*0.08, -1, t*4, 0, 0, true);
    drawChar('pigeons','red', cw/2 + s*0.18, by - s*0.2, s*0.05, -1, t*5, 0, 0, true);
    const bw = Math.min(240, cw*0.65), bh = Math.min(64, chh*0.085);
    button('BATTLE', cw/2-bw/2, chh*0.63, bw, bh, '#ffb02e', ()=>{ newBattle(); screen='battle'; });
    button('MY DECK', cw/2-bw/2, chh*0.63+bh+16, bw, bh*0.8, '#3d8bff', ()=>{ deckSel = deck.slice(); infoCard=null; screen='deck'; });
    // deck preview
    const pw = Math.min(34, cw/11);
    for (let i=0;i<8;i++){ drawCard(deck[i], cw/2 - (pw*8+7*4)/2 + i*(pw+4), chh*0.63+bh*1.8+30, pw, pw/0.78, false, false); }
  }

  function drawDeck(){
    ctx.fillStyle='#2b2140'; ctx.fillRect(0,0,cw,chh);
    txt('Build your deck', cw/2, 30, Math.min(26,cw*0.07), '#fff');
    txt(`${deckSel.length}/8 picked  ·  avg ${(deckSel.reduce((a,k)=>a+CARDS[k].cost,0)/Math.max(1,deckSel.length)).toFixed(1)} elixir`, cw/2, 56, 13, deckSel.length===8?'#7dff8a':'#ffd23f');
    const cols = 4, pad = 12, gap = 8;
    const w = Math.min((cw - pad*2 - gap*(cols-1))/cols, ((chh-250)/3 - gap)*0.78), h = w/0.78;
    const sx = (cw - (w*cols + gap*(cols-1)))/2;
    ALL.forEach((k,i)=>{
      const x = sx + (i%cols)*(w+gap), y = 76 + Math.floor(i/cols)*(h+gap);
      const inDeck = deckSel.includes(k);
      drawCard(k, x, y, w, h, infoCard===k, !inDeck);
      if (inDeck){ ctx.beginPath(); ctx.arc(x+w-8, y+8, 9, 0, Math.PI*2); ctx.fillStyle='#38d26a'; ctx.fill(); ctx.lineWidth=2; ctx.strokeStyle=OUT; ctx.stroke(); txt('✓', x+w-8, y+9, 11, '#fff'); }
      buttons.push({x,y,w,h,fn:()=>{
        infoCard = k;
        if (inDeck) deckSel = deckSel.filter(z=>z!==k);
        else if (deckSel.length<8) deckSel = deckSel.concat(k);
        beep(inDeck?330:550,0.05,'triangle',0.04);
      }});
    });
    const iy = 76 + 3*(h+gap) + 4;
    if (infoCard){
      const c = CARDS[infoCard];
      rr(pad, iy, cw-pad*2, 70, 12); ctx.fillStyle='#3d2f5c'; ctx.fill();
      txt(c.name, pad+12, iy+16, 15, '#ffd23f', 'left');
      ctx.font='600 12px system-ui,sans-serif'; ctx.fillStyle='#e8e0ff'; ctx.textAlign='left';
      wrap(c.desc, pad+12, iy+36, cw-pad*2-24, 15);
      const stats = c.kind==='spell' ? `Damage ${c.dmg}` : `HP ${c.hp}  ·  DMG ${c.dmg}${c.count>1?'  ×'+c.count:''}${c.fly?'  ·  Flying':''}`;
      ctx.fillStyle='#a99bd6'; ctx.fillText(stats, pad+12, iy+62);
    } else {
      txt('Tap cards to add or remove them', cw/2, iy+30, 13, '#a99bd6');
    }
    const bw = (cw - pad*3)/2, bh = 50, by = chh - bh - 22;
    button('RANDOM', pad, by, bw, bh, '#8a5bd6', ()=>{ deckSel = shuffle(ALL).slice(0,8); infoCard=null; }, 18);
    button(deckSel.length===8?'SAVE':'PICK 8', pad*2+bw, by, bw, bh, deckSel.length===8?'#38b25a':'#666', ()=>{
      if (deckSel.length===8){ deck = deckSel.slice(); saveDeck(deck); screen='menu'; }
    }, 18);
  }
  function wrap(s,x,y,maxW,lh){ const words=s.split(' '); let line=''; for (const w of words){ const tl=line?line+' '+w:w; if (ctx.measureText(tl).width>maxW){ ctx.fillText(line,x,y); line=w; y+=lh; } else line=tl; } ctx.fillText(line,x,y); }

  function drawResult(){
    drawBattle();
    ctx.fillStyle='rgba(15,8,30,0.72)'; ctx.fillRect(0,0,cw,chh);
    const r = G.result, s = Math.min(cw, chh*0.6);
    const title = r==='win'?'VICTORY!':r==='lose'?'DEFEAT':'DRAW';
    const col = r==='win'?'#ffd23f':r==='lose'?'#ff6a6a':'#cfd6ff';
    const bounce = Math.sin(t*4)*4;
    txt(title, cw/2, chh*0.25 + bounce, s*0.14, col);
    txt(`${G.p.crowns}  👑  ${G.b.crowns}`, cw/2, chh*0.37, s*0.1, '#fff');
    txt(`vs ${G.b.name}`, cw/2, chh*0.44, 15, '#c9b8ff');
    if (r==='win') txt(`+${8 + G.p.crowns*4} galaxies`, cw/2, chh*0.5, 18, '#f6a3ff');
    drawChar(r==='lose'?'pigeons':'greg', 'blue', cw/2, chh*0.6, s*0.09, 1, t*4, r==='win'?Math.sin(t*6)>0?0.2:0:0, 0, r==='lose');
    const bw = Math.min(220, cw*0.6), bh = 54;
    button('PLAY AGAIN', cw/2-bw/2, chh*0.72, bw, bh, '#ffb02e', ()=>{ newBattle(); screen='battle'; }, 20);
    button('MENU', cw/2-bw/2, chh*0.72+bh+14, bw, bh*0.8, '#3d8bff', ()=>{ screen='menu'; G=null; }, 18);
  }

  function drawBattle(){
    ctx.save();
    if (G.shake>0) ctx.translate((Math.random()-0.5)*G.shake*14, (Math.random()-0.5)*G.shake*14);
    ctx.fillStyle='#3f2f5e'; ctx.fillRect(0,0,cw,chh);
    drawArena();
    // depth sort everything by y
    const ground = [];
    for (const tw of G.towers) ground.push({y:tw.y, d:()=>drawTower(tw)});
    for (const u of G.units) if (!u.fly) ground.push({y:u.y, d:()=>drawUnit(u)});
    ground.sort((a,b)=>a.y-b.y).forEach(o=>o.d());
    for (const u of G.units) if (u.fly) drawUnit(u);
    for (const p of G.projs) drawProj(p);
    for (const f of G.fx) drawFx(f);
    for (const tx of G.texts){
      const k = tx.t/1.4; ctx.globalAlpha = 1-k*k;
      txt(tx.s, X(tx.x), Y(tx.y) - k*tile*2, tx.big ? tile*1.6 : tile*0.6, '#fff');
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    drawTop();
    drawHUD();
    if (G.banner>0){
      ctx.globalAlpha = Math.min(1, G.banner*2);
      rr(cw*0.1, chh*0.4, cw*0.8, 64, 16); ctx.fillStyle='rgba(30,20,60,0.85)'; ctx.fill();
      txt('FIGHT!', cw/2, chh*0.4+32, 38, '#ffd23f');
      ctx.globalAlpha = 1;
    }
    if (G.over && screen==='battle'){
      txt(G.result==='win'?'VICTORY!':G.result==='lose'?'DEFEAT':'DRAW', cw/2, chh*0.42, Math.min(54,cw*0.14), G.result==='win'?'#ffd23f':'#ff6a6a');
    }
  }

  function update(dt){
    t += dt;
    if (screen==='battle' || screen==='result') step(dt);
  }
  function render(c){
    ctx = c; buttons = [];
    ctx.save(); ctx.beginPath(); ctx.rect(0,0,cw,chh); ctx.clip();
    if (screen==='menu') drawMenu();
    else if (screen==='deck') drawDeck();
    else if (screen==='battle') drawBattle();
    else if (screen==='result') drawResult();
    ctx.restore();
  }
  return {
    resize, update, render, onDown, onMove, onUp,
    pauseToMenu(){ if (screen==='battle' && G && !G.over) return; },
    keyPress(k){ if (k===' '||k==='Enter'){ if (screen==='menu'){ newBattle(); screen='battle'; return true; } if (screen==='result'){ newBattle(); screen='battle'; return true; } }
      if (screen==='battle' && G && !G.over && /^[1-4]$/.test(k)){ G.selected = (G.selected===+k-1?-1:+k-1); return true; } return false; }
  };
}

    const E = engine();
    return Object.assign({
      sk, hold: true, noVeil: true, fsAspect: 0.56, title: 'Crown Rush',
      how: 'Drop cards on your side of the arena. Knock down the enemy towers before they get yours.',
      state: 'run', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      layout() { E.resize(this.w, this.h); },
      reset() { E.resize(this.w || 390, this.h || 700); },
      enter() {},
      bind(cv) {
        const P = e => { const p = ptrPos(cv, e); return { x: p[0], y: p[1] }; };
        cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch (_) {} E.onDown(P(e)); });
        cv.addEventListener('pointermove', e => E.onMove(P(e)));
        ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => E.onUp()));
        cv.addEventListener('contextmenu', e => e.preventDefault());
      },
      key(e) { return E.keyPress(e.key); },
      tick(dt) { E.update(dt); },
      draw() { E.render(this.ctx); }
    }, MIX);
  }

  skin('crownrush', {
    bg: ['#3f2f5e', '#22183a'], pat: 'none', fg: '#ffffff', dim: '#c9b8ff', panel: '#3a2c55', pfg: '#ffffff',
    line: '#1d1a2e', lw: 3, r: 14, pal: ['#3d8bff', '#ff4b55', '#ffd23f', '#e24ff0'], good: '#38d26a', bad: '#ff4b55',
    font: '"Lilita One","Arial Black",sans-serif', fw: 400, fs: 1.1, mono: '"Lilita One","Arial Black",sans-serif', mw: 400, ms: 1,
    veil: 'rgba(34,24,58,.8)', vfg: '#ffffff',
    slide: '#2b5fb8', sbgc: '#2b5fb8', sfg: '#ffffff', sdim: '#cfe0ff', stag: '#ffd23f', tsize: 34, tfw: 400, tls: '0.5px',
    frame: 'border:4px solid #1d1a2e;border-radius:18px;box-shadow:0 0 0 3px #ffd23f,0 10px 24px rgba(10,20,60,.45)'
  });
  NEW_SLIDES.push(mk(makeCrownRush(SKINS.crownrush), 'Crown Rush', SKINS.crownrush, 'Build an 8-card deck and knock down the other guy\'s towers. Big Greg tanks, pigeons swarm, interns fight for exposure. 3 minute matches, elixir doubles at the end.', '#crownrush #cardgame #towers #deckbuilder', 13.8e9, 4.1e9, 2.2e9, 'crownrush'));

