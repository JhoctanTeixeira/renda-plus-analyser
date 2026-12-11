import { Fragment } from 'react';
import { LuArrowRight, LuBookOpen } from 'react-icons/lu';
import { Box, Code, Flex, Heading, Link, Stack, Table, Text } from '@chakra-ui/react';
import { DataTable } from '../../atoms/DataTable/DataTable';
import { SectionHeader } from '../../molecules/SectionHeader/SectionHeader';
import { TextList } from '../../atoms/TextList/TextList';
import { TextListItem } from '../../atoms/TextListItem/TextListItem';

const SOURCES = [
  { label: 'B3 Bora Investir (opção de venda)', url: 'https://borainvestir.b3.com.br/glossario/opcoes-de-venda-put/' },
  { label: 'InfoMoney (garantias e códigos)', url: 'https://www.infomoney.com.br/?p=1983023' },
  { label: 'PUC-Rio (venda colateralizada de put)', url: 'https://www.maxwell.vrac.puc-rio.br/75002/75002.PDF' },
  {
    label: 'B3 (exercício de opções sobre ações)',
    url: 'https://www.b3.com.br/pt_br/produtos-e-servicos/negociacao/renda-variavel/opcoes-sobre-acoes.htm',
  },
];

const FLUXO_OPERACAO = [
  'Escolher o ativo',
  'Definir strike e vencimento',
  'Reservar a garantia',
  'Enviar a ordem e receber o prêmio',
  'Acompanhar até o vencimento',
];

const PROCEDIMENTO = [
  'Acesso à plataforma de investimentos e à grade de opções.',
  'Seleção do ativo (por exemplo, PETR4) e do tipo PUT.',
  'Seleção do vencimento de referência, em torno de 45 dias, ou entre 2 e 6 semanas.',
  'Definição da faixa de strike, entre a cotação atual e R$ 2,00 abaixo dela, validada por nível de suporte técnico ou pela banda inferior de Bollinger no gráfico diário.',
  'Verificação do volume diário, do spread entre compra e venda e da concentração de posições descobertas.',
  'Envio da ordem de venda limitada, próxima ao último negócio, com a garantia mantida separada.',
];

