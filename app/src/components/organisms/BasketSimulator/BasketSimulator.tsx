import { Box, Button, Flex, Grid, IconButton, Stack, Text } from '@chakra-ui/react';
import { LuPlus, LuTrash2, LuSigma } from 'react-icons/lu';
import { formatBRL, formatNumber, corDoValor } from '../../../lib/numbers';
import { position } from '../../../lib/position';
import { opcoesVencimento, type SavedLeg } from '../../../lib/simulator';
import { acharOpcao, estadoDaOpcao, mesDoVencimento, type OpcaoImportada } from '../../../lib/planilhaOpcoes';
import { useMercado } from '../../../lib/useMercado';
import { parseBR } from '../../../lib/numbers';
import { paramsPerna, type PricingParams, type ParamsPerna } from '../../../lib/simulator';
import { LineChart } from '../../molecules/LineChart/LineChart';
import { Kpi } from '../../molecules/Kpi/Kpi';
import { Collapsible } from '../../molecules/Collapsible/Collapsible';
import { NumberField } from '../../atoms/NumberField/NumberField';
import { Select } from '../../atoms/Select/Select';

type Props = {
  p: PricingParams;
  pernas: SavedLeg[];
  onPernas: (pernas: SavedLeg[]) => void;
};

const PERNA_NOVA: SavedLeg = { cv: 'venda', qtd: '200', tipo: 'put', venc: '19/02/2027', strike: '37,48', entrada: '0,75', vol: '' };

// Várias pernas somadas num único resultado, com gráfico de hoje e no vencimento de cada perna
// Volatilidade da mesma opção na planilha importada, quando a perna corresponde a uma opção importada
// Índice da opção importada que corresponde à perna, para mostrar a escolha no seletor
const indiceDaOpcao = (g: SavedLeg, opcoes: OpcaoImportada[]): number =>
  opcoes.findIndex((o) => acharOpcao([o], { tipo: g.tipo, strike: parseBR(g.strike), venc: g.venc }) !== null);

// Campos da perna preenchidos a partir da opção importada escolhida; a quantidade e o lado continuam com o usuário
const pernaDaOpcao = (g: SavedLeg, o: OpcaoImportada): SavedLeg => {
  const campos = estadoDaOpcao(o);
  return {
    ...g,
    tipo: o.tipo,
    strike: formatNumber(o.strike, 2),
    venc: campos.venc ?? g.venc,
    entrada: campos.entrada ?? '',
    vol: campos.vol ?? '',
  };
};

const volDaPlanilha = (g: SavedLeg, opcoes: OpcaoImportada[]): number | null =>
  acharOpcao(opcoes, { tipo: g.tipo, strike: parseBR(g.strike), venc: g.venc })?.volImplicita ?? null;

