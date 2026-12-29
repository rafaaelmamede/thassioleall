/* Abertura do site: "Thassio" é riscado e pontilhado, como tatuagem; "Leal" é pintado com as cores do Nebula;
   o nome sobe até o lugar dele e a página aparece em volta.
   Aparece uma vez por visita (quem decide é o script no <head>, que põe a classe "abrindo").
   Teste: ?abertura=1 força, ?abertura=0 desliga. Um toque, uma tecla ou a rolagem pula. */
(async () => {
  const raiz = document.documentElement;
  if (!raiz.classList.contains('abrindo')) return;
  const TINTA = '#14061e', DURA = 4;
  const k = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))), mix = (a, b, x) => a + (b - a) * x;
  const vaiVem = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2, estica = x => Math.sin(Math.PI * x);
  const cria = (pai, css) => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;' + css; pai.append(d); return d; };

  /* fim e pulo */
  let acabou = false, camada = null;
  const sinais = ['pointerdown', 'keydown', 'wheel', 'touchmove', 'resize'];
  function fim(pulou) {
    if (acabou) return; acabou = true;
    sinais.forEach(s => removeEventListener(s, pula));
    raiz.classList.add('abriu'); raiz.classList.remove('abrindo');
    vai(.5); // o quadro entra pintando ao lado da tatuagem
    if (camada && pulou) { camada.style.pointerEvents = 'none'; camada.animate({ opacity: [1, 0] }, { duration: 250, fill: 'forwards' }).finished.then(() => camada.remove()); }
    else camada?.remove();
  }
  const pula = () => fim(true);
  if (scrollY > 10) return fim();
  sinais.forEach(s => addEventListener(s, pula, { passive: true }));

  try {
    /* espera a letra e a pintura; se demorarem, abre o site direto */
    const pintura = new Image(); pintura.src = 'fotos/tela-m.jpg';
    const pronta = await Promise.race([
      Promise.all([document.fonts.load('700 100px "Radio Canada Big"', 'Thassio Leal'), pintura.decode()]).then(([f]) => f.length > 0, () => false),
      new Promise(r => setTimeout(r, 2500, false))
    ]);
    if (acabou) return;
    if (!pronta) return fim();
    mede();

    const W = raiz.clientWidth, H = innerHeight, R = letras.getBoundingClientRect(), F = getComputedStyle(nome), fs = parseFloat(F.fontSize), meio = H / 2 - (R.top + R.height / 2);
    const fonte = `${F.fontWeight} ${fs}px/${F.lineHeight} ${F.fontFamily}`;
    camada = document.createElement('div'); camada.className = 'tela-abertura'; camada.setAttribute('aria-hidden', 'true');
    const fundo = cria(camada, 'inset:0;background:#fff'), g = cria(camada, 'inset:0');
    const palavra = (pai, texto, x, y, cor) => { const d = cria(pai, `left:${x}px;top:${y}px;white-space:nowrap;color:${cor}`); d.style.font = fonte; d.style.letterSpacing = F.letterSpacing; d.textContent = texto; return d; };
    document.body.append(camada);

    /* Thassio: contorno letra por letra e pontilhismo que cresce até fechar */
    const no = letras.firstChild, r = document.createRange(), marca = palavra(camada, 'x', R.left, R.top, TINTA), pe = document.createElement('i');
    pe.style.display = 'inline-block'; marca.append(pe); const base = pe.getBoundingClientRect().bottom; marca.remove();
    g.innerHTML = `<svg width="${W}" height="${H}"><g fill="#fff" paint-order="stroke" stroke="${TINTA}" stroke-width="${Math.max(2, fs / 60)}" stroke-linejoin="round">${[...'Thassio'].map((c, i) => { r.setStart(no, i); r.setEnd(no, i + 1); return `<text x="${r.getBoundingClientRect().left}" y="${base}">${c}</text>`; }).join('')}</g></svg>`;
    g.firstChild.style.font = `${F.fontWeight} ${fs}px ${F.fontFamily}`;
    const riscos = [...g.querySelectorAll('text')], L = fs * 4.6, ponto = Math.max(4, fs / 34), cheio = palavra(g, 'Thassio', R.left, R.top, TINTA);
    cheio.style.webkitMaskSize = cheio.style.maskSize = `${ponto}px ${ponto}px`;

    /* Leal: a pintura dentro das letras, revelada por uma pincelada da esquerda para a direita */
    r.setStart(no, 8); r.setEnd(no, 12); const l = r.getBoundingClientRect(), fw = l.width + fs * .3, fh = fs * 1.3, d = fs * .1;
    const espelho = cria(g, `left:${l.left - d}px;top:${R.top - d}px;width:${fw}px;height:${fh}px;transform:scaleX(-1)`), dentro = cria(espelho, 'inset:0;transform:scaleX(-1)');
    const pintado = palavra(dentro, 'Leal', d, d, 'transparent'), escuro = palavra(dentro, 'Leal', d, d, TINTA);
    pintado.style.background = `url(fotos/tela-m.jpg) 50% 42%/${fw * 1.1}px auto`; pintado.style.webkitBackgroundClip = pintado.style.backgroundClip = 'text'; pintado.style.paddingRight = d + 'px';
    const fio = Pincel.cerdas(34, 5), fioFundo = Pincel.cerdas(110, 23);

    const quadro = t => {
      riscos.forEach((e, i) => { e.style.strokeDasharray = L; e.style.strokeDashoffset = L * (1 - k(t, .1 + i * .11, 1 + i * .11)); });
      const p = k(t, 1.05, 2.05), raio = p * ponto * .78;
      cheio.style.webkitMaskImage = cheio.style.maskImage = p < 1 ? `radial-gradient(circle,#000 ${raio}px,transparent ${raio + .6}px)` : 'none'; cheio.style.opacity = p > 0 ? 1 : 0;
      const x = vaiVem(k(t, 1.5, 2.35)), amp = fs * .16, puxa = fs * .5;
      espelho.style.clipPath = Pincel.recorte(fio, { pos: mix(fw + amp * 2, -amp * 2 - puxa, x), W: fw, H: fh, amp, vel: puxa * estica(x) });
      g.style.transform = `translateY(${mix(meio, 0, vaiVem(k(t, 2.65, 3.35)))}px)`; escuro.style.opacity = k(t, 3.05, 3.5);
      const s = vaiVem(k(t, 3, 3.95)); fundo.style.clipPath = Pincel.recorte(fioFundo, { pos: mix(-120, H + 260, s), W, H, eixo: 'y', amp: 46, vel: -110 * estica(s) });
    };
    quadro(0); raiz.classList.add('abriu'); // a camada já cobre a página: o fundo provisório do CSS pode sair
    let t0 = 0;
    requestAnimationFrame(function anda(agora) {
      if (acabou) return; t0 ||= agora; const t = (agora - t0) / 1000;
      if (t >= DURA) return fim();
      quadro(t); requestAnimationFrame(anda);
    });
  } catch { fim(); }
})();
