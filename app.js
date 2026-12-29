const $ = s => document.querySelector(s);
const parado = matchMedia('(prefers-reduced-motion:reduce)').matches;
const zap = t => `https://wa.me/${ZAP}?text=${encodeURIComponent(t)}`;
document.querySelectorAll('[data-zap]').forEach(a => { a.href = zap(a.dataset.zap); a.target = '_blank'; a.rel = 'noopener'; });

/* Nome de ponta a ponta */
const nome = $('#nome'), letras = nome.firstElementChild;
function ajustaNome() {
  nome.style.fontSize = '100px';
  const cs = getComputedStyle(nome), livre = nome.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  nome.style.fontSize = 100 * livre / letras.offsetWidth + 'px';
}

/* Pele e tela */
const palco = $('#palco'), puxador = $('#puxador'), tela = $('.lado.tela');
const lados = [
  { img: $('.pele img'), nw: 1440, nh: 1920, fx: .50, fy: .27 },
  { img: $('.tela img'), nw: 2000, nh: 2667, fx: .50, fy: .52 }
];
const fios = Pincel.cerdas(150);
let alvo = .5, pos = .5, vel = 0, rodando = false, eixo = 'x';
const entre = (v, a, b) => Math.min(b, Math.max(a, v));

function enquadra(l, W, H, r) { // r: região visível {x0,x1,y0,y1}
  const s = Math.max(W / l.nw, H / l.nh), w = l.nw * s, h = l.nh * s;
  const x = entre((r.x0 + r.x1) / 2 - l.fx * w, r.x1 - w, r.x0);
  const y = entre((r.y0 + r.y1) / 2 - l.fy * h, r.y1 - h, r.y0);
  l.img.style.width = w + 'px'; l.img.style.height = h + 'px';
  l.img.style.transform = `translate(${x}px,${y}px)`;
}
function pinta() {
  const W = palco.clientWidth, H = palco.clientHeight, T = eixo === 'x' ? W : H, p = pos * T;
  const folga = 60;
  if (eixo === 'x') {
    enquadra(lados[0], W, H, { x0: 0, x1: Math.min(W, p + folga), y0: 0, y1: H });
    enquadra(lados[1], W, H, { x0: Math.max(0, p - folga), x1: W, y0: 0, y1: H });
    puxador.style.transform = `translate(${p}px,${H / 2}px) translate(-50%,-50%)`;
  } else {
    enquadra(lados[0], W, H, { x0: 0, x1: W, y0: 0, y1: Math.min(H, p + folga) });
    enquadra(lados[1], W, H, { x0: 0, x1: W, y0: Math.max(0, p - folga), y1: H });
    puxador.style.transform = `translate(${W / 2}px,${p}px) translate(-50%,-50%)`;
  }
  tela.style.clipPath = Pincel.recorte(fios, { pos: p, W, H, eixo, amp: eixo === 'x' ? 44 : 26, vel });
}
function passo() {
  const T = eixo === 'x' ? palco.clientWidth : palco.clientHeight, antes = pos;
  pos += (alvo - pos) * .2;
  vel += (entre((pos - antes) * T * 5, -150, 150) - vel) * .25;
  if (Math.abs(alvo - pos) < .0004 && Math.abs(vel) < .4) { pos = alvo; vel = 0; rodando = false; pinta(); return; }
  pinta(); requestAnimationFrame(passo);
}
function vai(v) {
  alvo = entre(v, .12, .88); puxador.setAttribute('aria-valuenow', Math.round(alvo * 100));
  puxador.setAttribute('aria-valuetext', `${Math.round(alvo * 100)}% pele`);
  if (parado) { pos = alvo; vel = 0; pinta(); } else if (!rodando) { rodando = true; requestAnimationFrame(passo); }
}
function mede() {
  eixo = matchMedia('(max-width:720px)').matches ? 'y' : 'x';
  puxador.setAttribute('aria-orientation', eixo === 'x' ? 'horizontal' : 'vertical');
  ajustaNome(); pinta();
}
let arrastando = false;
const segue = e => { const b = palco.getBoundingClientRect(); vai(eixo === 'x' ? (e.clientX - b.left) / b.width : (e.clientY - b.top) / b.height); };
/* no celular só o puxador arrasta, para a página continuar rolando */
palco.addEventListener('pointerdown', e => {
  if (e.target.closest('a') || (e.pointerType !== 'mouse' && !e.target.closest('#puxador'))) return;
  arrastando = true; palco.setPointerCapture(e.pointerId); segue(e);
});
palco.addEventListener('pointermove', e => arrastando && segue(e));
['pointerup', 'pointercancel'].forEach(t => palco.addEventListener(t, () => arrastando = false));
puxador.addEventListener('keydown', e => {
  const d = { ArrowLeft: -.05, ArrowUp: -.05, ArrowRight: .05, ArrowDown: .05 }[e.key];
  if (d) { e.preventDefault(); vai(alvo + d); }
});
new ResizeObserver(mede).observe(palco); addEventListener('resize', mede);
document.fonts?.ready.then(mede); mede();
/* a tela entra pintando, uma vez; com a abertura, é ela que dá a partida */
const comAbertura = document.documentElement.classList.contains('abrindo');
if (comAbertura) { alvo = pos = 1.12; pinta(); } else if (!parado) { pos = 1.05; pinta(); setTimeout(() => vai(.5), 350); }

