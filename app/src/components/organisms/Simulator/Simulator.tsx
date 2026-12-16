import { Box, Flex, Stack, Text } from '@chakra-ui/react';
import { LuActivity, LuArrowLeftRight, LuBox, LuCalculator, LuChartLine, LuFileSpreadsheet, LuLayers, LuSigma, LuTable } from 'react-icons/lu';
import { Explanation } from '../../molecules/Explanation/Explanation';
import { ExplanationItem } from '../../molecules/ExplanationItem/ExplanationItem';
import { SegmentedControl } from '../../molecules/SegmentedControl/SegmentedControl';
import { ViewExplanation } from '../../molecules/ViewExplanation/ViewExplanation';
import { SectionHeader } from '../../molecules/SectionHeader/SectionHeader';
import { PositionSimulator } from '../PositionSimulator/PositionSimulator';
import { CurvesSimulator } from '../CurvesSimulator/CurvesSimulator';
import { BasketSimulator } from '../BasketSimulator/BasketSimulator';
import { TravaSimulator } from '../TravaSimulator/TravaSimulator';
import { Surface3D } from '../Surface3D/Surface3D';
import { PrecoVolatilidadeChart } from '../PrecoVolatilidadeChart/PrecoVolatilidadeChart';
import { useSimulador } from './hooks/useSimulador';
import type { View } from './types/Simulator.types';

