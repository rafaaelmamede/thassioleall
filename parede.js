/* Na sua parede: tudo acontece no aparelho, num canvas. Medidas em metros. */
window.Parede = (() => {
  const cv = document.querySelector('#cena'), c = cv.getContext('2d'), $ = s => document.querySelector(s);
  const lista = QUADROS.filter(q => q.alt), CORES = [['Cinza-claro', '#e6e3e8', 'cinza'], ['Areia', '#d9c7ae', 'areia'], ['Verde', '#6f8577', 'verde'], ['Azul-escuro', '#2b3a55', 'azul']];
  const fotos = {}; let quadro = lista[0], parede = CORES[0][2], sala = null, larguraSala = 3, px = .5, py = .36;

  const carrega = f => fotos[f] ||= Object.assign(new Image(), { src: `fotos/${f}.jpg`, onload: desenha });
  const larguraCena = () => sala ? larguraSala : cv.clientWidth < 720 ? 3.6 : 5.4;

  /* centro (cx, cy) e inclinação: na sala, x' = a·u e y' = b·u + v; numa foto, sem inclinação */
  function caixa(W, H) {
    const m = W / larguraCena(), h = quadro.alt * m, ims = quadro.fotos.map(carrega), vao = ims.length > 1 ? .06 * m : 0;
    const ls = ims.map(i => i.naturalWidth ? h * i.naturalWidth / i.naturalHeight : 0), w = ls.reduce((a, b) => a + b, 0) + vao * (ims.length - 1);
    let cx = px * W, a = 1, b = 0; const cy = py * H;
    if (!sala) {
      const quina = W / 2 + (SALA.quina - centro()) * m / SALA.m, folga = .06 * m;
      if (cx < quina) { a = SALA.pf; b = -SALA.kl * a; cx = Math.min(cx, quina - w * a / 2 - folga); } else { b = SALA.kf; cx = Math.max(cx, quina + w / 2 + folga); }
    }
    return { m, h, w, ims, ls, vao, cx, cy, a, b };
  }
  /* A sala vem de ferramentas/sala.py (mesmos números de lá). A parede fica atrás do quadro; chão e móveis, na frente. */
  const SALA = { w: 1120, h: 740, m: 200, quina: 250, kf: .12, kl: .45, pf: .667, meioSofa: 655, topoSofa: 436 }, pecas = {}, centro = () => cv.clientWidth < 720 ? 578 : 560;
  function peca(n) { // dobra os pixels sem borrar; depois o navegador ajusta ao tamanho da tela
    if (!pecas[n]) {
      const o = pecas[n] = { cv: null }, im = new Image();
      im.onload = () => { const k = document.createElement('canvas'), x = k.getContext('2d'); k.width = SALA.w * 2; k.height = SALA.h * 2; x.imageSmoothingEnabled = false; x.drawImage(im, 0, 0, k.width, k.height); o.cv = k; desenha(); };
      im.src = `fotos/sala-${n}.png`;
    }
    return pecas[n].cv;
  }
  function ambiente(n, W, H, m) { const k = m / SALA.m, i = peca(n); if (i) c.drawImage(i, W / 2 - centro() * k, H - SALA.h * k, SALA.w * k, SALA.h * k); }

  function desenha(escala) {
    const d = typeof escala === 'number' ? escala : Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight; if (!W) return;
    if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
    c.setTransform(d, 0, 0, d, 0, 0); c.imageSmoothingQuality = 'high';
    const b = caixa(W, H);
    if (sala) { const k = Math.max(W / sala.naturalWidth, H / sala.naturalHeight), w = sala.naturalWidth * k, h = sala.naturalHeight * k; c.drawImage(sala, (W - w) / 2, (H - h) / 2, w, h); }
    else { c.fillStyle = CORES.find(k => k[2] === parede)[1]; c.fillRect(0, 0, W, H); ambiente('parede-' + parede, W, H, b.m); }
    const base = c.getTransform(); let u = -b.w / 2;
    b.ims.forEach((im, i) => {
      if (!im.naturalWidth) return;
      const poe = k => { c.setTransform(base); c.transform(b.a, b.b, 0, 1, b.cx + (sala ? 0 : (b.a < 1 ? 1 : -1) * k), b.cy + (sala ? 0 : k * (b.a < 1 ? SALA.kf : SALA.kl))); };
      const fundura = sala ? 0 : Math.max(3, .035 * b.m); // a lateral da tela aparece na sala
      poe(0); c.save(); c.shadowColor = 'rgb(20 6 30/.45)'; c.shadowBlur = .07 * b.m * d; c.shadowOffsetX = .025 * b.m * d; c.shadowOffsetY = .035 * b.m * d;
      c.fillStyle = "#8d8279"; c.fillRect(u, -b.h / 2, b.ls[i], b.h); c.restore(); c.fillStyle = "#8d8279";
      for (let k = .5; k <= fundura; k += .5) { poe(k); c.fillRect(u, -b.h / 2, b.ls[i], b.h); }
      poe(fundura); c.drawImage(im, u, -b.h / 2, b.ls[i], b.h); u += b.ls[i] + b.vao;
    });
    c.setTransform(base);
    if (!sala) ambiente('frente', W, H, b.m);
  }
  function move(x, y) { px = Math.min(.98, Math.max(.02, x)); py = Math.min(.98, Math.max(.02, y)); desenha(); }
  /* o quadro começa um palmo acima do sofá */
  function centraliza() {
    if (sala) { px = .5; py = .4; }
    else { const W = cv.clientWidth, H = cv.clientHeight, m = W / larguraCena(), k = m / SALA.m; px = .5 + (SALA.meioSofa - centro()) * k / W; py = Math.max(quadro.alt * m / 2 + .16 * m, H - (SALA.h - SALA.topoSofa) * k - .1 * m - quadro.alt * m / 2) / H; }
    desenha();
  }
  function escolhe(id) {
    quadro = lista.find(q => q.id === id) || quadro;
    [...$('#escolhaParede').children].forEach((b, i) => b.setAttribute('aria-pressed', lista[i] === quadro));
    cv.setAttribute('aria-label', `Quadro ${quadro.nome} na parede. Use as setas do teclado para mover.`);
    sala ? desenha() : centraliza();
  }

  lista.forEach(q => { const b = miniatura(q); b.onclick = () => escolhe(q.id); $('#escolhaParede').append(b); });
  CORES.forEach(([n, v, arq], i) => {
    const b = document.createElement('button'); b.type = 'button'; b.style.background = v; b.setAttribute('aria-label', n); b.setAttribute('aria-pressed', !i);
    b.onclick = () => { parede = arq; [...$('#ajusteCor').children].forEach(o => o.setAttribute('aria-pressed', o === b)); desenha(); };
    $('#ajusteCor').append(b);
  });

  /* arrastar: só quando o toque começa em cima do quadro, para a página continuar rolando */
  let pega = null;
  const ponto = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const dentro = (x, y) => { const b = caixa(cv.clientWidth, cv.clientHeight), f = 14, u = (x - b.cx) / b.a; return Math.abs(u) < b.w / 2 + f && Math.abs(y - b.cy - b.b * u) < b.h / 2 + f; };
  cv.addEventListener('touchstart', e => { if (dentro(...ponto(e.touches[0]))) e.preventDefault(); }, { passive: false });
  cv.addEventListener('pointerdown', e => { const [x, y] = ponto(e); if (!dentro(x, y)) return; pega = [x / cv.clientWidth - px, y / cv.clientHeight - py]; cv.setPointerCapture(e.pointerId); cv.classList.add('pegou'); });
  cv.addEventListener('pointermove', e => { if (!pega) return; const [x, y] = ponto(e); move(x / cv.clientWidth - pega[0], y / cv.clientHeight - pega[1]); });
  ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { pega = null; cv.classList.remove('pegou'); }));
  cv.addEventListener('keydown', e => { const d = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, -.02], ArrowDown: [0, .02] }[e.key]; if (d) { e.preventDefault(); move(px + d[0], py + d[1]); } });

  const aviso = t => $('#avisoParede').textContent = t, padrao = 'O sofá tem 2,10 m, para comparar. Medidas aproximadas.';
  function modo() { $('#ajusteLargura').hidden = !sala; $('#ajusteCor').hidden = !!sala; $('#tirar').hidden = !sala; aviso(sala ? 'Ajuste a largura da parede para o quadro ficar perto do tamanho real.' : padrao); }
  $('#foto').addEventListener('change', e => {
    const arq = e.target.files[0]; e.target.value = ''; if (!arq) return;
    const im = new Image(), u = URL.createObjectURL(arq);
    im.onload = () => { sala = im; modo(); centraliza(); cv.scrollIntoView({ block: 'center' }); };
    im.onerror = () => { URL.revokeObjectURL(u); aviso('Não consegui abrir essa foto. Tente uma em JPG ou PNG.'); };
    im.src = u;
  });
  $('#largura').addEventListener('input', e => { larguraSala = +e.target.value; $('#larguraValor').textContent = larguraSala.toLocaleString('pt-BR') + ' m'; desenha(); });
  $('#tirar').onclick = () => { URL.revokeObjectURL(sala.src); sala = null; modo(); centraliza(); };
  $('#salvar').onclick = () => {
    desenha(Math.max(2, 1600 / cv.clientWidth));
    cv.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${quadro.id}-na-parede.jpg`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); desenha(); aviso('Imagem salva. Você pode mandar para mim no WhatsApp.'); }, 'image/jpeg', .9);
  };
  let larguraAntes = 0;
  new ResizeObserver(() => { const w = cv.clientWidth; if (w !== larguraAntes) { larguraAntes = w; sala ? desenha() : centraliza(); } }).observe(cv);
  modo(); escolhe(lista[0].id);
  return { escolhe };
})();
