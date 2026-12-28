import type { ReactNode } from 'react';
import { Box, Button, Flex, Stack, Table, Text } from '@chakra-ui/react';
import { LuArrowDown, LuArrowUp, LuArrowUpDown, LuLayoutGrid } from 'react-icons/lu';
import { DataTable } from '../../atoms/DataTable/DataTable';
import { RangeSliderField } from '../../atoms/RangeSliderField/RangeSliderField';
import { Select } from '../../atoms/Select/Select';
import { SectionHeader } from '../../molecules/SectionHeader/SectionHeader';
import { SegmentedControl } from '../../molecules/SegmentedControl/SegmentedControl';
import { formatNumber } from '../../../lib/formatacao/numbers';
import type { TipoFiltro } from '../../../lib/grade/gradeOpcoes';
import { useGradeDeOpcoes } from './hooks/useGradeDeOpcoes';
import { COLUNAS_DA_GRADE, OPCOES_ESTILO, OPCOES_POSICAO } from './types/GradeDeOpcoes.types';

const OPCOES_TIPO: { valor: TipoFiltro; label: string }[] = [
  { valor: 'todas', label: 'Todas' },
  { valor: 'CALL', label: 'CALL' },
  { valor: 'PUT', label: 'PUT' },
];

// Grade de opções da PETR4 com os dados da brapi, só para consulta: filtros por vencimento, tipo, faixa de strike e,
// no cabeçalho, por estilo e posição; ordenação por coluna
const GradeDeOpcoes = () => {
  const grade = useGradeDeOpcoes();

  // Filtros que aparecem na linha abaixo do cabeçalho, na coluna da própria opção
  const filtrosDoCabecalho: Record<string, ReactNode> = {
    estilo: (
      <Select
        label="Filtrar Mod."
        value={grade.estilo}
        onChange={(v) => grade.definirEstilo(v as typeof grade.estilo)}
        opcoes={OPCOES_ESTILO}
        largura="4.5rem"
      />
    ),
    posicao: (
      <Select
        label="Filtrar A/I/OTM"
        value={grade.posicao}
        onChange={(v) => grade.definirPosicao(v as typeof grade.posicao)}
        opcoes={OPCOES_POSICAO}
        largura="5.5rem"
      />
    ),
  };

  return (
    <Stack gap={4}>
      <SectionHeader titulo="Grade de opções" subtitulo={`Opções de ${grade.simbolo} da brapi, para consulta`} icone={<LuLayoutGrid />} />

      <Flex gap={3} wrap="wrap" align="flex-end">
        <Select
          label="Vencimento"
          value={grade.vencimentoIso ?? ''}
          largura="16rem"
          onChange={(v) => grade.definirVencimento(v)}
          opcoes={grade.opcoesVencimento}
        />
        <SegmentedControl label="Tipo" valor={grade.tipo} onChange={grade.definirTipo} opcoes={OPCOES_TIPO} />
        <Box w={{ base: '100%', md: '20rem' }}>
          <RangeSliderField
            label="Faixa de strikes"
            valor={grade.faixa}
            onMudar={grade.definirFaixa}
            min={grade.limitesDosStrikes[0]}
            max={grade.limitesDosStrikes[1]}
            step={0.01}
            formatar={(v) => formatNumber(v, 2)}
            desabilitado={grade.limitesDosStrikes[0] === grade.limitesDosStrikes[1]}
          />
        </Box>
      </Flex>

      <Text fontSize="sm" color="fg.muted">
        {grade.carregando ? 'Carregando opções…' : `${grade.linhas.length} opções. Campos sem dado da brapi ficam com "—".`}
      </Text>

      <DataTable>
        <Table.Root size="sm">
          <Table.Header>
            <Table.Row>
              {COLUNAS_DA_GRADE.map((coluna) => {
                const ativa = grade.ordem.coluna === coluna.chave;
                const Icone = ativa ? (grade.ordem.direcao === 1 ? LuArrowUp : LuArrowDown) : LuArrowUpDown;
                return (
                  <Table.ColumnHeader
                    key={coluna.chave}
                    textAlign={coluna.alinhamento}
                    aria-sort={ativa ? (grade.ordem.direcao === 1 ? 'ascending' : 'descending') : 'none'}
                  >
                    <Button variant="ghost" size="xs" onClick={() => grade.ordenarPor(coluna.chave)} aria-label={`Ordenar por ${coluna.rotulo}`}>
                      {coluna.rotulo}
                      <Icone />
                    </Button>
                  </Table.ColumnHeader>
                );
              })}
            </Table.Row>
            <Table.Row>
              {COLUNAS_DA_GRADE.map((coluna) => (
                <Table.ColumnHeader key={coluna.chave} textAlign={coluna.alinhamento} fontWeight="normal" py={1}>
                  {filtrosDoCabecalho[coluna.chave]}
                </Table.ColumnHeader>
              ))}
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {grade.linhas.map((linha) => (
              <Table.Row key={linha.ticker}>
                {COLUNAS_DA_GRADE.map((coluna) => (
                  <Table.Cell key={coluna.chave} textAlign={coluna.alinhamento} whiteSpace="nowrap">
                    {coluna.formatar(linha)}
                  </Table.Cell>
                ))}
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Root>
      </DataTable>
    </Stack>
  );
};

export { GradeDeOpcoes };
