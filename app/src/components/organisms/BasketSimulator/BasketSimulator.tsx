import { Button, Flex, IconButton, Stack, Text } from '@chakra-ui/react';
import { LuPlus, LuTrash2 } from 'react-icons/lu';
import { InfoTooltip } from '../../atoms/InfoTooltip/InfoTooltip';
import { QuoteTable } from '../QuoteTable/QuoteTable';
import { BasketOperacao } from './BasketOperacao/BasketOperacao';
import { COLUNAS_DA_OPERACAO } from './BasketOperacao/types/BasketOperacao.types';
import type { BasketSimulatorProps } from './types/BasketSimulator.types';

// Opções da simulação, no formato do opcoes.net: uma linha por opção, operação editável antes da cotação e total no rodapé.
// Fica acima das visões de gráfico e serve de entrada para o 3D, o preço × volatilidade e a trava.
const BasketSimulator = ({
  pernas,
  linhas,
  totais,
  opcoes,
  mensagem,
  onAlterar,
  onEscolherImportada,
  onAdicionar,
  onRemover,
}: BasketSimulatorProps) => (
  <Stack gap={3}>
    <Flex gap={3} wrap="wrap" align="center" justify="space-between">
      <Text fontSize="sm" color="fg.muted">
        Cada linha é uma opção. O total soma todas.
      </Text>
      <Button colorPalette="pastelGreen" size="sm" variant="outline" w={{ base: '100%', sm: 'auto' }} onClick={onAdicionar}>
        <LuPlus /> Adicionar opção
      </Button>
    </Flex>

    {pernas.length === 0 ? (
      <Text fontSize="sm" color="fg.muted">
        Adicione ao menos uma opção.
      </Text>
    ) : (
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
              onAlterar={(parcial) => onAlterar(i, parcial)}
              onEscolherImportada={(importada) => onEscolherImportada(i, importada)}
            />
          ),
        }}
        totais={totais}
        acoes={(i) => (
          <InfoTooltip texto={`Remover opção ${i + 1}`} sublinhado={false}>
            <IconButton
              size="xs"
              variant="ghost"
              color="fg"
              aria-label={`Remover opção ${i + 1}`}
              onClick={() => onRemover(i)}
              opacity={{ base: 1, md: 0 }}
              _groupHover={{ opacity: 1 }}
              _focusWithin={{ opacity: 1 }}
            >
              <LuTrash2 />
            </IconButton>
          </InfoTooltip>
        )}
      />
    )}
    {mensagem && (
      <Text fontSize="sm" color="fg.muted">
        {mensagem}
      </Text>
    )}
  </Stack>
);

export { BasketSimulator };
