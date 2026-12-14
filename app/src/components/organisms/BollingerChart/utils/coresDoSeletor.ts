import { CATALOGO_INDICADORES, type DefinicaoIndicador } from '../../../../lib/indicadores/catalogo';
import { corDaLinhaDoIndicador, type CoresDosIndicadores } from '../../../../lib/indicadores/coresDosIndicadores';
import { CORES_DAS_LINHAS_PADRAO, type CoresDasLinhas } from '../../../../lib/graficos/coresDasLinhas';
import type { CorDaLinhaNoSeletor } from '../../SeletorIndicadores/types/SeletorIndicadores.types';

// Bollinger de 2 desvios: as bandas e a média têm cor própria no painel de período e desvios
const coresDoBollinger = (cores: CoresDasLinhas, alterarCor: (chave: keyof CoresDasLinhas, cor: string) => void): CorDaLinhaNoSeletor[] => [
  {
    nome: 'Bandas de Bollinger (2 desvios)',
    cor: cores.bandaDoisDesvios,
    padrao: CORES_DAS_LINHAS_PADRAO.bandaDoisDesvios,
    onMudar: (cor) => alterarCor('bandaDoisDesvios', cor),
  },
  { nome: 'Média do Bollinger', cor: cores.media, padrao: CORES_DAS_LINHAS_PADRAO.media, onMudar: (cor) => alterarCor('media', cor) },
];

// Demais indicadores: uma cor por linha, escolhida na legenda do gráfico; o RSI tem a própria cor padrão
const coresDoIndicador = (
  definicao: DefinicaoIndicador,
  cores: CoresDasLinhas,
  coresIndicadores: CoresDosIndicadores,
  alterarCorDoIndicador: (id: string, indice: number, cor: string) => void,
): CorDaLinhaNoSeletor[] =>
  definicao.saidas.map((saida, indice) => {
    const padrao = definicao.id === 'rsi' ? cores.rsi : definicao.cores[indice];
    return {
      nome: definicao.saidas.length > 1 ? `${definicao.nome}, ${saida.nome}` : definicao.nome,
      cor: corDaLinhaDoIndicador(definicao.id, indice, coresIndicadores, padrao),
      padrao,
      onMudar: (cor) => alterarCorDoIndicador(definicao.id, indice, cor),
    };
  });

// Cores de cada indicador do catálogo, como o modal de indicadores as mostra
export const montarCoresDoSeletor = (
  cores: CoresDasLinhas,
  coresIndicadores: CoresDosIndicadores,
  alterarCor: (chave: keyof CoresDasLinhas, cor: string) => void,
  alterarCorDoIndicador: (id: string, indice: number, cor: string) => void,
): Record<string, CorDaLinhaNoSeletor[]> =>
  Object.fromEntries(
    CATALOGO_INDICADORES.map((definicao) => [
      definicao.id,
      definicao.id === 'bollinger'
        ? coresDoBollinger(cores, alterarCor)
        : coresDoIndicador(definicao, cores, coresIndicadores, alterarCorDoIndicador),
    ]),
  );
