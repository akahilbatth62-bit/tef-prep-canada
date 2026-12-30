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

  // Listening: read the script aloud with the device's French voice.
  document.querySelectorAll('[data-say]').forEach((btn) => {
    btn.addEventListener('click', () => {
      try {
        const synth = window.speechSynthesis;
        synth.cancel();
        const u = new SpeechSynthesisUtterance(btn.dataset.say);
        u.lang = 'fr-CA'; u.rate = 0.95;
        const v = synth.getVoices().find((x) => /^fr/i.test(x.lang));
        if (v) u.voice = v;
        synth.speak(u);
        btn.dataset.played = String(Number(btn.dataset.played || 0) + 1);
      } catch (e) {
        btn.textContent = 'Audio is not available on this device';
        btn.disabled = true;
      }
    });
  });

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
