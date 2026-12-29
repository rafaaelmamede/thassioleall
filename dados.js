/* Tudo o que muda no site fica aqui. */
const ZAP = '5586981383018';

/* alt e larg em metros. "fotoCortada": a capa do vídeo não mostra as laterais da tela;
   na parede a altura é a real e a largura segue a foto. Trocar quando chegar a foto inteira. */
/* O post do último quadro não traz nome nem medida: confirmar com o Thassio. */
const QUADROS = [
  { id:'nebula',  nome:'Nebula',  info:'Acrílica sobre tela, 80 × 70 cm. Peça única.',  fotos:['nebula'],  alt:.80,  cor:'#bcc02f', texto:'#14061e', desc:'Mulher de cabelo rosa volumoso e óculos redondos verdes' },
  { id:'bravio',  nome:'Bravio',  info:'Acrílica sobre tela, 150 × 120 cm. Peça única.', fotos:['bravio'],  alt:1.50, cor:'#6cc0cb', texto:'#14061e', desc:'Búfalo colorido no capim alto', fotoCortada:true },
  { id:'minerva', nome:'Minerva', info:'Acrílica sobre tela, 100 × 80 cm.',              fotos:['minerva'], alt:1.00, cor:'#ad2f63', texto:'#ffffff', desc:'Mulher de perfil entre cactos verdes e rosa', fotoCortada:true },
  { id:'conexao', nome:'Conexão', info:'Duas telas em acrílica, 55 × 30 cm cada.',        fotos:['conexao-a','conexao-b'], alt:.55, cor:'#ec6350', texto:'#14061e', desc:'Dois retratos de mulher com o cabelo ao vento' },
  { id:'flores',  nome:'Sem título', info:'Acrílica sobre tela. Pintado em dezembro de 2026.', fotos:['flores'], cor:'#eab2bf', texto:'#14061e', desc:'Mulher de cabelo preto com flores cor-de-rosa', encomenda:true }
];

/* Na ordem em que aparecem. Fotos: fotos/tatu-<foto>.jpg (inteira) e -m.jpg (galeria).
   r: onde o recorte da galeria fica na foto inteira (x, y, largura, altura, em fração) e a proporção da foto.
   ferramentas/prepara_fotos.py mostra esses números. */
const TATUAGENS = [
  { foto:'arcanjo', r:[0.0022,0.12,0.9956,0.7,0.5625], desc:'Arcanjo com espada, no braço' },
  { foto:'kitsune', r:[0.0022,0.16,0.9956,0.7,0.5625], desc:'Máscara kitsune com adaga e flores, na panturrilha' },
  { foto:'rosa', r:[0.232,0.11,0.576,0.72,1.0], desc:'Rosa colorida nas costas' },
  { foto:'dragao', r:[0.104,0.03,0.752,0.94,1.0], desc:'Dragão no ombro' },
  { foto:'trompetista', r:[0.225,0.11,0.64,0.8,1.0], desc:'Trompetista no antebraço' },
  { foto:'carcara', r:[0.0467,0.025,0.9067,0.85,0.75], desc:'Carcará no braço' },
  { foto:'mascara', r:[0.144,0.01,0.752,0.94,1.0], desc:'Mulher com máscara vermelha e rosas' },
  { foto:'filosofo', r:[0.055,0.085,0.85,0.85,0.8], desc:'Escultura de homem barbudo com rachaduras' },
  { foto:'xicara', r:[0.18,0.12,0.64,0.8,1.0], desc:'Xícara colorida com flor azul' },
  { foto:'corvo', r:[0.02,0.05,0.96,0.9,0.75], desc:'Homem barbudo com um corvo' },
  { foto:'onca', r:[0.148,0.03,0.704,0.88,1.0], desc:'Onça na lateral do corpo' },
  { foto:'aquario', r:[0.05,0.11,0.88,0.88,0.8], desc:'Signo de aquário, com mulher e constelação' },
  { foto:'sereia', r:[0.148,0.08,0.624,0.78,1.0], desc:'Sereia com paisagem de praia na cauda' },
  { foto:'justica', r:[0.138,0.01,0.784,0.98,1.0], desc:'Justiça de olhos vendados' },
  { foto:'fada', r:[0.12,0.025,0.76,0.95,1.0], desc:'Fada com asas de borboleta' },
  { foto:'flor', r:[0.12,0.025,0.76,0.95,1.0], desc:'Flor e folhas ao longo das costas' }
];
