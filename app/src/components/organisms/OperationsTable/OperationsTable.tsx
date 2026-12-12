import { DateField } from '../../atoms/DateField/DateField';
import { brlOuVazio, comSinal, corDoValor, numOuVazio, pctOuVazio } from '../../../lib/formatacao/numbers';
import { CelulaPiscante } from '../../atoms/CelulaPiscante/CelulaPiscante';
import { NumericInput } from '../../atoms/NumericInput/NumericInput';
import { TextInput } from '../../atoms/TextInput/TextInput';
import { useState } from 'react';
import { Button, Flex, Stack, Table, Text } from '@chakra-ui/react';
import { LuPlus, LuRotateCcw, LuShieldCheck, LuTable, LuTrash2 } from 'react-icons/lu';
import { CHAVE_OPERACOES, INITIAL_OPERATIONS, calculateOperation, type Operacao } from '../../../lib/financas/operations';
import { usePersistido } from '../../../lib/persistencia/hooks/usePersistido';
import { Explanation } from '../../molecules/Explanation/Explanation';
import { ExplanationItem } from '../../molecules/ExplanationItem/ExplanationItem';
import { Select } from '../../atoms/Select/Select';
import { DataTable } from '../../atoms/DataTable/DataTable';
import { SectionHeader } from '../../molecules/SectionHeader/SectionHeader';
import { ModalDialog } from '../../atoms/ModalDialog/ModalDialog';
import { InfoTooltip } from '../../atoms/InfoTooltip/InfoTooltip';