// Guia informativo sobre a venda de PUT coberta, com fontes ao final. Conteúdo educacional, sem recomendação de investimento.
const PutGuide = () => (
  <Stack gap={5}>
    <SectionHeader titulo="Guia da PUT Coberta" icone={<LuBookOpen />} subtitulo="Venda de PUT lastreada em caixa (cash-secured put)" />
    <Stack gap={5} lineHeight="tall">
      <Text>
        A venda de PUT coberta, também denominada venda de PUT lastreada em caixa ou <i>cash-secured put</i>, consiste na venda de uma opção de venda
        (PUT) com a manutenção, em garantia, de recursos suficientes para a aquisição das ações pelo preço de exercício (<i>strike</i>), caso a opção
        seja exercida.
      </Text>
      <Text>
        Nessa estratégia, o vendedor recebe um prêmio à vista na data da operação, em contrapartida à obrigação de adquirir o ativo pelo <i>strike</i>{' '}
        até o vencimento.
      </Text>

      <Box>
        <Heading size="md" mb={2}>
          Etapas da operação
        </Heading>
        <Flex direction={{ base: 'column', md: 'row' }} align={{ base: 'stretch', md: 'center' }} gap={2} mb={4}>
          {FLUXO_OPERACAO.map((etapa, indice) => (
            <Fragment key={etapa}>
              {indice > 0 && (
                <Box color="fg.muted" alignSelf="center" aria-hidden transform={{ base: 'rotate(90deg)', md: 'none' }}>
                  <LuArrowRight />
                </Box>
              )}
              <Box flex={{ md: 1 }} px={3} py={2} borderWidth="1px" rounded="md" bg="bg.subtle" fontSize="sm" textAlign="center">
                {indice + 1}. {etapa}
              </Box>
            </Fragment>
          ))}
        </Flex>
        <TextList ordenada gap={3} ps={5}>
          <TextListItem>
            <b>Seleção do ativo.</b> A escolha recai sobre um ativo que o investidor aceite adquirir e manter em carteira caso a cotação caia.
          </TextListItem>
          <TextListItem>
            <b>Definição do strike e do vencimento.</b> O <i>strike</i> costuma ser fixado abaixo da cotação atual, no nível considerado adequado para
            a entrada. Quanto mais distante da cotação, menor tende a ser o prêmio e menor a probabilidade de exercício. Vencimentos de 2 a 6 semanas
            são frequentemente utilizados como referência.
          </TextListItem>
          <TextListItem>
            <b>Constituição da garantia.</b> Recursos equivalentes a <Code>strike × quantidade de ações</Code> são mantidos separados como garantia.
            <Text fontSize="sm" color="fg.muted">
              Exemplo ilustrativo: 100 opções com strike de R$ 30,00 exigem R$ 3.000,00 de garantia.
            </Text>
          </TextListItem>
          <TextListItem>
            <b>Envio da ordem e recebimento do prêmio.</b> O prêmio é creditado conforme o prazo de liquidação do mercado de opções (em geral D+1 na
            B3) e pertence ao vendedor independentemente do comportamento da ação.
          </TextListItem>
          <TextListItem>
            <b>Acompanhamento até o vencimento.</b>
            <TextList ps={5} mt={1} gap={1}>
              <TextListItem>
                <i>Ação acima do strike:</i> a opção não é exercida. O vendedor retém o prêmio integral e a garantia é liberada.
              </TextListItem>
              <TextListItem>
                <i>Ação abaixo do strike:</i> a opção pode ser exercida, com aquisição das ações pelo <i>strike</i>. O custo médio efetivo é{' '}
                <Code>Strike − Prêmio recebido</Code>, sem considerar custos e tributos.
              </TextListItem>
              <TextListItem>
                <i>Antes do vencimento:</i> a posição pode ser encerrada pela compra da mesma PUT ou rolada para outro vencimento.
              </TextListItem>
            </TextList>
          </TextListItem>
        </TextList>
      </Box>

      <Box>
        <Heading size="md" mb={2}>
          Cenários no vencimento
        </Heading>
        <DataTable>
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeader>Situação no vencimento</Table.ColumnHeader>
              <Table.ColumnHeader>O que acontece</Table.ColumnHeader>
              <Table.ColumnHeader>Resultado</Table.ColumnHeader>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            <Table.Row>
              <Table.Cell>Ação acima do strike</Table.Cell>
              <Table.Cell>A opção não é exercida</Table.Cell>
              <Table.Cell>O prêmio integral é retido</Table.Cell>
            </Table.Row>
            <Table.Row>
              <Table.Cell>Ação igual ao strike</Table.Cell>
              <Table.Cell>Sem exercício ou exercício no limite</Table.Cell>
              <Table.Cell>O prêmio é retido, e a aquisição ao strike fica no limite</Table.Cell>
            </Table.Row>
            <Table.Row>
              <Table.Cell>Ação abaixo do strike</Table.Cell>
              <Table.Cell>Aquisição das ações pelo strike</Table.Cell>
              <Table.Cell>Custo efetivo de strike − prêmio, com exposição à queda do ativo</Table.Cell>
            </Table.Row>
          </Table.Body>
        </DataTable>
        <Text fontSize="sm" color="fg.muted" mt={3}>
          Exemplo ilustrativo: strike de R$ 30,00, prêmio de R$ 1,30 por opção e 100 opções.
        </Text>
        <Box mt={2}>
          <DataTable>
            <Table.Header>
              <Table.Row>
                <Table.ColumnHeader>Cotação no vencimento</Table.ColumnHeader>
                <Table.ColumnHeader>Exercício</Table.ColumnHeader>
                <Table.ColumnHeader>Resultado</Table.ColumnHeader>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              <Table.Row>
                <Table.Cell>R$ 35,00</Table.Cell>
                <Table.Cell>Não há</Table.Cell>
                <Table.Cell>Prêmio de R$ 130,00 retido, sem compra de ações</Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>R$ 30,00</Table.Cell>
                <Table.Cell>Sem exercício ou no limite</Table.Cell>
                <Table.Cell>Prêmio de R$ 130,00 retido</Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>R$ 25,00</Table.Cell>
                <Table.Cell>Compra de 100 ações por R$ 3.000,00</Table.Cell>
                <Table.Cell>Custo efetivo de R$ 28,70 por ação, com perda de R$ 370,00 frente à cotação de R$ 25,00</Table.Cell>
              </Table.Row>
            </Table.Body>
          </DataTable>
        </Box>
      </Box>

      <Box>
        <Heading size="md" mb={2}>
          Conceitos fundamentais
        </Heading>
        <TextList gap={2} ps={5}>
          <TextListItem>
            <b>Valor da opção (último negócio):</b> preço unitário do negócio realizado mais recentemente na negociação.
          </TextListItem>
          <TextListItem>
            <b>Prêmio total:</b> valor negociado multiplicado pela quantidade de opções.
            <Text fontSize="sm" color="fg.muted">
              Exemplo ilustrativo: R$ 1,30 × 100 opções = R$ 130,00.
            </Text>
          </TextListItem>
          <TextListItem>
            <b>Fatores que influenciam o prêmio:</b> quanto mais próximo da cotação estiver o <i>strike</i>, maior tende a ser o prêmio. Prazos
            maiores, maior volatilidade do ativo e quedas mais acentuadas no dia também tendem a elevá-lo.
          </TextListItem>
          <TextListItem>
            <b>Livro de ofertas:</b> reúne as ofertas de compra (<i>bid</i>) e de venda (<i>ask</i>). A venda a mercado tende a ocorrer pela melhor
            oferta de compra, e a compra a mercado, pela melhor oferta de venda. Os nomes dos botões de envio variam conforme a corretora.
          </TextListItem>
          <TextListItem>
            <b>Spread:</b> diferença entre a melhor oferta de compra e a melhor oferta de venda. Com spread amplo, o envio a mercado é menos adequado,
            sendo usual a ordem limitada próxima ao último negócio ou ao ponto médio do spread.
          </TextListItem>
        </TextList>
      </Box>

      <Box>
        <Heading size="md" mb={2}>
          Análise técnica com Bandas de Bollinger
        </Heading>
        <Text mb={2}>A análise pode utilizar o gráfico diário com média móvel de 20 períodos e 2 desvios padrão.</Text>
        <TextList gap={2} ps={5}>
          <TextListItem>
            <b>Banda inferior como referência de strike:</b> indica uma região estatisticamente esticada para baixo. Essa utilização pressupõe média
            central lateral ou em alta leve; tocar a banda inferior não caracteriza, por si só, um fundo.
          </TextListItem>
          <TextListItem>
            <b>Largura das bandas como medida de volatilidade:</b> bandas em expansão indicam maior volatilidade, com prêmios mais elevados e maior
            risco de atingimento do <i>strike</i>. Bandas estreitas (<i>squeeze</i>) indicam baixa volatilidade recente, com prêmios menores e risco
            de movimento brusco.
          </TextListItem>
        </TextList>
      </Box>

      <Box>
        <Heading size="md" mb={2}>
          Liquidez e classificação das posições
        </Heading>
        <TextList gap={2} ps={5}>
          <TextListItem>
            <b>Volume e liquidez:</b> volume diário elevado e spread reduzido facilitam a recompra ou a rolagem da PUT antes do vencimento.
          </TextListItem>
          <TextListItem>
            <b>Classificação das posições:</b> coberta, com lastro integral (caixa, no caso de PUT, ou ações, no caso de CALL); travada, combinação de
            opções que limita ganho e perda máximos; e descoberta, sem lastro direto correspondente, sustentada por margem.
          </TextListItem>
          <TextListItem>
            <b>Concentração de posições descobertas:</b> séries com concentração elevada de posições descobertas próximas à cotação atual podem
            amplificar movimentos, sobretudo quando o volume diário é baixo.
          </TextListItem>
        </TextList>
      </Box>

      <Box>
        <Heading size="md" mb={2}>
          Proventos e ajuste do strike
        </Heading>
        <Text>
          O ajuste ocorre na Data-Ex, pregão seguinte à Data-Com, e não na data de pagamento do provento. Nessa data, a B3 desconta o valor do
          provento da cotação da ação e do <i>strike</i> da PUT, com a indicação <Code>/ED</Code> no código da opção. A distância percentual entre
          cotação e <i>strike</i>é preservada, o prêmio recebido permanece integralmente com o vendedor e o valor necessário para o exercício (
          <Code>strike × quantidade</Code>) diminui conforme o novo <i>strike</i> ajustado. Como o vendedor não detém as ações na Data-Com, não faz
          jus ao provento.
        </Text>
      </Box>

      <Box>
        <Heading size="md" mb={2}>
          Riscos
        </Heading>
        <TextList gap={2} ps={5}>
          <TextListItem>
            <b>Queda acentuada:</b> o prêmio compensa apenas parte da desvalorização. Se a cotação cair substancialmente abaixo do <i>strike</i>, a
            aquisição ocorre por valor superior ao preço de mercado.
          </TextListItem>
          <TextListItem>
            <b>Custo de oportunidade:</b> em alta da ação, o ganho fica limitado ao prêmio recebido, sem participação na valorização.
          </TextListItem>
          <TextListItem>
            <b>Liquidez e custos:</b> convém observar volume, spread e eventos próximos, como divulgação de resultados e datas de Data-Com de
            proventos.
          </TextListItem>
        </TextList>
      </Box>

      <Box>
        <Heading size="md" mb={2}>
          Procedimento na plataforma
        </Heading>
        <TextList ordenada ps={5} gap={1}>
          {PROCEDIMENTO.map((etapa) => (
            <TextListItem key={etapa}>{etapa}</TextListItem>
          ))}
        </TextList>
      </Box>

      <Text fontSize="sm" color="fg.muted">
        Conteúdo de caráter informativo e educacional. Não constitui recomendação de investimento.
      </Text>

      <Text fontSize="xs" color="fg.muted">
        Fontes:{' '}
        {SOURCES.map((f, i) => (
          <Fragment key={f.url}>
            {i > 0 && ' · '}
            <Link href={f.url} target="_blank" rel="noopener noreferrer" color="fg.info">
              {f.label}
            </Link>
          </Fragment>
        ))}
      </Text>
    </Stack>
  </Stack>
);

export { PutGuide };
