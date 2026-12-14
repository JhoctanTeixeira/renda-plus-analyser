import { Box, Flex, SegmentGroup } from '@chakra-ui/react';
import { InfoTooltip } from '../../atoms/InfoTooltip/InfoTooltip';
import type { SegmentedControlProps } from './types/SegmentedControl.types';

// `icone` é opcional: aparece antes do rótulo

// Escolha única com o SegmentGroup do Chakra: a opção ativa fica destacada em verde pastel
const SegmentedControl = <T extends string>({
  opcoes,
  valor,
  onChange,
  label,
  somenteIconeNoMobile = false,
  larguraTotal = false,
}: SegmentedControlProps<T>) => (
  <SegmentGroup.Root
    aria-label={label}
    colorPalette="pastelGreen"
    size={{ base: 'xs', md: 'sm' }}
    maxW="100%"
    minW="0"
    width={larguraTotal ? '100%' : { base: '100%', md: 'auto' }}
    css={{ '& [data-part=item], & [data-part=trigger]': { flex: '1 1 0', minWidth: 0, justifyContent: 'center' } }}
    value={valor}
    onValueChange={(d) => {
      if (d.value !== null) onChange(d.value as T);
    }}
  >
    <SegmentGroup.Indicator bg="pastelGreen.solid" />
    {opcoes.map((o) => {
      const item = (
        <SegmentGroup.Item key={o.valor} value={o.valor} minH={{ base: '8', md: 'auto' }} aria-label={somenteIconeNoMobile ? o.label : undefined}>
          <SegmentGroup.ItemText>
            <Flex as="span" align="center" justify="center" gap={1.5} whiteSpace="nowrap">
              {o.icone}
              {somenteIconeNoMobile ? (
                <Box as="span" display={{ base: 'none', md: 'inline' }}>
                  {o.label}
                </Box>
              ) : (
                o.label
              )}
            </Flex>
          </SegmentGroup.ItemText>
          <SegmentGroup.ItemHiddenInput />
        </SegmentGroup.Item>
      );
      return somenteIconeNoMobile ? (
        <InfoTooltip key={o.valor} texto={o.label} sublinhado={false}>
          {item}
        </InfoTooltip>
      ) : (
        item
      );
    })}
  </SegmentGroup.Root>
);

export { SegmentedControl };

export type { Opcao, SegmentedControlProps } from './types/SegmentedControl.types';