/* Quadros */
const quadros = $('#quadros'), cor = $('#cor'), obraFoto = $('#obraFoto'), minis = $('#miniaturas');
const fiosCor = Pincel.cerdas(120, 31);
let atual = -1, varrendo = 0;
const foto = f => `<img src="fotos/${f}.jpg" ${/conexao/.test(f) ? '' : `srcset="fotos/${f}-m.jpg 700w, fotos/${f}.jpg 1217w" sizes="(max-width:720px) 80vw, 42vw"`} alt="" draggable="false">`;
function miniatura(q) {
  const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', q.nome);
  b.innerHTML = `<img src="fotos/${q.fotos[0]}${/conexao/.test(q.fotos[0]) ? '' : '-m'}.jpg" alt="" loading="lazy">`; return b;
}
QUADROS.forEach((q, i) => { const b = miniatura(q); b.onclick = () => mostra(i); minis.append(b); });

function varre(c, sentido) {
  const id = ++varrendo, W = quadros.clientWidth, H = quadros.clientHeight, t0 = performance.now(), D = 620;
  cor.style.background = c; cor.style.transform = sentido < 0 ? 'scaleX(-1)' : '';
  (function anda(t) {
    if (id !== varrendo) return;
    const k = entre((t - t0) / D, 0, 1), e = 1 - Math.pow(1 - k, 3);
    cor.style.clipPath = Pincel.recorte(fiosCor, { pos: W + 80 - e * (W + 260), W, H, amp: 60, vel: 120 * (1 - k) });
    if (k < 1) requestAnimationFrame(anda); else { quadros.style.backgroundColor = c; cor.style.clipPath = 'inset(0 0 0 100%)'; }
  })(t0);
}
function mostra(i, semEfeito) {
  i = (i + QUADROS.length) % QUADROS.length; if (i === atual) return;
  const q = QUADROS[i], sentido = i > atual ? 1 : -1, velha = obraFoto.lastElementChild;
  if (atual >= 0 && varrendo) quadros.style.backgroundColor = QUADROS[atual].cor;
  atual = i;
  $('#obraNome').textContent = q.nome; $('#obraInfo').textContent = q.info;
  const z = $('#obraZap'); z.textContent = q.encomenda ? 'Quero um parecido' : 'Quero este quadro'; z.target = '_blank'; z.rel = 'noopener';
  z.href = zap(q.encomenda ? 'Oi, Thassio! Vim pelo site e quero encomendar um quadro no estilo do que tem a mulher com flores no cabelo.' : `Oi, Thassio! Vim pelo site. O quadro ${q.nome} ainda está disponível?`);
  $('#obraParede').hidden = !q.alt;
  quadros.style.setProperty('--texto', q.texto); quadros.style.setProperty('--sobre', q.texto === '#ffffff' ? '#14061e' : '#ffffff');
  [...minis.children].forEach((b, n) => b.setAttribute('aria-pressed', n === i));
  const nova = document.createElement('div'); nova.className = 'tela-obra' + (q.fotos.length > 1 ? ' par' : '');
  nova.setAttribute('role', 'img'); nova.setAttribute('aria-label', `${q.nome}: ${q.desc}`);
  nova.innerHTML = q.fotos.map(foto).join('');
  if (semEfeito || parado) { obraFoto.replaceChildren(nova); quadros.style.backgroundColor = q.cor; return; }
  [...obraFoto.children].forEach(n => n !== velha && n.remove());
  obraFoto.append(nova); varre(q.cor, sentido);
  const saida = { duration: 420, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' };
  if (velha) velha.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${-sentido * 45}%)`, opacity: 0 }], saida).onfinish = () => velha.remove();
  nova.animate([{ transform: `translateX(${sentido * 70}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 700, delay: 60, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
}
mostra(0, true);
let x0 = null;
obraFoto.addEventListener('pointerdown', e => x0 = e.clientX);
addEventListener('pointerup', e => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 45) mostra(atual + (d < 0 ? 1 : -1)); });
addEventListener('pointercancel', () => x0 = null);
$('#obraParede').addEventListener('click', () => window.Parede?.escolhe(QUADROS[atual].id));

