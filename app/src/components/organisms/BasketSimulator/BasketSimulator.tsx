import { Button, Flex, Stack, Table, Text } from '@chakra-ui/react';
import { LuPlus } from 'react-icons/lu';
import { corDoValor, formatNumber } from '../../../lib/formatacao/numbers';
import { PERNA_NOVA, paramsDaCesta, pernaDaOpcao } from '../../../lib/simulador/cesta';
import { linhaDaPerna, negocioDaOpcao, totalDaCesta } from '../../../lib/simulador/linhaDaCesta';
import type { SavedLeg } from '../../../lib/simulador/simulator';
import { useMercado } from '../../../lib/mercado/hooks/useMercado';
import { DataTable } from '../../atoms/DataTable/DataTable';
import { BasketRow } from './BasketRow/BasketRow';
import { ESTILO_NUMERICO, type BasketSimulatorProps } from './types/BasketSimulator.types';

// Lista de opções da cesta numa tabela, com o total e as gregas somadas no rodapé (mesma ordem de colunas da tela de referência)
const BasketSimulator = ({ p, pernas, onPernas, onRemoverPerna }: BasketSimulatorProps) => {
  const { opcoes: opcoesImportadas } = useMercado();
  const linhas = paramsDaCesta(pernas, p, opcoesImportadas).map((pp) => linhaDaPerna(pp, p.S));
  const total = totalDaCesta(linhas);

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
        <DataTable>
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeader colSpan={7}>Operação</Table.ColumnHeader>
              <Table.ColumnHeader>Simulado</Table.ColumnHeader>
              <Table.ColumnHeader colSpan={3}>Último negócio</Table.ColumnHeader>
              <Table.ColumnHeader colSpan={6}>Volatilidade e gregas</Table.ColumnHeader>
              <Table.ColumnHeader />
            </Table.Row>
            <Table.Row>
              <Table.ColumnHeader>Código</Table.ColumnHeader>
              <Table.ColumnHeader>C/V</Table.ColumnHeader>
              <Table.ColumnHeader>Qtd</Table.ColumnHeader>
              <Table.ColumnHeader>Tipo</Table.ColumnHeader>
              <Table.ColumnHeader>Vencimento</Table.ColumnHeader>
              <Table.ColumnHeader>Strike</Table.ColumnHeader>
              <Table.ColumnHeader>Preço de entrada</Table.ColumnHeader>
              <Table.ColumnHeader>Total</Table.ColumnHeader>
              <Table.ColumnHeader>Preço</Table.ColumnHeader>
              <Table.ColumnHeader>Vol. (%)</Table.ColumnHeader>
              <Table.ColumnHeader>Data</Table.ColumnHeader>
              <Table.ColumnHeader>Vol. (%)</Table.ColumnHeader>
              <Table.ColumnHeader>Delta</Table.ColumnHeader>
              <Table.ColumnHeader>Gama</Table.ColumnHeader>
              <Table.ColumnHeader>Theta (R$)</Table.ColumnHeader>
              <Table.ColumnHeader>Theta (%)</Table.ColumnHeader>
              <Table.ColumnHeader>Vega</Table.ColumnHeader>
              <Table.ColumnHeader aria-label="Ações" />
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {pernas.map((opcao, i) => (
              <BasketRow
                key={i}
                numero={i + 1}
                opcao={opcao}
                opcoesImportadas={opcoesImportadas}
                linha={linhas[i]}
                negocio={negocioDaOpcao(opcao, opcoesImportadas)}
                onAlterar={(parcial) => alterarOpcao(i, parcial)}
                onEscolherImportada={(importada) => alterarOpcao(i, pernaDaOpcao(opcao, importada))}
                onRemover={() => onRemoverPerna(i)}
              />
            ))}
          </Table.Body>
          <Table.Footer>
            <Table.Row>
              <Table.Cell colSpan={7}>Total</Table.Cell>
              <Table.Cell {...ESTILO_NUMERICO} color={corDoValor(total.total)}>
                {formatNumber(total.total, 2)}
              </Table.Cell>
              <Table.Cell colSpan={3} />
              <Table.Cell />
              <Table.Cell {...ESTILO_NUMERICO}>{formatNumber(total.delta, 2)}</Table.Cell>
              <Table.Cell {...ESTILO_NUMERICO}>{formatNumber(total.gama, 2)}</Table.Cell>
              <Table.Cell {...ESTILO_NUMERICO} color={corDoValor(total.teta)}>
                {formatNumber(total.teta, 2)}
              </Table.Cell>
              <Table.Cell />
              <Table.Cell />
              <Table.Cell />
            </Table.Row>
          </Table.Footer>
        </DataTable>
      )}
    </Stack>
  );
};

export { BasketSimulator };
