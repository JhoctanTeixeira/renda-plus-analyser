import { Button, Flex, Heading, Input, Stack, Table, Text } from '@chakra-ui/react';
import { LuPlus, LuRotateCcw, LuTrash2 } from 'react-icons/lu';
import { CHAVE_OPERACOES, INICIAIS, calcularOperacao, type Operacao } from '../../../lib/operacoes';
import { usePersistido } from '../../../lib/usePersistido';
import { Explica } from '../../molecules/Explica/Explica';
import { Select } from '../../atoms/Select/Select';
import { Tabela } from '../../atoms/Tabela/Tabela';

// chave de armazenamento: ver CHAVE_OPERACOES em lib/operacoes

const brlOuVazio = (v: number | null) =>
  v === null ? '' : (Math.abs(v) < 0.005 ? 0 : v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const pctOuVazio = (v: number | null) =>
  v === null ? '' : (v * 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%';
const numOuVazio = (v: number | null) =>
  v === null ? '' : v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const corValor = (v: number | null) => (v === null ? undefined : v > 0 ? 'green.fg' : v < 0 ? 'red.fg' : undefined);

const TabelaOperacoes = () => {
  const [linhas, setLinhas] = usePersistido<Operacao[]>(CHAVE_OPERACOES, INICIAIS);

  const atualizar = (i: number, campo: keyof Operacao, valor: string) =>
    setLinhas((atual) => atual.map((l, idx) => (idx === i ? { ...l, [campo]: valor } : l)));

  const total = linhas.reduce((soma, l) => soma + (calcularOperacao(l).lote ?? 0), 0);

  return (
    <Stack gap={4}>
      <Heading size="lg">Operações de opções</Heading>

      <Explica
        fontes={[
          { rotulo: 'InfoMoney (garantias e códigos)', url: 'https://www.infomoney.com.br/?p=1983023' },
          { rotulo: 'B3 (exercício de opções sobre ações)', url: 'https://www.b3.com.br/pt_br/produtos-e-servicos/negociacao/renda-variavel/opcoes-sobre-acoes.htm' },
          { rotulo: 'B3 Bora Investir (opção de venda)', url: 'https://borainvestir.b3.com.br/glossario/opcoes-de-venda-put/' },
        ]}
      >
        <Text mb={2}>
          Cada linha é uma operação de venda de PUT. O código da opção reúne o ativo, a letra do mês de vencimento e o preço de exercício. Para PUT, a
          letra M é janeiro, N é fevereiro, e assim por diante.
        </Text>
        <Text>
          Na data de vencimento, a B3 realiza o exercício automaticamente quando as condições da série são atendidas. Garantias como cobertura ou
          margem são definidas pela B3.
        </Text>
      </Explica>

      <Flex gap={3} wrap="wrap">
        <Button size="sm" onClick={() => setLinhas((a) => [...a, { data: '', ativo: '', strike: '', premio: '', custo: '0', tipo: 'PUT', multiplicador: '200', imposto: '0.85' }])}>
          <LuPlus /> Nova operação
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            if (window.confirm('Substituir os dados atuais pelos da planilha?')) setLinhas(INICIAIS.map((l) => ({ ...l })));
          }}
        >
          <LuRotateCcw /> Restaurar dados iniciais
        </Button>
      </Flex>

      <Tabela minW="1100px">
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
            <Table.ColumnHeader>P/médio</Table.ColumnHeader>
            <Table.ColumnHeader />
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {linhas.map((l, i) => {
            const c = calcularOperacao(l);
            return (
              <Table.Row key={i}>
                <Table.Cell><Input type="date" size="sm" value={l.data} onChange={(e) => atualizar(i, 'data', e.target.value)} aria-label={`Data ${i + 1}`} /></Table.Cell>
                <Table.Cell><Input size="sm" value={l.ativo} onChange={(e) => atualizar(i, 'ativo', e.target.value)} aria-label={`Ativo ${i + 1}`} /></Table.Cell>
                <Table.Cell><Input type="number" step="0.01" size="sm" value={l.strike} onChange={(e) => atualizar(i, 'strike', e.target.value)} aria-label={`Strike ${i + 1}`} /></Table.Cell>
                <Table.Cell>{numOuVazio(c.sp)}</Table.Cell>
                <Table.Cell><Input type="number" step="0.01" size="sm" value={l.premio} onChange={(e) => atualizar(i, 'premio', e.target.value)} aria-label={`Prêmio ${i + 1}`} /></Table.Cell>
                <Table.Cell><Input type="number" step="0.01" size="sm" value={l.custo} onChange={(e) => atualizar(i, 'custo', e.target.value)} aria-label={`Custo ${i + 1}`} /></Table.Cell>
                <Table.Cell>{pctOuVazio(c.pos)}</Table.Cell>
                <Table.Cell>{pctOuVazio(c.posRF)}</Table.Cell>
                <Table.Cell color={corValor(c.fin)}>{pctOuVazio(c.fin)}</Table.Cell>
                <Table.Cell>{pctOuVazio(c.finRF)}</Table.Cell>
                <Table.Cell>
                  <Select value={l.tipo} onChange={(v) => atualizar(i, 'tipo', v)} rotulo={`Tipo ${i + 1}`}>
                    <option value="PUT">PUT</option>
                    <option value="CALL">CALL</option>
                  </Select>
                </Table.Cell>
                <Table.Cell><Input type="number" size="sm" value={l.multiplicador} onChange={(e) => atualizar(i, 'multiplicador', e.target.value)} aria-label={`Multiplicador ${i + 1}`} /></Table.Cell>
                <Table.Cell><Input type="number" step="0.01" size="sm" value={l.imposto} onChange={(e) => atualizar(i, 'imposto', e.target.value)} aria-label={`Imposto ${i + 1}`} /></Table.Cell>
                <Table.Cell color={corValor(c.lote)}>{brlOuVazio(c.lote)}</Table.Cell>
                <Table.Cell>{numOuVazio(c.sp)}</Table.Cell>
                <Table.Cell>
                  <Button size="xs" variant="ghost" colorPalette="red" aria-label={`Remover operação ${i + 1}`} onClick={() => setLinhas((a) => a.filter((_, idx) => idx !== i))}>
                    <LuTrash2 />
                  </Button>
                </Table.Cell>
              </Table.Row>
            );
          })}
        </Table.Body>
        <Table.Footer>
          <Table.Row>
            <Table.Cell colSpan={13} style={{ textAlign: 'right' }}>Total de lotes</Table.Cell>
            <Table.Cell color={corValor(total)}>{brlOuVazio(total)}</Table.Cell>
            <Table.Cell colSpan={2} />
          </Table.Row>
        </Table.Footer>
      </Tabela>
      <Text fontSize="sm" color="fg.muted">
        Os cálculos atualizam sozinhos. Os dados ficam salvos neste navegador. Valor numérico inválido em uma linha zera apenas o cálculo dela.
      </Text>
    </Stack>
  );
};

export { TabelaOperacoes };
