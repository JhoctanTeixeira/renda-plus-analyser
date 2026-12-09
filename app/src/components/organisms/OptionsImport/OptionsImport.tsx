import { useState } from 'react';
import { Box, Button, Flex, Stack, Table, Text } from '@chakra-ui/react';
import { FileField } from '../../atoms/FileField/FileField';
import { DataTable } from '../../atoms/DataTable/DataTable';
import { Explanation } from '../../molecules/Explanation/Explanation';
import { formatBRL, formatNumber, formatPercent } from '../../../lib/numbers';
import { importarPlanilha } from '../../../lib/importarPlanilha';
import type { LinhaImportada, OpcaoImportada } from '../../../lib/planilhaOpcoes';

type Props = {
  linhas: LinhaImportada[];
  onImportar: (opcoes: OpcaoImportada[]) => void;
  onUsar: (opcao: OpcaoImportada) => void;
};

const SEM_VALOR = '—';

const textoOuTraco = (valor: number | null, formatar: (numero: number) => string): string =>
  valor === null ? SEM_VALOR : formatar(valor);

// Importa a planilha de opções da B3 e lista as opções para usar na simulação
const OptionsImport = ({ linhas, onImportar, onUsar }: Props) => {
  const [status, setStatus] = useState('');

  const aoSelecionar = async (arquivo: File) => {
    setStatus('Lendo ' + arquivo.name + '...');
    try {
      const { opcoes, ignoradas } = await importarPlanilha(arquivo);
      onImportar(opcoes);
      setStatus(
        opcoes.length + ' opções importadas' +
          (ignoradas > 0 ? `; ${ignoradas} linhas ignoradas (sem série ou strike válido)` : '') + '.',
      );
    } catch (e) {
      setStatus('Erro: ' + (e instanceof Error ? e.message : String(e)));
    }
  };

  return (
    <Stack gap={4}>
      <Explanation
        fontes={[
          { rotulo: 'brapi (letras do código: A a L são calls, M a X são puts)', url: 'https://brapi.dev/mercado/opcoes' },
          { rotulo: 'B3 (vencimento na 3ª sexta-feira do mês)', url: 'https://www.b3.com.br/pt_br/produtos-e-servicos/negociacao/renda-variavel/opcoes-sobre-acoes.htm' },
        ]}
      >
        <Text mb={2}>
          Importe a planilha de opções de um ativo, em .xlsx ou .csv, com as colunas da B3: Ticker, Strike, Último, Vol. Impl. (%) e Dist. (%) do Strike.
          Delta é usado se a planilha trouxer. A planilha não traz o vencimento: ele vem da letra da série, na lista de vencimentos do simulador.
        </Text>
        <Text>
          A cotação do ativo é inferida pela coluna Dist.: strike ÷ (1 + Dist.). O prêmio é o último negócio, que pode ser antigo ou de pouca liquidez.
          O Delta do modelo usa a volatilidade da planilha e o juros do campo acima. Sem juros informado, ele não é calculado.
        </Text>
      </Explanation>

      <Flex gap={3} wrap="wrap" align="flex-end">
        <Box flex="1" minW="260px">
          <FileField rotulo="Planilha de opções" aceita=".xlsx,.csv" onSelecionar={aoSelecionar} />
        </Box>
        {linhas.length > 0 && (
          <Button size="sm" variant="outline" onClick={() => onImportar([])}>Remover importação</Button>
        )}
      </Flex>
      {status && <Text fontSize="sm" color="fg.muted">{status}</Text>}

      {linhas.length > 0 && (
        <DataTable>
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeader>Ticker</Table.ColumnHeader>
              <Table.ColumnHeader>Strike</Table.ColumnHeader>
              <Table.ColumnHeader>Prêmio (último)</Table.ColumnHeader>
              <Table.ColumnHeader>Vol. impl.</Table.ColumnHeader>
              <Table.ColumnHeader>Ação (inferida)</Table.ColumnHeader>
              <Table.ColumnHeader>Negócios</Table.ColumnHeader>
              <Table.ColumnHeader>Delta (planilha)</Table.ColumnHeader>
              <Table.ColumnHeader>Delta (modelo)</Table.ColumnHeader>
              <Table.ColumnHeader>Simulação</Table.ColumnHeader>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {linhas.map(({ opcao, deltaModelo }) => (
              <Table.Row key={opcao.ticker}>
                <Table.Cell>{opcao.ticker}</Table.Cell>
                <Table.Cell>{formatBRL(opcao.strike)}</Table.Cell>
                <Table.Cell>{textoOuTraco(opcao.premio, formatBRL)}</Table.Cell>
                <Table.Cell>{textoOuTraco(opcao.volImplicita, (v) => formatPercent(v * 100))}</Table.Cell>
                <Table.Cell>{textoOuTraco(opcao.precoAcao, formatBRL)}</Table.Cell>
                <Table.Cell>{textoOuTraco(opcao.negocios, (v) => formatNumber(v, 0))}</Table.Cell>
                <Table.Cell>{textoOuTraco(opcao.delta, (v) => formatNumber(v, 4))}</Table.Cell>
                <Table.Cell>{textoOuTraco(deltaModelo, (v) => formatNumber(v, 4))}</Table.Cell>
                <Table.Cell>
                  <Button size="xs" variant="ghost" onClick={() => onUsar(opcao)} aria-label={'Usar ' + opcao.ticker + ' na simulação'}>
                    Usar
                  </Button>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </DataTable>
      )}
    </Stack>
  );
};

export { OptionsImport };
