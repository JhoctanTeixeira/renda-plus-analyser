import { LuPercent, LuLock, LuCoins, LuCalendarClock, LuLandmark, LuPlus, LuShield, LuTarget, LuTrendingUp } from 'react-icons/lu';
import { Box, Grid, Stack, Table, Text } from '@chakra-ui/react';
import { comSinal, corDoValor, formatBRL, formatPercent } from '../../../lib/formatacao/numbers';
import { useCalculadoraRetorno } from './hooks/useCalculadoraRetorno';
import { NumberField } from '../../atoms/NumberField/NumberField';
import { SwitchField } from '../../atoms/SwitchField/SwitchField';
import { Kpi } from '../../molecules/Kpi/Kpi';
import { DataTable } from '../../atoms/DataTable/DataTable';
import { Explanation } from '../../molecules/Explanation/Explanation';
import { ExplanationItem } from '../../molecules/ExplanationItem/ExplanationItem';
import { SectionHeader } from '../../molecules/SectionHeader/SectionHeader';

const ReturnCalculator = () => {
  const {
    premio,
    setPremio,
    qtd,
    setQtd,
    strike,
    setStrike,
    garantiaManual,
    setGarantiaManual,
    preco,
    setPreco,
    recompra,
    setRecompra,
    dias,
    setDias,
    taxaBase,
    setTaxaBase,
    resultado,
    mostrarTrava,
    setMostrarTrava,
    travaCalculo,
  } = useCalculadoraRetorno();
  const TRACO = '-';
  const r = resultado;
  const trava = travaCalculo.resultadoTrava;
  const noVencimento = travaCalculo.noVencimento;
  const lucroMaximo = travaCalculo.lucroMaximo;

  return (
    <Stack gap={5}>
      <Box>
        <SectionHeader
          titulo="Calculadora de Retorno"
          icone={<LuPercent />}
          subtitulo="Retorno da PUT vendida com a Renda Plus: prêmio, garantia e juros"
          explicacao={
            <Explanation titulo="Calculadora de Retorno">
              <ExplanationItem icone={<LuCoins />}>
                <Stack gap={3}>
                  <Text>
                    Exemplo ilustrativo. Premissas: strike de R$ 30,00, prêmio de R$ 1,20, 100 opções, garantia de R$ 3.000,00 e 30 dias úteis até o
                    vencimento. Os exemplos não consideram custos nem impostos.
                  </Text>
                  <DataTable>
                    <Table.Header>
                      <Table.Row>
                        <Table.ColumnHeader>Cenário</Table.ColumnHeader>
                        <Table.ColumnHeader>Resultado</Table.ColumnHeader>
                        <Table.ColumnHeader>Retorno da operação</Table.ColumnHeader>
                        <Table.ColumnHeader>Anualizado (simples)</Table.ColumnHeader>
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      <Table.Row>
                        <Table.Cell>Ação em R$ 32,00 no vencimento (sem exercício)</Table.Cell>
                        <Table.Cell>R$ 120,00</Table.Cell>
                        <Table.Cell>4,00%</Table.Cell>
                        <Table.Cell>33,60%</Table.Cell>
                      </Table.Row>
                      <Table.Row>
                        <Table.Cell>Ação em R$ 28,00 no vencimento (exercido)</Table.Cell>
                        <Table.Cell>−R$ 80,00</Table.Cell>
                        <Table.Cell>−2,67%</Table.Cell>
                        <Table.Cell>−22,40%</Table.Cell>
                      </Table.Row>
                      <Table.Row>
                        <Table.Cell>Recompra a R$ 0,40 após 10 dias úteis</Table.Cell>
                        <Table.Cell>R$ 80,00</Table.Cell>
                        <Table.Cell>2,67%</Table.Cell>
                        <Table.Cell>67,20%</Table.Cell>
                      </Table.Row>
                    </Table.Body>
                  </DataTable>
                </Stack>
              </ExplanationItem>
              <ExplanationItem icone={<LuCalendarClock />}>
                <Stack gap={2}>
                  <Text>
                    (1) Sem exercício: resultado = (1,20 − 0,00) × 100 = R$ 120,00; retorno = 120 ÷ 3.000 = 4,00%; anualizado = 4,00% × 252 ÷ 30 =
                    33,60%.
                  </Text>
                  <Text>
                    (2) Exercido com preço de R$ 28,00: resultado = (1,20 − (30,00 − 28,00)) × 100 = −R$ 80,00; retorno = −2,67%; anualizado = −2,67%
                    × 252 ÷ 30 = −22,40%.
                  </Text>
                  <Text>
                    (3) Recompra a R$ 0,40 após 10 dias úteis: resultado = (1,20 − 0,40) × 100 = R$ 80,00; retorno = 2,67%; anualizado = 2,67% × 252 ÷
                    10 = 67,20%.
                  </Text>
                  <Text fontSize="xs" color="fg.muted">
                    Fonte: cálculo interno da tabela de operações, sem fonte externa. Quanto menor o prazo, maior o anualizado: use para comparar, não
                    como promessa.
                  </Text>
                </Stack>
              </ExplanationItem>
            </Explanation>
          }
        />
      </Box>

      <Grid
        templateColumns={{ base: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))', xl: 'repeat(4, minmax(0, 1fr))' }}
        gap={{ base: 3, md: 4 }}
        alignItems="end"
      >
        <NumberField label="Prêmio por opção" valor={premio} onMudar={setPremio} casas={2} moeda obrigatorio placeholder="R$ 0,00" />
        <NumberField label="Quantidade de opções" valor={qtd} onMudar={setQtd} casas={0} obrigatorio placeholder="ex.: 1.000" />
        <NumberField label="Strike" valor={strike} onMudar={setStrike} casas={2} moeda obrigatorio placeholder="R$ 0,00" />
        <NumberField
          label="Garantia"
          valor={garantiaManual}
          onMudar={setGarantiaManual}
          casas={2}
          moeda
          placeholder="strike × qtd"
          ajuda="Vazio: a garantia é o strike × quantidade."
        />
        <NumberField
          label="Preço da ação no vencimento"
          valor={preco}
          onMudar={setPreco}
          casas={2}
          moeda
          placeholder="sem exercício"
          ajuda="Vazio: a opção não é exercida. Preencha para calcular o resultado se a ação fechar nesse preço."
        />
        <NumberField
          label="Recompra por opção"
          valor={recompra}
          onMudar={setRecompra}
          casas={2}
          moeda
          placeholder="sem recompra"
          ajuda="Vazio: sem recompra. Preencha o preço pago para recomprar a opção antes do vencimento."
        />
        <NumberField
          label="Dias úteis até o vencimento"
          valor={dias}
          onMudar={setDias}
          casas={0}
          placeholder="ex.: 60"
          ajuda="Vem do vencimento escolhido no simulador, contando dias úteis a partir de hoje (base 252, como no simulador). Pode digitar outro valor. Vazio: sem dias, não há anualizado nem juros."
        />
        <NumberField
          label="Renda Plus (% a.a.)"
          valor={taxaBase}
          onMudar={setTaxaBase}
          casas={2}
          placeholder="ex.: 13,75"
          ajuda="Taxa de juros compartilhada: mudar aqui muda também a taxa do topo e das outras seções. Vazio: volta a seguir a Selic meta."
        />
      </Grid>

      <SwitchField marcado={mostrarTrava} onMudar={setMostrarTrava} label="Mostrar trava de proteção" nomeAcessivel="Mostrar trava de proteção" />

      {mostrarTrava && (
        <Stack gap={3}>
          {travaCalculo.compraDisponivel ? (
            <>
              <Text fontSize="sm" color="fg.muted">
                {travaCalculo.semPreco && travaCalculo.precoDoCenario !== null
                  ? `Sem preço no vencimento, os resultados são do cenário com a trava exercida: a ação no strike de proteção, ${formatBRL(travaCalculo.precoDoCenario)}. Preencha o preço para ver outro cenário. `
                  : 'Os resultados são do preço da ação no vencimento informado. '}
                A compra de proteção vem do simulador, com o mesmo vencimento e quantidade. A garantia que a corretora exige para a trava não é
                calculada aqui.
              </Text>
              <Grid templateColumns={{ base: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }} gap={3}>
                <Kpi
                  icone={<LuShield />}
                  label="Crédito líquido por opção"
                  valor={trava ? formatBRL(trava.creditoLiquido) : TRACO}
                  numero={trava ? trava.creditoLiquido : null}
                  formatar={formatBRL}
                  cor={corDoValor(trava?.creditoLiquido ?? null)}
                />
                <Kpi
                  icone={<LuLock />}
                  label="Perda máxima total"
                  valor={trava ? formatBRL(trava.perdaMaxima) : TRACO}
                  numero={trava ? trava.perdaMaxima : null}
                  formatar={formatBRL}
                  cor="perda.fg"
                />
                <Kpi
                  icone={<LuTarget />}
                  label="Breakeven da trava"
                  valor={trava ? formatBRL(trava.breakeven) : TRACO}
                  numero={trava ? trava.breakeven : null}
                  formatar={formatBRL}
                />
                <Kpi
                  icone={<LuCoins />}
                  label="Resultado sem a trava"
                  valor={noVencimento ? comSinal(noVencimento.pura, formatBRL(noVencimento.pura)) : TRACO}
                  numero={noVencimento ? noVencimento.pura : null}
                  formatar={(n) => comSinal(n, formatBRL(n))}
                  cor={corDoValor(noVencimento?.pura ?? null)}
                />
                <Kpi
                  icone={<LuTrendingUp />}
                  label="Lucro máximo com a trava"
                  valor={lucroMaximo !== null ? formatBRL(lucroMaximo) : TRACO}
                  numero={lucroMaximo}
                  formatar={formatBRL}
                  cor={corDoValor(lucroMaximo)}
                  destaque
                />
              </Grid>
            </>
          ) : (
            <Text fontSize="sm" color="fg.muted">
              Sem PUT vendida no simulador: a compra de proteção aparece quando o simulador estiver com uma PUT vendida.
            </Text>
          )}
        </Stack>
      )}

      <Grid templateColumns={{ base: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }} gap={3}>
        <Kpi
          icone={<LuLock />}
          label="Garantia usada"
          valor={r ? formatBRL(r.garantia) : TRACO}
          numero={r ? r.garantia : null}
          formatar={formatBRL}
        />
        <Kpi icone={<LuCoins />} label="PREMIO" valor={r ? formatBRL(r.resultado) : TRACO} numero={r ? r.resultado : null} formatar={formatBRL} />
        <Kpi
          icone={<LuPercent />}
          label="Retorno da operação"
          valor={r ? formatPercent(r.retorno) : TRACO}
          numero={r ? r.retorno : null}
          formatar={(n) => comSinal(n, formatPercent(n))}
          destaque
        />
        <Kpi
          icone={<LuCalendarClock />}
          label="Anualizado (simples)"
          valor={r && Number.isFinite(r.anual) ? formatPercent(r.anual) : TRACO}
          numero={r ? r.anual : null}
          formatar={formatPercent}
        />
        <Kpi
          icone={<LuLandmark />}
          label="RF"
          valor={r && Number.isFinite(r.juros) && r.juros !== 0 ? formatBRL(r.juros) : TRACO}
          numero={r && r.juros !== 0 ? r.juros : null}
          formatar={formatBRL}
        />
        <Kpi
          icone={<LuPlus />}
          label="Prêmio + RF"
          valor={r && Number.isFinite(r.juros) && r.juros !== 0 ? formatBRL(r.premioMaisJuros) : TRACO}
          numero={r && r.juros !== 0 ? r.premioMaisJuros : null}
          formatar={formatBRL}
        />
        <Box gridColumn="1 / -1">
          <Kpi
            icone={<LuTrendingUp />}
            label="Retorno total RF + PREMIO"
            valor={r && r.juros !== 0 ? formatPercent(r.total) : TRACO}
            numero={r && r.juros !== 0 ? r.total : null}
            formatar={(n) => comSinal(n, formatPercent(n))}
            destaque
          />
        </Box>
      </Grid>
    </Stack>
  );
};

export { ReturnCalculator };
