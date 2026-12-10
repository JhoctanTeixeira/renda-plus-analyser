import { Stack, Table } from '@chakra-ui/react';
import { DataTable } from '../../atoms/DataTable/DataTable';
import { InfoTooltip } from '../../atoms/InfoTooltip/InfoTooltip';
import { formatNumber } from '../../../lib/formatacao/numbers';
import type { OptionQuoteProps } from './types/OptionQuote.types';
import { SEM_VALOR, AJUDA } from './types/OptionQuote.types';

// Textos de ajuda de cada coluna, mostrados ao passar o mouse sobre o cabeçalho

const numeroOuTraco = (valor: number | null, casas: number): string =>
  valor === null ? SEM_VALOR : formatNumber(valor, casas);

// Cotação da opção no formato da corretora: preço simulado, último negócio, volatilidade e gregas de uma opção
const OptionQuote = ({ cotacao }: OptionQuoteProps) => {
  const { linha, totalSimulado } = cotacao;
  const volUltimoPct = linha.volUltimo === null ? null : linha.volUltimo * 100;
  return (
    <Stack gap={2}>
      <DataTable>
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader rowSpan={2}><InfoTooltip texto={AJUDA.codigo}>Código</InfoTooltip></Table.ColumnHeader>
            <Table.ColumnHeader rowSpan={2}><InfoTooltip texto={AJUDA.situacao}>A/I/OTM</InfoTooltip></Table.ColumnHeader>
            <Table.ColumnHeader colSpan={2} textAlign="center">Simulado</Table.ColumnHeader>
            <Table.ColumnHeader colSpan={3} textAlign="center">Último negócio</Table.ColumnHeader>
            <Table.ColumnHeader colSpan={6} textAlign="center">Volatilidade e gregas</Table.ColumnHeader>
          </Table.Row>
          <Table.Row>
            <Table.ColumnHeader><InfoTooltip texto={AJUDA.precoSimulado}>Preço</InfoTooltip></Table.ColumnHeader>
            <Table.ColumnHeader><InfoTooltip texto={AJUDA.totalSimulado}>Total</InfoTooltip></Table.ColumnHeader>
            <Table.ColumnHeader><InfoTooltip texto={AJUDA.precoUltimo}>Preço</InfoTooltip></Table.ColumnHeader>
            <Table.ColumnHeader><InfoTooltip texto={AJUDA.volUltimo}>Vol. (%)</InfoTooltip></Table.ColumnHeader>
            <Table.ColumnHeader><InfoTooltip texto={AJUDA.dataUltimo}>Data/Hora</InfoTooltip></Table.ColumnHeader>
            <Table.ColumnHeader><InfoTooltip texto={AJUDA.volUsada}>Vol. (%)</InfoTooltip></Table.ColumnHeader>
            <Table.ColumnHeader><InfoTooltip texto={AJUDA.delta}>Delta</InfoTooltip></Table.ColumnHeader>
            <Table.ColumnHeader><InfoTooltip texto={AJUDA.gama}>Gamma</InfoTooltip></Table.ColumnHeader>
            <Table.ColumnHeader><InfoTooltip texto={AJUDA.tetaDia}>Theta ($)</InfoTooltip></Table.ColumnHeader>
            <Table.ColumnHeader><InfoTooltip texto={AJUDA.tetaPct}>Theta (%)</InfoTooltip></Table.ColumnHeader>
            <Table.ColumnHeader><InfoTooltip texto={AJUDA.vega}>Vega</InfoTooltip></Table.ColumnHeader>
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
    </Stack>
  );
};

export { OptionQuote };
