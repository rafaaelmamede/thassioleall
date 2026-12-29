/* Borda de pincelada: um polígono com cerdas, usado como recorte (clip-path).
   Cada cerda tem um comprimento próprio e estica conforme a velocidade. */
const Pincel = (() => {
  function cerdas(n, semente = 7) {
    let s = semente; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const f1 = r() * 6.3, f2 = r() * 6.3, saida = []; let tufo = 0, resta = 0;
    for (let i = 0; i < n; i++) {
      if (resta-- <= 0) { tufo = r() * 2 - 1; resta = 4 + Math.floor(r() * 10); }
      const t = i / n, onda = Math.sin(t * 7 + f1) * .6 + Math.sin(t * 17 + f2) * .4;
      saida.push({ base: onda * .45 + tufo * .3 + (r() * 2 - 1) * .25, ponta: .15 + r() * .85, puxa: .25 + r() * .75, larg: .4 + r() });
    }
    const soma = saida.reduce((t, c) => t + c.larg, 0); let y = 0;
    saida.forEach(c => { c.de = y; y += c.larg / soma; c.ate = y; });
    return saida;
  }
  /* pos: posição da borda; W,H: tamanho; eixo 'x' ou 'y'; a área pintada vai da borda até o fim */
  function recorte(lista, { pos, W, H, eixo = 'x', amp = 26, vel = 0 }) {
    const L = eixo === 'x' ? H : W, fim = (eixo === 'x' ? W : H) + 400, p = [];
    const ponto = (a, b) => p.push(eixo === 'x' ? `${a.toFixed(1)}px ${b.toFixed(1)}px` : `${b.toFixed(1)}px ${a.toFixed(1)}px`);
    ponto(fim, 0);
    for (const c of lista) { // cada cerda afina até a ponta
      const a = pos + c.base * amp - vel * c.puxa, fio = c.ponta * amp * .7 + Math.abs(vel) * c.puxa * .5, y0 = c.de * L, d = (c.ate - c.de) * L;
      ponto(a + fio * .5, y0); ponto(a - fio * .1, y0 + d * .25); ponto(a - fio * .5, y0 + d * .5); ponto(a, y0 + d * .8);
    }
    ponto(fim, L);
    return `polygon(${p.join(',')})`;
  }
  return { cerdas, recorte };
})();
