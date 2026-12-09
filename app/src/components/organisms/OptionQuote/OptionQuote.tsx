import { Stack, Table, Text } from '@chakra-ui/react';
import { DataTable } from '../../atoms/DataTable/DataTable';
import { InfoTooltip } from '../../atoms/InfoTooltip/InfoTooltip';
import { formatNumber } from '../../../lib/numbers';
import type { CotacaoOpcao } from '../../../lib/cotacaoOpcao';

type Props = {
  cotacao: CotacaoOpcao;
};

const SEM_VALOR = '—';

// Textos de ajuda de cada coluna, mostrados ao passar o mouse sobre o cabeçalho
const AJUDA = {
  codigo: 'Código da opção na B3. A letra da série indica o tipo (call ou put) e o mês de vencimento.',
  situacao: 'ITM: strike dentro do dinheiro. ATM: strike no dinheiro. OTM: strike fora do dinheiro. Vem da planilha importada.',
  precoSimulado: 'Preço teórico de hoje pelo modelo Black-Scholes, arredondado para centavos.',
  totalSimulado: 'Preço simulado multiplicado pela quantidade da posição.',
  precoUltimo: 'Prêmio do último negócio, na planilha importada.',
  volUltimo: 'Volatilidade implícita que o prêmio do último negócio indica, com o preço do ativo e os juros do simulador.',
  dataUltimo: 'Data e hora do último negócio, na planilha importada.',
  volUsada: 'Volatilidade usada no cálculo: a digitada, a da planilha ou a implícita do prêmio de entrada.',
  delta: 'Variação do preço da opção para cada R$ 1 de variação do ativo. Na venda, o sinal é invertido.',
  gama: 'Variação do delta para cada R$ 1 de variação do ativo.',
  tetaDia: 'Quanto a opção perde de valor por dia útil, em R$ por opção. Positivo na venda: o tempo trabalha a favor de quem vendeu.',
  tetaPct: 'A mesma perda por dia útil, em percentual do preço simulado.',
  vega: 'Variação do preço para cada 1,00 (100 pontos percentuais) de volatilidade. Na venda, o sinal é invertido.',
};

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
      <Stack gap={1} fontSize="xs" color="fg.muted">
        <Text><Text as="span" fontWeight="semibold">Simulado:</Text> preço teórico de hoje pelo modelo e o total da posição.</Text>
        <Text><Text as="span" fontWeight="semibold">Último negócio:</Text> prêmio e data do último negócio da planilha, e a volatilidade que esse prêmio implica.</Text>
        <Text><Text as="span" fontWeight="semibold">Volatilidade e gregas:</Text> volatilidade usada e as sensibilidades de uma opção.</Text>
        <Text><Text as="span" fontWeight="semibold">A/I/OTM:</Text> ITM (dentro do dinheiro), ATM (no dinheiro) e OTM (fora do dinheiro).</Text>
        <Text>Passe o mouse sobre um cabeçalho para ver o significado da coluna.</Text>
      </Stack>
    </Stack>
  );
};

export { OptionQuote };
