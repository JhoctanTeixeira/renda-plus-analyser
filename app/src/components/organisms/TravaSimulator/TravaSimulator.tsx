import { Grid, Stack, Text } from '@chakra-ui/react';
import { LuArrowLeftRight, LuSigma, LuTarget, LuTrendingDown } from 'react-icons/lu';
import { COR_SERIES } from '../../../lib/constants';
import { corDoValor, formatBRL } from '../../../lib/formatacao/numbers';
import { useMercado } from '../../../lib/mercado/hooks/useMercado';
import { pernaDaOpcao, resultadoDaOpcao } from '../../../lib/simulador/cesta';
import { calcularTrava, curvasDaTrava, paramsDaTrava, pernaTravaDe } from '../../../lib/simulador/trava';
import { BasketLeg } from '../BasketSimulator/BasketLeg/BasketLeg';
import { Kpi } from '../../molecules/Kpi/Kpi';
import { LineChart } from '../../molecules/LineChart/LineChart';
import type { SavedLeg } from '../../../lib/simulador/simulator';
import type { TravaSimulatorProps } from './types/TravaSimulator.types';

const TITULOS_DAS_PERNAS = ['Perna vendida', 'Perna comprada'];

// Trava de baixa de PUT: as duas pernas são fixas, e o resumo e o gráfico saem delas
const TravaSimulator = ({ parametros, pernas, onPernas }: TravaSimulatorProps) => {
  const { opcoes } = useMercado();
  const [venda, compra] = pernas;
  const params = paramsDaTrava(pernas, parametros, opcoes);
  const resultadosHoje = params.map((pp) => resultadoDaOpcao(pp, parametros.S, pp.du));
  const resultado = calcularTrava(pernaTravaDe(venda), pernaTravaDe(compra));
  const curvas = curvasDaTrava(params, parametros.S);

  const alterarPerna = (i: number, parcial: Partial<SavedLeg>) => onPernas(pernas.map((perna, idx) => (idx === i ? { ...perna, ...parcial } : perna)));

  return (
    <Stack gap={4}>
      <Text fontSize="sm" color="fg.muted">
        Venda uma PUT e compra outra de strike menor, no mesmo vencimento. As duas pernas ficam fixas.
      </Text>
      <Stack gap={3}>
        {pernas.map((perna, i) => (
          <BasketLeg
            key={i}
            numero={i + 1}
            titulo={TITULOS_DAS_PERNAS[i]}
            opcao={perna}
            opcoesImportadas={opcoes}
            resultadoHoje={resultadosHoje[i]}
            onAlterar={(parcial) => alterarPerna(i, parcial)}
            onEscolherImportada={(importada) => alterarPerna(i, pernaDaOpcao(perna, importada))}
          />
        ))}
      </Stack>

      {resultado ? (
        <Grid templateColumns={{ base: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' }} gap={3}>
          <Kpi icone={<LuSigma />} label="Crédito líquido por opção" valor={formatBRL(resultado.creditoLiquido)} destaque cor={corDoValor(resultado.creditoLiquido)} />
          <Kpi icone={<LuArrowLeftRight />} label="Largura da trava" valor={formatBRL(resultado.largura)} />
          <Kpi icone={<LuTrendingDown />} label="Perda máxima" valor={formatBRL(resultado.perdaMaxima)} cor={corDoValor(-resultado.perdaMaxima)} />
          <Kpi icone={<LuTarget />} label="Breakeven" valor={formatBRL(resultado.breakeven)} />
        </Grid>
      ) : (
        <Text fontSize="sm" color="fg.muted">
          Para formar a trava, o strike da compra precisa ser menor que o da venda, e o crédito líquido (prêmio da venda menos o da compra) precisa
          ser positivo.
        </Text>
      )}

      {resultado && (
        <LineChart
          curvas={[
            { cor: COR_SERIES[0], nome: 'Perna vendida (hoje)', pontos: curvas.vendaHoje },
            { cor: COR_SERIES[1], nome: 'Perna comprada (hoje)', pontos: curvas.compraHoje },
            { cor: COR_SERIES[2], nome: 'Trava (hoje)', pontos: curvas.totalHoje },
            { cor: COR_SERIES[3], nome: 'Trava no vencimento', pontos: curvas.totalVencimento },
          ]}
          minS={parametros.S * 0.6}
          maxS={parametros.S * 1.4}
          precoAtual={parametros.S}
          referencias={[
            { x: pernaTravaDe(venda).strike },
            { x: pernaTravaDe(compra).strike },
            { x: resultado.breakeven },
            { y: -resultado.perdaMaxima, rotulo: 'Perda máxima', posicao: 'base' },
          ]}
        />
      )}
    </Stack>
  );
};

export { TravaSimulator };
