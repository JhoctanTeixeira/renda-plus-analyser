import { Grid, Heading, Stack, Text } from '@chakra-ui/react';
import { LuArrowLeftRight, LuSigma, LuTarget, LuTrendingDown } from 'react-icons/lu';
import { COR_SERIES } from '../../../lib/constants';
import { corDoValor, formatBRL, parseBR } from '../../../lib/formatacao/numbers';
import { useMercado } from '../../../lib/mercado/hooks/useMercado';
import {
  calcularTrava,
  curvasDaTrava,
  equilibrioDaVenda,
  montarTrava,
  paramsDaTrava,
  pernaCompraDaOpcao,
  pernaTravaDe,
} from '../../../lib/simulador/trava';
import { Kpi } from '../../molecules/Kpi/Kpi';
import { LineChart } from '../../molecules/LineChart/LineChart';
import { PernaCompraTrava } from '../../molecules/PernaCompraTrava/PernaCompraTrava';
import type { TravaSimulatorProps } from './types/TravaSimulator.types';

// Trava de baixa de PUT: a venda é a primeira opção da cesta, e a compra é a única perna escolhida aqui
const TravaSimulator = ({ parametros, analises, venda, compra, origemCompra, onCompra }: TravaSimulatorProps) => {
  const { opcoes } = useMercado();
  const opcoesDoVencimento = opcoes.filter((o) => o.tipo === 'put' && o.vencimento === venda.venc);
  const pernas = montarTrava(venda, compra);
  const params = paramsDaTrava(pernas, parametros, opcoes, analises);
  const resultado = calcularTrava(pernaTravaDe(pernas[0]), pernaTravaDe(pernas[1]));
  const curvas = curvasDaTrava(params, parametros.S);

  return (
    <Stack gap={4}>
      <Text fontSize="sm" color="fg.muted">
        A perna vendida é a primeira opção da cesta. A comprada usa o mesmo vencimento e a mesma quantidade.
      </Text>

      <PernaCompraTrava
        compra={compra}
        opcoesImportadas={opcoesDoVencimento}
        onAlterar={(parcial) => onCompra({ ...compra, ...parcial })}
        onEscolherImportada={(opcaoEscolhida) => onCompra(pernaCompraDaOpcao(opcaoEscolhida))}
      />
      {origemCompra === 'importada' && (
        <Text fontSize="sm" color="fg.muted">
          Sugerida pela opção importada do mesmo vencimento: o strike fica {formatBRL(parseBR(venda.strike) - parseBR(compra.strike))} abaixo da
          venda. A regra busca o equilíbrio da venda, de {formatBRL(equilibrioDaVenda(venda))}, e usa a opção mais próxima dele entre as de prêmio
          menor que o da venda.
        </Text>
      )}
      {(origemCompra === 'regra' || origemCompra === 'padrao') && (
        <Text fontSize="sm" color="fg.muted">
          Exemplo ilustrativo: sem opção importada, o prêmio da compra vem do modelo, com volatilidade de 32%.
        </Text>
      )}

      {resultado ? (
        <Grid templateColumns={{ base: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' }} gap={3}>
          <Kpi
            icone={<LuSigma />}
            label="Crédito líquido por opção"
            valor={formatBRL(resultado.creditoLiquido)}
            destaque
            cor={corDoValor(resultado.creditoLiquido)}
          />
          <Kpi icone={<LuArrowLeftRight />} label="Largura por opção" valor={formatBRL(resultado.largura)} />
          <Kpi
            icone={<LuTrendingDown />}
            label="Perda máxima total"
            valor={formatBRL(resultado.perdaMaxima)}
            cor={corDoValor(-resultado.perdaMaxima)}
          />
          <Kpi icone={<LuTarget />} label="Breakeven da ação" valor={formatBRL(resultado.breakeven)} />
        </Grid>
      ) : (
        <Text fontSize="sm" color="fg.muted">
          Para formar a trava, o strike da compra precisa ser menor que o da venda, e o crédito líquido (prêmio da venda menos o da compra) precisa
          ser positivo.
        </Text>
      )}

      {resultado && (
        <Stack gap={4}>
          <Stack gap={2}>
            <Heading size="md">Trava</Heading>
            <LineChart
              curvas={[
                { cor: COR_SERIES[2], nome: 'Trava (hoje)', pontos: curvas.totalHoje },
                { cor: COR_SERIES[3], nome: 'Trava no vencimento', pontos: curvas.totalVencimento },
              ]}
              minS={parametros.S * 0.6}
              maxS={parametros.S * 1.4}
              precoAtual={parametros.S}
              referencias={[
                { x: pernaTravaDe(pernas[0]).strike },
                { x: pernaTravaDe(pernas[1]).strike },
                { x: resultado.breakeven },
                { y: -resultado.perdaMaxima, rotulo: 'Perda máxima', posicao: 'base' },
              ]}
            />
          </Stack>
          <Stack gap={2}>
            <Heading size="md">Pernas</Heading>
            <LineChart
              curvas={[
                { cor: COR_SERIES[0], nome: 'Perna vendida (hoje)', pontos: curvas.vendaHoje },
                { cor: COR_SERIES[1], nome: 'Perna comprada (hoje)', pontos: curvas.compraHoje },
              ]}
              minS={parametros.S * 0.6}
              maxS={parametros.S * 1.4}
              precoAtual={parametros.S}
              referencias={[{ x: pernaTravaDe(pernas[0]).strike }, { x: pernaTravaDe(pernas[1]).strike }]}
            />
          </Stack>
        </Stack>
      )}
    </Stack>
  );
};

export { TravaSimulator };
