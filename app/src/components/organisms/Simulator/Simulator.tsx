import { useContext, useEffect, useEffectEvent, useMemo, useState } from 'react';
import { Button, Flex, Stack, Text } from '@chakra-ui/react';
import { LuBox, LuChartLine, LuEraser, LuLayers, LuCalculator } from 'react-icons/lu';
import { useQueryClient } from '@tanstack/react-query';
import { buscarCotacao } from '../../../lib/consultasBrapi';
import { ImportedOptionsTable } from '../ImportedOptionsTable/ImportedOptionsTable';
import { formatNumber, parseBR } from '../../../lib/numbers';
import { toQuote, type Cotacao } from '../../../lib/quote';
import { usePersistido } from '../../../lib/usePersistido';
import {
  DEFAULT_CURVES, DEFAULT_LEGS, TAXA_JUROS_REFERENCIA, effectiveStrike, strikeSugerido, strikesForAsset,
  simulatorParams, type SavedCurve, type SimulatorState, type SimulatorMode, type SavedLeg,
} from '../../../lib/simulator';
import {
  acharOpcao, estadoDaOpcao, mensagemDaOpcao, type OpcaoImportada,
} from '../../../lib/planilhaOpcoes';
import { cotacaoDaOpcao } from '../../../lib/cotacaoOpcao';
import { Explanation } from '../../molecules/Explanation/Explanation';
import { SegmentedControl } from '../../molecules/SegmentedControl/SegmentedControl';
import { PositionSimulator } from '../PositionSimulator/PositionSimulator';
import { CurvesSimulator } from '../CurvesSimulator/CurvesSimulator';
import { BasketSimulator } from '../BasketSimulator/BasketSimulator';
import { Surface3D } from '../Surface3D/Surface3D';
import { OptionsImport } from '../OptionsImport/OptionsImport';
import { SectionHeader } from '../../molecules/SectionHeader/SectionHeader';
import { QuoteHeader } from '../../molecules/QuoteHeader/QuoteHeader';
import { ContextoValoresSimulacao, VALORES_VAZIOS } from '../../../lib/valoresSimulacao';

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
  vol: '',
};

type View = '2d' | '3d' | 'basket';

