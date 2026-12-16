import { Grid, Stack, Text } from '@chakra-ui/react';
import { parseBR } from '../../../lib/formatacao/numbers';
import { rotuloDaOpcao } from '../../../lib/simulador/cesta';
import { NumberField } from '../../atoms/NumberField/NumberField';
import { Select } from '../../atoms/Select/Select';
import type { PernaCompraTravaProps } from './types/PernaCompraTrava.types';

const SEM_IMPORTADA = 'manual';

// Perna comprada da trava: opção importada (ou digitada) e os campos de preço. Vencimento e quantidade vêm da perna vendida, então não aparecem aqui
const PernaCompraTrava = ({ compra, opcoesImportadas, onAlterar, onEscolherImportada }: PernaCompraTravaProps) => {
  const indiceImportada = opcoesImportadas.findIndex((o) => o.strike === parseBR(compra.strike));

  return (
    <Stack gap={3}>
      {opcoesImportadas.length === 0 ? (
        <Text fontSize="sm" color="fg.muted">
          Importe a planilha de opções na barra do topo para escolher uma opção aqui.
        </Text>
      ) : (
        <Select
          label="Opção importada"
          mostrarRotulo
          largura="100%"
          value={indiceImportada === -1 ? SEM_IMPORTADA : String(indiceImportada)}
          onChange={(v) => {
            if (v !== SEM_IMPORTADA) onEscolherImportada(opcoesImportadas[Number(v)]);
          }}
          opcoes={[
            { valor: SEM_IMPORTADA, label: 'Digitar manualmente' },
            ...opcoesImportadas.map((o, idx) => ({ valor: String(idx), label: rotuloDaOpcao(o) })),
          ]}
        />
      )}
      <Grid templateColumns={{ base: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' }} gap={3} alignItems="end">
        <NumberField
          label="Strike"
          casas={2}
          moeda
          obrigatorio
          valor={compra.strike}
          onMudar={(strike) => onAlterar({ strike })}
          placeholder="R$ 0,00"
        />
        <NumberField
          label="Preço de entrada"
          casas={2}
          moeda
          obrigatorio
          valor={compra.entrada}
          onMudar={(entrada) => onAlterar({ entrada })}
          placeholder="R$ 0,00"
        />
        <NumberField label="Volatilidade (%)" casas={1} valor={compra.vol} onMudar={(vol) => onAlterar({ vol })} placeholder="implícita" />
      </Grid>
    </Stack>
  );
};

export { PernaCompraTrava };
