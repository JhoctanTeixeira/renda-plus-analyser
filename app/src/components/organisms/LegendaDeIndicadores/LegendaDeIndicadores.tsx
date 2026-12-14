import { Flex, IconButton } from '@chakra-ui/react';
import { LuSettings } from 'react-icons/lu';
import type { LegendaDeIndicadoresProps } from './types/LegendaDeIndicadores.types';
import { CATALOGO_INDICADORES, type DefinicaoIndicador } from '../../../lib/indicadores/catalogo';
import {
  nomeDaLinhaIndicador,
  parametrosDoIndicador,
  resumoDosParametros,
  rotuloDoParametro,
} from '../../../lib/indicadores/configuracaoDosIndicadores';
import { formatNumber } from '../../../lib/formatacao/numbers';
import { ConfiguracaoDeParametros } from '../../molecules/ConfiguracaoDeParametros/ConfiguracaoDeParametros';
import type { CampoDeParametro } from '../../molecules/ConfiguracaoDeParametros/types/ConfiguracaoDeParametros.types';
import { LinhaDeIndicadorNoGrafico } from '../../molecules/LinhaDeIndicadorNoGrafico/LinhaDeIndicadorNoGrafico';
import type { ValorIndicador } from '../BollingerChart/hooks/useIndicadoresGrafico';
import type { CorDaLinhaNoSeletor } from '../SeletorIndicadores/types/SeletorIndicadores.types';
import type { ValorDaLinha } from '../../molecules/LinhaDeIndicadorNoGrafico/types/LinhaDeIndicadorNoGrafico.types';

const definicaoDe = (id: string): DefinicaoIndicador | undefined => CATALOGO_INDICADORES.find((definicao) => definicao.id === id);

// Último valor de cada linha do indicador, na ordem das linhas, já formatado para a legenda
const valoresDaLinha = (id: string, valores: ValorIndicador[], cores: CorDaLinhaNoSeletor[]): ValorDaLinha[] =>
  valores
    .filter((valor) => valor.id === id)
    .sort((a, b) => a.indice - b.indice)
    .map((valor, posicao) => ({ texto: formatNumber(valor.valor, 2), cor: (cores[posicao] ?? cores[0])?.cor }));

// Campos de parâmetro de um indicador: a chave técnica, o nome na tela, o valor atual e o padrão
const camposDo = (definicao: DefinicaoIndicador, parametros: Record<string, number>): CampoDeParametro[] =>
  Object.entries(definicao.parametros).map(([chave, padrao]) => ({
    chave,
    rotulo: rotuloDoParametro(chave),
    valor: parametros[chave],
    padrao,
  }));

// Legenda do gráfico: uma linha por indicador ligado, com cor, nome e parâmetros, valor e as ações (ocultar, configurar e remover)
const LegendaDeIndicadores = ({
  ids,
  valores,
  coresDosIndicadores,
  parametrosSalvos,
  ocultos,
  onMudarParametro,
  onRestaurarParametros,
  onAlternarOculto,
  onRemover,
  dentroDaTelaCheia = false,
}: LegendaDeIndicadoresProps) => (
  <Flex direction="column" gap={0.5} alignSelf={{ base: 'stretch', md: 'flex-start' }}>
    {ids.map((id) => {
      const definicao = definicaoDe(id);
      if (!definicao) return null;
      const parametros = parametrosDoIndicador(id, parametrosSalvos);
      const titulo = `${nomeDaLinhaIndicador(definicao)} ${resumoDosParametros(parametros)}`;
      const oculto = ocultos.includes(id);
      return (
        <LinhaDeIndicadorNoGrafico
          key={id}
          titulo={titulo}
          valores={oculto ? [] : valoresDaLinha(id, valores, coresDosIndicadores[id] ?? [])}
          oculto={oculto}
          onAlternarOculto={() => onAlternarOculto(id)}
          onRemover={() => onRemover(id)}
          configuracao={
            <ConfiguracaoDeParametros
              campos={camposDo(definicao, parametros)}
              dica="Parâmetros"
              onMudar={(chave, valor) => onMudarParametro(id, chave, valor)}
              onRestaurar={() => onRestaurarParametros(id)}
              dentroDaTelaCheia={dentroDaTelaCheia}
            >
              <IconButton variant="ghost" size="xs" aria-label={`Parâmetros de ${titulo}`}>
                <LuSettings />
              </IconButton>
            </ConfiguracaoDeParametros>
          }
        />
      );
    })}
  </Flex>
);

export { LegendaDeIndicadores };

export type { LegendaDeIndicadoresProps } from './types/LegendaDeIndicadores.types';
