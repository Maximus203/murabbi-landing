// Choix iPhone / Android. Les liens des stores ne sont PAS publiés : STORES reste vide.
// Dès publication, renseigner ios et android ; le reste de la page s'adapte tout seul.
const STORES = { ios: '', android: '' };
const FALLBACK = '/testeurs';
function detect(){const u=navigator.userAgent;if(/iPhone|iPad|iPod/.test(u))return'ios';if(/Android/.test(u))return'android';return null}
function init(){
  const forced=new URLSearchParams(location.search).get('p');
  let cur=forced||detect();
  const tiles=document.querySelectorAll('[data-os]');
  const go=document.getElementById('go'),hint=document.getElementById('hint');
  function render(){
    tiles.forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.os===cur)));
    if(!cur){go.textContent='Choisis ton téléphone';go.setAttribute('aria-disabled','true');go.removeAttribute('href');return}
    const url=STORES[cur];const label=cur==='ios'?'iPhone':'Android';
    go.removeAttribute('aria-disabled');
    if(url){go.textContent='Télécharger pour '+label;go.href=url;hint.textContent=''}
    else{go.textContent='Devenir testeur '+label;go.href=FALLBACK+'?p='+cur;hint.textContent='Test fermé : le lien du store sera publié ici dès l’ouverture.'}
  }
  tiles.forEach(t=>t.addEventListener('click',()=>{cur=t.dataset.os;render()}));
  render();
}
document.addEventListener('DOMContentLoaded',init);
