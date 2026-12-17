import { Button, Flex, IconButton, Stack, Text } from '@chakra-ui/react';
import { LuPlus, LuTrash2 } from 'react-icons/lu';
import { PERNA_NOVA, pernaDaOpcao } from '../../../lib/simulador/cesta';
import { linhasDaCesta, totaisDaCesta } from '../../../lib/simulador/linhaDaCesta';
import type { SavedLeg } from '../../../lib/simulador/simulator';
import { useMercado } from '../../../lib/mercado/hooks/useMercado';
import { InfoTooltip } from '../../atoms/InfoTooltip/InfoTooltip';
import { QuoteTable } from '../QuoteTable/QuoteTable';
import { BasketOperacao } from './BasketOperacao/BasketOperacao';
import { COLUNAS_DA_OPERACAO } from './BasketOperacao/types/BasketOperacao.types';
import type { BasketSimulatorProps } from './types/BasketSimulator.types';

// Cesta de opções: a mesma tabela de cotação da posição única, com uma linha por opção, as colunas de operação antes
// e o total no rodapé. Fica fora da área do gráfico, com o botão de adicionar acima da tabela
const BasketSimulator = ({ p, pernas, onPernas, onRemoverPerna }: BasketSimulatorProps) => {
  const { opcoes: opcoesImportadas } = useMercado();
  const linhas = linhasDaCesta(pernas, p, opcoesImportadas);
  const totais = totaisDaCesta(linhas);

  const alterarOpcao = (i: number, parcial: Partial<SavedLeg>) => onPernas(pernas.map((g, idx) => (idx === i ? { ...g, ...parcial } : g)));

  return (
    <Stack gap={3}>
      <Flex gap={3} wrap="wrap" align="center" justify="space-between">
        <Text fontSize="sm" color="fg.muted">
          Cada linha é uma opção da cesta. O total soma todas.
        </Text>
        <Button
          colorPalette="pastelGreen"
          size="sm"
          variant="outline"
          w={{ base: '100%', sm: 'auto' }}
          onClick={() => onPernas([...pernas, PERNA_NOVA])}
        >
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
                opcoesImportadas={opcoesImportadas}
                onAlterar={(parcial) => alterarOpcao(i, parcial)}
                onEscolherImportada={(importada) => alterarOpcao(i, pernaDaOpcao(pernas[i], importada))}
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
                onClick={() => onRemoverPerna(i)}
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
    </Stack>
  );
};

export { BasketSimulator };
