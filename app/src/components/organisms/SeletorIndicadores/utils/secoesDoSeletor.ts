import { CATALOGO_INDICADORES } from '../../../../lib/indicadores/catalogo';
import type { ItemNavegacao } from '../../../molecules/NavegacaoDoSeletor/NavegacaoDoSeletor';
import { CATEGORIAS_ORDEM, ROTULOS_CATEGORIAS, type SecaoSeletor } from '../types/SeletorIndicadores.types';

// Itens da barra lateral: os ligados, as categorias do catálogo e as camadas do gráfico
export const itensDaNavegacao = (quantidadeLigados: number, quantidadeCamadas: number): ItemNavegacao<SecaoSeletor>[] => [
  { valor: 'ligados', rotulo: 'Ligados', grupo: 'Seleção', contagem: quantidadeLigados },
  ...CATEGORIAS_ORDEM.map((categoria) => ({
    valor: categoria,
    rotulo: ROTULOS_CATEGORIAS[categoria],
    grupo: 'Indicadores',
    contagem: CATALOGO_INDICADORES.filter((indicador) => indicador.categoria === categoria).length,
  })),
  { valor: 'camadas', rotulo: 'Camadas do gráfico', grupo: 'Gráfico', contagem: quantidadeCamadas },
];

// Título exibido acima da lista de cada seção
export const tituloDaSecao = (secao: SecaoSeletor): string => {
  if (secao === 'ligados') return 'Ligados';
  if (secao === 'camadas') return 'Camadas do gráfico';
  return ROTULOS_CATEGORIAS[secao];
};
