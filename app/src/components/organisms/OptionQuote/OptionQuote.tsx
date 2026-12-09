import { Table } from '@chakra-ui/react';
import { DataTable } from '../../atoms/DataTable/DataTable';
import { formatNumber } from '../../../lib/numbers';
import type { CotacaoOpcao } from '../../../lib/cotacaoOpcao';

type Props = {
  cotacao: CotacaoOpcao;
};

const SEM_VALOR = '—';

const numeroOuTraco = (valor: number | null, casas: number): string =>
  valor === null ? SEM_VALOR : formatNumber(valor, casas);

// Cotação da opção no formato da corretora: preço simulado, último negócio, volatilidade e gregas, com a linha de totais da posição
const OptionQuote = ({ cotacao }: Props) => {
  const { linha, totais } = cotacao;
  const volUltimoPct = linha.volUltimo === null ? null : linha.volUltimo * 100;
  return (
    <DataTable>
      <Table.Header>
        <Table.Row>
          <Table.ColumnHeader rowSpan={2}>Código</Table.ColumnHeader>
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
          <Table.Cell>{formatNumber(linha.precoSimulado, 2)}</Table.Cell>
          <Table.Cell>{formatNumber(totais.totalSimulado, 2)}</Table.Cell>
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
      <Table.Footer>
        <Table.Row>
          <Table.Cell>Total</Table.Cell>
          <Table.Cell />
          <Table.Cell>{formatNumber(totais.totalSimulado, 2)}</Table.Cell>
          <Table.Cell />
          <Table.Cell />
          <Table.Cell />
          <Table.Cell />
          <Table.Cell>{formatNumber(totais.delta, 2)}</Table.Cell>
          <Table.Cell>{formatNumber(totais.gama, 2)}</Table.Cell>
          <Table.Cell>{formatNumber(totais.tetaDia, 2)}</Table.Cell>
          <Table.Cell />
          <Table.Cell>{formatNumber(totais.vega, 2)}</Table.Cell>
        </Table.Row>
      </Table.Footer>
    </DataTable>
  );
};

export { OptionQuote };
