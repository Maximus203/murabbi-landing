// Liens des stores non publiés : STORES reste vide, le bouton mène au programme testeurs.
const STORES = { ios: '', android: '' };
const TESTERS = 'https://murabbi.artist-dev.com/testeurs';
const INVITE = 'Salam ! J’utilise Murabbi pour mes prières et mes habitudes. ' +
  'Regarde ici : https://murabbi.artist-dev.com';
const NAMES = { ios: 'iPhone', android: 'Android' };
const WORDS = ['Pas à pas, c’est déjà beaucoup.', 'Je pense à toi.', 'Pas de pression, je suis là.'];
const motion = document.documentElement.classList.contains('anim');
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

// Relance une animation CSS d'apparition.
function replayClass(el, name) {
  el.classList.remove(name);
  void el.getBoundingClientRect();
  el.classList.add(name);
}

function chooser() {
  const ua = navigator.userAgent;
  const forced = new URLSearchParams(location.search).get('p');
  let os = NAMES[forced] ? forced
    : /iPhone|iPad|iPod/.test(ua) ? 'ios' : /Android/.test(ua) ? 'android' : null;
  const render = () => {
    $$('[data-os]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.os === os)));
    $$('[data-go]').forEach(a => {
      const url = os && STORES[os];
      a.href = url || TESTERS + (os ? '?p=' + os : '');
      a.textContent = url ? 'Télécharger pour ' + NAMES[os]
        : 'Devenir testeur' + (os && !a.dataset.short ? ' ' + NAMES[os] : '');
    });
  };
  $$('[data-os]').forEach(b => b.addEventListener('click', () => { os = b.dataset.os; render(); }));
  render();
}

// Héros : joué une seule fois, avec pause et reprise.
function player() {
  if (!motion) return;
  const stage = $('#stage'), button = $('#player');
  let ended = false;
  button.hidden = false;
  $('#bloom').addEventListener('animationend', () => { ended = true; button.textContent = 'Revoir l’animation'; });
  button.addEventListener('click', () => {
    if (ended) {
      ended = false;
      document.documentElement.classList.remove('anim');
      void stage.offsetWidth;
      document.documentElement.classList.add('anim');
      button.textContent = 'Mettre en pause';
      return;
    }
    button.textContent = stage.classList.toggle('paused') ? 'Reprendre' : 'Mettre en pause';
  });
}

function categories() {
  const show = cat => {
    $$('[data-cat]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cat === cat)));
    $$('[data-panel]').forEach(p => p.classList.toggle('on', p.dataset.panel === cat));
  };
  $$('[data-cat]').forEach(b => b.addEventListener('click', () => show(b.dataset.cat)));
  show('religion');
}

function sentence() {
  $$('.chips').forEach(group => group.addEventListener('click', e => {
    const chosen = e.target.closest('button');
    if (!chosen) return;
    group.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === chosen)));
    const out = $('[data-o="' + group.dataset.k + '"]');
    out.textContent = chosen.textContent;
    replayClass(out, 'flip');
  }));
}

// Exemple à cocher : la plante suit le nombre de cases. La pause des règles ne concerne que la prière.
function growth() {
  const boxes = $$('.todo input'), sw = $('#pz-sw'), prayer = $('[data-kind="prayer"]');
  let paused = false;
  const update = () => {
    const active = boxes.filter(b => !(paused && b === prayer));
    const done = active.filter(b => b.checked).length;
    const count = $('#done');
    count.textContent = done;
    count.parentElement.lastChild.textContent = ' sur ' + active.length + ' aujourd’hui';
    replayClass(count, 'flip');
    $$('.s-leaf').forEach(leaf => leaf.classList.toggle('off', Number(leaf.dataset.n) > done));
    $('.s-stem').style.transform = 'scaleY(' + (0.3 + 0.7 * done / boxes.length) + ')';
    $('#streak-msg').textContent = done === active.length
      ? 'Journée complète. Ta série avance d’un jour.' : 'Coche les autres pour faire pousser la plante.';
  };
  boxes.forEach(b => b.addEventListener('change', update));
  sw.addEventListener('click', () => {
    paused = sw.getAttribute('aria-checked') === 'true';
    const row = prayer.closest('li');
    row.classList.toggle('paused', paused);
    prayer.disabled = paused;
    row.querySelector('small').textContent = paused ? 'En pause, rien ne compte contre toi' : 'Religion · à son heure';
    $('#pz-state').textContent = paused ? 'Ta prière est en pause. Ta série est préservée.'
      : 'Active la pause pour voir ce qui change.';
    update();
  });
  update();
}

function extras() {
  // Les interrupteurs d'abord : la pause lit leur nouvel état.
  $$('[role="switch"]').forEach(s => s.addEventListener('click', () =>
    s.setAttribute('aria-checked', String(s.getAttribute('aria-checked') !== 'true'))));
  $('#ring').addEventListener('click', () => replayClass($('#notif'), 'play'));
  let word = 0;
  $('#cheer').addEventListener('click', () => {
    const bubble = $('.bubble');
    word = (word + 1) % WORDS.length;
    bubble.textContent = '« ' + WORDS[word] + ' »';
    replayClass(bubble, 'flip');
  });
  $$('[data-wa]').forEach(a => { a.href = 'https://wa.me/?text=' + encodeURIComponent(INVITE); });
  $$('[data-invite]').forEach(el => { el.textContent = INVITE; });
}

function reveals() {
  if (!motion || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.remove('wait');
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -10% 0px' });
  $$('.reveal').forEach(el => {
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add('wait');
    io.observe(el);
  });
}

// Rappel du bouton principal, seulement après le premier sélecteur et jamais à côté d'un autre.
function dock() {
  const bar = $('.dock');
  if (!('IntersectionObserver' in window)) return;
  const first = $('.chooser'), seen = new Set();
  const update = () => { bar.hidden = seen.size > 0 || first.getBoundingClientRect().bottom > 0; };
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
    update();
  });
  $$('.chooser, footer').forEach(el => io.observe(el));
  addEventListener('scroll', update, { passive: true });
}

chooser(); player(); categories(); sentence(); extras(); growth(); reveals(); dock();
