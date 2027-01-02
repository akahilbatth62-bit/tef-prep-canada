'use strict';
{
  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  // Countdown timers: <span class="timer" data-timer="900" id="t1"> + <button data-timer-for="t1">
  document.querySelectorAll('[data-timer-for]').forEach((btn) => {
    const el = document.getElementById(btn.dataset.timerFor);
    if (!el) return;
    const total = Number(el.dataset.timer);
    let left = total, id = null;
    el.textContent = fmt(left);
    btn.addEventListener('click', () => {
      if (id) { clearInterval(id); id = null; btn.textContent = 'Resume'; return; }
      if (left <= 0) left = total;
      btn.textContent = 'Pause';
      id = setInterval(() => {
        left -= 1; el.textContent = fmt(Math.max(0, left));
        if (left <= 0) { clearInterval(id); id = null; btn.textContent = 'Restart'; el.textContent = "Time's up"; }
      }, 1000);
    });
  });

  // Word counters: <textarea data-min="80" data-count="c1"> + <span id="c1">
  document.querySelectorAll('textarea[data-min]').forEach((ta) => {
    const out = document.getElementById(ta.dataset.count);
    const min = Number(ta.dataset.min);
    const draw = () => {
      const n = (ta.value.trim().match(/\S+/g) || []).length;
      out.textContent = `${n} / ${min} words minimum`;
      out.classList.toggle('ok', n >= min);
    };
    ta.addEventListener('input', draw); draw();
  });

  // Listening player: speaks the script sentence by sentence, with back/forward, speed and a transcript.
  const players = document.querySelectorAll('.player');
  if (players.length) {
    const synth = window.speechSynthesis;
    const voiceSel = document.getElementById('pl-voice');
    let voices = [];
    const loadVoices = () => {
      if (!synth) return;
      const fr = synth.getVoices().filter((v) => /^fr/i.test(v.lang));
      const score = (v) => (/CA/i.test(v.lang) ? 4 : 0) + (/natural|online|neural|premium|enhanced/i.test(v.name) ? 3 : 0) + (/google/i.test(v.name) ? 1 : 0);
      voices = fr.sort((x, y) => score(y) - score(x));
      if (voiceSel && voiceSel.options.length === 1) {
        voices.forEach((v, i) => voiceSel.add(new Option(`${v.name} (${v.lang})`, String(i))));
        const saved = localStorage.getItem('plVoice');
        if (saved && voices.some((v) => v.name === saved)) voiceSel.value = String(voices.findIndex((v) => v.name === saved));
      }
    };
    if (synth) { loadVoices(); synth.onvoiceschanged = loadVoices; }
    if (voiceSel) voiceSel.addEventListener('change', () => { const v = voices[Number(voiceSel.value)]; if (v) localStorage.setItem('plVoice', v.name); else localStorage.removeItem('plVoice'); });
    const LABEL = /^([A-ZÀ-Ý][\wÀ-ÿ'’-]*(?: [\wÀ-ÿ'’-]+){0,2}) : (.*)$/;
    const parse = (script) => {
      const segs = []; const labels = {}; let dash = 0;
      script.split('\n').forEach((raw, li) => {
        let line = raw.trim(); if (!line) return;
        let spk = 0, label = '';
        const m = line.match(LABEL);
        if (m && m[1].length < 26) { label = m[1]; line = m[2]; if (!(label in labels)) labels[label] = Object.keys(labels).length; spk = labels[label]; }
        else if (/^[—–-] /.test(line)) { line = line.replace(/^[—–-] /, ''); spk = dash++ % 2; label = '—'; }
        const fem = /(ante|euse|ère|rice|ienne|ière|elle|Mère|Maman|Amie|Collègue)$/i.test(label) && label !== '—';
        line.split(/(?<=[.!?…»])\s+(?=[«A-ZÀ-Ý0-9—])/).forEach((t, k) => segs.push({ text: t, spk, fem, line: li, label: k === 0 ? label : '' }));
      });
      return segs;
    };
    let current = null;
    players.forEach((el) => {
      const segs = parse(el.dataset.script);
      const btn = (k) => el.querySelector(`[data-pl="${k}"]`);
      const pos = el.querySelector('.pl-pos'), tr = el.querySelector('.pl-tr'), rate = btn('rate'), play = btn('play');
      const playLabel = play.textContent;
      let i = 0, playing = false, token = 0;
      // transcript
      let lastLine = -1, p = null;
      segs.forEach((sg, k) => {
        if (sg.line !== lastLine) { p = document.createElement('p'); tr.appendChild(p); lastLine = sg.line; if (sg.label) { const b = document.createElement('b'); b.textContent = sg.label === '—' ? '— ' : sg.label + ' : '; p.appendChild(b); } }
        const s = document.createElement('span'); s.textContent = sg.text + ' '; s.dataset.k = k; s.tabIndex = 0; p.appendChild(s);
        s.addEventListener('click', () => { i = k; start(); });
      });
      const mark = () => {
        pos.textContent = `${Math.min(i + 1, segs.length)} / ${segs.length}`;
        tr.querySelectorAll('span').forEach((s) => s.classList.toggle('now', Number(s.dataset.k) === i && playing));
      };
      const stop = () => { playing = false; token++; if (synth) synth.cancel(); play.textContent = playLabel; mark(); };
      const speak = () => {
        if (!synth) { play.textContent = 'Audio not available on this device'; play.disabled = true; return; }
        if (i >= segs.length) { i = segs.length - 1; stop(); return; }
        const my = ++token; const sg = segs[i];
        const u = new SpeechSynthesisUtterance(sg.text);
        u.lang = 'fr-CA'; u.rate = Number(rate.value);
        const chosen = voiceSel && voiceSel.value !== '' ? voices[Number(voiceSel.value)] : null;
        const pool = chosen ? [chosen, ...voices.filter((v) => v !== chosen)] : voices;
        if (pool.length > 1) u.voice = pool[sg.spk % Math.min(pool.length, 3)];
        else if (pool.length) u.voice = pool[0];
        u.pitch = pool.length > 1 && sg.spk ? 1 : [1, 0.8, 1.2][sg.spk % 3] * (sg.fem ? 1.08 : 1);
        u.onend = () => { if (my !== token || !playing) return; i++; if (i < segs.length) { mark(); setTimeout(speak, 250); } else { i = 0; stop(); } };
        u.onerror = () => { if (my === token) stop(); };
        mark(); synth.speak(u);
      };
      const start = () => { if (current && current !== stopAll) current(); current = stopAll; token++; if (synth) synth.cancel(); playing = true; play.textContent = '⏸ Pause'; setTimeout(speak, 60); };
      const stopAll = () => stop();
      play.addEventListener('click', () => (playing ? stop() : start()));
      btn('prev').addEventListener('click', () => { i = Math.max(0, i - 1); playing ? start() : mark(); });
      btn('next').addEventListener('click', () => { i = Math.min(segs.length - 1, i + 1); playing ? start() : mark(); });
      btn('restart').addEventListener('click', () => { i = 0; start(); });
      rate.addEventListener('change', () => { if (playing) start(); });
      btn('tr').addEventListener('click', (e) => { tr.hidden = !tr.hidden; e.target.textContent = tr.hidden ? 'Show transcript' : 'Hide transcript'; });
      mark();
    });
    window.addEventListener('pagehide', () => synth && synth.cancel());
  }

  // NCLC calculator
  const table = document.getElementById('nclc-table');
  if (table) {
    const T = JSON.parse(table.textContent);
    const names = ['Reading', 'Writing', 'Listening', 'Speaking'];
    const out = document.getElementById('nclc-out');
    const level = (k, v) => { for (const lv of [10, 9, 8, 7, 6, 5, 4]) if (v >= T[lv][k]) return lv; return 0; };
    const draw = () => {
      out.innerHTML = '';
      names.forEach((n, k) => {
        const raw = document.getElementById('nclc-' + k).value;
        const box = document.createElement('div'); box.className = 'card';
        const label = document.createElement('span'); label.className = 'tiny muted'; label.textContent = n;
        const b = document.createElement('b');
        if (raw === '') b.textContent = '–';
        else {
          const lv = level(k, Math.min(699, Math.max(0, Number(raw))));
          b.textContent = lv ? 'NCLC ' + lv : 'Below 4';
          box.classList.add(lv >= 7 ? 'good' : 'low');
        }
        box.append(label, b); out.append(box);
      });
    };
    [0, 1, 2, 3].forEach((k) => document.getElementById('nclc-' + k).addEventListener('input', draw));
    draw();
  }

  // Confirm before destructive admin actions.
  document.querySelectorAll('form[data-confirm]').forEach((f) => {
    f.addEventListener('submit', (e) => { if (!window.confirm(f.dataset.confirm)) e.preventDefault(); });
  });

  // Guides: show or hide the English lines (remembered on this device).
  const enBtn = document.querySelector('[data-toggle-en]');
  if (enBtn) {
    const set = (off) => { document.body.classList.toggle('no-en', off); enBtn.textContent = off ? 'Show English' : 'Hide English'; };
    let off = false; try { off = localStorage.getItem('hideEn') === '1'; } catch (e) {}
    set(off);
    enBtn.addEventListener('click', () => { off = !off; set(off); try { localStorage.setItem('hideEn', off ? '1' : '0'); } catch (e) {} });
  }
}

