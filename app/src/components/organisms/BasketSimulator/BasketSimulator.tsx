import { Button, Flex, Stack, Text } from '@chakra-ui/react';
import { LuPlus, LuSigma } from 'react-icons/lu';
import { formatBRL, corDoValor } from '../../../lib/formatacao/numbers';
import { PERNA_NOVA, pernaDaOpcao, paramsDaCesta, resultadoDaOpcao } from '../../../lib/simulador/cesta';
import type { SavedLeg } from '../../../lib/simulador/simulator';
import { useMercado } from '../../../lib/mercado/hooks/useMercado';
import { Kpi } from '../../molecules/Kpi/Kpi';
import { BasketLeg } from './BasketLeg/BasketLeg';
import type { BasketSimulatorProps } from './types/BasketSimulator.types';

// Lista de opções da cesta: cada opção tem seus valores, e o total soma todas. As curvas ficam no gráfico abaixo
const BasketSimulator = ({ p, pernas, onPernas }: BasketSimulatorProps) => {
  const { opcoes: opcoesImportadas } = useMercado();
  const params = paramsDaCesta(pernas, p, opcoesImportadas);
  const resultadosHoje = params.map((pp) => resultadoDaOpcao(pp, p.S, pp.du));
  const total = resultadosHoje.reduce((soma, v) => soma + v, 0);

  const alterarOpcao = (i: number, parcial: Partial<SavedLeg>) => onPernas(pernas.map((g, idx) => (idx === i ? { ...g, ...parcial } : g)));
  const removerOpcao = (i: number) => onPernas(pernas.filter((_, idx) => idx !== i));

  return (
    <Stack gap={4}>
      <Flex gap={3} wrap="wrap" align="center" justify="space-between">
        <Text fontSize="sm" color="fg.muted">
          Cada opção tem seus próprios valores. O total soma todas.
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
        <Stack gap={3}>
          {pernas.map((opcao, i) => (
            <BasketLeg
              key={i}
              numero={i + 1}
              opcao={opcao}
              opcoesImportadas={opcoesImportadas}
              resultadoHoje={resultadosHoje[i]}
              onAlterar={(parcial) => alterarOpcao(i, parcial)}
              onEscolherImportada={(importada) => alterarOpcao(i, pernaDaOpcao(opcao, importada))}
              onRemover={() => removerOpcao(i)}
            />
          ))}
          <Kpi icone={<LuSigma />} label="Total hoje (todas as opções)" valor={formatBRL(total)} destaque cor={corDoValor(total)} />
        </Stack>
      )}
    </Stack>
  );
};

export { BasketSimulator };
