import { Box, Flex, Grid, IconButton, Text } from '@chakra-ui/react';
import { LuTrash2 } from 'react-icons/lu';
import { formatBRL, corDoValor } from '../../../../lib/formatacao/numbers';
import { indiceDaOpcao, rotuloDaOpcao } from '../../../../lib/simulador/cesta';
import { type SavedLeg } from '../../../../lib/simulador/simulator';
import { opcoesVencimento } from '../../../../lib/simulador/vencimentos';
import { Collapsible } from '../../../molecules/Collapsible/Collapsible';
import { NumberField } from '../../../atoms/NumberField/NumberField';
import { Select } from '../../../atoms/Select/Select';
import type { BasketLegProps } from './types/BasketLeg.types';
import { InfoTooltip } from '../../../atoms/InfoTooltip/InfoTooltip';

const SEM_IMPORTADA = 'manual';

// Uma opção da cesta: escolha de opção importada (ou manual) e os campos da posição
const BasketLeg = ({ numero, opcao, opcoesImportadas, resultadoHoje, onAlterar, onEscolherImportada, onRemover, titulo }: BasketLegProps) => {
  const indiceImportada = indiceDaOpcao(opcao, opcoesImportadas);
  const digitandoManual = indiceImportada === -1;

  return (
    <Collapsible
      acao={
        onRemover && (
          <InfoTooltip texto={`Remover opção ${numero}`} sublinhado={false}>
            <IconButton size="xs" variant="ghost" colorPalette="red" aria-label={`Remover opção ${numero}`} onClick={onRemover}>
              <LuTrash2 />
            </IconButton>
          </InfoTooltip>
        )
      }
      titulo={
        <Flex as="span" justify="space-between" align="center" gap={3} w="100%">
          <span>{titulo ?? `Opção ${numero}`}</span>
          <Text as="span" fontWeight="semibold" color={corDoValor(resultadoHoje)}>{formatBRL(resultadoHoje)}</Text>
        </Flex>
      }
    >
      <Box mb={3}>
        {opcoesImportadas.length === 0 ? (
          <Text fontSize="sm" color="fg.muted">Importe a planilha de opções na barra do topo para escolher uma opção aqui.</Text>
        ) : (
          <Select
            label="Opção importada"
            mostrarRotulo
            largura="100%"
            value={digitandoManual ? SEM_IMPORTADA : String(indiceImportada)}
            onChange={(v) => {
              if (v !== SEM_IMPORTADA) onEscolherImportada(opcoesImportadas[Number(v)]);
            }}
            opcoes={[
              { valor: SEM_IMPORTADA, label: 'Digitar manualmente' },
              ...opcoesImportadas.map((o, idx) => ({ valor: String(idx), label: rotuloDaOpcao(o) })),
            ]}
          />
        )}
      </Box>
      <Grid templateColumns={{ base: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' }} gap={3} alignItems="end">
        <Select label="C/V" mostrarRotulo largura="100%" value={opcao.cv} onChange={(v) => onAlterar({ cv: v as SavedLeg['cv'] })}
          opcoes={[{ valor: 'venda', label: 'Venda' }, { valor: 'compra', label: 'Compra' }]} />
        <NumberField label="Quantidade" casas={0} valor={opcao.qtd} onMudar={(qtd) => onAlterar({ qtd })} placeholder="ex.: 1.000" />
        {digitandoManual && (
          <>
            <Select label="Tipo" mostrarRotulo largura="100%" value={opcao.tipo} onChange={(v) => onAlterar({ tipo: v as SavedLeg['tipo'] })}
              opcoes={[{ valor: 'put', label: 'PUT' }, { valor: 'call', label: 'CALL' }]} />
            <Select label="Vencimento" mostrarRotulo largura="100%" value={opcao.venc} onChange={(v) => onAlterar({ venc: v })}
              opcoes={opcoesVencimento()} />
            <NumberField label="Strike" casas={2} valor={opcao.strike} onMudar={(strike) => onAlterar({ strike })} />
          </>
        )}
        <NumberField label="Preço de entrada" casas={2} moeda valor={opcao.entrada} onMudar={(entrada) => onAlterar({ entrada })} />
        <NumberField label="Volatilidade (%)" casas={1} valor={opcao.vol} onMudar={(vol) => onAlterar({ vol })} placeholder="implícita" />
      </Grid>
    </Collapsible>
  );
};

export { BasketLeg };
