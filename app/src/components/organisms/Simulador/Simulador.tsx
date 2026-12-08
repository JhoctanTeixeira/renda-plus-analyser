import { useMemo, useState } from 'react';
import { Button, Heading, Stack, Text } from '@chakra-ui/react';
import { buscarHistorico } from '../../../lib/brapi';
import { brl, numero } from '../../../lib/numeros';
import { usePersistido } from '../../../lib/usePersistido';
import {
  CURVAS_PADRAO, PERNAS_PADRAO, strikeEfetivo, strikesDoAtivo,
  parametrosSimulador, type CurvaSalva, type EstadoSimulador, type ModoSimulador, type PernaSalva,
} from '../../../lib/simulador';
import { Explica } from '../../molecules/Explica/Explica';
import { Segmentado } from '../../molecules/Segmentado/Segmentado';
import { SimuladorPosicao } from '../SimuladorPosicao/SimuladorPosicao';
import { SimuladorCurvas } from '../SimuladorCurvas/SimuladorCurvas';
import { SimuladorBasket } from '../SimuladorBasket/SimuladorBasket';
import { Superficie3d } from '../Superficie3d/Superficie3d';

const ESTADO_INICIAL: EstadoSimulador = {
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

type Visao = '2d' | '3d' | 'basket';

// Simulador de opções: posição (2D), superfície 3D e cesta de pernas. Os valores de posição não são restaurados ao abrir.
const Simulador = () => {
  const [visao, setVisao] = useState<Visao>('2d');
  const [estado, setEstado] = useState<EstadoSimulador>(ESTADO_INICIAL);
  const [modo, setModo] = useState<ModoSimulador>('datas');
  const [curvas, setCurvas] = usePersistido<CurvaSalva[]>('simulador-curvas-v1', CURVAS_PADRAO);
  const [pernas, setPernas] = usePersistido<PernaSalva[]>('simulador-basket-v1', PERNAS_PADRAO);
  const [status, setStatus] = useState('');
  const [titulo, setTitulo] = useState('Simulador de opções');

  const atualizar = (parcial: Partial<EstadoSimulador>) => setEstado((e) => ({ ...e, ...parcial }));

  const S = Number(estado.cotacao) || 40;
  const strikeAtual = strikeEfetivo(strikesDoAtivo(estado.ativo, S), estado.strike, S);
  const vazio = estado.cotacao.trim() === '' || estado.qtd.trim() === '' || estado.entrada.trim() === '';
  const p = useMemo(() => (vazio ? null : parametrosSimulador({ ...estado, strike: strikeAtual })), [estado, strikeAtual, vazio]);

  // Busca o último fechamento do ativo digitado
  const buscarAtivo = async () => {
    const ticker = estado.ativo.trim().toUpperCase();
    if (!ticker) {
      setStatus('Informe um ticker.');
      return;
    }
    setStatus('Buscando ' + ticker + '...');
    try {
      const precos = await buscarHistorico(ticker, '5d');
      const ordenados = precos.slice().sort((a, b) => a.date - b.date);
      const ultimo = ordenados[ordenados.length - 1].close;
      const anterior = ordenados.length > 1 ? ordenados[ordenados.length - 2].close : null;
      const variacao = anterior ? (ultimo / anterior - 1) * 100 : null;
      atualizar({ ativo: ticker, cotacao: ultimo.toFixed(2) });
      setTitulo(
        `Simulador de opções · ${ticker} · ${brl(ultimo)}` +
          (variacao !== null ? ` (${variacao > 0 ? '+' : ''}${numero(variacao, 2)}%)` : ''),
      );
      setStatus('');
    } catch (e) {
      setStatus('Erro: ' + (e instanceof Error ? e.message : String(e)));
    }
  };

  return (
    <Stack gap={5}>
      <Heading size="lg">{titulo}</Heading>
      <Explica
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
      </Explica>

      <Segmentado
        rotulo="Visão do simulador"
        valor={visao}
        onChange={setVisao}
        opcoes={[
          { valor: '2d', rotulo: '2D' },
          { valor: '3d', rotulo: '3D' },
          { valor: 'basket', rotulo: 'Basket' },
        ]}
      />

      {visao === '2d' && (
        <>
          <SimuladorPosicao
            estado={{ ...estado, strike: strikeAtual }}
            onChange={atualizar}
            p={p}
            status={status}
            onBuscar={() => void buscarAtivo()}
          />
          {p && <SimuladorCurvas p={p} modo={modo} onModo={setModo} curvas={curvas} onCurvas={setCurvas} />}
        </>
      )}
      {visao === '3d' && (p ? <Superficie3d p={p} /> : <Text color="fg.muted">Preencha cotação, quantidade e preço de entrada para ver a superfície.</Text>)}
      {visao === 'basket' && (p ? <SimuladorBasket p={p} pernas={pernas} onPernas={setPernas} /> : <Text color="fg.muted">Preencha a cotação do ativo para ver a cesta.</Text>)}

      <Button size="xs" variant="ghost" alignSelf="flex-start" onClick={() => setEstado(ESTADO_INICIAL)}>
        Limpar campos
      </Button>
    </Stack>
  );
};

export { Simulador };
