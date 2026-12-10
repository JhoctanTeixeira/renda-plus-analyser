import { useContext, useEffect, useMemo, useState } from 'react';
import { Flex, Stack, Text } from '@chakra-ui/react';
import { LuBox, LuCalculator, LuChartLine, LuFileSpreadsheet, LuLayers, LuSigma, LuTable } from 'react-icons/lu';
import { formatNumber, parseBR } from '../../../lib/numbers';
import { useMercado } from '../../../lib/useMercado';
import { usePersistido } from '../../../lib/usePersistido';
import { DEFAULT_LEGS, simulatorParams, type SimulatorState, type SavedLeg } from '../../../lib/simulator';
import { DEFAULT_CURVES, type SavedCurve, type SimulatorMode } from '../../../lib/curvas';
import { effectiveStrike, strikeSugerido, strikesForAsset } from '../../../lib/strikes';
import {
  acharOpcao, estadoDaOpcao, mensagemDaOpcao,
} from '../../../lib/planilhaOpcoes';
import { cotacaoDaOpcao } from '../../../lib/cotacaoOpcao';
import { Explanation } from '../../molecules/Explanation/Explanation';
import { ExplanationItem } from '../../molecules/ExplanationItem/ExplanationItem';
import { SegmentedControl } from '../../molecules/SegmentedControl/SegmentedControl';
import { hojeComoTexto } from '../../../lib/diasUteis';
import { ViewExplanation } from '../../molecules/ViewExplanation/ViewExplanation';
import { PositionSimulator } from '../PositionSimulator/PositionSimulator';
import { CurvesSimulator } from '../CurvesSimulator/CurvesSimulator';
import { BasketSimulator } from '../BasketSimulator/BasketSimulator';
import { Surface3D } from '../Surface3D/Surface3D';
import { SectionHeader } from '../../molecules/SectionHeader/SectionHeader';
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
  // Nenhuma visão no início: o gráfico só aparece depois de escolher 2D, 3D ou Basket
  const [visao, setVisao] = useState<View | null>(null);
  const [estado, setEstado] = useState<SimulatorState>(INITIAL_STATE);
  const [modo, setModo] = useState<SimulatorMode>('datas');
  const [curvas, setCurvas] = usePersistido<SavedCurve[]>('simulador-curvas-v1', DEFAULT_CURVES);
  const [pernas, setPernas] = usePersistido<SavedLeg[]>('simulador-basket-v1', DEFAULT_LEGS);
  // A planilha importada fica só nesta sessão do navegador: some ao fechar a aba
  const [status, setStatus] = useState('');
  // Ativo, cotação e juros vêm do estado global, alimentado pela consulta do gráfico
  const { simbolo, cotacao: cotacaoAtual, taxaBase, setTaxaBase, opcoes } = useMercado();

  const atualizar = (parcial: Partial<SimulatorState>) => setEstado((e) => ({ ...e, ...parcial }));

  const S = parseBR(estado.cotacao) || 40;
  const strikesImportados = useMemo(() => opcoes.map((opcao) => opcao.strike), [opcoes]);
  const lista = useMemo(() => strikesForAsset(estado.ativo, S, strikesImportados), [estado.ativo, S, strikesImportados]);
  const strikeAtual = effectiveStrike(lista, estado.strike, S);
  // Quando a cotação chega, o strike vai para o mais próximo de R$ 2,00 abaixo dela
  const strikeParaCotacao = (ativo: string, cotacaoTexto: string): number => {
    const cotacaoNumerica = parseBR(cotacaoTexto) || 40;
    return strikeSugerido(strikesForAsset(ativo, cotacaoNumerica, strikesImportados), cotacaoNumerica);
  };
  const estadoGlobal = useMemo(() => ({ ...estado, ativo: simbolo || estado.ativo, juros: taxaBase }), [estado, simbolo, taxaBase]);
  // Data de hoje guardada ao abrir o simulador, usada quando a opção não tem último negócio na planilha
  const [dataDeHojeInicial] = useState(() => hojeComoTexto());
  const opcaoSelecionada = useMemo(
    () => acharOpcao(opcoes, { tipo: estado.tipo, strike: strikeAtual, venc: estado.venc }),
    [opcoes, estado.tipo, estado.venc, strikeAtual],
  );
  // Preço de entrada digitado tem prioridade; vazio, usa o prêmio da opção da planilha
  const entradaEfetiva = estado.entrada.trim() !== '' ? estado.entrada : opcaoSelecionada?.premio != null ? formatNumber(opcaoSelecionada.premio, 2) : '';
  const temEntrada = entradaEfetiva !== '';
  const vazio = estado.cotacao.trim() === '' || estado.qtd.trim() === '';
  const p = useMemo(
    () => (vazio ? null : simulatorParams({ ...estadoGlobal, entrada: entradaEfetiva, strike: strikeAtual })),
    [estadoGlobal, entradaEfetiva, strikeAtual, vazio],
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

  // Ativo e juros vêm do estado global na própria renderização; a cotação nova atualiza preço e strike sugerido
  const chaveCotacao = cotacaoAtual && simbolo ? `${simbolo}|${cotacaoAtual.preco}` : '';
  const [chaveSincronizada, setChaveSincronizada] = useState('');
  if (chaveCotacao && chaveCotacao !== chaveSincronizada && cotacaoAtual) {
    const preco = cotacaoAtual.preco.toFixed(2);
    setChaveSincronizada(chaveCotacao);
    setEstado((e) => ({ ...e, cotacao: preco, strike: strikeParaCotacao(simbolo, preco) }));
  }

  // Juros do simulador é a taxa base global
  const aoMudarPosicao = (parcial: Partial<SimulatorState>) => {
    if (parcial.juros !== undefined) return setTaxaBase(parcial.juros);
    return alterarPosicao(parcial);
  };

  return (
    <Stack gap={5}>
      <SectionHeader titulo="Simulador de Opções" icone={<LuCalculator />} subtitulo="Estimativa de preço e resultado de PUT ou CALL, com curvas e cesta"
        explicacao={
            <Explanation titulo="Simulador de Opções"
            fontes={[
            { label: 'Serasa (modelo Black-Scholes)', url: 'https://www.serasa.com.br/blog/modelo-black-scholes/' },
            { label: 'B3 (Manual de apreçamento: prazo em dias úteis / 252)', url: 'https://www.b3.com.br/data/files/2C/81/C4/29/8842B9105B12E5A9AC094EA8/Manual%20de%20Aprecamento%20-%20Opcoes%20v24.pdf' },
            { label: 'brapi (gregas e volatilidade implícita)', url: 'https://brapi.dev/docs/opcoes/analytics.mdx' },
            { label: 'EBC (gregas das opções)', url: 'https://www.ebc.com/pt/forex/explicacao-das-matrizes-gregas-das-opcoes-delta-gama-theta-vega-e-rho' },
            { label: 'Serasa (volatilidade implícita)', url: 'https://www.serasa.com.br/blog/volatilidade-implicita/' },
            { label: 'Plotly (superfície 3D)', url: 'https://plotly.com/javascript/3d-surface-plots/' },
            { label: 'brapi (letras do código: A a L são calls, M a X são puts)', url: 'https://brapi.dev/mercado/opcoes' },
            { label: 'B3 (vencimento na 3ª sexta-feira do mês)', url: 'https://www.b3.com.br/pt_br/produtos-e-servicos/negociacao/renda-variavel/opcoes-sobre-acoes.htm' },
            { label: 'B3 (feriados e dias sem pregão de 2027)', url: 'https://www.b3.com.br/data/files/30/44/54/98/ECAE1A108E6A2C1AAC094EA8/OC%20057-2026-VNC%20CALENDARIO%20DE%20FERIADOS%20EM%202027%20E%20FUNCIONAMENTO%20DA%20B3%20EM%2010022027%20QUARTAFEIRA%20DE%20CINZAS_PT.pdf' },
            { label: 'B3 (funcionamento no Natal e Ano-Novo de 2026)', url: 'https://www.b3.com.br/pt_br/noticias/confira-o-funcionamento-da-b3-nos-feriados-de-natal-e-ano-novo.htm' },
            { label: 'Banco Central (taxa Selic, usada como juros do modelo)', url: 'https://www.bcb.gov.br/controleinflacao/taxaselic' },
            ]}
            >
            <ExplanationItem icone={<LuCalculator />}>
              <Text mb={2}>
              O simulador estima o preço teórico de uma opção com o modelo Black-Scholes, que usa preço do ativo, strike, prazo, juros e volatilidade.
              Os juros vêm da taxa base de juros informada no topo da página.
              Quando a cotação chega, o strike sugerido é o mais próximo de R$ 2,00 abaixo dela. A volatilidade é a implícita no prêmio de entrada, salvo se você informar outra. O prazo é contado em dias úteis divididos por 252, entre hoje e o vencimento, contando os dois dias e sem os feriados e dias sem pregão da B3.
              </Text>
            </ExplanationItem>
            <ExplanationItem icone={<LuSigma />}>
              <Text mb={2}>
              Delta mede a variação do preço da opção para R$ 1 no ativo. Gama mede a variação do Delta. Theta mede a perda de valor por dia útil.
              Vega mede a variação do preço para cada 1,00 de volatilidade (100 pontos percentuais), como na corretora. Os valores seguem o lado escolhido:
              na venda, o sinal é invertido. O modelo trata a opção como europeia, então o preço pode diferir da corretora.
              </Text>
            </ExplanationItem>
            <ExplanationItem icone={<LuFileSpreadsheet />}>
              <Text mb={2}>
              Com uma planilha de opções da B3 importada (.xlsx ou .csv), trocar o strike ou o vencimento traz o prêmio e a volatilidade da opção
              correspondente. A planilha não traz vencimento: ele vem da letra da série. A cotação do ativo é inferida da coluna Dist. (strike ÷ (1 + Dist.)),
              e o prêmio é o último negócio, que pode ser antigo ou de pouca liquidez.
              </Text>
            </ExplanationItem>
            <ExplanationItem icone={<LuTable />}>
              <Text mb={2}>
              Na tabela de cotação, Simulado mostra o preço teórico de hoje pelo modelo e o total da posição. Último negócio mostra o prêmio e a data do último negócio da planilha,
              e a volatilidade que esse prêmio implica. Volatilidade e gregas mostra a volatilidade usada e as sensibilidades da opção.
              A/I/OTM indica se a opção está ITM (dentro do dinheiro), ATM (no dinheiro) ou OTM (fora do dinheiro).
              </Text>
            </ExplanationItem>
            </Explanation>
        }
      />

      <PositionSimulator
        estado={{ ...estadoGlobal, strike: strikeAtual }}
        onChange={aoMudarPosicao}
        p={p}
        cotacao={cotacao}
        temEntrada={temEntrada}
        lista={lista}
        status={status}
      />

      <Stack gap={4} borderWidth="1px" borderColor="pastelGreen.solid" rounded="md" p={3} bg="bg.subtle">
        <Flex gap={2} wrap="wrap" align="center">
          <SegmentedControl
            label="Visão do simulador"
            valor={visao ?? ''}
            onChange={(v) => setVisao(v as View)}
            opcoes={[
              { valor: '2d', label: '2D', icone: <LuChartLine /> },
              { valor: '3d', label: '3D', icone: <LuBox /> },
              { valor: 'basket', label: 'Basket', icone: <LuLayers /> },
            ]}
          />
          <ViewExplanation visao={visao} />
        </Flex>

        {visao === null && <Text color="fg.muted">Escolha 2D, 3D ou Basket acima para ver o gráfico.</Text>}
        {visao === '2d' && p && (
          <CurvesSimulator
            p={p}
            modo={modo}
            onModo={setModo}
            curvas={curvas}
            onCurvas={setCurvas}
            dataInicial={opcaoSelecionada?.dataUltimoNegocio ?? dataDeHojeInicial}
            venc={estado.venc}
          />
        )}
        {visao === '3d' && (p ? <Surface3D p={p} /> : <Text color="fg.muted">Preencha cotação, quantidade e preço de entrada para ver a superfície.</Text>)}
        {visao === 'basket' && (p ? <BasketSimulator p={p} pernas={pernas} onPernas={setPernas} /> : <Text color="fg.muted">Preencha a cotação do ativo para ver a cesta.</Text>)}
      </Stack>

    </Stack>
  );
};

export { Simulator };