const OperationsTable = () => {
  const [linhas, setLinhas] = usePersistido<Operacao[]>(CHAVE_OPERACOES, INITIAL_OPERATIONS);
  const [confirmandoRestauracao, setConfirmandoRestauracao] = useState(false);

  const atualizar = (i: number, campo: keyof Operacao, valor: string) =>
    setLinhas((atual) => atual.map((l, idx) => (idx === i ? { ...l, [campo]: valor } : l)));

  return (
    <Stack gap={4}>
      <SectionHeader
        titulo="Operações"
        icone={<LuTable />}
        subtitulo="Registre suas operações de opções e acompanhe o resultado"
        explicacao={
          <Explanation
            titulo="Operações"
            fontes={[
              { label: 'InfoMoney (garantias e códigos)', url: 'https://www.infomoney.com.br/?p=1983023' },
              {
                label: 'B3 (exercício de opções sobre ações)',
                url: 'https://www.b3.com.br/pt_br/produtos-e-servicos/negociacao/renda-variavel/opcoes-sobre-acoes.htm',
              },
              { label: 'B3 Bora Investir (opção de venda)', url: 'https://borainvestir.b3.com.br/glossario/opcoes-de-venda-put/' },
            ]}
          >
            <ExplanationItem icone={<LuTable />}>
              <Text mb={2}>
                Cada linha é uma operação de venda de PUT. O código da opção reúne o ativo, a letra do mês de vencimento e o preço de exercício. Para
                PUT, a letra M é janeiro, N é fevereiro, e assim por diante.
              </Text>
            </ExplanationItem>
            <ExplanationItem icone={<LuShieldCheck />}>
              <Text>
                Na data de vencimento, a B3 realiza o exercício automaticamente quando as condições da série são atendidas. Garantias como cobertura
                ou margem são definidas pela B3.
              </Text>
            </ExplanationItem>
          </Explanation>
        }
      />

      <Flex gap={3} wrap="wrap">
        <Button
          colorPalette="pastelGreen"
          size="sm"
          w={{ base: '100%', sm: 'auto' }}
          onClick={() =>
            setLinhas((a) => [...a, { data: '', ativo: '', strike: '', premio: '', custo: '0', tipo: 'PUT', multiplicador: '200', imposto: '0.85' }])
          }
        >
          <LuPlus /> Nova operação
        </Button>
        <ModalDialog
          titulo="Restaurar dados iniciais?"
          aberto={confirmandoRestauracao}
          onAbertoChange={setConfirmandoRestauracao}
          gatilho={
            <Button colorPalette="pastelGreen" size="sm" variant="outline" w={{ base: '100%', sm: 'auto' }}>
              <LuRotateCcw /> Restaurar dados iniciais
            </Button>
          }
        >
          <Stack gap={4}>
            <Text>As operações atuais serão substituídas pelas da planilha original. Alterações feitas neste navegador se perdem.</Text>
            <Flex justify="flex-end" gap={3} wrap="wrap">
              <Button size="sm" variant="outline" colorPalette="pastelGreen" onClick={() => setConfirmandoRestauracao(false)}>
                Cancelar
              </Button>
              <Button
                size="sm"
                colorPalette="pastelGreen"
                onClick={() => {
                  setLinhas(INITIAL_OPERATIONS.map((l) => ({ ...l })));
                  setConfirmandoRestauracao(false);
                }}
              >
                Restaurar
              </Button>
            </Flex>
          </Stack>
        </ModalDialog>
      </Flex>

      <DataTable>
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader>Data</Table.ColumnHeader>
            <Table.ColumnHeader>Ativo</Table.ColumnHeader>
            <Table.ColumnHeader>Strike</Table.ColumnHeader>
            <Table.ColumnHeader>
              <InfoTooltip texto="Strike menos o prêmio: o valor por ação que fica efetivamente pago se a opção for exercida.">
                Strike − prêmio
              </InfoTooltip>
            </Table.ColumnHeader>
            <Table.ColumnHeader>Prêmio</Table.ColumnHeader>
            <Table.ColumnHeader>
              <InfoTooltip texto="Quanto foi pago para recomprar a opção antes do vencimento. Vazio ou zero: não houve recompra.">
                Recompra
              </InfoTooltip>
            </Table.ColumnHeader>
            <Table.ColumnHeader>
              <InfoTooltip texto="Prêmio dividido pelo strike: retorno máximo da operação se a opção expirar sem exercício.">
                Retorno máx. (opções)
              </InfoTooltip>
            </Table.ColumnHeader>
            <Table.ColumnHeader>
              <InfoTooltip texto="Retorno máximo somado ao rendimento de renda fixa previsto na premissa da planilha.">Retorno máx. (RF)</InfoTooltip>
            </Table.ColumnHeader>
            <Table.ColumnHeader>
              <InfoTooltip texto="Retorno máximo descontando a recompra, se houve.">Retorno final (opções)</InfoTooltip>
            </Table.ColumnHeader>
            <Table.ColumnHeader>
              <InfoTooltip texto="Retorno final somado ao rendimento de renda fixa previsto na premissa da planilha.">Retorno final (RF)</InfoTooltip>
            </Table.ColumnHeader>
            <Table.ColumnHeader>Tipo</Table.ColumnHeader>
            <Table.ColumnHeader>
              <InfoTooltip texto="Quantidade de ações por contrato da opção.">Multiplicador</InfoTooltip>
            </Table.ColumnHeader>
            <Table.ColumnHeader>
              <InfoTooltip texto="Fator aplicado ao resultado em reais, para descontar o imposto.">Imposto</InfoTooltip>
            </Table.ColumnHeader>
            <Table.ColumnHeader>
              <InfoTooltip texto="Resultado em reais da operação: prêmio menos recompra, vezes o multiplicador e o imposto.">
                Resultado (R$)
              </InfoTooltip>
            </Table.ColumnHeader>
            <Table.ColumnHeader />
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {linhas.map((l, i) => {
            const c = calculateOperation(l);
            return (
              <Table.Row key={i}>
                <Table.Cell>
                  <DateField valor={l.data} onMudar={(v) => atualizar(i, 'data', v)} nomeAcessivel={`Data ${i + 1}`} largura="130px" />
                </Table.Cell>
                <Table.Cell>
                  <TextInput valor={l.ativo} onMudar={(v) => atualizar(i, 'ativo', v)} nomeAcessivel={`Ativo ${i + 1}`} largura="104px" />
                </Table.Cell>
                <Table.Cell>
                  <NumericInput
                    valor={l.strike}
                    onMudar={(v) => atualizar(i, 'strike', v)}
                    casas={2}
                    nomeAcessivel={`Strike ${i + 1}`}
                    largura="72px"
                  />
                </Table.Cell>
                <Table.Cell textAlign="end">
                  <CelulaPiscante valor={numOuVazio(c.sp)}>{numOuVazio(c.sp)}</CelulaPiscante>
                </Table.Cell>
                <Table.Cell>
                  <NumericInput
                    valor={l.premio}
                    onMudar={(v) => atualizar(i, 'premio', v)}
                    casas={2}
                    nomeAcessivel={`Prêmio ${i + 1}`}
                    largura="72px"
                  />
                </Table.Cell>
                <Table.Cell>
                  <NumericInput
                    valor={l.custo}
                    onMudar={(v) => atualizar(i, 'custo', v)}
                    casas={2}
                    nomeAcessivel={`Recompra ${i + 1}`}
                    largura="72px"
                  />
                </Table.Cell>
                <Table.Cell textAlign="end">
                  <CelulaPiscante valor={pctOuVazio(c.pos)}>{pctOuVazio(c.pos)}</CelulaPiscante>
                </Table.Cell>
                <Table.Cell textAlign="end">
                  <CelulaPiscante valor={pctOuVazio(c.posRF)}>{pctOuVazio(c.posRF)}</CelulaPiscante>
                </Table.Cell>
                <Table.Cell color={corDoValor(c.fin)} textAlign="end">
                  <CelulaPiscante valor={pctOuVazio(c.fin)}>{comSinal(c.fin, pctOuVazio(c.fin))}</CelulaPiscante>
                </Table.Cell>
                <Table.Cell textAlign="end">
                  <CelulaPiscante valor={pctOuVazio(c.finRF)}>{pctOuVazio(c.finRF)}</CelulaPiscante>
                </Table.Cell>
                <Table.Cell>
                  <Select
                    value={l.tipo}
                    largura="72px"
                    onChange={(v) => atualizar(i, 'tipo', v)}
                    label={`Tipo ${i + 1}`}
                    opcoes={[
                      { valor: 'PUT', label: 'PUT' },
                      { valor: 'CALL', label: 'CALL' },
                    ]}
                  />
                </Table.Cell>
                <Table.Cell>
                  <NumericInput
                    valor={l.multiplicador}
                    onMudar={(v) => atualizar(i, 'multiplicador', v)}
                    casas={0}
                    nomeAcessivel={`Multiplicador ${i + 1}`}
                    largura="72px"
                  />
                </Table.Cell>
                <Table.Cell>
                  <NumericInput
                    valor={l.imposto}
                    onMudar={(v) => atualizar(i, 'imposto', v)}
                    casas={2}
                    nomeAcessivel={`Imposto ${i + 1}`}
                    largura="72px"
                  />
                </Table.Cell>
                <Table.Cell color={corDoValor(c.lote)} textAlign="end">
                  <CelulaPiscante valor={brlOuVazio(c.lote)}>{comSinal(c.lote, brlOuVazio(c.lote))}</CelulaPiscante>
                </Table.Cell>
                <Table.Cell>
                  <Button
                    size="xs"
                    variant="ghost"
                    colorPalette="red"
                    aria-label={`Remover operação ${i + 1}`}
                    onClick={() => setLinhas((a) => a.filter((_, idx) => idx !== i))}
                  >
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
