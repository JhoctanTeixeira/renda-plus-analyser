import { useState } from 'react';
import { Flex, IconButton, Stack, Text } from '@chakra-ui/react';
import { LuPlus, LuTrash2 } from 'react-icons/lu';
import { CheckboxField } from '../../atoms/CheckboxField/CheckboxField';
import { InfoTooltip } from '../../atoms/InfoTooltip/InfoTooltip';
import { QuoteTable } from '../QuoteTable/QuoteTable';
import { BasketOperacao } from './BasketOperacao/BasketOperacao';
import { chaveDaSerie, simboloDaBrapi } from '../../../lib/simulador/volatilidadeBrapi';
import { serieDoStrike } from '../../../lib/simulador/cestaBrapi';
import { parseBR } from '../../../lib/formatacao/numbers';
import { COLUNAS_DA_OPERACAO } from './BasketOperacao/types/BasketOperacao.types';
import type { BasketSimulatorProps } from './types/BasketSimulator.types';

// Opções da simulação, no formato do opcoes.net: uma linha por opção, operação editável antes da cotação e total no rodapé.
// Fica acima das visões de gráfico e serve de entrada para o 3D, o preço × volatilidade e a trava.
const BasketSimulator = ({
  analises,
  carregandoAnalises,
  opcoesVencimento,
  strikesDaBrapi,
  mostrarGrafico,
  onMostrarGrafico,
  pernas,
  linhas,
  totais,
  opcoes,
  mensagem,
  onAlterar,
  onEscolherImportada,
  onAdicionar,
  onRemover,
}: BasketSimulatorProps) => {
  // Grupos da cotação começam ocultos; o usuário mostra cada um pelo checkbox
  const seriesDaLinha = (i: number) => strikesDaBrapi[chaveDaSerie(pernas[i].tipo, pernas[i].venc)];
  const [gruposVisiveis, setGruposVisiveis] = useState({ ultimoNegocio: false, volatilidadeEGregas: false });
  // Único botão de adicionar: aparece no cabeçalho da tabela e, sem opções, ao lado da mensagem
  const botaoAdicionar = (
    <InfoTooltip texto="Adicionar opção" sublinhado={false}>
      <IconButton size="xs" variant="ghost" color="fg" aria-label="Adicionar opção" onClick={onAdicionar}>
        <LuPlus />
      </IconButton>
    </InfoTooltip>
  );
  return (
    <Stack gap={3}>
      <Flex gap={4} wrap="wrap" align="center" justify="space-between">
        <Text fontSize="sm" color="fg.muted">
          Cada linha é uma opção. O total soma todas.
        </Text>
        <Flex gap={4} wrap="wrap" align="center">
          <CheckboxField marcado={mostrarGrafico} onMudar={onMostrarGrafico} label="Gráfico" nomeAcessivel="Mostrar gráfico" />
          <CheckboxField
            marcado={gruposVisiveis.ultimoNegocio}
            onMudar={(ultimoNegocio) => setGruposVisiveis((g) => ({ ...g, ultimoNegocio }))}
            label="Último negócio"
            nomeAcessivel="Mostrar Último negócio"
          />
          <CheckboxField
            marcado={gruposVisiveis.volatilidadeEGregas}
            onMudar={(volatilidadeEGregas) => setGruposVisiveis((g) => ({ ...g, volatilidadeEGregas }))}
            label="Volatilidade e gregas"
            nomeAcessivel="Mostrar Volatilidade e gregas"
          />
        </Flex>
      </Flex>

      {pernas.length === 0 && (
        <Text fontSize="sm" color="fg.muted">
          Adicione ao menos uma opção.
        </Text>
      )}
      <QuoteTable
        linhas={linhas.map((l, i) => ({
          chave: String(i),
          linha: l.linha,
          total: l.total,
          gregas: { delta: l.delta, gama: l.gama, tetaDia: l.tetaDia, vega: l.vega },
        }))}
        operacao={{
          colunas: COLUNAS_DA_OPERACAO,
          celulas: (i) => (
            <BasketOperacao
              numero={i + 1}
              opcao={pernas[i]}
              opcoesImportadas={opcoes}
              opcoesVencimento={opcoesVencimento}
              strikesDisponiveis={seriesDaLinha(i)?.map((s) => s.strike)}
              codigoDaBrapi={serieDoStrike(seriesDaLinha(i) ?? [], parseBR(pernas[i].strike))?.simbolo ?? simboloDaBrapi(pernas[i], analises)}
              codigoCarregando={carregandoAnalises}
              onAlterar={(parcial) => onAlterar(i, parcial)}
              onEscolherImportada={(importada) => onEscolherImportada(i, importada)}
            />
          ),
        }}
        totais={totais}
        gruposVisiveis={gruposVisiveis}
        acoesCabecalho={botaoAdicionar}
        acoes={(i) => (
          <InfoTooltip texto={`Remover opção ${i + 1}`} sublinhado={false}>
            <IconButton size="xs" variant="ghost" color="perda.fg" aria-label={`Remover opção ${i + 1}`} onClick={() => onRemover(i)}>
              <LuTrash2 />
            </IconButton>
          </InfoTooltip>
        )}
      />
      {mensagem && (
        <Text fontSize="sm" color="fg.muted">
          {mensagem}
        </Text>
      )}
    </Stack>
  );
};

export { BasketSimulator };
