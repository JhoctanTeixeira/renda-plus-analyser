import { LuCircleDollarSign, LuCoins, LuTarget, LuTrendingUp } from 'react-icons/lu';
import { Grid, Stack, Text } from '@chakra-ui/react';
import { formatBRL, formatPercent } from '../../../lib/formatacao/numbers';
import { Explanation } from '../../molecules/Explanation/Explanation';
import { ExplanationItem } from '../../molecules/ExplanationItem/ExplanationItem';
import { Kpi } from '../../molecules/Kpi/Kpi';
import { SectionHeader } from '../../molecules/SectionHeader/SectionHeader';
import { SegmentedControl } from '../../molecules/SegmentedControl/SegmentedControl';
import { NumberField } from '../../atoms/NumberField/NumberField';
import { usePrecoTeto } from './hooks/usePrecoTeto';
import type { MetodoTeto } from './types/PrecoTeto.types';

const TRACO = '—';
const SUBTITULO: Record<MetodoTeto, string> = {
  bazin: 'Método Bazin: preço teto pela média dos dividendos dos últimos 5 anos',
  gordon: 'Método Gordon: preço teto pelo dividendo, a taxa e o crescimento',
  graham: 'Método Graham: preço teto pelo lucro e pelo valor patrimonial por ação',
};
const COLUNAS = { base: 'repeat(2, minmax(0, 1fr))', md: 'repeat(2, minmax(0, 1fr))' };

