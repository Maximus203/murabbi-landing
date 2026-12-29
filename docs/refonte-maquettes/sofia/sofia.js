// Comportements partagés des deux maquettes.
// Les liens des stores ne sont PAS publiés : STORES reste vide, le bouton mène au programme testeurs.
const STORES = { ios: '', android: '' };
const TESTERS = 'https://murabbi.artist-dev.com/testeurs';
const LANDING = 'https://murabbi.artist-dev.com';
const INVITE = 'Salam ! J’utilise Murabbi pour mes prières et mes habitudes. ' +
  'Regarde ici, tu choisis iPhone ou Android : ' + LANDING;
const NAMES = { ios: 'iPhone', android: 'Android' };

function initChooser() {
  const ua = navigator.userAgent;
  const forced = new URLSearchParams(location.search).get('p');
  let os = NAMES[forced] ? forced
    : /iPhone|iPad|iPod/.test(ua) ? 'ios' : /Android/.test(ua) ? 'android' : null;

  const render = () => {
    document.querySelectorAll('[data-os]').forEach(b =>
      b.setAttribute('aria-pressed', String(b.dataset.os === os)));
    document.querySelectorAll('[data-go]').forEach(a => {
      const url = os && STORES[os];
      a.href = url || TESTERS + (os ? '?p=' + os : '');
      a.textContent = url ? 'Télécharger pour ' + NAMES[os]
        : 'Devenir testeur' + (os && !a.dataset.short ? ' ' + NAMES[os] : '');
    });
  };
  document.querySelectorAll('[data-os]').forEach(b =>
    b.addEventListener('click', () => { os = b.dataset.os; render(); }));
  render();
}

function initInvite() {
  document.querySelectorAll('[data-wa]').forEach(a => {
    a.href = 'https://wa.me/?text=' + encodeURIComponent(INVITE);
  });
  document.querySelectorAll('[data-invite]').forEach(el => { el.textContent = INVITE; });
}

function initSwitches() {
  document.querySelectorAll('[role="switch"]').forEach(s =>
    s.addEventListener('click', () =>
      s.setAttribute('aria-checked', String(s.getAttribute('aria-checked') !== 'true'))));
}

// Barre de choix en bas d'écran : visible seulement quand aucun sélecteur de la page ne l'est.
function initDock() {
  const dock = document.querySelector('.dock');
  if (!dock || !('IntersectionObserver' in window)) return;
  const first = document.querySelector('.chooser');
  const seen = new Set();
  // La barre n'apparaît qu'après avoir dépassé le premier sélecteur : jamais sur le titre.
  const update = () => { dock.hidden = seen.size > 0 || first.getBoundingClientRect().bottom > 0; };
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
    update();
  });
  document.querySelectorAll('.chooser, footer').forEach(el => io.observe(el));
  addEventListener('scroll', update, { passive: true });
}

document.addEventListener('DOMContentLoaded', () => {
  initChooser(); initInvite(); initSwitches(); initDock();
});
