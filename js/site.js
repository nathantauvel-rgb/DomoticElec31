// DomoticElec31 : ce qui est commun à toutes les pages.
// En-tête en verre au défilement, menu sur téléphone, apparitions au défilement, lueur des cartes,
// onglets, formulaire de devis (Netlify Forms), et la démonstration de l'accueil.

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ------------------------------------------------------------------ l'en-tête devient du verre dès qu'on défile
const header = $('.site-header');
const onScroll = () => header?.classList.toggle('is-scrolled', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ------------------------------------------------------------------ le menu sur téléphone
const menuBtn = $('.menu-btn'), menu = $('#menu');
function setMenu(open) {
  if (!menuBtn || !menu) return;
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  menu.hidden = !open;
  document.body.classList.toggle('menu-open', open);
}
menuBtn?.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
menu?.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuBtn?.getAttribute('aria-expanded') === 'true') { setMenu(false); menuBtn.focus(); } });
matchMedia('(min-width: 981px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

// ------------------------------------------------------------------ les blocs apparaissent quand on arrive dessus
const revealed = $$('[data-reveal]');
if (!REDUCED && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -8% 0px' });
  for (const el of revealed) io.observe(el);
} else for (const el of revealed) el.classList.add('is-in');

// ------------------------------------------------------------------ une lueur ambre suit la souris sur les cartes
if (matchMedia('(hover: hover)').matches) {
  addEventListener('pointermove', (e) => {
    const card = e.target.closest?.('.card'); if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`); card.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });
}

// ------------------------------------------------------------------ les onglets (boutons role="tab" qui montrent leur panneau)
for (const list of $$('[role="tablist"][data-tabs]')) {
  const tabs = $$('[role="tab"]', list);
  const show = (tab) => {
    for (const t of tabs) {
      const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls')); if (panel) panel.hidden = !on;
    }
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t));
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
      const next = tabs[(i + d + tabs.length) % tabs.length]; show(next); next.focus(); e.preventDefault();
    });
  });
}

// ------------------------------------------------------------------ le formulaire de devis
// Netlify Forms : Netlify repère le formulaire (data-netlify) à la mise en ligne ; ici on l'envoie sans quitter la page.
// Réglage à faire dans Netlify : Forms > « devis » > notifications par e-mail vers stephane.tauvel@sfr.fr.
const FAIL = "L'envoi n'a pas fonctionné. Appelez le 06 89 51 98 74 ou écrivez à stephane.tauvel@sfr.fr.";
for (const form of $$('form[data-netlify]')) {
  const status = $('[data-status]', form), submit = $('button[type="submit"]', form);
  const check = (f) => {
    const v = f.type === 'checkbox' ? f.checked : f.value.trim();
    let ok = f.required ? !!v : true;
    if (ok && v && f.type === 'email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim());
    if (ok && v && f.type === 'tel') ok = f.value.replace(/\D/g, '').length >= 9;
    f.setAttribute('aria-invalid', String(!ok));
    const err = f.getAttribute('aria-describedby') && document.getElementById(f.getAttribute('aria-describedby'));
    if (err) err.hidden = ok;
    return ok;
  };
  const fields = $$('input:not([type="hidden"]):not([name="bot-field"]):not([type="radio"]), textarea', form);
  for (const f of fields) f.addEventListener('blur', () => { if (f.getAttribute('aria-invalid')) check(f); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const bad = fields.filter((f) => !check(f));
    if (bad.length) { bad[0].focus(); status.textContent = 'Il manque une information : regardez les champs signalés.'; status.dataset.state = 'err'; return; }
    submit.disabled = true; status.textContent = 'Envoi en cours…'; delete status.dataset.state;
    try {
      const r = await fetch(form.getAttribute('action') || '/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() });
      if (!r.ok) throw new Error(String(r.status));
      form.reset(); status.textContent = form.dataset.sent; status.dataset.state = 'ok';
    } catch { status.textContent = FAIL; status.dataset.state = 'err'; }
    finally { submit.disabled = false; }
  });
}

// ------------------------------------------------------------------ la démonstration de l'accueil
const demo = $('[data-demo]');
if (demo) {
  // l'éclairage : le cadran suit le curseur, les pastilles changent la teinte de l'ampoule
  const dial = $('.dial', demo), lumOut = $('[data-out="lum"]', demo), lumIn = $('[data-in="lum"]', demo);
  const setLum = (v) => { dial.style.setProperty('--v', v); lumOut.textContent = v; };
  lumIn.addEventListener('input', () => setLum(lumIn.value));
  for (const s of $$('.swatch', demo)) s.addEventListener('click', () => {
    for (const o of $$('.swatch', demo)) o.setAttribute('aria-pressed', String(o === s));
    dial.style.setProperty('--bulb', getComputedStyle(s).getPropertyValue('--c'));
  });
  // le chauffage : un anneau de graduations qui s'allume jusqu'à la consigne
  const tickSvg = $('.ticks svg', demo), N = 48;
  for (let i = 0; i < N; i++) {
    const a = (-225 + i * (270 / (N - 1))) * Math.PI / 180, l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    l.setAttribute('x1', 60 + 46 * Math.cos(a)); l.setAttribute('y1', 60 + 46 * Math.sin(a)); l.setAttribute('x2', 60 + 56 * Math.cos(a)); l.setAttribute('y2', 60 + 56 * Math.sin(a)); tickSvg.appendChild(l);
  }
  let temp = 20;
  const setTemp = () => {
    for (const o of $$('[data-out="temp"]', demo)) o.textContent = temp;
    const on = Math.round((temp - 15) / 10 * (N - 1)); $$('line', tickSvg).forEach((l, i) => l.classList.toggle('on', i <= on));
  };
  for (const b of $$('[data-temp]', demo)) b.addEventListener('click', () => { temp = Math.min(25, Math.max(15, temp + Number(b.dataset.temp))); setTemp(); });
  setTemp();
  // les volets : la fenêtre se ferme à mesure
  const win = $('.window', demo), volOut = $('[data-out="volets"]', demo), volIn = $('[data-in="volets"]', demo);
  const setVolets = (v) => { win.style.setProperty('--o', v); volOut.textContent = v; volIn.value = v; };
  volIn.addEventListener('input', () => setVolets(volIn.value));
  for (const b of $$('[data-set]', demo)) b.addEventListener('click', () => setVolets(b.dataset.set));
}

// le petit panneau posé sur la photo : deux scénarios et trois interrupteurs qui marchent vraiment
const stage = $('[data-stage]');
if (stage) {
  const togs = $$('.toggle', stage), count = $('[data-count]', stage);
  const refresh = () => {
    const n = togs.filter((t) => t.getAttribute('aria-pressed') === 'true').length;
    count.textContent = n === 0 ? 'Aucun équipement actif' : n === 1 ? '1 équipement actif' : `${n} équipements actifs`;
    for (const t of togs) $(`.hot[data-hot="${t.dataset.tog}"]`, stage)?.classList.toggle('is-on', t.getAttribute('aria-pressed') === 'true');
  };
  for (const t of togs) t.addEventListener('click', () => {
    t.setAttribute('aria-pressed', String(t.getAttribute('aria-pressed') !== 'true'));
    for (const b of $$('[data-scene]', stage)) b.setAttribute('aria-pressed', 'false');
    refresh();
  });
  const SCENES = { jour: { salon: false, volets: false, alarme: false }, nuit: { salon: true, volets: true, alarme: true } };
  for (const b of $$('[data-scene]', stage)) b.addEventListener('click', () => {
    for (const o of $$('[data-scene]', stage)) o.setAttribute('aria-pressed', String(o === b));
    stage.dataset.scene = b.dataset.scene;
    for (const t of togs) t.setAttribute('aria-pressed', String(SCENES[b.dataset.scene][t.dataset.tog]));
    refresh();
  });
  refresh();
}

// ------------------------------------------------------------------ page Électricité : le contrôle de l'installation se déroule ligne par ligne
const diag = $('[data-diag]');
if (diag) {
  const items = $$('li', diag), bar = $('.diag__bar', diag), label = $('[data-diag-state]', diag);
  const run = () => {
    if (REDUCED) { for (const li of items) li.classList.add('ok'); bar.style.setProperty('--p', '100%'); label.textContent = 'Installation contrôlée'; return; }
    items.forEach((li, i) => {
      setTimeout(() => li.classList.add('run'), 500 + i * 700);
      setTimeout(() => { li.classList.remove('run'); li.classList.add('ok'); bar.style.setProperty('--p', `${((i + 1) / items.length) * 100}%`);
        if (i === items.length - 1) label.textContent = 'Installation contrôlée'; }, 500 + i * 700 + 600);
    });
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { run(); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(diag);
  } else run();
}

// l'année du bas de page
for (const y of $$('[data-year]')) y.textContent = new Date().getFullYear();
