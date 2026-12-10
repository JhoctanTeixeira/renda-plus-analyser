import { Box, Button, Flex, Grid, Input, Text } from '@chakra-ui/react';
import { LuTrash2 } from 'react-icons/lu';
import { DATA_DO_CONTROLE, TYPE_NAMES, type SavedCurve } from '../../../lib/curvas';
import { opcoesVencimento } from '../../../lib/vencimentos';
import type { SimulatorMode } from '../../../lib/curvas';
import { CheckboxField } from '../../atoms/CheckboxField/CheckboxField';
import { NumberField } from '../../atoms/NumberField/NumberField';
import { Select } from '../../atoms/Select/Select';

type Props = {
  numero: number;
  curva: SavedCurve;
  modo: SimulatorMode;
  onAlterar: (parcial: Partial<SavedCurve>) => void;
  onRemover: () => void;
};

// Uma linha da tabela de curvas: mostrar no gráfico, cor, tipo, data e volatilidade
const CurveRow = ({ numero, curva: c, modo, onAlterar, onRemover }: Props) => {
  return (
    <Box borderWidth="1px" rounded="md" p={3}>
        <Flex justify="space-between" align="center" mb={3} gap={3}>
          <Flex gap={3} align="center">
            <Text fontWeight="semibold">Curva {numero}</Text>
            <CheckboxField marcado={c.ver} onMudar={(ver) => onAlterar({ ver })} label="Mostrar no gráfico" nomeAcessivel={`Ver curva ${numero}`} />
            <Input type="color" size="sm" w="40px" h="28px" p={0} value={c.cor} onChange={(e) => onAlterar({ cor: e.target.value })} aria-label={`Cor da curva ${numero}`} />
          </Flex>
          <Button size="xs" variant="ghost" colorPalette="red" aria-label={`Remover curva ${numero}`} onClick={onRemover}>
            <LuTrash2 />
          </Button>
        </Flex>
        <Grid templateColumns={{ base: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' }} gap={3} alignItems="end">
          <Select label="Tipo" mostrarRotulo largura="100%" value={c.tipo} onChange={(v) => onAlterar({ tipo: v as SavedCurve['tipo'] })}
            opcoes={Object.entries(TYPE_NAMES).map(([valor, label]) => ({ valor, label }))} />
          <Select label="Data" mostrarRotulo largura="100%" value={c.data} onChange={(v) => onAlterar({ data: v })}
            opcoes={[{ valor: 'hoje', label: 'Hoje' }, { valor: DATA_DO_CONTROLE, label: 'Data do controle (passagem do tempo)' }, ...opcoesVencimento()]} />
          <NumberField label="Volatilidade (%)" casas={1} valor={c.vol} onMudar={(vol) => onAlterar({ vol })} placeholder={modo === 'vol' ? 'do controle' : 'implícita'} />
        </Grid>
    </Box>
  );
};

export { CurveRow };