const BasketSimulator = ({ p, pernas, onPernas }: Props) => {
  const { opcoes } = useMercado();
  const params: ParamsPerna[] = pernas.map((g) => paramsPerna(g, p.S, p.r, volDaPlanilha(g, opcoes)));
  const plHoje = params.map((pp) => position({ tipo: pp.tipo, signed: pp.signed, K: pp.K, qtd: pp.qtd, entrada: pp.entrada, r: pp.r }, p.S, pp.vol, pp.du).pl);
  const total = plHoje.reduce((s, v) => s + v, 0);

  const alterar = (i: number, parcial: Partial<SavedLeg>) =>
    onPernas(pernas.map((g, idx) => (idx === i ? { ...g, ...parcial } : g)));

  // Gráfico: soma das pernas hoje e no vencimento de cada uma
  const somaEm = (dias: (pp: ParamsPerna) => number) => (S: number) =>
    params.reduce((s, pp) => s + position({ tipo: pp.tipo, signed: pp.signed, K: pp.K, qtd: pp.qtd, entrada: pp.entrada, r: pp.r }, S, pp.vol, dias(pp)).pl, 0);
  const curvasHoje = { cor: '#0072B2', nome: 'Hoje', pontos: [] as { S: number; v: number }[] };
  const curvasVenc = { cor: '#009E73', nome: 'No vencimento de cada opção', pontos: [] as { S: number; v: number }[] };
  const minS = p.S * 0.6;
  const maxS = p.S * 1.4;
  for (let i = 0; i <= 80; i++) {
    const S = minS + ((maxS - minS) * i) / 80;
    curvasHoje.pontos.push({ S, v: somaEm((pp) => pp.du)(S) });
    curvasVenc.pontos.push({ S, v: somaEm(() => 0)(S) });
  }

  return (
    <Stack gap={4}>
      <Flex gap={3} wrap="wrap" align="center" justify="space-between">
        <Text fontSize="sm" color="fg.muted">Cada opção tem seus próprios valores. O total soma todas.</Text>
        <Button colorPalette="pastelGreen" size="sm" variant="outline" w={{ base: '100%', sm: 'auto' }} onClick={() => onPernas([...pernas, PERNA_NOVA])}>
          <LuPlus /> Adicionar opção
        </Button>
      </Flex>

      {pernas.length === 0 ? (
        <Text fontSize="sm" color="fg.muted">Adicione ao menos uma opção.</Text>
      ) : (
        <Stack gap={3}>
          {pernas.map((g, i) => (
            <Collapsible
              key={i}
              acao={
                <IconButton size="xs" variant="ghost" colorPalette="red" aria-label={`Remover opção ${i + 1}`} title={`Remover opção ${i + 1}`} onClick={() => onPernas(pernas.filter((_, idx) => idx !== i))}>
                  <LuTrash2 />
                </IconButton>
              }
              titulo={
                <Flex as="span" justify="space-between" align="center" gap={3} w="100%">
                  <span>{`Opção ${i + 1}`}</span>
                  <Text as="span" fontWeight="semibold" color={corDoValor(plHoje[i])}>{formatBRL(plHoje[i])}</Text>
                </Flex>
              }
            >
              <Box mb={3}>
                {opcoes.length === 0 ? (
                  <Text fontSize="sm" color="fg.muted">Importe a planilha de opções na barra do topo para escolher uma opção aqui.</Text>
                ) : (
                  <Select
                    rotulo="Opção importada"
                    mostrarRotulo
                    largura="100%"
                    value={indiceDaOpcao(g, opcoes) === -1 ? 'manual' : String(indiceDaOpcao(g, opcoes))}
                    onChange={(v) => {
                      if (v === 'manual') return;
                      onPernas(pernas.map((leg, idx) => (idx === i ? pernaDaOpcao(leg, opcoes[Number(v)]) : leg)));
                    }}
                    opcoes={[
                      { valor: 'manual', rotulo: 'Digitar manualmente' },
                      ...opcoes.map((o, idx) => ({ valor: String(idx), rotulo: `${o.ticker} · ${o.tipo.toUpperCase()} · strike ${formatNumber(o.strike, 2)} · ${mesDoVencimento(o.mes) ?? 'sem vencimento'}` })),
                    ]}
                  />
                )}
              </Box>
              <Grid templateColumns={{ base: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' }} gap={3} alignItems="end">
                <Select rotulo="C/V" mostrarRotulo largura="100%" value={g.cv} onChange={(v) => alterar(i, { cv: v as SavedLeg['cv'] })}
                  opcoes={[{ valor: 'venda', rotulo: 'Venda' }, { valor: 'compra', rotulo: 'Compra' }]} />
                <NumberField rotulo="Quantidade" casas={0} valor={g.qtd} onMudar={(qtd) => alterar(i, { qtd })} placeholder="ex.: 1.000" />
                {indiceDaOpcao(g, opcoes) === -1 && (<>
                  <Select rotulo="Tipo" mostrarRotulo largura="100%" value={g.tipo} onChange={(v) => alterar(i, { tipo: v as SavedLeg['tipo'] })}
                    opcoes={[{ valor: 'put', rotulo: 'PUT' }, { valor: 'call', rotulo: 'CALL' }]} />
                  <Select rotulo="Vencimento" mostrarRotulo largura="100%" value={g.venc} onChange={(v) => alterar(i, { venc: v })}
                    opcoes={opcoesVencimento()} />
                  <NumberField rotulo="Strike" casas={2} valor={g.strike} onMudar={(strike) => alterar(i, { strike })} />
                </>)}
                <NumberField rotulo="Preço de entrada" casas={2} moeda valor={g.entrada} onMudar={(entrada) => alterar(i, { entrada })} />
                <NumberField rotulo="Volatilidade (%)" casas={1} valor={g.vol} onMudar={(vol) => alterar(i, { vol })} placeholder="implícita" />
              </Grid>
            </Collapsible>
          ))}
          <Kpi icone={<LuSigma />} rotulo="Total hoje (todas as opções)" valor={formatBRL(total)} destaque cor={corDoValor(total)} />
        </Stack>
      )}

      {pernas.length > 0 && <LineChart curvas={[curvasHoje, curvasVenc]} minS={minS} maxS={maxS} precoAtual={p.S} />}
    </Stack>
  );
};

export { BasketSimulator };
