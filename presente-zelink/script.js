const $ = s => document.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- texto digitado (reserva o espaço antes, sem pular layout) ---------- */
function prep(el){
  const full = el.dataset.text;
  el.setAttribute('aria-label', full);
  el.innerHTML = '<span aria-hidden="true"><span class="t"></span><span class="h"></span></span>';
  el.querySelector('.h').textContent = full;
}
function play(el, speed = 42){
  const full = el.dataset.text, t = el.querySelector('.t'), h = el.querySelector('.h');
  if (reduce){ t.textContent = full; h.textContent = ''; return Promise.resolve(); }
  return new Promise(done => {
    let i = 0;
    (function step(){
      i++; t.textContent = full.slice(0, i); h.textContent = full.slice(i);
      i < full.length ? setTimeout(step, speed) : done();
    })();
  });
}
['#t1', '#t2', '#t3'].forEach(s => prep($(s)));

/* ---------- brilhos subindo ---------- */
if (!reduce) document.querySelectorAll('.sparkles').forEach(box => {
  for (let i = 0; i < 22; i++){
    const s = document.createElement('i');
    s.style.cssText = `left:${Math.random()*100}%;--c:${box.dataset.color};--dx:${(Math.random()*80-40)|0}px;` +
      `animation-duration:${8+Math.random()*8}s;animation-delay:${-Math.random()*12}s`;
    box.appendChild(s);
  }
});

/* ---------- música (começa em 0:11 e repete a partir daí) ---------- */
const audio = $('#music'), muteBtn = $('#mute'), START = 11, VOL = 0.6;
let started = false;
audio.addEventListener('loadedmetadata', () => { if (!started) audio.currentTime = START; });
audio.addEventListener('ended', () => { audio.currentTime = START; audio.play(); });

function startMusic(){
  if (started) return;
  audio.volume = 0;
  const p = audio.play();
  if (!p) return;
  p.then(() => {
    started = true;
    ['pointerdown', 'keydown', 'touchstart'].forEach(e => removeEventListener(e, startMusic));
    let v = 0;
    const fade = setInterval(() => { v = Math.min(VOL, v + 0.03); audio.volume = v; if (v >= VOL) clearInterval(fade); }, 100);
  }).catch(() => {});   // o navegador bloqueou: tenta de novo no primeiro toque/tecla
}
startMusic();   // tentativa automática ao abrir a página
['pointerdown', 'keydown', 'touchstart'].forEach(e => addEventListener(e, startMusic, { passive: true }));

muteBtn.addEventListener('click', e => {
  e.stopPropagation();
  audio.muted = !audio.muted;
  muteBtn.setAttribute('aria-pressed', audio.muted);
  muteBtn.setAttribute('aria-label', audio.muted ? 'Ligar música' : 'Desligar música');
});

/* ---------- fluxo das duas páginas ---------- */
wait(800).then(() => play($('#t1'))).then(() => wait(400)).then(() => $('#open').classList.add('show'));

$('#open').addEventListener('click', async () => {
  startMusic();
  $('#p1').classList.add('off');
  const p2 = $('#p2'); p2.classList.remove('off'); p2.classList.add('on');
  await wait(2200);  await play($('#t2'));
  await wait(600);   await play($('#t3'));
  await wait(500);   $('#hearts').classList.add('show');
});
