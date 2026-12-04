  /* ===== GregNet: shared multiplayer lobbies for any game =====
     Peer-to-peer WebRTC data channels. Signaling ("the handshake") goes through the free PeerJS cloud
     server (wss://0.peerjs.com, same protocol as the PeerJS library, no library needed). After that,
     game traffic flows browser-to-browser. The cloud server checks message shapes: OFFER payloads must carry the
     same fields the PeerJS library sends (sdp, type, connectionId, label, reliable, serialization, metadata) or it
     closes the socket, so keep these payloads exactly as they are. Star topology: the host relays everything.
     A game opts in with `mp: true` and these hooks (all optional except the first two):
       mpHostStart(players) -> data   host pressed Start; return what every client needs to start
       mpClientStart(data, me, players)  a client received the host's start data
       mpMsg(from, d)      a message from another player ('h' = host)
       mpPlayers(players)  the player list changed
       mpLeft(id)          a player left
       mpLobby()           the host went back to the lobby
       mpEnd(reason)       the session is over (host left / you left)
     Send with NET.send(d, fast) (client -> host), NET.bcast(d, fast) and NET.to(id, d, fast) (host).
     fast = unreliable/unordered channel for snapshots that are fine to drop.
     Test hook: ?peerhost=ws://localhost:PORT points signaling at a local server. */
  const NET = (() => {
    const PFX = 'gregsnap-v1-', CODECH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    /* Relays (TURN) carry the game when phones can't reach each other directly. That happens a lot when both phones are on
       the same home Wi-Fi: many routers block phone-to-phone traffic and can't loop a connection back in ("hairpin NAT").
       Two free relays: PeerJS's, and Open Relay's public static-auth server, whose login we make ourselves from its
       published shared secret (TURN REST auth: username = expiry, password = base64 HMAC-SHA1). Port 443 over TCP/TLS gets
       through almost any network. ?relay forces relay-only (for testing). */
    const ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }, { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478?transport=tcp'], username: 'peerjs', credential: 'peerjsp' }] };
    try { if (/[?&]relay\b/.test(location.search)) ICE.iceTransportPolicy = 'relay'; } catch (_) {}
    let iceAt = 0;
    const freshIce = async () => {
      if (Date.now() - iceAt < 6 * 3600e3) return; iceAt = Date.now();
      try {
        const user = Math.floor(Date.now() / 1000 + 24 * 3600) + ':gregsnap', enc = new TextEncoder();
        const key = await crypto.subtle.importKey('raw', enc.encode('openrelayprojectsecret'), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
        const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(user)));
        let bin = ''; sig.forEach(b => { bin += String.fromCharCode(b); });
        const OR = { urls: ['turn:staticauth.openrelay.metered.ca:80', 'turn:staticauth.openrelay.metered.ca:443?transport=tcp', 'turns:staticauth.openrelay.metered.ca:443?transport=tcp'], username: user, credential: btoa(bin) };
        ICE.iceServers = ICE.iceServers.filter(s => !/openrelay/.test(String(s.urls))).concat([OR]);
      } catch (_) { iceAt = 0; }
    };
    freshIce();
    let SIG = 'wss://0.peerjs.com:443/peerjs?key=peerjs', LOCAL = false;
    try { const h = new URLSearchParams(location.search).get('peerhost'); if (h && /^wss?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/?$/.test(h)) { SIG = h.replace(/\/?$/, '/') + 'peerjs?key=peerjs'; LOCAL = true; } } catch (_) {}
    const tok = () => Math.random().toString(36).slice(2, 12);
    const newCode = () => { let s = ''; for (let i = 0; i < 4; i++) s += CODECH[Math.floor(Math.random() * CODECH.length)]; return s; };
    const N = { s: null, cb: {}, max: 8 };
    const fire = (k, ...a) => { try { if (N.cb[k]) N.cb[k](...a); } catch (e) { console.error(e); } };
    const clean = n => String(n || 'Player').replace(/[<>&"]/g, '').slice(0, 16).trim() || 'Player';

    /* resolves once the signaling socket is registered. A reconnect with the same token can re-attach to a
       still-registered id, in which case the server sends no OPEN, so an open socket with no error counts too. */
    function signal(id, token) {
      return new Promise((res, rej) => {
        let ws; try { ws = new WebSocket(SIG + '&id=' + encodeURIComponent(id) + '&token=' + (token || tok()) + '&version=1.5.4'); } catch (e) { rej(new Error('ws')); return; }
        let ok = false;
        const S = { ws, on: null, onclose: null, open: () => ws.readyState === 1, send(o) { try { if (ws.readyState === 1) ws.send(JSON.stringify(o)); } catch (_) {} }, close() { clearInterval(hb); try { ws.close(); } catch (_) {} } };
        const hb = setInterval(() => S.send({ type: 'HEARTBEAT' }), 5000);
        const done = () => { if (ok) return; ok = true; clearTimeout(to); clearTimeout(ra); res(S); };
        const to = setTimeout(() => { if (!ok) { S.close(); rej(new Error('timeout')); } }, 12000);
        let ra = null;
        ws.onopen = () => { if (token) ra = setTimeout(done, 2500); };
        ws.onmessage = ev => {
          let m; try { m = JSON.parse(ev.data); } catch (_) { return; }
          if (m.type === 'OPEN') done();
          else if (m.type === 'ID-TAKEN') { clearTimeout(to); clearTimeout(ra); S.close(); if (!ok) rej(new Error('taken')); }
          else if (m.type === 'ERROR' || m.type === 'INVALID-KEY') { clearTimeout(to); clearTimeout(ra); S.close(); if (!ok) rej(new Error('server')); }
          else if (S.on) S.on(m);
        };
        ws.onerror = () => { if (!ok) { clearTimeout(to); clearTimeout(ra); rej(new Error('ws')); } };
        ws.onclose = () => { clearInterval(hb); if (!ok) { clearTimeout(to); clearTimeout(ra); rej(new Error('ws')); } else if (S.onclose) S.onclose(); };
      });
    }
    function rtc(sig, remote, initiator, cid) {
      const pc = new RTCPeerConnection(LOCAL ? { iceServers: [] } : ICE);
      const P = { pc, remote, cid, rel: null, fast: null, open: false, dead: false, onopen: null, onmsg: null, onclose: null, q: [] };
      const close = () => { if (P.dead) return; P.dead = true; try { pc.close(); } catch (_) {} if (P.onclose) P.onclose(); };
      const chk = () => { if (!P.open && P.rel && P.rel.readyState === 'open') { P.open = true; if (P.onopen) P.onopen(); } };
      const wire = ch => { ch.onopen = chk; ch.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (_) { return; } if (P.onmsg) P.onmsg(m); }; ch.onclose = () => { if (ch === P.rel) close(); }; };
      pc.onicecandidate = e => { if (e.candidate && e.candidate.candidate) sig.send({ type: 'CANDIDATE', dst: remote, payload: { candidate: e.candidate, type: 'data', connectionId: cid } }); };
      let dT = null;
      pc.onconnectionstatechange = () => { const s = pc.connectionState; if (s === 'failed' || s === 'closed') close(); else if (s === 'disconnected') { clearTimeout(dT); dT = setTimeout(() => { if (pc.connectionState !== 'connected') close(); }, 6000); } };
      if (initiator) {
        P.rel = pc.createDataChannel('r'); P.fast = pc.createDataChannel('f', { ordered: false, maxRetransmits: 0 }); wire(P.rel); wire(P.fast);
        pc.createOffer().then(o => pc.setLocalDescription(o)).then(() => sig.send({ type: 'OFFER', dst: remote, payload: { sdp: pc.localDescription, type: 'data', connectionId: cid, label: cid, reliable: true, serialization: 'json', metadata: {} } })).catch(close);
      } else pc.ondatachannel = e => { if (e.channel.label === 'r') P.rel = e.channel; else P.fast = e.channel; wire(e.channel); chk(); };
      const flush = () => { const q = P.q; P.q = []; q.forEach(c => pc.addIceCandidate(c).catch(() => {})); };
      P.signal = async m => {
        try {
          const p = m.payload || {};
          if (m.type === 'OFFER') { await pc.setRemoteDescription(p.sdp); const a = await pc.createAnswer(); await pc.setLocalDescription(a); sig.send({ type: 'ANSWER', dst: remote, payload: { sdp: pc.localDescription, type: 'data', connectionId: cid } }); flush(); }
          else if (m.type === 'ANSWER') { await pc.setRemoteDescription(p.sdp); flush(); }
          else if (m.type === 'CANDIDATE' && p.candidate) { if (pc.remoteDescription) pc.addIceCandidate(p.candidate).catch(() => {}); else P.q.push(p.candidate); }
        } catch (_) { close(); }
      };
      P.raw = (str, fast) => { const ch = fast && P.fast && P.fast.readyState === 'open' ? P.fast : P.rel; if (ch && ch.readyState === 'open') { try { if (fast && ch.bufferedAmount > 65536) return; ch.send(str); } catch (_) {} } };
      P.send = (o, fast) => P.raw(JSON.stringify(o), fast);
      P.close = close;
      return P;
    }
    /* Backup route: when phone-to-phone and the TURN relays are all blocked (school/work Wi-Fi, which usually allows only
       normal HTTPS), game messages ride the lobby server's own websocket, packed into CANDIDATE messages (the one message
       type the server just forwards). Slower, so 'fast' snapshots are thinned to ~9 Hz. ?forcews uses it straight away. */
    const RELAY = 'gsrelay', FORCEWS = (() => { try { return /[?&]forcews\b/.test(location.search); } catch (_) { return false; } })();
    function wsPeer(getSig, remote) {
      const P = { remote, cid: RELAY, relay: true, open: true, dead: false, onmsg: null, onclose: null, lastIn: Date.now(), lastFast: 0 };
      P.raw = (str, fast) => {
        if (P.dead) return; const now = performance.now();
        if (fast) { if (now - P.lastFast < 110) return; P.lastFast = now; }
        const g = getSig(); if (!g || !g.open()) return; if (fast && g.ws && g.ws.bufferedAmount > 32768) return;
        g.send({ type: 'CANDIDATE', dst: remote, payload: { candidate: { candidate: 'gs1:' + str, sdpMid: '0', sdpMLineIndex: 0 }, type: 'data', connectionId: RELAY } });
      };
      P.send = (o, fast) => P.raw(JSON.stringify(o), fast);
      P.close = () => { if (P.dead) return; P.dead = true; clearInterval(P.hb); if (P.onclose) P.onclose(); };
      P.got = str => { P.lastIn = Date.now(); let m; try { m = JSON.parse(str); } catch (_) { return; } if (m && m.t === 'ping') return; if (P.onmsg) P.onmsg(m); };
      P.hb = setInterval(() => { P.raw('{"t":"ping"}'); if (Date.now() - P.lastIn > 20000) P.close(); }, 5000);
      return P;
    }
    const relayData = m => { const p = m && m.payload; if (!p || p.connectionId !== RELAY || !p.candidate) return null; const c = String(p.candidate.candidate || ''); return c.slice(0, 4) === 'gs1:' ? c.slice(4) : null; };
    const sendPlayers = s => { const str = JSON.stringify({ t: 'players', players: s.players }); s.peers.forEach(P => { if (P.pid) P.raw(str); }); fire('players', s.players); };
    N.host = async (kind, name) => {
      N.leave(); await freshIce();
      let sig = null, code = '';
      const token = tok();
      for (let k = 0; k < 5 && !sig; k++) { code = newCode(); try { sig = await signal(PFX + code, token); } catch (e) { if (e.message !== 'taken') throw new Error('Could not reach the lobby server. This Wi-Fi may be blocking it (school and work networks often do). Try mobile data.'); } }
      if (!sig) throw new Error('Could not make a lobby code. Try again.');
      const s = { role: 'host', code, kind, sig, token, peers: new Map(), players: [{ id: 'h', name: clean(name), host: true }], me: 'h', inGame: false, nextId: 1, sigUp: true, retry: 0 };
      const sp = { send: o => { if (s.sig) s.sig.send(o); } };
      N.s = s;
      const wirePeer = (P, src) => {
          P.onmsg = d => {
            if (d.t === 'hello') {
              if (d.kind !== s.kind) { P.send({ t: 'nope', why: 'That code is for a different game.' }); return; }
              if (s.inGame) { P.send({ t: 'nope', why: 'That match already started. Ask the host to go back to the lobby.' }); return; }
              if (s.players.length >= N.max) { P.send({ t: 'nope', why: 'That lobby is full.' }); return; }
              if (P.pid) return;
              P.pid = 'p' + s.nextId++; s.players.push({ id: P.pid, name: clean(d.name) });
              P.send({ t: 'welcome', you: P.pid, code: s.code }); sendPlayers(s);
            } else if (d.t === 'g' && P.pid) fire('msg', P.pid, d.d);
            else if (d.t === 'bye') P.close();
          };
          P.onclose = () => { if (s.peers.get(src) === P) s.peers.delete(src); if (P.pid && N.s === s) { s.players = s.players.filter(p => p.id !== P.pid); sendPlayers(s); fire('left', P.pid); } };
      };
      const onSig = m => {
        const rd = m.type === 'CANDIDATE' ? relayData(m) : null;
        if (rd != null) {
          let P = s.peers.get(m.src);
          if (!P || !P.relay) { if (P) { P.onclose = null; P.close(); } P = wsPeer(() => s.sig, m.src); P.pid = null; s.peers.set(m.src, P); wirePeer(P, m.src); }
          P.got(rd); return;
        }
        if (m.type === 'OFFER') {
          const old = s.peers.get(m.src); if (old) old.close();
          const P = rtc(sp, m.src, false, (m.payload && m.payload.connectionId) || tok()); P.pid = null; s.peers.set(m.src, P);
          wirePeer(P, m.src);
          P.signal(m);
        } else if (m.type === 'ANSWER' || m.type === 'CANDIDATE') { const P = s.peers.get(m.src); if (P && !P.relay) P.signal(m); }
      };
      /* phones pause pages in the background and drop the socket: reconnect with the same id + token */
      const attach = g => { s.sig = g; s.sigUp = true; s.retry = 0; g.on = onSig; g.onclose = () => { if (N.s !== s) return; s.sigUp = false; fire('status'); later(); }; fire('status'); };
      let busyR = false, tmr = null;
      const later = () => { clearTimeout(tmr); tmr = setTimeout(reconnect, Math.min(5000, 600 * (1 + s.retry++))); };
      const reconnect = async () => { if (N.s !== s || busyR || (s.sig && s.sig.open())) return; busyR = true; try { attach(await signal(PFX + s.code, s.token)); } catch (_) { later(); } busyR = false; };
      s.reconnect = reconnect;
      s.onVis = () => { if (document.visibilityState === 'visible' && N.s === s && !(s.sig && s.sig.open())) { s.sigUp = false; fire('status'); reconnect(); } };
      document.addEventListener('visibilitychange', s.onVis); addEventListener('pageshow', s.onVis);
      attach(sig);
      return s;
    };
    /* keep knocking for a while: the host may be switching apps to send the code */
    N.join = (code, kind, name, status) => new Promise((res, rej) => {
      N.leave(); freshIce();
      code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
      if (code.length < 4) { rej(new Error('Enter the 4-letter lobby code.')); return; }
      const myId = PFX + code + '-' + tok().slice(0, 8), token = tok();
      const s = { role: 'client', code, kind, sig: null, me: null, players: [], host: null, inGame: false };
      N.s = s;
      const T0 = Date.now(), LIMIT = 75000;
      let done = false, P = null, att = 0, answered = false, away = false, tmr = null, sigFails = 0, relayMode = false;
      const st = m => { try { if (status) status(m); } catch (_) {} };
      const fail = why => { if (done) return; done = true; clearTimeout(tmr); if (N.s === s) N.leave(); rej(new Error(why)); };
      const sp = { send: o => { if (s.sig) s.sig.send(o); } };
      const onSig = m => {
        if (m.type === 'EXPIRE') { away = true; st('The host\'s GregSnap isn\'t answering. Ask them to open it and stay on the lobby screen…'); }
        else if (m.type === 'CANDIDATE' && P && P.relay && relayData(m) != null) P.got(relayData(m));
        else if ((m.type === 'ANSWER' || m.type === 'CANDIDATE') && P && !P.relay && m.payload && m.payload.connectionId === P.cid) { if (m.type === 'ANSWER') { answered = true; away = false; st('Found lobby ' + code + '. Connecting…'); } P.signal(m); }
      };
      const ensureSig = async () => {
        if (s.sig && s.sig.open()) return true;
        try {
          const g = await signal(myId, token); g.on = onSig; s.sig = g;
          /* on the backup route the lobby socket IS the connection: keep it alive through phone sleeps */
          g.onclose = () => { if (N.s === s && P && P.relay && !P.dead) setTimeout(function re() { if (N.s === s && P && P.relay && !P.dead) ensureSig().then(ok => { if (!ok) setTimeout(re, 2000); }); }, 700); };
          return true;
        } catch (_) { return false; }
      };
      const wireClient = cur => {
        cur.onmsg = d => {
          if (d.t === 'welcome') { if (done) return; done = true; clearTimeout(tmr); s.host = cur; s.me = d.you; res(s); if (!cur.relay) setTimeout(() => { if (N.s === s && s.sig && s.host && !s.host.relay) s.sig.close(); }, 8000); }
          else if (d.t === 'nope') fail(d.why || 'Could not join.');
          else if (d.t === 'players') { s.players = d.players; fire('players', s.players); }
          else if (d.t === 'start') { s.inGame = true; fire('start', d.data); }
          else if (d.t === 'lobby') { s.inGame = false; fire('lobby'); }
          else if (d.t === 'g') fire('msg', 'h', d.d);
        };
        cur.onclose = () => { if (!done) { if (P === cur) { clearTimeout(tmr); if (!cur.relay && answered) goRelay(); else tmr = setTimeout(attempt, 1200); } } else if (N.s === s && s.host === cur) { N.s = null; try { s.sig && s.sig.close(); } catch (_) {} fire('end', 'The host left the lobby.'); } };
      };
      const goRelay = async () => {
        if (done || N.s !== s || relayMode) return; relayMode = true; clearTimeout(tmr);
        if (P) { const old = P; P = null; old.onclose = null; old.close(); }
        st('Found lobby ' + code + '. Direct connection is blocked here, using the backup route…');
        if (!(await ensureSig())) { relayMode = false; tmr = setTimeout(attempt, 2000); return; }
        const cur = wsPeer(() => s.sig, PFX + code); P = cur; wireClient(cur);
        cur.send({ t: 'hello', kind, name: clean(name) });
        const again = setInterval(() => { if (done || P !== cur) { clearInterval(again); return; } cur.send({ t: 'hello', kind, name: clean(name) }); }, 4000);
        tmr = setTimeout(() => { if (!done && P === cur) fail('Found lobby ' + code + ' but this network blocks every way of connecting to it. Try mobile data. [B]'); }, 25000);
      };
      const attempt = async () => {
        if (done || N.s !== s) return;
        if (Date.now() - T0 > LIMIT) { fail(answered ? 'Found lobby ' + code + ' but couldn\'t connect to it, even through the relay servers. Try again, or put one phone on mobile data. [B]' : away ? 'Lobby ' + code + ' isn\'t answering. The host needs GregSnap open on the lobby screen, then try again. [A]' : 'Could not find lobby ' + code + '. Check the code and try again. [C]'); return; }
        if (!(await ensureSig())) { if (++sigFails >= 3) { fail('Can\'t reach the lobby server. This Wi-Fi is probably blocking it (school and work networks often do). Switch to mobile data and try again. [D]'); return; } st('Can\'t reach the lobby server, retrying…'); tmr = setTimeout(attempt, 2500); return; }
        sigFails = 0; if (relayMode) return;
        if (FORCEWS) { goRelay(); return; }
        if (P) { const old = P; P = null; old.onclose = null; old.close(); }
        att++; answered = false;
        if (att > 1 && !away) st('Still looking for lobby ' + code + '… (the host needs GregSnap open)');
        const cur = rtc(sp, PFX + code, true, 'dc_' + tok()); P = cur;
        cur.onopen = () => cur.send({ t: 'hello', kind, name: clean(name) });
        wireClient(cur);
        clearTimeout(tmr); tmr = setTimeout(() => { if (!done && P === cur) attempt(); }, 6500);
        /* the host answered: give the direct/TURN route 9s, then switch to the backup route */
        const chk = setInterval(() => { if (done || P !== cur) { clearInterval(chk); return; } if (answered) { clearInterval(chk); clearTimeout(tmr); tmr = setTimeout(() => { if (!done && P === cur && !cur.open) goRelay(); }, FORCEWS ? 300 : 9000); } }, 300);
      };
      s.cancel = () => { if (!done) { done = true; clearTimeout(tmr); rej(new Error('')); } };
      st('Joining ' + code + '…');
      attempt();
    });
    N.isHost = () => !!(N.s && N.s.role === 'host');
    N.send = (d, fast) => { const s = N.s; if (s && s.role === 'client' && s.host) s.host.send({ t: 'g', d }, fast); };
    N.bcast = (d, fast) => { const s = N.s; if (!s || s.role !== 'host') return; const str = JSON.stringify({ t: 'g', d }); s.peers.forEach(P => { if (P.pid) P.raw(str, fast); }); };
    N.to = (id, d, fast) => { const s = N.s; if (!s || s.role !== 'host') return; s.peers.forEach(P => { if (P.pid === id) P.send({ t: 'g', d }, fast); }); };
    N.start = data => { const s = N.s; if (!s || s.role !== 'host') return; s.inGame = true; const str = JSON.stringify({ t: 'start', data }); s.peers.forEach(P => { if (P.pid) P.raw(str); }); };
    N.toLobby = () => { const s = N.s; if (!s || s.role !== 'host') return; s.inGame = false; s.peers.forEach(P => { if (P.pid) P.send({ t: 'lobby' }); }); };
    N.leave = () => {
      const s = N.s; if (!s) return; N.s = null;
      try { if (s.onVis) { document.removeEventListener('visibilitychange', s.onVis); removeEventListener('pageshow', s.onVis); } if (s.cancel) s.cancel(); } catch (_) {}
      try { if (s.role === 'client' && s.host) { s.host.send({ t: 'bye' }); const h = s.host; setTimeout(() => h.close(), 150); } } catch (_) {}
      if (s.peers) s.peers.forEach(P => { try { P.close(); } catch (_) {} });
      try { if (s.sig) { s.sig.onclose = null; s.sig.close(); } } catch (_) {}
    };
    addEventListener('pagehide', () => N.leave());
    return N;
  })();

  /* the lobby sheet: create / join / waiting room. LOBBY.open(game) from any game with mp: true */
  const LOBBY = (() => {
    let el = null, game = null, view = 'menu', err = '', busy = false, preCode = '', shownAt = 0;
    const NAMEK = 'gregsnap_name_v1';
    const getName = () => { try { const n = localStorage.getItem(NAMEK); if (n) return n; } catch (_) {} return 'Player' + Math.floor(10 + Math.random() * 90); };
    const setName = n => { try { localStorage.setItem(NAMEK, n); } catch (_) {} };
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const slug = t => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const link = () => { const base = /^https?:$/.test(location.protocol) ? location.origin : 'https://gregsnap.com'; return base + '/' + (SOLO ? 'stormisle' : slug(game && game.title)) + '?lobby=' + (NET.s ? NET.s.code : ''); };
    function ensure() {
      if (el) return;
      const st = document.createElement('style');
      st.textContent = '#glob{position:fixed;inset:0;font-size:15px;line-height:1.35;text-align:left;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(8,8,10,.58);backdrop-filter:blur(14px) saturate(120%);-webkit-backdrop-filter:blur(14px) saturate(120%);font-family:Figtree,system-ui,-apple-system,sans-serif;padding:18px;color:#f3efe6}' +
        '#glob[hidden]{display:none}#glob .gl-gl{width:min(372px,100%);max-height:100%;overflow:auto;background:linear-gradient(180deg,#17171a 0%,#0f0f11 100%);border:1px solid rgba(255,255,255,.08);border-radius:24px;padding:26px 22px 20px;box-shadow:0 30px 80px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.05);position:relative;animation:glin .28s cubic-bezier(.2,.8,.2,1)}' +
        '@keyframes glin{from{opacity:0;transform:translateY(10px) scale(.985)}to{opacity:1;transform:none}}' +
        '#glob .gl-eye{font:500 10.5px/1 "DM Mono",ui-monospace,monospace;letter-spacing:.22em;text-transform:uppercase;color:#c8b48a;margin:0 0 12px}' +
        '#glob h3{margin:0;font:500 30px/1.1 "Playfair Display",Georgia,serif;letter-spacing:-.01em;color:#f6f2e9}' +
        '#glob .gl-sub{margin:8px 0 20px;font-size:13.5px;color:#8f8a80}' +
        '#glob label{display:block;font:500 10.5px/1 "DM Mono",ui-monospace,monospace;letter-spacing:.16em;color:#77736b;margin:16px 0 8px;text-transform:uppercase}' +
        '#glob input{width:100%;box-sizing:border-box;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.035);color:#f6f2e9;border-radius:14px;padding:13px 14px;font:500 16px Figtree,system-ui,sans-serif;outline:none;transition:border-color .15s,background .15s}#glob input:focus{border-color:rgba(200,180,138,.7);background:rgba(255,255,255,.055)}' +
        '#glob input::placeholder{color:#5d5a54}#glob input.gl-code{text-transform:uppercase;letter-spacing:.4em;text-align:center;font:500 18px "DM Mono",ui-monospace,monospace;padding-left:calc(14px + .4em)}' +
        '#glob button{border:0;border-radius:999px;padding:14px 16px;font:600 15px Figtree,system-ui,sans-serif;letter-spacing:.01em;cursor:pointer;width:100%;margin-top:12px;color:#121214;background:#f2ede3;transition:transform .12s,background .15s,opacity .15s}#glob button:hover{background:#fffaf0}#glob button:active{transform:scale(.985)}' +
        '#glob button.gl-alt{background:transparent;color:#e9e4d9;border:1px solid rgba(255,255,255,.14)}#glob button.gl-alt:hover{background:rgba(255,255,255,.05)}#glob button[disabled]{opacity:.38;cursor:default;transform:none}' +
        '#glob button.gl-ghost{background:none;border:0;color:#8f8a80;font-weight:500;font-size:13.5px;padding:10px;margin-top:6px}#glob button.gl-ghost:hover{color:#e9e4d9;background:none}' +
        '#glob .gl-x{position:absolute;top:14px;right:14px;width:34px;height:34px;margin:0;padding:0;border-radius:50%;background:transparent;color:#8f8a80;font:300 22px/1 Figtree,system-ui,sans-serif;border:0}#glob .gl-x:hover{background:rgba(255,255,255,.06);color:#f6f2e9}' +
        '#glob .gl-or{display:flex;align-items:center;gap:12px;margin:20px 0 4px;font:500 10.5px/1 "DM Mono",ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase;color:#5f5c56}#glob .gl-or:before,#glob .gl-or:after{content:"";flex:1;height:1px;background:rgba(255,255,255,.08)}' +
        '#glob .gl-row{display:flex;gap:10px}#glob .gl-row>*{flex:1}#glob .gl-row button{margin-top:12px}' +
        '#glob .gl-tiles{display:flex;justify-content:center;gap:8px;margin:4px 0 2px;user-select:all;-webkit-user-select:all}#glob .gl-tiles span{width:56px;height:68px;display:flex;align-items:center;justify-content:center;border-radius:14px;background:rgba(255,255,255,.035);border:1px solid rgba(200,180,138,.28);font:500 34px/1 "Playfair Display",Georgia,serif;color:#f6f2e9}' +
        '#glob ul{list-style:none;margin:0;padding:0;border-top:1px solid rgba(255,255,255,.07)}#glob li{display:flex;align-items:center;gap:12px;padding:11px 2px;border-bottom:1px solid rgba(255,255,255,.07);font-weight:600;font-size:15px}' +
        '#glob li i{width:30px;height:30px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;font:600 13px/1 Figtree,system-ui,sans-serif;font-style:normal;color:#121214}#glob li em{font-style:normal;color:#77736b;font-weight:500;margin-left:6px}#glob li small{margin-left:auto;font:500 10px/1 "DM Mono",ui-monospace,monospace;letter-spacing:.16em;color:#c8b48a}' +
        '#glob .gl-err{margin-top:14px;padding:10px 12px;border-radius:12px;background:rgba(214,110,96,.08);border:1px solid rgba(214,110,96,.25);color:#e8b2a8;font-size:13px}' +
        '#glob .gl-note{margin-top:14px;font-size:12.5px;color:#77736b;line-height:1.5}#glob .gl-note b{color:#bdb6a8;font-weight:600}' +
        '#glob .gl-wait{display:flex;align-items:center;gap:10px;margin-top:16px;font-size:14px;color:#bdb6a8}#glob .gl-spin{display:inline-block;width:14px;height:14px;flex:none;border:1.5px solid rgba(255,255,255,.15);border-top-color:#c8b48a;border-radius:50%;animation:glspin .9s linear infinite}@keyframes glspin{to{transform:rotate(1turn)}}';
      document.head.appendChild(st);
      el = document.createElement('div'); el.id = 'glob'; el.hidden = true; el.innerHTML = '<div class="gl-gl" role="dialog" aria-label="Play with friends"></div>';
      document.body.appendChild(el);
      ['keydown', 'keyup', 'keypress'].forEach(t => el.addEventListener(t, e => { e.stopPropagation(); if (t === 'keydown' && e.key === 'Escape') hide(); if (t === 'keydown' && e.key === 'Enter') { const b = el.querySelector('[data-enter]'); if (b) b.click(); } }));
      ['pointerdown', 'touchstart', 'wheel'].forEach(t => el.addEventListener(t, e => e.stopPropagation(), { passive: true }));
      /* a phone tap that opened the sheet must not also press whatever button appears under the finger */
      el.addEventListener('click', e => { if (performance.now() - shownAt < 450) return; if (e.target === el) hide(); const b = e.target.closest('button'); if (b && b.dataset.a) act(b.dataset.a); });
    }
    const COLS = ['#d9c9a3', '#9fc2b4', '#d6a39a', '#b7a8d4', '#a3bcd9', '#c4cf9a', '#dba9c4', '#e0b98c'];
    function render() {
      if (!el) return;
      const c = el.querySelector('.gl-gl'), s = NET.s, t = esc(game ? game.title : 'Game');
      let h = '<button class="gl-x" data-a="close" aria-label="Close">×</button><p class="gl-eye">GregSnap · Multiplayer</p>';
      if (s && (s.role === 'host' || s.me)) {
        const host = s.role === 'host', need = (game && game.mpMin) || 1, short = s.players.length < need;
        h += '<h3>Your lobby</h3><p class="gl-sub">' + t + ' · share this code with friends</p>' +
          '<div class="gl-tiles" aria-label="Lobby code ' + esc(s.code) + '">' + String(s.code).split('').map(ch => '<span>' + esc(ch) + '</span>').join('') + '</div>' +
          '<div class="gl-row"><button class="gl-alt" data-a="copy">Copy invite link</button>' + (navigator.share ? '<button class="gl-alt" data-a="share">Share</button>' : '') + '</div>' +
          '<label>Players · ' + s.players.length + ' of ' + NET.max + '</label><ul>' +
          s.players.map((p, i) => '<li><i style="background:' + COLS[i % COLS.length] + '">' + esc(String(p.name).trim().charAt(0).toUpperCase() || '?') + '</i>' + esc(p.name) + (p.id === s.me ? '<em>you</em>' : '') + '<small>' + (p.host ? 'HOST' : '') + '</small></li>').join('') + '</ul>' +
          (host ? '<button data-a="start" data-enter ' + (busy || short ? 'disabled' : '') + '>' + (s.inGame ? 'Match in progress…' : short ? 'Waiting for a friend to join…' : 'Start match') + '</button>' : '<div class="gl-wait"><span class="gl-spin"></span>Waiting for the host to start…</div>') +
          '<button class="gl-ghost" data-a="leave">Leave lobby</button>' +
          (host && NET.s.sigUp === false ? '<div class="gl-err">Reconnecting the lobby…</div>' : '') + (host && !s.inGame ? '<div class="gl-note"><b>Keep GregSnap open on this screen while friends join.</b> If you switch apps to send the code, come right back.</div>' : '') + (host ? '<div class="gl-note">' + esc((game && game.mpNote) || 'Empty spots are filled with bots.') + ' Friends can join with the code on gregsnap.com, or by opening the invite link.</div>' : '');
      } else if (view === 'wait') {
        h += '<h3>Play with friends</h3><p class="gl-sub">' + t + '</p><div class="gl-wait"><span class="gl-spin"></span>' + esc(err || 'Connecting…') + '</div><button class="gl-ghost" data-a="cancel">Cancel</button>';
      } else {
        h += '<h3>Play with friends</h3><p class="gl-sub">' + t + ' · ' + esc((game && game.mpSub) || 'up to ' + NET.max + ' players') + '</p>' +
          '<label for="glName">Your name</label><input id="glName" maxlength="16" autocomplete="off" value="' + esc(getName()) + '">' +
          '<button data-a="host"' + (preCode ? '' : ' data-enter') + '>Create a lobby</button>' +
          '<div class="gl-or">or join with a code</div>' +
          '<div class="gl-row"><input id="glCode" class="gl-code" maxlength="4" placeholder="CODE" autocomplete="off" autocapitalize="characters" value="' + esc(preCode) + '"><button class="gl-alt" data-a="join"' + (preCode ? ' data-enter' : '') + ' style="margin-top:0;flex:0 0 96px">Join</button></div>' +
          (err ? '<div class="gl-err">' + esc(err) + '</div>' : '') +
          '<div class="gl-note">Phones connect directly to each other. If that\'s blocked, the game relays through a server automatically.</div>';
      }
      c.innerHTML = h;
    }
    const nameNow = () => { const i = el.querySelector('#glName'); const n = (i && i.value.trim()) || getName(); setName(n); return n; };
    async function act(a) {
      if (a === 'close') { hide(); return; }
      if (a === 'host') {
        const n = nameNow(); view = 'wait'; err = 'Making a lobby…'; render();
        try { await NET.host(game.mpKind || game.title, n); err = ''; view = 'room'; wire(); fireG('mpPlayers', NET.s.players); } catch (e) { view = 'menu'; err = e.message; }
        render(); return;
      }
      if (a === 'join') {
        const n = nameNow(), ci = el.querySelector('#glCode'), code = (ci && ci.value) || preCode; preCode = code; view = 'wait'; err = 'Joining ' + String(code).toUpperCase() + '…'; render();
        try { await NET.join(code, game.mpKind || game.title, n, m => { if (view === 'wait') { err = m; render(); } }); err = ''; view = 'room'; wire(); fireG('mpPlayers', NET.s.players); } catch (e) { if (!e.message) return; view = 'menu'; err = e.message; }
        render(); return;
      }
      if (a === 'cancel') { NET.leave(); view = 'menu'; err = ''; render(); return; }
      if (a === 'leave') { NET.leave(); view = 'menu'; err = ''; render(); fireG('mpEnd', 'You left the lobby.'); return; }
      if (a === 'copy') { const l = link(); try { await navigator.clipboard.writeText(l); flash('Invite link copied'); } catch (_) { prompt('Copy this link:', l); } return; }
      if (a === 'share') { try { await navigator.share({ title: game.title, text: 'join my ' + game.title + ' lobby on GregSnap: code ' + NET.s.code, url: link() }); } catch (_) {} return; }
      if (a === 'start') {
        const s = NET.s; if (!s || s.role !== 'host' || s.inGame || s.players.length < ((game && game.mpMin) || 1)) return;
        busy = true; render();
        let data = null; try { data = game.mpHostStart(s.players); } catch (e) { console.error(e); }
        busy = false;
        if (data != null) { NET.start(data); hide(); } else render();
      }
    }
    function flash(m) { const b = el.querySelector('[data-a="copy"]'); if (b) { const o = b.textContent; b.textContent = m + ' ✓'; setTimeout(() => { if (b.isConnected) b.textContent = o; }, 1500); } }
    const fireG = (k, ...a) => { try { if (game && game[k]) game[k](...a); } catch (e) { console.error(e); } };
    function wire() {
      NET.cb = {
        players: p => { fireG('mpPlayers', p); if (!el.hidden) render(); },
        msg: (f, d) => fireG('mpMsg', f, d),
        left: id => fireG('mpLeft', id),
        start: data => { hide(); const s = NET.s; fireG('mpClientStart', data, s.me, s.players); },
        lobby: () => { fireG('mpLobby'); show(); },
        status: () => { if (el && !el.hidden) render(); },
        end: why => { view = 'menu'; err = why; fireG('mpEnd', why); show(); },
      };
    }
    function show() { ensure(); render(); if (el.hidden) shownAt = performance.now(); el.hidden = false; setTimeout(() => { const i = el.querySelector('#glCode'); if (preCode && i && view === 'menu' && !NET.s) { const b = el.querySelector('[data-a="join"]'); if (b && !show.auto) { show.auto = 1; act('join'); } } }, 50); }
    function hide() { if (el) el.hidden = true; }
    return {
      open(g, o) { ensure(); if (game && game !== g && NET.s) { NET.leave(); fireG('mpEnd', ''); } game = g; preCode = (o && o.code) || preCode; if (!NET.s) { view = 'menu'; } else wire(); err = (o && o.err) || (NET.s ? '' : err); show(); },
      hide, get open_() { return el && !el.hidden; }, render: () => render(),
      isOpen: () => !!(el && !el.hidden),
    };
  })();
  /* keep a multiplayer match running while its host scrolls the feed or opens a sheet */
  window.__mpTick = (dt, curG, isPaused) => { const g = window.__mpGame; if (g && g.w && NET.s && (g !== curG || isPaused)) { try { SK = g.sk || SKINS.comic; GM = g; g.tick(dt); } catch (e) { console.error(e); } } };
  /* invite links: fazegregpaul.com/<game>?lobby=CODE opens that game and joins the lobby */
  setTimeout(() => { try { const lc = new URLSearchParams(location.search).get('lobby'); const g = games[0]; if (lc && g && g.mp) LOBBY.open(g, { code: lc }); } catch (_) {} }, 900);

