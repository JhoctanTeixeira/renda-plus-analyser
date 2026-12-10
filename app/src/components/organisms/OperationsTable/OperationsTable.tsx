import { DateField } from '../../atoms/DateField/DateField';
import { corDoValor } from '../../../lib/numbers';
import { NumericInput } from '../../atoms/NumericInput/NumericInput';
import { Button, Flex, Input, Stack, Table, Text } from '@chakra-ui/react';
import { LuPlus, LuRotateCcw, LuShieldCheck, LuTable, LuTrash2 } from 'react-icons/lu';
import { OPERATIONS_STORAGE_KEY, INITIAL_OPERATIONS, calculateOperation, type Operacao } from '../../../lib/operations';
import { usePersistido } from '../../../lib/usePersistido';
import { Explanation } from '../../molecules/Explanation/Explanation';
import { ExplanationItem } from '../../molecules/ExplanationItem/ExplanationItem';
import { Select } from '../../atoms/Select/Select';
import { DataTable } from '../../atoms/DataTable/DataTable';
import { SectionHeader } from '../../molecules/SectionHeader/SectionHeader';

// chave de armazenamento: ver CHAVE_OPERACOES em lib/operacoes

const brlOuVazio = (v: number | null) =>
  v === null ? '' : (Math.abs(v) < 0.005 ? 0 : v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const pctOuVazio = (v: number | null) =>
  v === null ? '' : (v * 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%';
const numOuVazio = (v: number | null) =>
  v === null ? '' : v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const OperationsTable = () => {
  const [linhas, setLinhas] = usePersistido<Operacao[]>(OPERATIONS_STORAGE_KEY, INITIAL_OPERATIONS);

  const atualizar = (i: number, campo: keyof Operacao, valor: string) =>
    setLinhas((atual) => atual.map((l, idx) => (idx === i ? { ...l, [campo]: valor } : l)));

  return (
    <Stack gap={4}>
      <SectionHeader titulo="Operações" icone={<LuTable />} subtitulo="Registre suas operações de opções e acompanhe o resultado"
        explicacao={
            <Explanation titulo="Operações"
            fontes={[
            { rotulo: 'InfoMoney (garantias e códigos)', url: 'https://www.infomoney.com.br/?p=1983023' },
            { rotulo: 'B3 (exercício de opções sobre ações)', url: 'https://www.b3.com.br/pt_br/produtos-e-servicos/negociacao/renda-variavel/opcoes-sobre-acoes.htm' },
            { rotulo: 'B3 Bora Investir (opção de venda)', url: 'https://borainvestir.b3.com.br/glossario/opcoes-de-venda-put/' },
            ]}
            >
            <ExplanationItem icone={<LuTable />}>
              <Text mb={2}>
              Cada linha é uma operação de venda de PUT. O código da opção reúne o ativo, a letra do mês de vencimento e o preço de exercício. Para PUT, a
              letra M é janeiro, N é fevereiro, e assim por diante.
              </Text>
            </ExplanationItem>
            <ExplanationItem icone={<LuShieldCheck />}>
              <Text>
              Na data de vencimento, a B3 realiza o exercício automaticamente quando as condições da série são atendidas. Garantias como cobertura ou
              margem são definidas pela B3.
              </Text>
            </ExplanationItem>
            </Explanation>
        }
      />

      <Flex gap={3} wrap="wrap">
        <Button colorPalette="pastelGreen" size="sm" w={{ base: '100%', sm: 'auto' }} onClick={() => setLinhas((a) => [...a, { data: '', ativo: '', strike: '', premio: '', custo: '0', tipo: 'PUT', multiplicador: '200', imposto: '0.85' }])}>
          <LuPlus /> Nova operação
        </Button>
        <Button colorPalette="pastelGreen"
          size="sm"
          variant="outline"
          w={{ base: '100%', sm: 'auto' }}
          onClick={() => {
            if (window.confirm('Substituir os dados atuais pelos da planilha?')) setLinhas(INITIAL_OPERATIONS.map((l) => ({ ...l })));
          }}
        >
          <LuRotateCcw /> Restaurar dados iniciais
        </Button>
      </Flex>

      <DataTable>
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader>Data</Table.ColumnHeader>
            <Table.ColumnHeader>Ativo</Table.ColumnHeader>
            <Table.ColumnHeader>Strike</Table.ColumnHeader>
            <Table.ColumnHeader>S-P</Table.ColumnHeader>
            <Table.ColumnHeader>Prêmio</Table.ColumnHeader>
            <Table.ColumnHeader>Custo desfazer</Table.ColumnHeader>
            <Table.ColumnHeader>% possível c/ opções</Table.ColumnHeader>
            <Table.ColumnHeader>% possível c/ RF</Table.ColumnHeader>
            <Table.ColumnHeader>% final c/ opções</Table.ColumnHeader>
            <Table.ColumnHeader>% final c/ RF</Table.ColumnHeader>
            <Table.ColumnHeader>Tipo</Table.ColumnHeader>
            <Table.ColumnHeader>Multiplicador</Table.ColumnHeader>
            <Table.ColumnHeader>Imposto</Table.ColumnHeader>
            <Table.ColumnHeader>Lote (R$)</Table.ColumnHeader>
            <Table.ColumnHeader />
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {linhas.map((l, i) => {
            const c = calculateOperation(l);
            return (
              <Table.Row key={i}>
                <Table.Cell><DateField valor={l.data} onMudar={(v) => atualizar(i, 'data', v)} nomeAcessivel={`Data ${i + 1}`} largura="130px" /></Table.Cell>
                <Table.Cell><Input bg="pastelGreen.subtle" borderColor="pastelGreen.solid"  size="sm" width="104px" value={l.ativo} onChange={(e) => atualizar(i, 'ativo', e.target.value)} aria-label={`Ativo ${i + 1}`} /></Table.Cell>
                <Table.Cell><NumericInput valor={l.strike} onMudar={(v) => atualizar(i, 'strike', v)} casas={2} nomeAcessivel={`Strike ${i + 1}`} largura="72px" /></Table.Cell>
                <Table.Cell>{numOuVazio(c.sp)}</Table.Cell>
                <Table.Cell><NumericInput valor={l.premio} onMudar={(v) => atualizar(i, 'premio', v)} casas={2} nomeAcessivel={`Prêmio ${i + 1}`} largura="72px" /></Table.Cell>
                <Table.Cell><NumericInput valor={l.custo} onMudar={(v) => atualizar(i, 'custo', v)} casas={2} nomeAcessivel={`Custo ${i + 1}`} largura="72px" /></Table.Cell>
                <Table.Cell>{pctOuVazio(c.pos)}</Table.Cell>
                <Table.Cell>{pctOuVazio(c.posRF)}</Table.Cell>
                <Table.Cell color={corDoValor(c.fin)}>{pctOuVazio(c.fin)}</Table.Cell>
                <Table.Cell>{pctOuVazio(c.finRF)}</Table.Cell>
                <Table.Cell>
                  <Select value={l.tipo} largura="72px" onChange={(v) => atualizar(i, 'tipo', v)} rotulo={`Tipo ${i + 1}`}
                    opcoes={[{ valor: 'PUT', rotulo: 'PUT' }, { valor: 'CALL', rotulo: 'CALL' }]} />
                </Table.Cell>
                <Table.Cell><NumericInput valor={l.multiplicador} onMudar={(v) => atualizar(i, 'multiplicador', v)} casas={0} nomeAcessivel={`Multiplicador ${i + 1}`} largura="72px" /></Table.Cell>
                <Table.Cell><NumericInput valor={l.imposto} onMudar={(v) => atualizar(i, 'imposto', v)} casas={2} nomeAcessivel={`Imposto ${i + 1}`} largura="72px" /></Table.Cell>
                <Table.Cell color={corDoValor(c.lote)}>{brlOuVazio(c.lote)}</Table.Cell>
                <Table.Cell>
                  <Button size="xs" variant="ghost" colorPalette="red" aria-label={`Remover operação ${i + 1}`} onClick={() => setLinhas((a) => a.filter((_, idx) => idx !== i))}>
                    <LuTrash2 />
                  </Button>
                </Table.Cell>
              </Table.Row>
            );
          })}
        </Table.Body>
      </DataTable>
      <Text fontSize="sm" color="fg.muted">
        Os cálculos atualizam sozinhos. Os dados ficam salvos neste navegador. Valor numérico inválido em uma linha zera apenas o cálculo dela.
      </Text>

    </Stack>
  );
};

export { OperationsTable };
