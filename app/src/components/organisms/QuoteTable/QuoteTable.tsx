import { Stack, Table } from '@chakra-ui/react';
import { DataTable } from '../../atoms/DataTable/DataTable';
import { InfoTooltip } from '../../atoms/InfoTooltip/InfoTooltip';
import { corDoValor, formatNumber } from '../../../lib/formatacao/numbers';
import type { QuoteTableProps } from './types/QuoteTable.types';
import { AJUDA, SEM_VALOR } from './types/QuoteTable.types';

const numeroOuTraco = (valor: number | null, casas: number): string => (valor === null ? SEM_VALOR : formatNumber(valor, casas));

// Tabela de opções no formato da corretora: operação editável antes, depois preço simulado, último negócio, volatilidade e gregas por opção.
// Os grupos "Último negócio" e "Volatilidade e gregas" aparecem só quando marcados em gruposVisiveis.
// O rodapé soma o fluxo de entrada e as gregas pela quantidade de cada opção.
const QuoteTable = ({ linhas, operacao, totais, acoes, acoesCabecalho, gruposVisiveis }: QuoteTableProps) => {
  const colunasAntes = operacao.colunas.length;
  const { ultimoNegocio, volatilidadeEGregas } = gruposVisiveis;

  return (
    <Stack gap={2}>
      <DataTable>
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader rowSpan={2} textAlign="center" w="1%">
              {acoesCabecalho}
            </Table.ColumnHeader>
            <Table.ColumnHeader colSpan={colunasAntes} textAlign="center">
              Operação
            </Table.ColumnHeader>
            <Table.ColumnHeader colSpan={2} textAlign="center">
              Simulado
            </Table.ColumnHeader>
            {ultimoNegocio && (
              <Table.ColumnHeader colSpan={3} textAlign="center">
                Último negócio
              </Table.ColumnHeader>
            )}
            {volatilidadeEGregas && (
              <Table.ColumnHeader colSpan={6} textAlign="center">
                Volatilidade e gregas
              </Table.ColumnHeader>
            )}
          </Table.Row>
          <Table.Row>
            {operacao.colunas.map((coluna) => (
              <Table.ColumnHeader key={coluna} textAlign="center">{coluna}</Table.ColumnHeader>
            ))}
            <Table.ColumnHeader textAlign="center">
              <InfoTooltip texto={AJUDA.precoSimulado}>Preço</InfoTooltip>
            </Table.ColumnHeader>
            <Table.ColumnHeader textAlign="center">
              <InfoTooltip texto={AJUDA.totalSimulado}>Total</InfoTooltip>
            </Table.ColumnHeader>
            {ultimoNegocio && (
              <>
                <Table.ColumnHeader textAlign="center">
                  <InfoTooltip texto={AJUDA.precoUltimo}>Preço</InfoTooltip>
                </Table.ColumnHeader>
                <Table.ColumnHeader textAlign="center">
                  <InfoTooltip texto={AJUDA.volUltimo}>Vol. (%)</InfoTooltip>
                </Table.ColumnHeader>
                <Table.ColumnHeader textAlign="center">
                  <InfoTooltip texto={AJUDA.dataUltimo}>Data/Hora</InfoTooltip>
                </Table.ColumnHeader>
              </>
            )}
            {volatilidadeEGregas && (
              <>
                <Table.ColumnHeader textAlign="center">
                  <InfoTooltip texto={AJUDA.volUsada}>Vol. (%)</InfoTooltip>
                </Table.ColumnHeader>
                <Table.ColumnHeader textAlign="center">
                  <InfoTooltip texto={AJUDA.delta}>Delta</InfoTooltip>
                </Table.ColumnHeader>
                <Table.ColumnHeader textAlign="center">
                  <InfoTooltip texto={AJUDA.gama}>Gamma</InfoTooltip>
                </Table.ColumnHeader>
                <Table.ColumnHeader textAlign="center">
                  <InfoTooltip texto={AJUDA.tetaDia}>Theta ($)</InfoTooltip>
                </Table.ColumnHeader>
                <Table.ColumnHeader textAlign="center">
                  <InfoTooltip texto={AJUDA.tetaPct}>Theta (%)</InfoTooltip>
                </Table.ColumnHeader>
                <Table.ColumnHeader textAlign="center">
                  <InfoTooltip texto={AJUDA.vega}>Vega</InfoTooltip>
                </Table.ColumnHeader>
              </>
            )}
          </Table.Row>
        </Table.Header>

        <Table.Body>
          {linhas.map((item, i) => {
            const { linha, gregas } = item;
            return (
              <Table.Row key={item.chave} className="group">
                <Table.Cell>{acoes(i)}</Table.Cell>
                {operacao.celulas(i)}
                <Table.Cell>{formatNumber(linha.precoSimulado, 2)}</Table.Cell>
                <Table.Cell color={corDoValor(item.total)}>{formatNumber(item.total, 2)}</Table.Cell>
                {ultimoNegocio && (
                  <>
                    <Table.Cell>{numeroOuTraco(linha.premioUltimo, 2)}</Table.Cell>
                    <Table.Cell>{numeroOuTraco(linha.volUltimo === null ? null : linha.volUltimo * 100, 1)}</Table.Cell>
                    <Table.Cell>{linha.dataUltimo ?? SEM_VALOR}</Table.Cell>
                  </>
                )}
                {volatilidadeEGregas && (
                  <>
                    <Table.Cell>{formatNumber(linha.volUsada * 100, 1)}</Table.Cell>
                    <Table.Cell>{formatNumber(gregas.delta, 4)}</Table.Cell>
                    <Table.Cell>{formatNumber(gregas.gama, 4)}</Table.Cell>
                    <Table.Cell>{formatNumber(gregas.tetaDia, 4)}</Table.Cell>
                    <Table.Cell>{formatNumber(linha.tetaPct, 2)}</Table.Cell>
                    <Table.Cell>{formatNumber(gregas.vega, 4)}</Table.Cell>
                  </>
                )}
              </Table.Row>
            );
          })}
        </Table.Body>

        <Table.Footer>
          <Table.Row>
            <Table.Cell />
            <Table.Cell colSpan={colunasAntes}>Total</Table.Cell>
            <Table.Cell />
            <Table.Cell color={corDoValor(totais.total)}>{formatNumber(totais.total, 2)}</Table.Cell>
            {ultimoNegocio && <Table.Cell colSpan={3} />}
            {volatilidadeEGregas && (
              <>
                <Table.Cell />
                <Table.Cell>{formatNumber(totais.delta, 4)}</Table.Cell>
                <Table.Cell>{formatNumber(totais.gama, 4)}</Table.Cell>
                <Table.Cell>{formatNumber(totais.tetaDia, 4)}</Table.Cell>
                <Table.Cell />
                <Table.Cell />
              </>
            )}
          </Table.Row>
        </Table.Footer>
      </DataTable>
    </Stack>
  );
};

export { QuoteTable };
