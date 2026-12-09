import { useMemo, useState } from 'react';
import { Button, Flex, Heading, Stack, Text } from '@chakra-ui/react';
import { fetchHistory } from '../../../lib/brapi';
import { formatBRL, formatNumber, parseBR } from '../../../lib/numbers';
import { summarizeQuote } from '../../../lib/quote';
import { usePersistido } from '../../../lib/usePersistido';
import {
  DEFAULT_CURVES, DEFAULT_LEGS, effectiveStrike, strikesForAsset,
  simulatorParams, type SavedCurve, type SimulatorState, type SimulatorMode, type SavedLeg,
} from '../../../lib/simulator';
import { Explanation } from '../../molecules/Explanation/Explanation';
import { SegmentedControl } from '../../molecules/SegmentedControl/SegmentedControl';
import { PositionSimulator } from '../PositionSimulator/PositionSimulator';
import { CurvesSimulator } from '../CurvesSimulator/CurvesSimulator';
import { BasketSimulator } from '../BasketSimulator/BasketSimulator';
import { Surface3D } from '../Surface3D/Surface3D';

const INITIAL_STATE: SimulatorState = {
  ativo: 'PETR4',
  cotacao: '',
  juros: '',
  lado: 'venda',
  tipo: 'put',
  venc: '19/02/2027',
  strike: 37.48,
  qtd: '',
  entrada: '',
};

type View = '2d' | '3d' | 'basket';

// Simulador de opções: posição (2D), superfície 3D e cesta de pernas. Os valores de posição não são restaurados ao abrir.
const Simulator = () => {
  const [visao, setVisao] = useState<View>('2d');
  const [estado, setEstado] = useState<SimulatorState>(INITIAL_STATE);
  const [modo, setModo] = useState<SimulatorMode>('datas');
  const [curvas, setCurvas] = usePersistido<SavedCurve[]>('simulador-curvas-v1', DEFAULT_CURVES);
  const [pernas, setPernas] = usePersistido<SavedLeg[]>('simulador-basket-v1', DEFAULT_LEGS);
  const [status, setStatus] = useState('');
  const [titulo, setTitulo] = useState('Simulador de opções');

  const atualizar = (parcial: Partial<SimulatorState>) => setEstado((e) => ({ ...e, ...parcial }));

  const S = parseBR(estado.cotacao) || 40;
  const strikeAtual = effectiveStrike(strikesForAsset(estado.ativo, S), estado.strike, S);
  const vazio = estado.cotacao.trim() === '' || estado.qtd.trim() === '' || estado.entrada.trim() === '';
  const p = useMemo(() => (vazio ? null : simulatorParams({ ...estado, strike: strikeAtual })), [estado, strikeAtual, vazio]);

  // Busca o último fechamento do ativo digitado
  const buscarAtivo = async () => {
    const ticker = estado.ativo.trim().toUpperCase();
    if (!ticker) {
      setStatus('Informe um ticker.');
      return;
    }
    setStatus('Buscando ' + ticker + '...');
    try {
      const { last, changePercent } = summarizeQuote(await fetchHistory(ticker, '5d'));
      atualizar({ ativo: ticker, cotacao: last.toFixed(2) });
      setTitulo(
        `Simulador de opções · ${ticker} · ${formatBRL(last)}` +
          (changePercent !== null ? ` (${changePercent > 0 ? '+' : ''}${formatNumber(changePercent, 2)}%)` : ''),
      );
      setStatus('');
    } catch (e) {
      setStatus('Erro: ' + (e instanceof Error ? e.message : String(e)));
    }
  };

  return (
    <Stack gap={5}>
      <Heading size="lg">{titulo}</Heading>

      <Explanation
        fontes={[
          { rotulo: 'Serasa (modelo Black-Scholes)', url: 'https://www.serasa.com.br/blog/modelo-black-scholes/' },
          { rotulo: 'B3 (Manual de apreçamento: prazo em dias úteis / 252)', url: 'https://www.b3.com.br/data/files/2C/81/C4/29/8842B9105B12E5A9AC094EA8/Manual%20de%20Aprecamento%20-%20Opcoes%20v24.pdf' },
          { rotulo: 'brapi (gregas e volatilidade implícita)', url: 'https://brapi.dev/docs/opcoes/analytics.mdx' },
          { rotulo: 'EBC (gregas das opções)', url: 'https://www.ebc.com/pt/forex/explicacao-das-matrizes-gregas-das-opcoes-delta-gama-theta-vega-e-rho' },
          { rotulo: 'Serasa (volatilidade implícita)', url: 'https://www.serasa.com.br/blog/volatilidade-implicita/' },
          { rotulo: 'Plotly (superfície 3D)', url: 'https://plotly.com/javascript/3d-surface-plots/' },
        ]}
      >
        <Text mb={2}>
          O simulador estima o preço teórico de uma opção com o modelo Black-Scholes, que usa preço do ativo, strike, prazo, juros e volatilidade.
          A volatilidade é a implícita no prêmio de entrada. O prazo é contado em dias úteis divididos por 252.
        </Text>
        <Text>
          Delta mede a variação do preço da opção para R$ 1 no ativo. Gama mede a variação do Delta. Theta mede a perda de valor com a passagem do
          tempo. Vega mede a sensibilidade à volatilidade, por 1 ponto percentual. O modelo trata a opção como europeia, então o preço pode diferir da
          corretora.
        </Text>
      </Explanation>

      <Flex gap={3} wrap="wrap" align="flex-end" justify="space-between">
        <SegmentedControl
          rotulo="Visão do simulador"
          valor={visao}
          onChange={setVisao}
          opcoes={[
            { valor: '2d', rotulo: '2D' },
            { valor: '3d', rotulo: '3D' },
            { valor: 'basket', rotulo: 'Basket' },
          ]}
        />
        <Button colorPalette="pastelGreen" size="sm" variant="outline" onClick={() => setEstado(INITIAL_STATE)}>
          Limpar campos
        </Button>
      </Flex>

      {visao === '2d' && (
        <>
          <PositionSimulator
            estado={{ ...estado, strike: strikeAtual }}
            onChange={atualizar}
            p={p}
            status={status}
            onBuscar={() => void buscarAtivo()}
          />
          {p && <CurvesSimulator p={p} modo={modo} onModo={setModo} curvas={curvas} onCurvas={setCurvas} />}
        </>
      )}
      {visao === '3d' && (p ? <Surface3D p={p} /> : <Text color="fg.muted">Preencha cotação, quantidade e preço de entrada para ver a superfície.</Text>)}
      {visao === 'basket' && (p ? <BasketSimulator p={p} pernas={pernas} onPernas={setPernas} /> : <Text color="fg.muted">Preencha a cotação do ativo para ver a cesta.</Text>)}

    </Stack>
  );
};

export { Simulator };
