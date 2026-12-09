import { Box, Button, Flex, Grid, Stack, Text } from '@chakra-ui/react';
import { LuPlus, LuTrash2 } from 'react-icons/lu';
import { formatBRL, corDoValor } from '../../../lib/numbers';
import { position } from '../../../lib/position';
import { EXPIRATIONS, type SavedLeg } from '../../../lib/simulator';
import { paramsPerna, type PricingParams, type ParamsPerna } from '../../../lib/simulator';
import { LineChart } from '../../molecules/LineChart/LineChart';
import { Kpi } from '../../molecules/Kpi/Kpi';
import { NumberField } from '../../atoms/NumberField/NumberField';
import { Select } from '../../atoms/Select/Select';

type Props = {
  p: PricingParams;
  pernas: SavedLeg[];
  onPernas: (pernas: SavedLeg[]) => void;
};

const PERNA_NOVA: SavedLeg = { cv: 'venda', qtd: '200', tipo: 'put', venc: '19/02/2027', strike: '37,48', entrada: '0,75', vol: '' };

// Várias pernas somadas num único resultado, com gráfico de hoje e no vencimento de cada perna
const BasketSimulator = ({ p, pernas, onPernas }: Props) => {
  const params: ParamsPerna[] = pernas.map((g) => paramsPerna(g, p.S, p.r));
  const plHoje = params.map((pp) => position({ tipo: pp.tipo, signed: pp.signed, K: pp.K, qtd: pp.qtd, entrada: pp.entrada, r: pp.r }, p.S, pp.vol, pp.du).pl);
  const total = plHoje.reduce((s, v) => s + v, 0);

  const alterar = (i: number, parcial: Partial<SavedLeg>) =>
    onPernas(pernas.map((g, idx) => (idx === i ? { ...g, ...parcial } : g)));

  // Gráfico: soma das pernas hoje e no vencimento de cada uma
  const somaEm = (dias: (pp: ParamsPerna) => number) => (S: number) =>
    params.reduce((s, pp) => s + position({ tipo: pp.tipo, signed: pp.signed, K: pp.K, qtd: pp.qtd, entrada: pp.entrada, r: pp.r }, S, pp.vol, dias(pp)).pl, 0);
  const curvasHoje = { cor: '#2962ff', nome: 'Hoje', pontos: [] as { S: number; v: number }[] };
  const curvasVenc = { cor: '#089981', nome: 'No vencimento de cada perna', pontos: [] as { S: number; v: number }[] };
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
        <Text fontSize="sm" color="fg.muted">Cada perna tem seus próprios valores. O total soma todas.</Text>
        <Button colorPalette="pastelGreen" size="sm" variant="outline" onClick={() => onPernas([...pernas, PERNA_NOVA])}>
          <LuPlus /> Adicionar perna
        </Button>
      </Flex>

      {pernas.length === 0 ? (
        <Text fontSize="sm" color="fg.muted">Adicione ao menos uma perna.</Text>
      ) : (
        <Stack gap={3}>
          {pernas.map((g, i) => (
            <Box key={i} borderWidth="1px" rounded="md" p={3}>
              <Flex justify="space-between" align="center" mb={3} gap={3}>
                <Text fontWeight="semibold">Perna {i + 1}</Text>
                <Flex gap={3} align="center">
                  <Text fontWeight="semibold" color={corDoValor(plHoje[i])}>{formatBRL(plHoje[i])}</Text>
                  <Button size="xs" variant="ghost" colorPalette="red" aria-label={`Remover perna ${i + 1}`} onClick={() => onPernas(pernas.filter((_, idx) => idx !== i))}>
                    <LuTrash2 />
                  </Button>
                </Flex>
              </Flex>
              <Grid templateColumns={{ base: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' }} gap={3} alignItems="end">
                <Select rotulo="C/V" mostrarRotulo largura="100%" value={g.cv} onChange={(v) => alterar(i, { cv: v as SavedLeg['cv'] })}>
                  <option value="venda">Venda</option>
                  <option value="compra">Compra</option>
                </Select>
                <NumberField rotulo="Quantidade" casas={0} valor={g.qtd} onMudar={(qtd) => alterar(i, { qtd })} placeholder="ex.: 1.000" />
                <Select rotulo="Tipo" mostrarRotulo largura="100%" value={g.tipo} onChange={(v) => alterar(i, { tipo: v as SavedLeg['tipo'] })}>
                  <option value="put">PUT</option>
                  <option value="call">CALL</option>
                </Select>
                <Select rotulo="Vencimento" mostrarRotulo largura="100%" value={g.venc} onChange={(v) => alterar(i, { venc: v })}>
                  {EXPIRATIONS.map(([d, du]) => (
                    <option key={d} value={d}>{d} · {du} d.u.</option>
                  ))}
                </Select>
                <NumberField rotulo="Strike" casas={2} valor={g.strike} onMudar={(strike) => alterar(i, { strike })} />
                <NumberField rotulo="Preço de entrada" casas={2} moeda valor={g.entrada} onMudar={(entrada) => alterar(i, { entrada })} />
                <NumberField rotulo="Volatilidade (%)" casas={1} valor={g.vol} onMudar={(vol) => alterar(i, { vol })} placeholder="implícita" />
              </Grid>
            </Box>
          ))}
          <Kpi rotulo="Total hoje (todas as pernas)" valor={formatBRL(total)} destaque cor={corDoValor(total)} />
        </Stack>
      )}

      {pernas.length > 0 && <LineChart curvas={[curvasHoje, curvasVenc]} minS={minS} maxS={maxS} precoAtual={p.S} />}
    </Stack>
  );
};

export { BasketSimulator };
