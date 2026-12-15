import { comAlpha } from './graficos/cores';

// Cores do projeto. Componentes não escrevem hex: usam os tokens do Chakra ou estas constantes.
const COR_FUNDO = { claro: '#FAF8F3', escuro: '#0f1117' } as const; // claro = off-white
const COR_GRAFICO = {
  claro: { texto: '#4a4f5c', grade: '#e2dfd6', linhaZero: '#8a8f9c', altaTexto: '#0072B2', baixaTexto: '#B24700' },
  escuro: { texto: '#9aa3b5', grade: '#2a3042', linhaZero: '#9aa3b5', altaTexto: '#56B4E9', baixaTexto: '#E8793A' },
} as const;
// Ganho e perda em azul e vermelhão: distinguíveis com daltonismo (paleta Okabe-Ito). Evitar verde e vermelho juntos.
// Uma cor só para linhas e candles nos dois modos: passa de 3:1 contra o fundo claro e o escuro.
const COR_ALTA = '#0072B2';
const COR_BAIXA = '#B24700';
const COR_MEDIA = '#6B6F7B';

// Média de 50 períodos: teal, diferente da banda superior (laranja) e da média central (cinza) (contraste 4,1:1 no claro e 4,4:1 no escuro)
const COR_MEDIA_50 = '#0E7C86';
// Séries do gráfico (curvas, cestas), na ordem de uso; cada uma atende 3:1 nos dois modos.
// As duas primeiras são as cores de ganho e perda, e as de cinza e teal são as mesmas das médias: uma cor por significado.
const COR_SERIES = [COR_ALTA, COR_BAIXA, '#009E73', '#7B4FB0', '#8C5A00', COR_MEDIA, COR_MEDIA_50, '#7F8C1A', '#5A6FD6'];

// Volume e faixa das bandas no gráfico de candles (tons translúcidos das cores acima)
const COR_VOLUME_ALTA = comAlpha(COR_ALTA, 0.5);
const COR_VOLUME_BAIXA = comAlpha(COR_BAIXA, 0.5);
const COR_BANDA = comAlpha(COR_ALTA, 0.08);
// Preenchimento entre as bandas: mais transparente que a cor das linhas, para não pesar no fundo do gráfico
const COR_PREENCHIMENTO_BANDA = comAlpha(COR_ALTA, 0.04);
// Vencimento da opção: magenta, sem uso nas outras linhas (contraste 5,5:1 no claro e 3,2:1 no escuro)
const COR_VENCIMENTO = '#C2185B';
// Linha do preço atual da ação: dourado escuro, sem uso nas outras linhas (3:1 ou mais nos dois modos; rótulo branco com 4,5:1)
const COR_PRECO_ATUAL = '#8F6A00';
// Petróleo WTI (linha de comparação): roxo, 5,4:1 no claro e 3,2:1 no escuro
const COR_PETROLEO = '#7B4FB0';

// Autor e links do projeto, mostrados no rodapé. Preencher `linkedin` com a URL do perfil (vazio = não aparece).
const AUTOR = {
  nome: 'Jhoctan Teixeira',
  linkedin: 'https://www.linkedin.com/in/jhoctanteixeira/',
  github: 'https://github.com/JhoctanTeixeira',
  projeto: 'https://github.com/JhoctanTeixeira/renda-plus-analyser',
  site: 'https://rpanalyser.netlify.app',
} as const;

export { AUTOR, COR_FUNDO, COR_GRAFICO, COR_ALTA, COR_BAIXA, COR_MEDIA, COR_SERIES, COR_VOLUME_ALTA, COR_VOLUME_BAIXA, COR_BANDA, COR_PREENCHIMENTO_BANDA, COR_VENCIMENTO, COR_PRECO_ATUAL, COR_MEDIA_50, COR_PETROLEO };

// Fonte e tamanho dos números dos eixos do gráfico: iguais no eixo de preço e no de datas, como no resto do site (Fira Code)
export const FONTE_DO_GRAFICO = {
  fontFamily: "'Fira Code Variable', 'Fira Code', ui-monospace, monospace",
  fontSize: 12,
};