// Simulador de opções: posição (2D), superfície 3D e cesta de pernas. Os valores de posição não são restaurados ao abrir.
const Simulator = () => {
  const [visao, setVisao] = useState<View>('2d');
  const [estado, setEstado] = useState<SimulatorState>(INITIAL_STATE);
  const [modo, setModo] = useState<SimulatorMode>('datas');
  const [curvas, setCurvas] = usePersistido<SavedCurve[]>('simulador-curvas-v1', DEFAULT_CURVES);
  const [pernas, setPernas] = usePersistido<SavedLeg[]>('simulador-basket-v1', DEFAULT_LEGS);
  // A planilha importada fica só nesta sessão do navegador: some ao fechar a aba
  const [opcoes, setOpcoes] = usePersistido<OpcaoImportada[]>('simulador-opcoes-v1', [], sessionStorage);
  const [status, setStatus] = useState('');
  const [cotacaoAtual, setCotacaoAtual] = useState<Cotacao | null>(null);

  const atualizar = (parcial: Partial<SimulatorState>) => setEstado((e) => ({ ...e, ...parcial }));

  // Ticker válido (ex.: PETR4, BOVA11) é consultado ao abrir a página e ao sair do campo Ativo
  const TICKER_VALIDO = /^[A-Za-z]{4}\d{1,2}$/;

  const S = parseBR(estado.cotacao) || 40;
  const strikesImportados = useMemo(() => opcoes.map((opcao) => opcao.strike), [opcoes]);
  const lista = useMemo(() => strikesForAsset(estado.ativo, S, strikesImportados), [estado.ativo, S, strikesImportados]);
  const strikeAtual = effectiveStrike(lista, estado.strike, S);
  // Quando a cotação chega, o strike vai para o mais próximo de R$ 2,00 abaixo dela
  const strikeParaCotacao = (ativo: string, cotacaoTexto: string): number => {
    const cotacaoNumerica = parseBR(cotacaoTexto) || 40;
    return strikeSugerido(strikesForAsset(ativo, cotacaoNumerica, strikesImportados), cotacaoNumerica);
  };
  const opcaoSelecionada = useMemo(
    () => acharOpcao(opcoes, { tipo: estado.tipo, strike: strikeAtual, venc: estado.venc }),
    [opcoes, estado.tipo, estado.venc, strikeAtual],
  );
  // Preço de entrada digitado tem prioridade; vazio, usa o prêmio da opção da planilha
  const entradaEfetiva = estado.entrada.trim() !== '' ? estado.entrada : opcaoSelecionada?.premio != null ? formatNumber(opcaoSelecionada.premio, 2) : '';
  const temEntrada = entradaEfetiva !== '';
  const vazio = estado.cotacao.trim() === '' || estado.qtd.trim() === '';
  const p = useMemo(
    () => (vazio ? null : simulatorParams({ ...estado, entrada: entradaEfetiva, strike: strikeAtual })),
    [estado, entradaEfetiva, strikeAtual, vazio],
  );
  // Prêmio, quantidade e strike vão para a calculadora de retorno como ponto de partida
  const { publicar } = useContext(ContextoValoresSimulacao);
  useEffect(() => {
    const ativo = estado.ativo.trim().toUpperCase();
    publicar(vazio ? { ...VALORES_VAZIOS, ativo } : { ativo, premio: entradaEfetiva, qtd: estado.qtd, strike: formatNumber(strikeAtual, 2) });
  }, [publicar, vazio, entradaEfetiva, estado.qtd, estado.ativo, strikeAtual]);
  const cotacao = useMemo(() => (p ? cotacaoDaOpcao(p, opcaoSelecionada) : null), [p, opcaoSelecionada]);

  // Trocar strike ou vencimento traz prêmio e volatilidade da opção correspondente na planilha.
  // A cotação só é preenchida se estiver vazia, para não sobrescrever uma cotação atual buscada na brapi.
  const alterarPosicao = (parcial: Partial<SimulatorState>) => {
    if (parcial.cotacao !== undefined && parcial.cotacao !== estado.cotacao && parcial.strike === undefined) {
      return atualizar({ ...parcial, strike: strikeParaCotacao(estado.ativo, parcial.cotacao) });
    }
    const mudouOpcao = parcial.strike !== undefined || parcial.venc !== undefined;
    if (!mudouOpcao || opcoes.length === 0) return atualizar(parcial);
    const alvo = { ...estado, ...parcial };
    const opcao = acharOpcao(opcoes, alvo);
    if (!opcao) {
      atualizar({ ...parcial, vol: '' });
      setStatus('Strike ' + formatNumber(alvo.strike, 2) + ' com vencimento ' + alvo.venc + ' não está na planilha importada.');
      return;
    }
    const campos = estadoDaOpcao(opcao);
    const cotacao = estado.cotacao.trim() === '' ? (campos.cotacao ?? '') : estado.cotacao;
    atualizar({ ...parcial, ...campos, cotacao });
    setStatus(mensagemDaOpcao(opcao));
  };

  const clienteConsultas = useQueryClient();

  // Busca o último fechamento do ativo digitado, se for um ticker válido
  const buscarAtivo = async () => {
    const ticker = estado.ativo.trim().toUpperCase();
    if (!ticker) {
      setStatus('Informe um ticker.');
      return;
    }
    setStatus('Buscando ' + ticker + '...');
    try {
      const nova = toQuote(await buscarCotacao(clienteConsultas, ticker));
      const preco = nova.preco.toFixed(2);
      atualizar({ ativo: ticker, cotacao: preco, strike: strikeParaCotacao(ticker, preco) });
      setCotacaoAtual(nova);
      setStatus('');
    } catch (e) {
      setCotacaoAtual(null);
      setStatus('Erro: ' + (e instanceof Error ? e.message : String(e)));
    }
  };

  const buscarSeValido = () => {
    if (TICKER_VALIDO.test(estado.ativo.trim())) void buscarAtivo();
  };

  // Ao abrir a página, consulta o ticker inicial (adiado um instante, após a primeira pintura)
  const consultarAoAbrir = useEffectEvent(() => buscarSeValido());
  useEffect(() => {
    const id = window.setTimeout(consultarAoAbrir, 0);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <Stack gap={5}>
      <SectionHeader titulo="Simulador de Opções" icone={<LuCalculator />} subtitulo="Estimativa de preço e resultado de PUT ou CALL, com curvas e cesta" />
      {cotacaoAtual && <QuoteHeader cotacao={cotacaoAtual} />}

      <Explanation
        fontes={[
          { rotulo: 'Serasa (modelo Black-Scholes)', url: 'https://www.serasa.com.br/blog/modelo-black-scholes/' },
          { rotulo: 'B3 (Manual de apreçamento: prazo em dias úteis / 252)', url: 'https://www.b3.com.br/data/files/2C/81/C4/29/8842B9105B12E5A9AC094EA8/Manual%20de%20Aprecamento%20-%20Opcoes%20v24.pdf' },
          { rotulo: 'brapi (gregas e volatilidade implícita)', url: 'https://brapi.dev/docs/opcoes/analytics.mdx' },
          { rotulo: 'EBC (gregas das opções)', url: 'https://www.ebc.com/pt/forex/explicacao-das-matrizes-gregas-das-opcoes-delta-gama-theta-vega-e-rho' },
          { rotulo: 'Serasa (volatilidade implícita)', url: 'https://www.serasa.com.br/blog/volatilidade-implicita/' },
          { rotulo: 'Plotly (superfície 3D)', url: 'https://plotly.com/javascript/3d-surface-plots/' },
          { rotulo: 'brapi (letras do código: A a L são calls, M a X são puts)', url: 'https://brapi.dev/mercado/opcoes' },
          { rotulo: 'B3 (vencimento na 3ª sexta-feira do mês)', url: 'https://www.b3.com.br/pt_br/produtos-e-servicos/negociacao/renda-variavel/opcoes-sobre-acoes.htm' },
          { rotulo: 'B3 (feriados e dias sem pregão de 2027)', url: 'https://www.b3.com.br/data/files/30/44/54/98/ECAE1A108E6A2C1AAC094EA8/OC%20057-2026-VNC%20CALENDARIO%20DE%20FERIADOS%20EM%202027%20E%20FUNCIONAMENTO%20DA%20B3%20EM%2010022027%20QUARTAFEIRA%20DE%20CINZAS_PT.pdf' },
          { rotulo: 'B3 (funcionamento no Natal e Ano-Novo de 2026)', url: 'https://www.b3.com.br/pt_br/noticias/confira-o-funcionamento-da-b3-nos-feriados-de-natal-e-ano-novo.htm' },
          { rotulo: 'Banco Central (taxa Selic, usada como juros do modelo)', url: 'https://www.bcb.gov.br/controleinflacao/taxaselic' },
        ]}
      >
        <Text mb={2}>
          O simulador estima o preço teórico de uma opção com o modelo Black-Scholes, que usa preço do ativo, strike, prazo, juros e volatilidade.
          Os juros são o campo Juros (% a.a.). Se ficar vazio, o modelo usa a Selic meta de {formatNumber(TAXA_JUROS_REFERENCIA * 100, 2)}% a.a.
          Quando a cotação chega, o strike sugerido é o mais próximo de R$ 2,00 abaixo dela. A volatilidade é a implícita no prêmio de entrada, salvo se você informar outra. O prazo é contado em dias úteis divididos por 252, entre hoje e o vencimento, contando os dois dias e sem os feriados e dias sem pregão da B3.
        </Text>
        <Text mb={2}>
          Delta mede a variação do preço da opção para R$ 1 no ativo. Gama mede a variação do Delta. Theta mede a perda de valor por dia útil.
          Vega mede a variação do preço para cada 1,00 de volatilidade (100 pontos percentuais), como na corretora. Os valores seguem o lado escolhido:
          na venda, o sinal é invertido. O modelo trata a opção como europeia, então o preço pode diferir da corretora.
        </Text>
        <Text mb={2}>
          Com uma planilha de opções da B3 importada (.xlsx ou .csv), trocar o strike ou o vencimento traz o prêmio e a volatilidade da opção
          correspondente. A planilha não traz vencimento: ele vem da letra da série. A cotação do ativo é inferida da coluna Dist. (strike ÷ (1 + Dist.)),
          e o prêmio é o último negócio, que pode ser antigo ou de pouca liquidez.
        </Text>
        <Text mb={2}>
          Na tabela de cotação, Simulado mostra o preço teórico de hoje pelo modelo e o total da posição. Último negócio mostra o prêmio e a data do último negócio da planilha,
          e a volatilidade que esse prêmio implica. Volatilidade e gregas mostra a volatilidade usada e as sensibilidades da opção.
          A/I/OTM indica se a opção está ITM (dentro do dinheiro), ATM (no dinheiro) ou OTM (fora do dinheiro).
        </Text>
      </Explanation>

      <OptionsImport quantidade={opcoes.length} onImportar={setOpcoes} />
      {opcoes.length > 0 && <ImportedOptionsTable opcoes={opcoes} />}

      {visao === '2d' && (
        <PositionSimulator
          estado={{ ...estado, strike: strikeAtual }}
          onChange={alterarPosicao}
          p={p}
          cotacao={cotacao}
          temEntrada={temEntrada}
          lista={lista}
          status={status}
          onBuscar={() => void buscarSeValido()}
        />
      )}

      <Flex gap={3} wrap="wrap" align="flex-end" justify="space-between">
        <SegmentedControl
          rotulo="Visão do simulador"
          valor={visao}
          onChange={setVisao}
          opcoes={[
            { valor: '2d', rotulo: '2D', icone: <LuChartLine /> },
            { valor: '3d', rotulo: '3D', icone: <LuBox /> },
            { valor: 'basket', rotulo: 'Basket', icone: <LuLayers /> },
          ]}
        />
        <Button colorPalette="pastelGreen" size="sm" variant="outline" w={{ base: '100%', sm: 'auto' }} onClick={() => setEstado(INITIAL_STATE)}>
          <LuEraser /> Limpar campos
        </Button>
      </Flex>

      {visao === '2d' && p && <CurvesSimulator p={p} modo={modo} onModo={setModo} curvas={curvas} onCurvas={setCurvas} />}
      {visao === '3d' && (p ? <Surface3D p={p} /> : <Text color="fg.muted">Preencha cotação, quantidade e preço de entrada para ver a superfície.</Text>)}
      {visao === 'basket' && (p ? <BasketSimulator p={p} pernas={pernas} onPernas={setPernas} /> : <Text color="fg.muted">Preencha a cotação do ativo para ver a cesta.</Text>)}

    </Stack>
  );
};

export { Simulator };
