import { useState } from 'react';
import { Flex } from '@chakra-ui/react';
import type { LegendaDeIndicadoresProps } from './types/LegendaDeIndicadores.types';
import { CATALOGO_INDICADORES, type DefinicaoIndicador } from '../../../lib/indicadores/catalogo';
import { ajudaDoParametro } from '../../../lib/indicadores/ajudaDosParametros';
import { TODOS_OS_TIPOS, configPadrao, montarEstiloDoEditor, tiposPadraoDoIndicador } from '../../../lib/indicadores/estiloDasLinhas';
import {
  nomeDaLinhaIndicador,
  parametrosDoIndicador,
  resumoDosParametros,
  rotuloDoParametro,
} from '../../../lib/indicadores/configuracaoDosIndicadores';
import { formatNumber } from '../../../lib/formatacao/numbers';
import { BotaoDeConfiguracao } from '../../molecules/BotaoDeConfiguracao/BotaoDeConfiguracao';
import { EditorDeParametros } from '../EditorDeParametros/EditorDeParametros';
import type { CampoDeParametro } from '../EditorDeParametros/types/EditorDeParametros.types';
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
    ajuda: ajudaDoParametro(chave),
  }));

// Legenda do gráfico: uma linha por indicador ligado, com cor, nome e parâmetros, valor e as ações (ocultar, parâmetros e remover)
const LegendaDeIndicadores = ({
  ids,
  valores,
  coresDosIndicadores,
  parametrosSalvos,
  estilosSalvos,
  ocultos,
  onSalvarParametros,
  onSalvarCoresDoIndicador,
  onSalvarEstilo,
  onAlternarOculto,
  onRemover,
  dentroDaTelaCheia = false,
}: LegendaDeIndicadoresProps) => {
  // Indicador cujos parâmetros estão sendo editados; um editor só para a legenda inteira
  const [editando, setEditando] = useState<string | null>(null);
  const definicaoEditada = editando ? definicaoDe(editando) : undefined;

  return (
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
            configuracao={<BotaoDeConfiguracao dica="Parâmetros" rotulo={`Parâmetros de ${titulo}`} onClick={() => setEditando(id)} />}
          />
        );
      })}
      {definicaoEditada && editando && (
        <EditorDeParametros
          aberto
          onAbertoChange={(aberto) => {
            if (!aberto) setEditando(null);
          }}
          titulo={`Parâmetros de ${nomeDaLinhaIndicador(definicaoEditada)}`}
          campos={camposDo(definicaoEditada, parametrosDoIndicador(editando, parametrosSalvos))}
          onSalvar={(valoresNovos) => onSalvarParametros(editando, valoresNovos)}
          cores={coresDosIndicadores[editando] ?? []}
          onSalvarCores={(coresNovas) => onSalvarCoresDoIndicador(editando, coresNovas)}
          estilo={montarEstiloDoEditor(editando, estilosSalvos, tiposPadraoDoIndicador(definicaoEditada.saidas).map(configPadrao), TODOS_OS_TIPOS, (estilo) => onSalvarEstilo(editando, estilo))}
          dentroDaTelaCheia={dentroDaTelaCheia}
        />
      )}
    </Flex>
  );
};

export { LegendaDeIndicadores };

export type { LegendaDeIndicadoresProps } from './types/LegendaDeIndicadores.types';
