import { Stack, Table } from '@chakra-ui/react';
import { DataTable } from '../../atoms/DataTable/DataTable';
import { InfoTooltip } from '../../atoms/InfoTooltip/InfoTooltip';
import { formatNumber } from '../../../lib/formatacao/numbers';
import type { QuoteTableProps } from './types/QuoteTable.types';
import { AJUDA, SEM_VALOR } from './types/QuoteTable.types';

const numeroOuTraco = (valor: number | null, casas: number): string => (valor === null ? SEM_VALOR : formatNumber(valor, casas));

// Tabela de cotação no formato da corretora: uma linha por opção, com preço simulado, último negócio, volatilidade e gregas.
// Usada pela posição única e pela cesta. Na cesta, `operacao` traz as colunas editáveis antes da cotação, no lugar do código
const QuoteTable = ({ linhas, operacao, totais, acoes }: QuoteTableProps) => {
  const colunasAntes = operacao ? operacao.colunas.length : 2;

  return (
    <Stack gap={2}>
      <DataTable>
        <Table.Header>
          <Table.Row>
            {operacao ? (
              <Table.ColumnHeader colSpan={colunasAntes} textAlign="center">
                Operação
              </Table.ColumnHeader>
            ) : (
              <>
                <Table.ColumnHeader rowSpan={2}>
                  <InfoTooltip texto={AJUDA.codigo}>Código</InfoTooltip>
                </Table.ColumnHeader>
                <Table.ColumnHeader rowSpan={2}>
                  <InfoTooltip texto={AJUDA.situacao}>A/I/OTM</InfoTooltip>
                </Table.ColumnHeader>
              </>
            )}
            <Table.ColumnHeader colSpan={2} textAlign="center">
              Simulado
            </Table.ColumnHeader>
            <Table.ColumnHeader colSpan={3} textAlign="center">
              Último negócio
            </Table.ColumnHeader>
            <Table.ColumnHeader colSpan={6} textAlign="center">
              Volatilidade e gregas
            </Table.ColumnHeader>
            {acoes && <Table.ColumnHeader rowSpan={2} aria-label="Ações" />}
          </Table.Row>
          <Table.Row>
            {operacao?.colunas.map((coluna) => (
              <Table.ColumnHeader key={coluna}>{coluna}</Table.ColumnHeader>
            ))}
            <Table.ColumnHeader>
              <InfoTooltip texto={AJUDA.precoSimulado}>Preço</InfoTooltip>
            </Table.ColumnHeader>
            <Table.ColumnHeader>
              <InfoTooltip texto={AJUDA.totalSimulado}>Total</InfoTooltip>
            </Table.ColumnHeader>
            <Table.ColumnHeader>
              <InfoTooltip texto={AJUDA.precoUltimo}>Preço</InfoTooltip>
            </Table.ColumnHeader>
            <Table.ColumnHeader>
              <InfoTooltip texto={AJUDA.volUltimo}>Vol. (%)</InfoTooltip>
            </Table.ColumnHeader>
            <Table.ColumnHeader>
              <InfoTooltip texto={AJUDA.dataUltimo}>Data/Hora</InfoTooltip>
            </Table.ColumnHeader>
            <Table.ColumnHeader>
              <InfoTooltip texto={AJUDA.volUsada}>Vol. (%)</InfoTooltip>
            </Table.ColumnHeader>
            <Table.ColumnHeader>
              <InfoTooltip texto={AJUDA.delta}>Delta</InfoTooltip>
            </Table.ColumnHeader>
            <Table.ColumnHeader>
              <InfoTooltip texto={AJUDA.gama}>Gamma</InfoTooltip>
            </Table.ColumnHeader>
            <Table.ColumnHeader>
              <InfoTooltip texto={AJUDA.tetaDia}>Theta ($)</InfoTooltip>
            </Table.ColumnHeader>
            <Table.ColumnHeader>
              <InfoTooltip texto={AJUDA.tetaPct}>Theta (%)</InfoTooltip>
            </Table.ColumnHeader>
            <Table.ColumnHeader>
              <InfoTooltip texto={AJUDA.vega}>Vega</InfoTooltip>
            </Table.ColumnHeader>
          </Table.Row>
        </Table.Header>

        <Table.Body>
          {linhas.map((item, i) => {
            const { linha, gregas } = item;
            return (
              <Table.Row key={item.chave} className="group">
                {operacao ? (
                  operacao.celulas(i)
                ) : (
                  <>
                    <Table.Cell>{linha.codigo}</Table.Cell>
                    <Table.Cell>{linha.situacao ?? SEM_VALOR}</Table.Cell>
                  </>
                )}
                <Table.Cell>{formatNumber(linha.precoSimulado, 2)}</Table.Cell>
                <Table.Cell>{formatNumber(item.total, 2)}</Table.Cell>
                <Table.Cell>{numeroOuTraco(linha.premioUltimo, 2)}</Table.Cell>
                <Table.Cell>{numeroOuTraco(linha.volUltimo === null ? null : linha.volUltimo * 100, 1)}</Table.Cell>
                <Table.Cell>{linha.dataUltimo ?? SEM_VALOR}</Table.Cell>
                <Table.Cell>{formatNumber(linha.volUsada * 100, 1)}</Table.Cell>
                <Table.Cell>{formatNumber(gregas.delta, 4)}</Table.Cell>
                <Table.Cell>{formatNumber(gregas.gama, 4)}</Table.Cell>
                <Table.Cell>{formatNumber(gregas.tetaDia, 4)}</Table.Cell>
                <Table.Cell>{formatNumber(linha.tetaPct, 2)}</Table.Cell>
                <Table.Cell>{formatNumber(gregas.vega, 4)}</Table.Cell>
                {acoes && <Table.Cell>{acoes(i)}</Table.Cell>}
              </Table.Row>
            );
          })}
        </Table.Body>

        {totais && (
          <Table.Footer>
            <Table.Row>
              <Table.Cell colSpan={colunasAntes}>Total</Table.Cell>
              <Table.Cell />
              <Table.Cell>{formatNumber(totais.total, 2)}</Table.Cell>
              <Table.Cell colSpan={3} />
              <Table.Cell />
              <Table.Cell>{formatNumber(totais.delta, 4)}</Table.Cell>
              <Table.Cell>{formatNumber(totais.gama, 4)}</Table.Cell>
              <Table.Cell>{formatNumber(totais.tetaDia, 4)}</Table.Cell>
              <Table.Cell />
              <Table.Cell />
              {acoes && <Table.Cell />}
            </Table.Row>
          </Table.Footer>
        )}
      </DataTable>
    </Stack>
  );
};

export { QuoteTable };
