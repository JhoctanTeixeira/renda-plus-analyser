import { Field, Flex, IconButton } from '@chakra-ui/react';
import { LuInfo } from 'react-icons/lu';
import { InfoTooltip } from '../InfoTooltip/InfoTooltip';
import { NumericInput } from '../NumericInput/NumericInput';
import type { NumberFieldProps } from './types/NumberField.types';

// Campo numérico com rótulo acima, formatado ao sair (ex.: "5.000,00" ou "R$ 5.000,00")
const NumberField = ({ label, valor, onMudar, casas, moeda = false, placeholder, obrigatorio = false, ajuda, tamanhoRotulo = 'sm' }: NumberFieldProps) => (
  <Field.Root required={obrigatorio}>
    <Flex align="center" gap={1}>
      <Field.Label fontSize={tamanhoRotulo}>
        {label}
        {obrigatorio && <Field.RequiredIndicator />}
      </Field.Label>
      {ajuda && (
        <InfoTooltip texto={ajuda} sublinhado={false}>
          <IconButton size="xs" variant="ghost" h="8" w="8" minW="8" aria-label={`Sobre ${label}`}>
            <LuInfo />
          </IconButton>
        </InfoTooltip>
      )}
    </Flex>
    <NumericInput valor={valor} onMudar={onMudar} casas={casas} moeda={moeda} placeholder={placeholder} />
  </Field.Root>
);

export { NumberField };

export type { NumberFieldProps } from './types/NumberField.types';