// Speaking recorder: records in the browser with MediaRecorder; takes stay on this device.
(() => {
  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  document.querySelectorAll('.rec').forEach((box) => {
    const start = box.querySelector('[data-rec-start]'), stop = box.querySelector('[data-rec-stop]');
    const time = box.querySelector('.rec-time'), msg = box.querySelector('.rec-msg'), list = box.querySelector('.rec-takes');
    const max = Number(box.dataset.max) || 600;
    let mr = null, chunks = [], t0 = 0, tick = null, n = 0;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
      msg.textContent = 'Recording is not supported in this browser. Try Chrome, Edge or Safari.'; start.disabled = true; return;
    }
    start.addEventListener('click', async () => {
      let stream;
      try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
      catch (e) { msg.textContent = 'The microphone is blocked. Allow microphone access for this site in your browser settings, then try again.'; return; }
      chunks = []; mr = new MediaRecorder(stream);
      mr.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop()); clearInterval(tick); box.classList.remove('on');
        const type = mr.mimeType || 'audio/webm', secs = Math.round((Date.now() - t0) / 1000);
        const url = URL.createObjectURL(new Blob(chunks, { type }));
        n += 1;
        const li = document.createElement('li');
        const label = document.createElement('span'); label.textContent = `Take ${n} · ${fmt(secs)}`;
        const audio = document.createElement('audio'); audio.controls = true; audio.src = url;
        const dl = document.createElement('a'); dl.href = url; dl.download = `speaking-take-${n}.${/mp4/.test(type) ? 'm4a' : 'webm'}`; dl.textContent = 'Download';
        li.append(label, audio, dl); list.prepend(li);
        start.disabled = false; stop.disabled = true;
        start.textContent = '● Record another take';
        msg.textContent = 'Listen back. Did you use the opening, ask enough questions or answer every objection? Then compare with the sample script below.';
      };
      mr.start(); t0 = Date.now(); box.classList.add('on');
      start.disabled = true; stop.disabled = false; msg.textContent = 'Recording… speak as if the examiner were in front of you.';
      time.textContent = `0:00 / ${fmt(max)}`;
      tick = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); time.textContent = `${fmt(s)} / ${fmt(max)}`; if (s >= max && mr.state === 'recording') mr.stop(); }, 250);
    });
    stop.addEventListener('click', () => { if (mr && mr.state === 'recording') mr.stop(); });
  });
})();

