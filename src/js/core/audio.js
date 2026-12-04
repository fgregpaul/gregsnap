  /* ===== audio engine: richer effects, jingles, optional music ===== */
  let musicOn = false, sbus = null, mbus = null, noiseBuf = null;
  const ensureBus = () => {
    if (!ac) return false;
    if (!sbus) { const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination); sbus = ac.createGain(); sbus.gain.value = 1; sbus.connect(comp); mbus = ac.createGain(); mbus.gain.value = 0.42; if (VOL.mnode) { const mc = ac.createDynamicsCompressor(); mc.connect(VOL.mnode); mbus.connect(mc); } else mbus.connect(comp); }
    return true;
  };
  const getNoise = () => { if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return noiseBuf; };
  function NOISE(d, v, fc, type, bus, when) {
    const t0 = when || ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = getNoise(); f.type = type || 'lowpass'; f.frequency.value = fc || 1200; g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    s.connect(f); f.connect(g); g.connect(bus || sbus); s.start(t0); s.stop(t0 + d + 0.02);
  }
  function SFX(f, d, v, t) {
    if (!soundOn) return; unlockAudio(); if (!ac || !ensureBus()) return;
    let vo = null; if (!t) { try { vo = SKIT.voice(); } catch (_) {} } /* no wave picked: use the game's sound kit voice */
    const sh = vo ? vo.shape : ''; if (vo) { t = vo.wave; v = (v || 0.05) * (t === 'square' ? 0.7 : t === 'sine' ? 1.2 : 1); if (sh === 'pluck') d *= 0.75; }
    v = v || 0.05; t = t || 'triangle'; const now = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = t; o.frequency.setValueAtTime(sh === 'bloop' ? f * 0.6 : sh === 'laser' ? f * 1.8 : f, now);
    if (t === 'sawtooth') o.frequency.exponentialRampToValueAtTime(Math.max(30, f * 0.45), now + d);
    else if (sh) o.frequency.exponentialRampToValueAtTime(Math.max(30, sh === 'up' ? f * 1.25 : sh === 'down' ? f * 0.72 : sh === 'bloop' ? f * 1.3 : sh === 'laser' ? f : f), now + d * (sh === 'laser' ? 0.6 : 1));
    g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(v * 1.7, now + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, now + d);
    if (sh === 'pluck') { const lf = ac.createBiquadFilter(); lf.type = 'lowpass'; lf.frequency.setValueAtTime(Math.min(12000, f * 4), now); lf.frequency.exponentialRampToValueAtTime(Math.max(200, f * 1.2), now + d); o.connect(lf); lf.connect(g); } else o.connect(g);
    g.connect(sbus); o.start(now); o.stop(now + d + 0.03);
    if (t === 'sawtooth' && f < 320) NOISE(d * 0.9, v * 1.8, 900);
  }
