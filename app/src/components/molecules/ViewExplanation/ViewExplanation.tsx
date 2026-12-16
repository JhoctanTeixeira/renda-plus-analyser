import type { ReactNode } from 'react';
import { Text } from '@chakra-ui/react';
import {
  LuActivity,
  LuArrowLeftRight,
  LuCalculator,
  LuChartLine,
  LuClock,
  LuLayers,
  LuLightbulb,
  LuMousePointerClick,
  LuTarget,
  LuTrendingUp,
} from 'react-icons/lu';
import { Explanation } from '../Explanation/Explanation';
import { ExplanationItem } from '../ExplanationItem/ExplanationItem';
import type { VisaoSimulador, ViewExplanationProps } from './types/ViewExplanation.types';

const TITULOS: Record<VisaoSimulador, string> = {
  '2d': 'Como analisar o gráfico 2D',
  '3d': 'Como analisar o gráfico 3D',
  basket: 'Como analisar a cesta',
  trava: 'Como analisar a trava de PUT',
  precoVol: 'Como analisar preço × volatilidade',
};

const CONTEUDO_2D = (
  <>
    <ExplanationItem icone={<LuChartLine />}>
      <Text>
        O gráfico 2D mostra o resultado da posição (em R$) para cada preço da ação. No eixo horizontal está o preço da ação; no vertical, o resultado.
      </Text>
    </ExplanationItem>
    <ExplanationItem icone={<LuMousePointerClick />}>
      <Text>A linha pontilhada vertical marca a cotação atual. Veja em qual curva ela cai e a que altura.</Text>
    </ExplanationItem>
    <ExplanationItem icone={<LuTarget />}>
      <Text>
        O payoff no vencimento mostra o resultado se a opção vencer na data escolhida. Na venda de PUT, ele fica no prêmio recebido quando a ação está
        acima do strike e cai conforme a ação fica abaixo dele.
      </Text>
    </ExplanationItem>
    <ExplanationItem icone={<LuClock />}>
      <Text>
        O payoff de hoje mostra o resultado com o prazo que ainda resta. Quanto mais perto do vencimento, mais ele se aproxima do payoff do
        vencimento.
      </Text>
    </ExplanationItem>
    <ExplanationItem icone={<LuActivity />}>
      <Text>Delta mostra quanto o resultado muda para cada R$ 1 de variação da ação. Theta mostra quanto a opção perde de valor por dia útil.</Text>
    </ExplanationItem>
    <ExplanationItem icone={<LuCalculator />}>
      <Text>
        Onde a curva cruza zero está o ponto de equilíbrio. A distância entre a cotação e o strike mostra a folga antes de a posição perder dinheiro.
      </Text>
    </ExplanationItem>
    <ExplanationItem icone={<LuLightbulb />}>
      <Text>
        <b>Exemplo ilustrativo:</b> venda de PUT com strike de R$ 30,00, prêmio de R$ 1,00 por opção e 1.000 opções. Se a ação termina em R$ 35,00, a
        opção não é exercida e o resultado é o prêmio: R$ 1.000,00. Se termina em R$ 25,00, o resultado é (1,00 − 5,00) × 1.000 = −R$ 4.000,00.
      </Text>
    </ExplanationItem>
  </>
);

const CONTEUDO_3D = (
  <>
    <ExplanationItem icone={<LuLayers />}>
      <Text>
        A superfície cruza três informações: o preço da ação (horizontal), os dias úteis até o vencimento (em profundidade) e o resultado financeiro
        (vertical).
      </Text>
    </ExplanationItem>
    <ExplanationItem icone={<LuMousePointerClick />}>
      <Text>Arraste com o mouse para girar o gráfico e veja a superfície por outros ângulos.</Text>
    </ExplanationItem>
    <ExplanationItem icone={<LuTarget />}>
      <Text>
        As partes da superfície acima de zero são preços e prazos em que a posição dá resultado positivo. As partes abaixo de zero são de perda.
      </Text>
    </ExplanationItem>
    <ExplanationItem icone={<LuActivity />}>
      <Text>Use o controle de volatilidade do gráfico para ver como a superfície muda quando a volatilidade sobe ou desce.</Text>
    </ExplanationItem>
    <ExplanationItem icone={<LuLightbulb />}>
      <Text>
        <b>Exemplo ilustrativo:</b> para a mesma PUT, um ponto da superfície com preço de R$ 35,00 e poucos dias para o vencimento fica perto do
        prêmio recebido. Um ponto com preço de R$ 25,00 e o mesmo prazo fica bem abaixo de zero.
      </Text>
    </ExplanationItem>
  </>
);

