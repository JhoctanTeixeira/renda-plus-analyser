// Cores do projeto. Componentes não escrevem hex: usam os tokens do Chakra ou estas constantes.
const COR_FUNDO = { claro: '#FAF8F3', escuro: '#0f1117' } as const; // claro = off-white
const COR_GRAFICO = {
  claro: { texto: '#4a4f5c', grade: '#e2dfd6', linhaZero: '#8a8f9c' },
  escuro: { texto: '#9aa3b5', grade: '#2a3042', linhaZero: '#9aa3b5' },
} as const;
// Ganho e perda em azul e vermelhão: distinguíveis com daltonismo (paleta Okabe-Ito). Evitar verde e vermelho juntos.
const COR_ALTA = '#0072B2';
const COR_BAIXA = '#D55E00';
const COR_MEDIA = '#6B6F7B';

// Séries de gráfico (curvas, cestas), na ordem de uso. Cada cor tem pelo menos 3:1 contra o fundo claro e o escuro.
// Séries do gráfico, na ordem de uso; cada uma atende 3:1 nos dois modos. As três últimas são novas e não se confundem com as anteriores.
const COR_SERIES = ['#0072B2', '#D55E00', '#009E73', '#7B4FB0', '#8C5A00', '#6B6F7B', '#0E7C86', '#7F8C1A', '#5A6FD6'];

// Volume e faixa das bandas no gráfico de candles (tons translúcidos das cores acima)
const COR_VOLUME_ALTA = 'rgba(0, 114, 178, 0.5)';
const COR_VOLUME_BAIXA = 'rgba(213, 94, 0, 0.5)';
const COR_BANDA = 'rgba(0, 114, 178, 0.08)';
// Preenchimento entre as bandas: mais transparente que a cor das linhas, para não pesar no fundo do gráfico
const COR_PREENCHIMENTO_BANDA = 'rgba(0, 114, 178, 0.04)';
// Vencimento da opção: magenta, sem uso nas outras linhas (contraste 5,5:1 no claro e 3,2:1 no escuro)
const COR_VENCIMENTO = '#C2185B';
// Linha do preço atual da ação: dourado, sem uso nas outras linhas (contraste 3,1:1 no claro e 5,8:1 no escuro)
const COR_PRECO_ATUAL = '#B8860B';
// Média de 50 períodos: teal, diferente da banda superior (laranja) e da média central (cinza) (contraste 4,1:1 no claro e 4,4:1 no escuro)
const COR_MEDIA_50 = '#0E7C86';

// Autor e links do projeto, mostrados no rodapé. Preencher `linkedin` com a URL do perfil (vazio = não aparece).
const AUTOR = {
  nome: 'Jhoctan Teixeira',
  linkedin: 'https://www.linkedin.com/in/jhoctanteixeira/',
  github: 'https://github.com/JhoctanTeixeira',
  projeto: 'https://github.com/JhoctanTeixeira/renda-plus-analyser',
  site: 'https://rpanalyser.netlify.app',
} as const;

export { AUTOR, COR_FUNDO, COR_GRAFICO, COR_ALTA, COR_BAIXA, COR_MEDIA, COR_SERIES, COR_VOLUME_ALTA, COR_VOLUME_BAIXA, COR_BANDA, COR_PREENCHIMENTO_BANDA, COR_VENCIMENTO, COR_PRECO_ATUAL, COR_MEDIA_50 };
