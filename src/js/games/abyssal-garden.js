  /* ===== Abyssal Garden: a WebGPU underwater world by Noniv (MIT; github.com/Noniv/abyssal-garden), remixed for GregSnap
     into a small game: wake seven moon blooms. The scene is abyssal.html, built from abyssal/ (node abyssal/build.js);
     this post just frames it. The iframe only exists while this is the current post and the page is visible, so the
     heavy WebGPU scene never runs (or holds GPU memory) off-screen; scrolling away removes it (progress is saved).
     hold: the iframe takes every touch, so you scroll past it from the caption/rail. ===== */
  function makeAbyss(sk) {
    let host = null, fr = null, g = null, slide = null, chk = 0;
    const place = () => { if (!host || !g) return; host.style.left = g.ox + 'px'; host.style.top = g.oy + 'px'; host.style.width = g.w + 'px'; host.style.height = g.h + 'px'; };
    const live = () => slide && slide.classList.contains('is-cur') && !document.hidden;
    const open = () => { if (fr || !host) return; fr = document.createElement('iframe'); fr.src = 'abyssal.html'; fr.title = 'Abyssal Garden'; fr.setAttribute('allow', 'autoplay'); fr.setAttribute('loading', 'eager'); host.appendChild(fr); };
    const close = () => { if (!fr) return; try { fr.src = 'about:blank'; } catch (_) {} fr.remove(); fr = null; };
    return g = Object.assign({
      sk, title: 'Abyssal Garden', how: '', hold: true, noVeil: true, state: 'run', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      layout() { place(); }, reset() {}, kick() { return false; },
      enter() { if (live()) open(); },
      bind(cv) {
        slide = cv.closest('.slide');
        host = document.createElement('div'); host.className = 'abyss';
        cv.parentNode.appendChild(host); place();
        chk = setInterval(() => { if (!live()) close(); }, 300);
      },
      tick() { if (!fr && live()) open(); },
      draw() {
        if (fr) return;
        const c = this.ctx, w = this.w, h = this.h;
        const gr = c.createRadialGradient(w / 2, h * 0.45, 0, w / 2, h * 0.45, Math.max(w, h) * 0.7);
        gr.addColorStop(0, '#0b3a4d'); gr.addColorStop(1, '#03131c'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
        txt(c, 'ABYSSAL GARDEN', w / 2, h * 0.45, Math.min(34, w * 0.08), '#bff8ff', 'center');
        txt(c, 'diving…', w / 2, h * 0.45 + 34, 14, 'rgba(191,248,255,.6)', 'center');
      }
    }, MIX);
  }
  skin('abyss', { bg: ['#03131c', '#0b3a4d'], pat: 'none', fg: '#e8fbff', dim: '#7fb8c4', panel: '#062431', pfg: '#e8fbff', dark: true, line: '#7ff3ff', lw: 0, r: 10, pal: ['#7ff3ff', '#14a9c4', '#9ff6ff', '#ff5e5b'], good: '#7ff3ff', bad: '#ff5e5b', font: 'system-ui,sans-serif', fw: 800, fs: 1, mono: 'ui-monospace,Consolas,monospace', mw: 500, ms: 0.9, veil: 'rgba(3,19,28,.85)', vfg: '#e8fbff', slide: '#03131c', sbgc: '#03131c', sfg: '#e8fbff', sdim: '#7fb8c4', stag: '#7ff3ff', tsize: 26, tfw: 900, tls: '.05em' });
  {
    const AB = mk(makeAbyss(SKINS.abyss), 'Abyssal Garden', SKINS.abyss, 'Seven giant moon blooms are asleep at the bottom of the sea. Follow the lights, swim through the old stone rings, wake them all, then look up. Hold to swim, slide to steer (WASD + mouse on PC). World by Noniv.', '#underwater #explore #chill #swim', 14.2e9, 2.6e9, 3.9e9, 'abyss');
    AB.handle = 'noniv'; AB.music = 'original sound - noniv'; AB.quiet = true;
    NEW_SLIDES.push(AB);
  }