// Simulador de opções: posição (2D), superfície 3D e cesta de pernas. Os valores de posição não são restaurados ao abrir.
const Simulator = () => {
  const {
    visao,
    setVisao,
    estado,
    modo,
    setModo,
    curvas,
    setCurvas,
    pernas,
    setPernas,
    vendaTrava,
    pernaCompra,
    origemPernaCompra,
    setPernaCompraTrava,
    parametrosTrava,
    status,
    estadoPosicao,
    lista,
    strikes,
    cotacao,
    p,
    opcaoSelecionada,
    dataDeHojeInicial,
    aoMudarPosicao,
  } = useSimulador();

  return (
    <Stack gap={5}>
      <SectionHeader
        titulo="Simulador de Opções"
        icone={<LuCalculator />}
        subtitulo="Estimativa de preço e resultado de PUT ou CALL, com curvas e cesta"
        explicacao={
          <Explanation
            titulo="Simulador de Opções"
            fontes={[
              { label: 'Serasa (modelo Black-Scholes)', url: 'https://www.serasa.com.br/blog/modelo-black-scholes/' },
              {
                label: 'B3 (Manual de apreçamento: prazo em dias úteis / 252)',
                url: 'https://www.b3.com.br/data/files/2C/81/C4/29/8842B9105B12E5A9AC094EA8/Manual%20de%20Aprecamento%20-%20Opcoes%20v24.pdf',
              },
              { label: 'brapi (gregas e volatilidade implícita)', url: 'https://brapi.dev/docs/opcoes/analytics.mdx' },
              {
                label: 'EBC (gregas das opções)',
                url: 'https://www.ebc.com/pt/forex/explicacao-das-matrizes-gregas-das-opcoes-delta-gama-theta-vega-e-rho',
              },
              { label: 'Serasa (volatilidade implícita)', url: 'https://www.serasa.com.br/blog/volatilidade-implicita/' },
              { label: 'Plotly (superfície 3D)', url: 'https://plotly.com/javascript/3d-surface-plots/' },
              { label: 'brapi (letras do código: A a L são calls, M a X são puts)', url: 'https://brapi.dev/mercado/opcoes' },
              {
                label: 'B3 (vencimento na 3ª sexta-feira do mês)',
                url: 'https://www.b3.com.br/pt_br/produtos-e-servicos/negociacao/renda-variavel/opcoes-sobre-acoes.htm',
              },
              {
                label: 'B3 (feriados e dias sem pregão de 2027)',
                url: 'https://www.b3.com.br/data/files/30/44/54/98/ECAE1A108E6A2C1AAC094EA8/OC%20057-2026-VNC%20CALENDARIO%20DE%20FERIADOS%20EM%202027%20E%20FUNCIONAMENTO%20DA%20B3%20EM%2010022027%20QUARTAFEIRA%20DE%20CINZAS_PT.pdf',
              },
              {
                label: 'B3 (funcionamento no Natal e Ano-Novo de 2026)',
                url: 'https://www.b3.com.br/pt_br/noticias/confira-o-funcionamento-da-b3-nos-feriados-de-natal-e-ano-novo.htm',
              },
              { label: 'Banco Central (taxa Selic, usada como juros do modelo)', url: 'https://www.bcb.gov.br/controleinflacao/taxaselic' },
            ]}
          >
            <ExplanationItem icone={<LuCalculator />}>
              <Text>
                O simulador estima o preço teórico de uma opção com o modelo Black-Scholes, que usa preço do ativo, strike, prazo, juros e
                volatilidade. Os juros são a taxa de juros compartilhada pela página, que pode ser alterada em qualquer campo de taxa. Quando a
                cotação chega, o strike sugerido é o mais próximo de R$ 2,00 abaixo dela. A volatilidade é a implícita no prêmio de entrada, salvo se
                você informar outra. O prazo é contado em dias úteis divididos por 252, entre hoje e o vencimento, contando os dois dias e sem os
                feriados e dias sem pregão da B3.
              </Text>
            </ExplanationItem>
            <ExplanationItem icone={<LuSigma />}>
              <Text>
                Delta mede a variação do preço da opção para R$ 1 no ativo. Gama mede a variação do Delta. Theta mede a perda de valor por dia útil.
                Vega mede a variação do preço para cada 1,00 de volatilidade (100 pontos percentuais), como na corretora. Os valores seguem o lado
                escolhido: na venda, o sinal é invertido. O modelo trata a opção como europeia, então o preço pode diferir da corretora.
              </Text>
            </ExplanationItem>
            <ExplanationItem icone={<LuFileSpreadsheet />}>
              <Text>
                Com uma planilha de opções da B3 importada (.xlsx ou .csv), trocar o strike ou o vencimento traz o prêmio e a volatilidade da opção
                correspondente. A planilha não traz vencimento: ele vem da letra da série. A cotação do ativo é inferida da coluna Dist. (strike ÷ (1
                + Dist.)), e o prêmio é o último negócio, que pode ser antigo ou de pouca liquidez.
              </Text>
            </ExplanationItem>
            <ExplanationItem icone={<LuTable />}>
              <Text>
                Na tabela de cotação, Simulado mostra o preço teórico de hoje pelo modelo e o total da posição. Último negócio mostra o prêmio e a
                data do último negócio da planilha, e a volatilidade que esse prêmio implica. Volatilidade e gregas mostra a volatilidade usada e as
                sensibilidades da opção. A/I/OTM indica se a opção está ITM (dentro do dinheiro), ATM (no dinheiro) ou OTM (fora do dinheiro).
              </Text>
            </ExplanationItem>
          </Explanation>
        }
      />

      <PositionSimulator
        estado={estadoPosicao}
        onChange={aoMudarPosicao}
        p={p}
        cotacao={cotacao}
        lista={lista}
        strikes={strikes}
        opcaoSelecionada={opcaoSelecionada}
        status={status}
      />

      <Stack gap={4} borderWidth="1px" borderColor="pastelGreen.solid" rounded="md" p={3} bg="bg.subtle">
        <Flex gap={2} wrap="nowrap" align="center">
          <Box flex="1" minW={0}>
            <SegmentedControl
              larguraTotal
              somenteIconeNoMobile
              label="Visão do simulador"
              valor={visao ?? ''}
              onChange={(v) => setVisao(v as View)}
              opcoes={[
                { valor: '2d', label: '2D', icone: <LuChartLine /> },
                { valor: '3d', label: '3D', icone: <LuBox /> },
                { valor: 'basket', label: 'Basket', icone: <LuLayers /> },
                { valor: 'trava', label: 'Trava', icone: <LuArrowLeftRight /> },
                { valor: 'precoVol', label: 'Preço × vol.', icone: <LuActivity /> },
              ]}
            />
          </Box>
          <ViewExplanation visao={visao} />
        </Flex>

        {visao === null && <Text color="fg.muted">Escolha uma visão acima para ver o gráfico.</Text>}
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
        {visao === 'precoVol' &&
          (p ? <PrecoVolatilidadeChart p={p} /> : <Text color="fg.muted">Preencha cotação, quantidade e preço de entrada para ver o gráfico.</Text>)}
        {visao === '3d' &&
          (p ? <Surface3D p={p} /> : <Text color="fg.muted">Preencha cotação, quantidade e preço de entrada para ver a superfície.</Text>)}
        {visao === 'trava' &&
          (!parametrosTrava ? (
            <Text color="fg.muted">Preencha a cotação do ativo para ver a trava.</Text>
          ) : vendaTrava ? (
            <TravaSimulator
              parametros={parametrosTrava}
              venda={vendaTrava}
              compra={pernaCompra}
              origemCompra={origemPernaCompra}
              onCompra={setPernaCompraTrava}
            />
          ) : (
            <Text color="fg.muted">Escolha Venda e PUT na posição acima para ver a trava.</Text>
          ))}
        {visao === 'basket' &&
          (p ? (
            <BasketSimulator p={p} pernas={pernas} onPernas={setPernas} />
          ) : (
            <Text color="fg.muted">Preencha a cotação do ativo para ver a cesta.</Text>
          ))}
      </Stack>
    </Stack>
  );
};

export { Simulator };
