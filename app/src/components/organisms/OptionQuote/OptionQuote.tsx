import { Stack, Table, Text } from '@chakra-ui/react';
import { DataTable } from '../../atoms/DataTable/DataTable';
import { Explanation } from '../../molecules/Explanation/Explanation';
import { formatNumber } from '../../../lib/numbers';
import type { CotacaoOpcao } from '../../../lib/cotacaoOpcao';

type Props = {
  cotacao: CotacaoOpcao;
};

const SEM_VALOR = '—';

const numeroOuTraco = (valor: number | null, casas: number): string =>
  valor === null ? SEM_VALOR : formatNumber(valor, casas);

// Cotação da opção no formato da corretora: preço simulado, último negócio, volatilidade e gregas de uma opção
const OptionQuote = ({ cotacao }: Props) => {
  const { linha, totalSimulado } = cotacao;
  const volUltimoPct = linha.volUltimo === null ? null : linha.volUltimo * 100;
  return (
    <Stack gap={2}>
      <DataTable>
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader rowSpan={2}>Código</Table.ColumnHeader>
            <Table.ColumnHeader rowSpan={2}>A/I/OTM</Table.ColumnHeader>
            <Table.ColumnHeader colSpan={2} textAlign="center">Simulado</Table.ColumnHeader>
            <Table.ColumnHeader colSpan={3} textAlign="center">Último negócio</Table.ColumnHeader>
            <Table.ColumnHeader colSpan={6} textAlign="center">Volatilidade e gregas</Table.ColumnHeader>
          </Table.Row>
          <Table.Row>
            <Table.ColumnHeader>Preço</Table.ColumnHeader>
            <Table.ColumnHeader>Total</Table.ColumnHeader>
            <Table.ColumnHeader>Preço</Table.ColumnHeader>
            <Table.ColumnHeader>Vol. (%)</Table.ColumnHeader>
            <Table.ColumnHeader>Data/Hora</Table.ColumnHeader>
            <Table.ColumnHeader>Vol. (%)</Table.ColumnHeader>
            <Table.ColumnHeader>Delta</Table.ColumnHeader>
            <Table.ColumnHeader>Gamma</Table.ColumnHeader>
            <Table.ColumnHeader>Theta ($)</Table.ColumnHeader>
            <Table.ColumnHeader>Theta (%)</Table.ColumnHeader>
            <Table.ColumnHeader>Vega</Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            <Table.Cell>{linha.codigo}</Table.Cell>
            <Table.Cell>{linha.situacao ?? SEM_VALOR}</Table.Cell>
            <Table.Cell>{formatNumber(linha.precoSimulado, 2)}</Table.Cell>
            <Table.Cell>{formatNumber(totalSimulado, 2)}</Table.Cell>
            <Table.Cell>{numeroOuTraco(linha.premioUltimo, 2)}</Table.Cell>
            <Table.Cell>{numeroOuTraco(volUltimoPct, 1)}</Table.Cell>
            <Table.Cell>{linha.dataUltimo ?? SEM_VALOR}</Table.Cell>
            <Table.Cell>{formatNumber(linha.volUsada * 100, 1)}</Table.Cell>
            <Table.Cell>{formatNumber(linha.delta, 4)}</Table.Cell>
            <Table.Cell>{formatNumber(linha.gama, 4)}</Table.Cell>
            <Table.Cell>{formatNumber(linha.tetaDia, 4)}</Table.Cell>
            <Table.Cell>{formatNumber(linha.tetaPct, 2)}</Table.Cell>
            <Table.Cell>{formatNumber(linha.vega, 4)}</Table.Cell>
          </Table.Row>
        </Table.Body>
      </DataTable>
      <Explanation>
        <Stack gap={1}>
          <Text><Text as="span" fontWeight="semibold">Simulado:</Text> preço teórico de hoje pelo modelo e o total da posição.</Text>
          <Text><Text as="span" fontWeight="semibold">Último negócio:</Text> prêmio e data do último negócio da planilha, e a volatilidade que esse prêmio implica.</Text>
          <Text><Text as="span" fontWeight="semibold">Volatilidade e gregas:</Text> volatilidade usada e as sensibilidades de uma opção.</Text>
          <Text><Text as="span" fontWeight="semibold">A/I/OTM:</Text> ITM (dentro do dinheiro), ATM (no dinheiro) e OTM (fora do dinheiro).</Text>
        </Stack>
      </Explanation>
    </Stack>
  );
};

export { OptionQuote };