const CONTEUDO_BASKET = (
  <>
    <ExplanationItem icone={<LuLayers />}>
      <Text>A cesta soma várias opções. Cada opção tem C/V, tipo, vencimento, strike, quantidade, preço de entrada e volatilidade próprios.</Text>
    </ExplanationItem>
    <ExplanationItem icone={<LuTrendingUp />}>
      <Text>O gráfico mostra o resultado total de todas as opções juntas. Uma opção pode compensar o risco de outra.</Text>
    </ExplanationItem>
    <ExplanationItem icone={<LuActivity />}>
      <Text>
        Se a volatilidade de uma opção ficar em branco, ela é calculada a partir do preço de entrada. Por isso o resultado de hoje começa em zero:
        informe a volatilidade para ver o resultado atual.
      </Text>
    </ExplanationItem>
    <ExplanationItem icone={<LuCalculator />}>
      <Text>
        O total de hoje soma o resultado atual de todas as opções. Use-o para comparar combinações: adicione ou ajuste uma opção e veja se o total
        melhora ou piora.
      </Text>
    </ExplanationItem>
    <ExplanationItem icone={<LuLightbulb />}>
      <Text>
        <b>Exemplo ilustrativo:</b> a primeira opção é a venda de PUT com strike de R$ 30,00, 1.000 opções e prêmio de R$ 1,00 (entra R$ 1.000,00). A
        segunda opção é a compra de PUT com strike de R$ 25,00, 1.000 opções e prêmio de R$ 0,40 (sai R$ 400,00). O total de entrada é R$ 600,00.
      </Text>
    </ExplanationItem>
  </>
);

const CONTEUDO_PRECO_VOL = (
  <>
    <ExplanationItem icone={<LuActivity />}>
      <Text>
        Cada curva mostra o resultado em função do preço da ação, com uma volatilidade. No vencimento, há três volatilidades: 5 pontos abaixo, a atual
        e 5 acima.
      </Text>
    </ExplanationItem>
    <ExplanationItem icone={<LuClock />}>
      <Text>A curva de hoje usa a volatilidade atual com o prazo que ainda resta. Ela fica entre o resultado de hoje e o do vencimento.</Text>
    </ExplanationItem>
    <ExplanationItem icone={<LuMousePointerClick />}>
      <Text>A linha vertical marca a cotação atual. Quanto maior a volatilidade, mais o resultado se afasta do vencimento.</Text>
    </ExplanationItem>
  </>
);

const CONTEUDO_TRAVA = (
  <>
    <ExplanationItem icone={<LuArrowLeftRight />}>
      <Text>
        A trava de baixa de PUT usa a posição do simulador como perna vendida, e a perna comprada é outra PUT de strike menor, no mesmo vencimento e
        com a mesma quantidade. A compra limita a perda se a ação cair.
      </Text>
    </ExplanationItem>
    <ExplanationItem icone={<LuTarget />}>
      <Text>
        O crédito líquido por opção é o prêmio recebido menos o pago. A largura é a distância entre os strikes. A perda máxima total é a largura menos
        o crédito, multiplicada pela quantidade. O breakeven é o strike vendido menos o crédito.
      </Text>
    </ExplanationItem>
    <ExplanationItem icone={<LuChartLine />}>
      <Text>
        As duas pernas aparecem à parte, e a linha da trava é a soma delas. Ela fica no crédito líquido acima do strike vendido e cai até a perda
        máxima abaixo do strike comprado.
      </Text>
    </ExplanationItem>
    <ExplanationItem icone={<LuLightbulb />}>
      <Text>
        <b>Exemplo ilustrativo:</b> venda de PUT com strike de R$ 37,48 e prêmio de R$ 0,88, compra de PUT com strike de R$ 35,00 e prêmio de R$ 0,25,
        1.000 opções. O crédito é R$ 0,63 por opção, a perda máxima é R$ 1.850,00 e o breakeven é R$ 36,85.
      </Text>
    </ExplanationItem>
  </>
);

const CONTEUDO: Record<VisaoSimulador, ReactNode> = {
  '2d': CONTEUDO_2D,
  '3d': CONTEUDO_3D,
  basket: CONTEUDO_BASKET,
  trava: CONTEUDO_TRAVA,
  precoVol: CONTEUDO_PRECO_VOL,
};

// Ícone de informação ao lado do seletor de visão: explica só o gráfico da visão escolhida
const ViewExplanation = ({ visao }: ViewExplanationProps) => {
  if (visao === null) {
    return (
      <Explanation titulo="Gráficos do simulador">
        <Text>Escolha 2D, 3D ou Basket para ver a explicação do gráfico correspondente.</Text>
      </Explanation>
    );
  }
  return <Explanation titulo={TITULOS[visao]}>{CONTEUDO[visao]}</Explanation>;
};

export { ViewExplanation };

export type { VisaoSimulador, ViewExplanationProps } from './types/ViewExplanation.types';
