import { useMemo, useState } from 'react';
import { Box, Grid, Heading, Stack, Text } from '@chakra-ui/react';
import { calcular } from '../../../lib/calculadora';
import { brl, parseBR, pct } from '../../../lib/numeros';
import { CampoTexto } from '../../atoms/CampoTexto/CampoTexto';
import { Kpi } from '../../molecules/Kpi/Kpi';

const numeroOuNaN = (valor: string): number => (valor.trim() === '' ? NaN : Number(valor));

const formatarAoSair = (valor: string): string => {
  const n = parseBR(valor);
  return Number.isFinite(n) ? brl(n) : valor;
};

const CalculadoraRetorno = () => {
  const [premio, setPremio] = useState('');
  const [qtd, setQtd] = useState('');
  const [strike, setStrike] = useState('');
  const [preco, setPreco] = useState('');
  const [recompra, setRecompra] = useState('');
  const [dias, setDias] = useState('');
  const [taxa, setTaxa] = useState('');

  const { resultado, valido } = useMemo(() => {
    const p = parseBR(premio);
    const q = numeroOuNaN(qtd);
    const k = parseBR(strike);
    const rc = parseBR(recompra);
    const valido =
      Number.isFinite(p) && Number.isFinite(q) && q > 0 && Number.isFinite(k) && k > 0 &&
      (recompra.trim() === '' || Number.isFinite(rc));
    if (!valido) return { resultado: null, valido: false };
    const t = taxa.trim() === '' ? NaN : parseBR(taxa) / 100;
    return {
      valido: true,
      resultado: calcular({
        premio: p,
        qtd: q,
        strike: k,
        preco: parseBR(preco),
        recompra: recompra.trim() === '' ? NaN : rc,
        dias: numeroOuNaN(dias),
        taxa: t,
      }),
    };
  }, [premio, qtd, strike, preco, recompra, dias, taxa]);

  const traco = '-';
  const r = resultado;

  return (
    <Stack gap={6}>
      <Box>
        <Heading size="lg">Calculadora de retorno da PUT vendida</Heading>
        <Text fontSize="sm" color="fg.muted">* Campos obrigatórios para calcular o resultado.</Text>
      </Box>

      <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)' }} gap={4}>
        <CampoTexto rotulo="Prêmio por opção (R$)" valor={premio} onChange={setPremio} onBlur={() => setPremio(formatarAoSair(premio))} obrigatorio placeholder="R$ 0,00" />
        <CampoTexto rotulo="Quantidade de opções" valor={qtd} onChange={setQtd} obrigatorio modo="numeric" />
        <CampoTexto rotulo="Strike (R$)" valor={strike} onChange={setStrike} onBlur={() => setStrike(formatarAoSair(strike))} obrigatorio placeholder="R$ 0,00" />
        <CampoTexto rotulo="Preço da ação no vencimento (R$)" valor={preco} onChange={setPreco} onBlur={() => setPreco(formatarAoSair(preco))} placeholder="vazio = sem exercício" />
        <CampoTexto rotulo="Recompra por opção (R$, opcional)" valor={recompra} onChange={setRecompra} onBlur={() => setRecompra(formatarAoSair(recompra))} placeholder="vazio = sem recompra" />
        <CampoTexto rotulo="Dias corridos até o vencimento" valor={dias} onChange={setDias} modo="numeric" />
        <CampoTexto rotulo="Renda Plus (% a.a.)" valor={taxa} onChange={setTaxa} placeholder="ex.: 14,5" />
      </Grid>

      {!valido && (
        <Text color="fg.error">Preencha prêmio, quantidade e strike com valores válidos. Quantidade e strike devem ser maiores que zero.</Text>
      )}

      <Grid templateColumns={{ base: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }} gap={3}>
        <Kpi rotulo="Garantia usada" valor={r ? brl(r.garantia) : traco} />
        <Kpi rotulo="Prêmio total" valor={r ? brl(r.premioTotal) : traco} />
        <Kpi rotulo="Resultado" valor={r ? brl(r.resultado) : traco} />
        <Kpi rotulo="Retorno da operação" valor={r ? pct(r.retorno) : traco} destaque />
        <Kpi rotulo="Anualizado (simples)" valor={r && Number.isFinite(r.anual) ? pct(r.anual) : traco} />
        <Kpi rotulo="Retorno máximo (prêmio ÷ garantia)" valor={r ? pct(r.maximo) : traco} />
        <Kpi rotulo="Juros da garantia (Renda Plus)" valor={r && Number.isFinite(r.juros) && r.juros !== 0 ? brl(r.juros) : traco} />
        <Kpi rotulo="Retorno total (com juros)" valor={r && r.juros !== 0 ? pct(r.total) : traco} destaque />
      </Grid>

      <Text fontSize="sm" color="fg.muted">
        Retorno da operação = resultado ÷ garantia × 100. Garantia = strike × quantidade. Juros = garantia × ((1 + taxa)^(dias ÷ 365) − 1).
        Sem dias, não há anualizado nem juros.
      </Text>
    </Stack>
  );
};

export { CalculadoraRetorno };