const PrecoTeto = () => {
  const { campos, strike, teto, distancia, custoEfetivo, taxaNaoSupera, atualizar } = usePrecoTeto();
  const bazin = campos.metodo === 'bazin';

  return (
    <Stack gap={5}>
      <SectionHeader
        titulo="Preço Teto"
        icone={<LuCircleDollarSign />}
        subtitulo={SUBTITULO[campos.metodo]}
        explicacao={
          <Explanation titulo="Preço Teto">
            <ExplanationItem icone={<LuCoins />}>
              <Text>
                Método Bazin: preço teto = média dos dividendos por ação dos últimos 5 anos (soma ÷ 5) ÷ meta de dividend yield, que o método usa
                como 6%. Exemplo ilustrativo: soma de R$ 3,92 e meta de 6% dão teto de R$ 13,07.
              </Text>
              <Text>
                Método Graham: preço teto = raiz de 22,5 × LPA × VPA. Exemplo ilustrativo: LPA de R$ 2,00 e VPA de R$ 10,00 dão teto de R$ 21,21.
              </Text>
              <Text>
                Método Gordon: preço teto = D1 ÷ (taxa de retorno − crescimento), com D1 = dividendo atual × (1 + crescimento). A taxa precisa ser maior
                que o crescimento. Exemplo ilustrativo: dividendo de R$ 1,00, taxa de 12% e crescimento de 4% dão teto de R$ 13,00.
              </Text>
            </ExplanationItem>
            <ExplanationItem icone={<LuTarget />}>
              <Text>
                A distância compara o strike com o teto. Valor negativo significa strike abaixo do teto. O strike começa com o do simulador e pode ser
                editado aqui. Com prêmio preenchido, o custo efetivo é o strike menos o prêmio: o preço que a ação custa se a PUT for exercida.
              </Text>
            </ExplanationItem>
            <ExplanationItem icone={<LuTrendingUp />}>
              <Text>Os valores digitados são de sua responsabilidade: confira os dividendos nos comunicados da empresa. Este cálculo não é recomendação de investimento.</Text>
            </ExplanationItem>
          </Explanation>
        }
      />

      <SegmentedControl<MetodoTeto>
        label="Método"
        opcoes={[
          { valor: 'bazin', label: 'Bazin' },
          { valor: 'gordon', label: 'Gordon' },
          { valor: 'graham', label: 'Graham' },
        ]}
        valor={campos.metodo}
        onChange={(metodo) => atualizar({ metodo })}
      />

      <Grid templateColumns={COLUNAS} gap={3} alignItems="end">
        {bazin ? (
          <>
            <NumberField
              label="Soma dos dividendos por ação (5 anos)"
              valor={campos.soma}
              onMudar={(soma) => atualizar({ soma })}
              casas={2}
              moeda
              placeholder="R$ 0,00"
              ajuda="Soma de todos os dividendos por ação pagos nos últimos 5 anos. Vazio: sem teto."
            />
            <NumberField label="Meta de DY" valor={campos.meta} onMudar={(meta) => atualizar({ meta })} casas={1} placeholder="ex.: 6" ajuda="Dividend yield de referência, em % ao ano. O método Bazin usa 6%." />
          </>
        ) : campos.metodo === 'graham' ? (
          <>
            <NumberField label="Lucro por ação (LPA)" valor={campos.lpa} onMudar={(lpa) => atualizar({ lpa })} casas={2} moeda placeholder="R$ 0,00" ajuda="Lucro por ação dos últimos 12 meses. Precisa ser positivo." />
            <NumberField label="Valor patrimonial por ação (VPA)" valor={campos.vpa} onMudar={(vpa) => atualizar({ vpa })} casas={2} moeda placeholder="R$ 0,00" ajuda="Patrimônio líquido dividido pelo número de ações. Precisa ser positivo." />
          </>
        ) : (
          <>
            <NumberField
              label="Dividendo atual (D0)"
              valor={campos.dividendoAtual}
              onMudar={(dividendoAtual) => atualizar({ dividendoAtual })}
              casas={2}
              moeda
              placeholder="R$ 0,00"
              ajuda="Dividendo por ação pago nos últimos 12 meses."
            />
            <NumberField
              label="Taxa de retorno (r)"
              valor={campos.taxaRetorno}
              onMudar={(taxaRetorno) => atualizar({ taxaRetorno })}
              casas={1}
              placeholder="ex.: 12"
              ajuda="Retorno que você exige da ação, em % ao ano."
            />
            <NumberField
              label="Crescimento (g)"
              valor={campos.crescimento}
              onMudar={(crescimento) => atualizar({ crescimento })}
              casas={1}
              placeholder="ex.: 4"
              ajuda="Crescimento esperado do dividendo, em % ao ano."
            />
          </>
        )}
      </Grid>

      <Grid templateColumns={COLUNAS} gap={3} alignItems="end">
        <NumberField
          label="Strike"
          valor={campos.strike !== '' ? campos.strike : strike}
          onMudar={(texto) => atualizar({ strike: texto })}
          casas={2}
          moeda
          placeholder="R$ 0,00"
          ajuda="Começa com o strike do simulador. Apagar o campo volta a usar o do simulador."
        />
        <NumberField
          label="Prêmio (opcional)"
          valor={campos.premio}
          onMudar={(premio) => atualizar({ premio })}
          casas={2}
          moeda
          placeholder="R$ 0,00"
          ajuda="Prêmio recebido pela PUT vendida. Vazio: não calcula o custo efetivo."
        />
      </Grid>

      {taxaNaoSupera ? (
        <Text fontSize="sm" color="perda.fg">
          Taxa deve ser maior que o crescimento.
        </Text>
      ) : (
        <Grid templateColumns={COLUNAS} gap={3}>
          <Kpi label="Preço teto" valor={teto === null ? TRACO : formatBRL(teto)} destaque icone={<LuCircleDollarSign />} />
          <Kpi label="Distância do strike" valor={distancia === null ? TRACO : formatPercent(distancia * 100)} icone={<LuTarget />} />
        </Grid>
      )}
      {custoEfetivo !== null && campos.premio.trim() !== '' && (
        <Kpi label="Custo efetivo da PUT" valor={formatBRL(custoEfetivo)} icone={<LuCoins />} />
      )}
    </Stack>
  );
};

export { PrecoTeto };