/* Tatuagens */
const janela = $('#janela'), janelaFundo = $('#janelaFundo'), janelaPalco = $('#janelaPalco'), grade = $('#grade'), verTodas = $('#verTodas');
const botoesJanela = [...janela.querySelectorAll('.botao')], VAIVEM = 'cubic-bezier(.65,0,.2,1)';
let naJanela = 0, solta = null, ocupada = false, querFechar = false; // querFechar: pediu para fechar no meio do movimento
/* espera a animação acabar, com um limite: aba lenta não deixa a janela presa */
const acaba = (a, ms) => Promise.race([a.finished.catch(() => {}), new Promise(ok => setTimeout(ok, ms + 80))]);
const anima1 = (el, q, duration, mais = {}) => acaba(el.animate(q, { duration, easing: VAIVEM, fill: 'both', ...mais }), duration + (mais.delay || 0));

/* Foto já no tamanho final. A miniatura fica por baixo, no lugar exato, enquanto a foto inteira carrega */
function montaFoto(i) {
  const t = TATUAGENS[i], [x, y, w, h, prop] = t.r, W = janela.clientWidth || innerWidth, H = janela.clientHeight || innerHeight, my = 78, mx = W < 720 ? 14 : 90;
  let fh = H - my * 2, fw = fh * prop; if (fw > W - mx * 2) { fw = W - mx * 2; fh = fw / prop; }
  const f = document.createElement('div'); f.className = 'foto-solta'; f.caixa = { x: (W - fw) / 2, y: (H - fh) / 2, w: fw, h: fh };
  f.style.cssText = `left:${f.caixa.x}px;top:${f.caixa.y}px;width:${fw}px;height:${fh}px`;
  f.innerHTML = `<img src="fotos/tatu-${t.foto}-m.jpg" alt="" style="left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;height:${h * 100}%"><img src="fotos/tatu-${t.foto}.jpg" alt="${t.desc}">`;
  return f;
}
/* transformação que põe a foto exatamente em cima da miniatura da galeria */
function naGrade(f, i) {
  const [x, y, w, h] = TATUAGENS[i].r, c = grade.children[i].getBoundingClientRect(), s = c.width / (w * f.caixa.w);
  return { transform: `translate(${c.left - f.caixa.x - x * f.caixa.w * s}px,${c.top - f.caixa.y - y * f.caixa.h * s}px) scale(${s})`, clipPath: `inset(${y * 100}% ${(1 - x - w) * 100}% ${(1 - y - h) * 100}% ${x * 100}%)` };
}
const NO_LUGAR = { transform: 'translate(0px,0px) scale(1)', clipPath: 'inset(0% 0% 0% 0%)' };
/* As vizinhas saem pela borda mais próxima. Usa translate/rotate, que se somam ao movimento da rolagem */
let empurroes = [];
const soltaVizinhas = () => { empurroes.forEach(a => a.cancel()); empurroes = []; };
function vizinhas(i, volta) {
  const c = grade.children[i].getBoundingClientRect(), cx = c.left + c.width / 2, cy = c.top + c.height / 2, longe = Math.max(innerWidth, innerHeight) * .95;
  const lista = [...grade.children].map((b, n) => ({ b, n, r: b.getBoundingClientRect() })).filter(o => o.n !== i && o.r.width && o.r.bottom > -300 && o.r.top < innerHeight + 300);
  empurroes = lista.map(({ b, r }) => {
    const dx = r.left + r.width / 2 - cx, dy = r.top + r.height / 2 - cy, d = Math.hypot(dx, dy) || 1, q = [{ translate: '0px 0px', rotate: '0deg' }, { translate: `${dx / d * longe}px ${dy / d * longe}px`, rotate: `${dx / d * 9}deg` }];
    return b.animate(volta ? q.reverse() : q, { duration: volta ? 620 : 800, delay: volta ? 0 : d * .06, easing: volta ? 'cubic-bezier(.16,1,.3,1)' : VAIVEM, fill: 'both' });
  });
  return Promise.all(empurroes.map(a => acaba(a, 900)));
}
async function amplia(i) {
  if (ocupada || janela.open) return; ocupada = true; naJanela = i;
  janela.showModal(); solta = montaFoto(i); janelaPalco.replaceChildren(solta);
  botoesJanela.forEach(b => anima1(b, [{ opacity: 0 }, { opacity: 1 }], 300, { delay: parado ? 0 : 550 }));
  if (parado) await anima1(janela, [{ opacity: 0 }, { opacity: 1 }], 150);
  else {
    const de = naGrade(solta, i); grade.style.zIndex = 6; grade.children[i].style.visibility = 'hidden';
    anima1(janelaFundo, [{ opacity: 0 }, { opacity: 1 }], 350, { delay: 480 });
    await Promise.all([vizinhas(i), anima1(solta, [de, NO_LUGAR], 850)]);
  }
  ocupada = false; if (querFechar) fechaFoto();
}
async function fechaFoto() {
  if (!janela.open) return; if (ocupada) { querFechar = true; return; } ocupada = true; const i = naJanela, b = grade.children[i];
  soltaVizinhas(); [...grade.children].forEach(o => o.style.visibility = ''); // atrás do fundo branco: ninguém vê
  if (!b.offsetParent) verTodas.click();
  const r = b.getBoundingClientRect(), fora = r.bottom < 80 || r.top > innerHeight - 80;
  if (fora) b.scrollIntoView({ block: 'center', behavior: 'instant' });
  b.focus({ preventScroll: true });
  botoesJanela.forEach(o => anima1(o, [{ opacity: 0 }], 120));
  if (parado || fora) await anima1(janela, [{ opacity: 1 }, { opacity: 0 }], parado ? 150 : 350);
  else {
    b.style.visibility = 'hidden';
    await Promise.all([anima1(janelaFundo, [{ opacity: 1 }, { opacity: 0 }], 300), anima1(solta, [NO_LUGAR, naGrade(solta, i)], 600), vizinhas(i, true)]);
  }
  b.style.visibility = ''; grade.style.zIndex = ''; soltaVizinhas(); janela.close();
  [janela, janelaFundo, ...botoesJanela].forEach(o => o.getAnimations().forEach(a => a.cancel())); janelaPalco.replaceChildren();
  b.focus({ preventScroll: true }); ocupada = querFechar = false;
}
async function passaFoto(d) {
  if (ocupada || !janela.open) return; ocupada = true; const velha = solta, x = parado ? 0 : 90 * d;
  naJanela = (naJanela + d + TATUAGENS.length) % TATUAGENS.length; solta = montaFoto(naJanela); janelaPalco.append(solta);
  await Promise.all([anima1(velha, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-x}px)` }], 220), anima1(solta, [{ opacity: 0, transform: `translateX(${x}px)` }, { opacity: 1, transform: 'none' }], 420, { delay: 80, easing: 'cubic-bezier(.16,1,.3,1)' })]);
  velha.remove(); ocupada = false; if (querFechar) fechaFoto();
}
TATUAGENS.forEach((t, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `Ampliar: ${t.desc}`);
  b.innerHTML = `<img src="fotos/tatu-${t.foto}-m.jpg" width="720" height="900" loading="lazy" alt="${t.desc}">`;
  b.onclick = () => amplia(i); b.addEventListener('pointerenter', () => { new Image().src = `fotos/tatu-${t.foto}.jpg`; }, { once: true }); grade.append(b);
});
verTodas.textContent = `Ver todas as ${TATUAGENS.length}`;
verTodas.onclick = () => { grade.classList.add('toda'); verTodas.hidden = true; grade.children[8]?.focus({ preventScroll: true }); };
/* Rolagem: cada foto é pintada na página e as colunas andam em ritmos diferentes */
if (!parado) {
  const tatus = [...grade.children].map((b, i) => ({ b, img: b.firstElementChild, p: 0, fios: Pincel.cerdas(34, 11 + i * 17) }));
  let desliza = null, rolaAntes = scrollY, puxao = 0, viva = 0;
  tatus.forEach(t => t.b.addEventListener('focus', () => { t.ja = true; acorda(); }));
  function anima() {
    const vh = innerHeight, g = grade.getBoundingClientRect(), cols = getComputedStyle(grade).gridTemplateColumns.split(' ').length, amp = cols > 2 ? 90 : 34;
    const meta = entre((vh / 2 - g.top - g.height / 2) / (vh / 2 + g.height / 2), -1, 1); desliza ??= meta; desliza += (meta - desliza) * .14;
    puxao += (entre(scrollY - rolaAntes, -60, 60) - puxao) * .2; rolaAntes = scrollY;
    let mexendo = Math.abs(meta - desliza) > .0006 || Math.abs(puxao) > .3;
    tatus.forEach((t, i) => {
      if (!t.b.offsetParent) return;
      const col = i % cols, W = t.b.offsetWidth, H = t.b.offsetHeight;
      t.b.style.transform = `translateY(${((col % 2 ? -1 : .45) * amp * desliza).toFixed(1)}px)`;
      if (t.p === 1) return;
      const quer = t.ja ? 1 : entre((vh * .97 - g.top - t.b.offsetTop - col * vh * .06) / (vh * .4), 0, 1); t.alvo = Math.max(t.alvo || 0, quer);
      t.p += (t.alvo - t.p) * .16; if (t.alvo - t.p > .002) mexendo = true; else if (t.alvo === 1) t.p = 1;
      const e = 1 - Math.pow(1 - t.p, 2);
      t.b.style.clipPath = t.p === 1 ? '' : Pincel.recorte(t.fios, { pos: W + 70 - e * (W + 150), W, H, amp: 40, vel: Math.abs(puxao) * 1.6 });
      t.img.style.transform = t.p === 1 ? '' : `scale(${(1.3 - .3 * e).toFixed(3)})`;
    });
    viva = mexendo ? requestAnimationFrame(anima) : 0;
  }
  function acorda() { if (!viva) viva = requestAnimationFrame(anima); }
  addEventListener('scroll', acorda, { passive: true }); addEventListener('resize', acorda); verTodas.addEventListener('click', acorda);
  anima();
}
$('#fechar').onclick = fechaFoto;
$('#anterior').onclick = () => passaFoto(-1);
$('#proxima').onclick = () => passaFoto(1);
janela.addEventListener('cancel', e => { e.preventDefault(); fechaFoto(); });
janela.addEventListener('click', e => { if (!e.target.closest('.botao,.foto-solta')) fechaFoto(); });
addEventListener('keydown', e => { if (!janela.open) return; if (e.key === 'ArrowLeft') passaFoto(-1); if (e.key === 'ArrowRight') passaFoto(1); });
janela.addEventListener('wheel', e => e.preventDefault(), { passive: false }); // a página não rola por trás
addEventListener('resize', () => { if (janela.open && !ocupada) { solta = montaFoto(naJanela); janelaPalco.replaceChildren(solta); } });

/* Fim: a pincelada separa as duas cores. O mouse empurra um pouco; o clique faz a cor escolhida cobrir a outra e abre o WhatsApp */
const duas = $('#duas'), tintaRosa = $('#tintaRosa'), metades = [...duas.querySelectorAll('.metade')], fiosFim = Pincel.cerdas(110, 97);
let fimPos = .5, fimAlvo = .5, fimVel = 0, fimVivo = 0, fimAberto = false;
function pintaFim() {
  const y = matchMedia('(max-width:720px)').matches, W = duas.clientWidth, H = duas.clientHeight, amp = y ? 24 : 40, T = y ? H : W;
  tintaRosa.style.clipPath = Pincel.recorte(fiosFim, { pos: fimPos * T, W, H, eixo: y ? 'y' : 'x', amp, vel: fimVel });
}
function andaFim() {
  const T = matchMedia('(max-width:720px)').matches ? duas.clientHeight : duas.clientWidth, antes = fimPos;
  fimPos += (fimAlvo - fimPos) * .13; fimVel += (entre((fimPos - antes) * T * 4, -140, 140) - fimVel) * .3;
  const parou = Math.abs(fimAlvo - fimPos) < .0005 && Math.abs(fimVel) < .4; if (parou) { fimPos = fimAlvo; fimVel = 0; }
  pintaFim(); fimVivo = parou ? 0 : requestAnimationFrame(andaFim);
}
function vaiFim(v) { if (parado) return; fimAlvo = v; if (!fimVivo) fimVivo = requestAnimationFrame(andaFim); }
function fechaFim() { fimAberto = false; duas.classList.remove('aberta'); metades.forEach(m => { const s = m.firstElementChild.style; s.transform = s.opacity = ''; }); vaiFim(.5); }
metades.forEach((m, i) => {
  const texto = m.firstElementChild, outra = metades[1 - i].firstElementChild;
  m.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !fimAberto) vaiFim(i ? .475 : .525); });
  m.addEventListener('pointerleave', () => { if (!fimAberto) vaiFim(.5); });
  m.addEventListener('click', e => {
    if (parado || e.ctrlKey || e.metaKey || e.shiftKey) return; // abre direto
    e.preventDefault(); if (fimAberto) return; fimAberto = true; duas.classList.add('aberta');
    const a = duas.getBoundingClientRect(), b = m.getBoundingClientRect();
    texto.style.transform = `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(1.15)`; outra.style.opacity = 0;
    vaiFim(i ? -.35 : 1.35);
    setTimeout(() => { const w = window.open(m.href, '_blank'); if (w) w.opener = null; else location.href = m.href; }, 750);
    setTimeout(fechaFim, 1700);
  });
});
new ResizeObserver(pintaFim).observe(duas);