// Writing checker: live structure checklist under each writing box.
(() => {
  const norm = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'");
  const RULES = {
    A: [
      ['Past tenses: passé composé or passive (a été, ont été…)', /\b(a|ont|avait|avaient) (ete|eu|[a-z]+e)\b|\b(a|ont) [a-z]+(e|i|u|is|it)\b/],
      ['Imparfait for background (était, avait, faisait…)', /\b[a-z]+(ait|aient)\b/],
      ['Time connectors (Peu après, Ensuite, Finalement…)', /\b(peu apres|ensuite|puis|finalement|par la suite|quelques (minutes|heures) plus tard)\b/],
      ['Cause or result (En effet, Par conséquent, C\'est pourquoi…)', /\b(en effet|par consequent|c'est pourquoi|de ce fait|ainsi)\b/],
      ['A quote from a witness (a confié, a déclaré…)', /\b(a confie|a declare|a explique|a raconte|nous a dit)\b|«|"/],
      ['At least 2 paragraphs', (t) => t.split(/\n\s*\n|\n/).filter((p) => p.trim().length > 20).length >= 2],
    ],
    B: [
      ['Formal greeting (Monsieur le rédacteur en chef, / Madame, Monsieur,)', /\b(monsieur le redacteur|madame la redactrice|madame, monsieur|monsieur,)/],
      ['Introduction: what you respond to (en réponse à…)', /\b(en reponse a|je reagis a|suite a (votre|l'article))/],
      ['First argument (Tout d\'abord / Premièrement)', /\b(tout d'abord|premierement|d'abord)\b/],
      ['Second argument (De plus / En revanche / Par ailleurs)', /\b(de plus|en revanche|par ailleurs|en outre|cependant|toutefois)\b/],
      ['Third point (Enfin)', /\benfin\b/],
      ['An example (Par exemple / Prenons le cas…)', /\b(par exemple|prenons|a titre d'exemple|comme)\b/],
      ['Conclusion (En conclusion, bien que…)', /\b(en conclusion|pour conclure|en somme)\b/],
      ['Formal closing (Je vous prie d\'agréer… salutations distinguées)', /\b(je vous prie d'agreer|salutations distinguees|sentiments distingues)\b/],
      ['At least 4 paragraphs', (t) => t.split(/\n\s*\n|\n/).filter((p) => p.trim().length > 20).length >= 4],
    ],
  };
  document.querySelectorAll('textarea[data-check]').forEach((ta) => {
    const box = ta.parentElement.querySelector('.wcheck');
    const rules = RULES[ta.dataset.check]; if (!box || !rules) return;
    const min = Number(ta.dataset.min) || 0, max = Number(ta.dataset.max) || 0;
    const draw = () => {
      const raw = ta.value, t = norm(raw), words = (raw.trim().match(/\S+/g) || []).length;
      if (!words) { box.innerHTML = '<p class="tiny muted">Start writing: a checklist of what examiners look for appears here.</p>'; return; }
      const items = [[`Length: ${words} words (aim for ${min}${max ? '–' + max : '+'})`, words >= min]].concat(rules.map(([label, test]) => [label, typeof test === 'function' ? test(raw) : test.test(t)]));
      const done = items.filter(([, ok]) => ok).length;
      box.innerHTML = `<p class="tiny"><b>Structure check: ${done} / ${items.length}</b></p><ul>${items.map(([l, ok]) => `<li class="${ok ? 'ok' : ''}">${ok ? '✓' : '○'} ${l.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</li>`).join('')}</ul>`;
    };
    ta.addEventListener('input', draw); draw();
  });
})();

// Copy buttons: <button data-copy="inputId">
document.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
  const el = document.getElementById(b.dataset.copy); if (!el) return;
  try { await navigator.clipboard.writeText(el.value); } catch (e) { el.select(); document.execCommand && document.execCommand('copy'); }
  const t = b.textContent; b.textContent = 'Copied!'; setTimeout(() => { b.textContent = t; }, 1600);
}));
