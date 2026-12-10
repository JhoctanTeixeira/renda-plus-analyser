import { Fragment } from 'react';
import { LuBookOpen } from 'react-icons/lu';
import { Box, Code, Heading, Link,  Stack, Text, Table } from '@chakra-ui/react';
import { DataTable } from '../../atoms/DataTable/DataTable';
import { SectionHeader } from '../../molecules/SectionHeader/SectionHeader';
import { TextList } from '../../atoms/TextList/TextList';
import { TextListItem } from '../../atoms/TextListItem/TextListItem';

const SOURCES = [
  { label: 'B3 Bora Investir (opção de venda)', url: 'https://borainvestir.b3.com.br/glossario/opcoes-de-venda-put/' },
  { label: 'InfoMoney (garantias e códigos)', url: 'https://www.infomoney.com.br/?p=1983023' },
  { label: 'PUC-Rio (venda colateralizada de put)', url: 'https://www.maxwell.vrac.puc-rio.br/75002/75002.PDF' },
  { label: 'B3 (exercício de opções sobre ações)', url: 'https://www.b3.com.br/pt_br/produtos-e-servicos/negociacao/renda-variavel/opcoes-sobre-acoes.htm' },
];

const STEPS = [
  'Acessar a plataforma de investimentos e a grade de opções.',
  'Escolher o ativo (por exemplo, PETR4) e o tipo PUT.',
  'Escolher o vencimento mais próximo de 45 dias úteis.',
  'Definir a faixa de strike: entre o preço atual da ação e R$ 2,00 abaixo dele.',
  'Adicionar o código escolhido na grade de cotações.',
  'Abrir a boleta de venda, preencher quantidade e preço e confirmar a operação.',
];

// Guia educativo sobre a venda de PUT coberta, recolhido em acordeão e com fontes ao final
const PutGuide = () => (
  <Stack gap={5}>
    <SectionHeader titulo="Guia da PUT Coberta" icone={<LuBookOpen />} subtitulo="Venda de PUT lastreada em caixa (cash-secured put), passo a passo" />
    <Stack gap={5} lineHeight="tall">
      <Text>
        A venda de PUT coberta, também chamada de venda de PUT lastreada em caixa ou <i>cash-secured put</i>, consiste em vender uma opção de venda (PUT)
        e manter em garantia o dinheiro suficiente para comprar as ações no preço de exercício (<i>strike</i>), caso você seja exercido.
      </Text>
      <Text>
        Na prática, você <b>recebe um prêmio à vista hoje</b> para assumir o compromisso de comprar uma ação por um preço combinado até uma data específica.
      </Text>

      <Box>
        <Heading size="md" mb={2}>Como executar passo a passo</Heading>
        <TextList ordenada gap={3} ps={5}>
          <TextListItem>
            <b>Escolha a ação que você gostaria de ter na carteira.</b> Só venda PUT de um ativo que você aceitaria comprar e segurar se o mercado cair.
          </TextListItem>
          <TextListItem>
            <b>Defina o strike e o vencimento.</b> O strike deve ser um preço abaixo da cotação atual que você considere atrativo para entrar. Quanto mais
            distante do preço atual, menor o prêmio e menor a chance de exercício. Prazos curtos a médios (em geral de 2 a 6 semanas) costumam equilibrar
            bem retorno e controle do tempo.
          </TextListItem>
          <TextListItem>
            <b>Separe a cobertura.</b> Reserve o valor equivalente a <Code>strike × quantidade de ações</Code>.
            <Text fontSize="sm" color="fg.muted">
              Exemplo: vender 100 opções com strike de R$ 30,00 exige R$ 3.000,00 de lastro.
            </Text>
          </TextListItem>
          <TextListItem>
            <b>Envie a ordem de venda e receba o prêmio.</b> O prêmio entra na sua conta conforme o prazo de liquidação do mercado de opções (em geral D+1
            na B3). Esse valor é seu, independentemente do rumo da ação.
          </TextListItem>
          <TextListItem>
            <b>Acompanhe até o vencimento e decida.</b>
            <TextList ps={5} mt={1} gap={1}>
              <TextListItem>
                <i>Ação acima do strike:</i> a opção não é exercida. Você fica com o prêmio integral, e a garantia fica livre para outro ciclo.
              </TextListItem>
              <TextListItem>
                <i>Ação abaixo do strike:</i> você pode ser exercido e comprar as ações pelo strike. O custo médio efetivo será{' '}
                <Code>Strike − Prêmio recebido</Code>, sem contar custos e impostos.
              </TextListItem>
              <TextListItem>
                <i>Antes do vencimento:</i> você pode zerar a posição comprando a mesma PUT de volta, ou rolar a operação para outro vencimento.
              </TextListItem>
            </TextList>
          </TextListItem>
        </TextList>
      </Box>

      <Box>
        <Heading size="md" mb={2}>Cenários possíveis no vencimento</Heading>
        <DataTable>
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeader>Situação no vencimento</Table.ColumnHeader>
              <Table.ColumnHeader>O que acontece</Table.ColumnHeader>
              <Table.ColumnHeader>Resultado prático</Table.ColumnHeader>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            <Table.Row>
              <Table.Cell>Ação acima do strike</Table.Cell>
              <Table.Cell>Opção não é exercida</Table.Cell>
              <Table.Cell>Você embolsa 100% do prêmio</Table.Cell>
            </Table.Row>
            <Table.Row>
              <Table.Cell>Ação igual ao strike</Table.Cell>
              <Table.Cell>Sem exercício ou exercício no limite</Table.Cell>
              <Table.Cell>Você embolsa o prêmio e fica na borda de entrada</Table.Cell>
            </Table.Row>
            <Table.Row>
              <Table.Cell>Ação abaixo do strike</Table.Cell>
              <Table.Cell>Você compra as ações no strike</Table.Cell>
              <Table.Cell>Você compra mais barato do que o strike (strike − prêmio), mas carrega a queda da ação</Table.Cell>
            </Table.Row>
          </Table.Body>
        </DataTable>
      </Box>

      <Box>
        <Heading size="md" mb={2}>Atenção antes de enviar a ordem</Heading>
        <TextList ps={5} gap={2}>
          <TextListItem>
            <b>Queda forte:</b> o prêmio protege apenas uma parte da queda. Se a ação cair muito abaixo do strike, você comprará um ativo já desvalorizado.
          </TextListItem>
          <TextListItem>
            <b>Custo de oportunidade:</b> se a ação disparar, seu ganho fica limitado ao prêmio recebido, porque você não possui a ação e não participa da alta.
          </TextListItem>
          <TextListItem>
            <b>Liquidez e custos:</b> prefira opções com bom volume e spread curto entre compra e venda.
          </TextListItem>
        </TextList>
      </Box>

      <Box>
        <Heading size="md" mb={2}>Passos gerais na plataforma</Heading>
        <TextList ordenada ps={5} gap={1} fontSize="sm">
          {STEPS.map((p) => (
            <TextListItem key={p}>{p}</TextListItem>
          ))}
        </TextList>
      </Box>

      <Text fontSize="xs" color="fg.muted">
        Fontes:{' '}
        {SOURCES.map((f, i) => (
          <Fragment key={f.url}>
            {i > 0 && ' · '}
            <Link href={f.url} target="_blank" rel="noopener noreferrer" color="fg.info">{f.label}</Link>
          </Fragment>
        ))}
      </Text>
    </Stack>
  </Stack>
);

export { PutGuide };
