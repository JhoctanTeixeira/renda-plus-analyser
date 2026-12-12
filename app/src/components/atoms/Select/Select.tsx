import { createListCollection, Field, Portal, Select as ChakraSelect } from '@chakra-ui/react';
import { useMemo } from 'react';
import { LuCheck, LuChevronDown } from 'react-icons/lu';
import type { SelectProps } from './types/Select.types';

// Seletor com a aparência do app: gatilho com a cor da marca e lista suspensa própria, no lugar do seletor nativo
const Select = ({ value, onChange, opcoes, label, mostrarRotulo = false, largura, obrigatorio = false }: SelectProps) => {
  const colecao = useMemo(
    () => createListCollection({ items: opcoes.map((o) => ({ label: o.label, value: o.valor })) }),
    [opcoes],
  );

  const seletor = (
    <ChakraSelect.Root
      collection={colecao}
      value={value ? [value] : []}
      onValueChange={(detalhe) => {
        const escolhido = detalhe.value[0];
        if (escolhido !== undefined) onChange(escolhido);
      }}
      size="sm"
      width={largura ?? 'auto'}
      positioning={{ sameWidth: true }}
    >
      <ChakraSelect.Control>
        <ChakraSelect.Trigger
          aria-label={label}
          minH="8"
          bg="pastelGreen.subtle"
          borderColor="pastelGreen.solid"
          _hover={{ borderColor: 'pastelGreen.emphasized' }}
          _open={{ borderColor: 'pastelGreen.emphasized' }}
        >
          <ChakraSelect.ValueText />
        </ChakraSelect.Trigger>
        <ChakraSelect.IndicatorGroup>
          <ChakraSelect.Indicator>
            <LuChevronDown />
          </ChakraSelect.Indicator>
        </ChakraSelect.IndicatorGroup>
      </ChakraSelect.Control>
      <Portal>
        <ChakraSelect.Positioner>
          <ChakraSelect.Content
            bg="bg.panel"
            borderWidth="1px"
            borderColor="pastelGreen.solid"
            rounded="md"
            shadow="lg"
            p={1}
            maxH="280px"
            overflowY="auto"
          >
            {colecao.items.map((item) => (
              <ChakraSelect.Item
                key={item.value}
                item={item}
                px={3}
                py={2}
                rounded="sm"
                fontSize="sm"
                cursor="pointer"
                _highlighted={{ bg: 'pastelGreen.subtle' }}
              >
                <ChakraSelect.ItemText>{item.label}</ChakraSelect.ItemText>
                <ChakraSelect.ItemIndicator>
                  <LuCheck />
                </ChakraSelect.ItemIndicator>
              </ChakraSelect.Item>
            ))}
          </ChakraSelect.Content>
        </ChakraSelect.Positioner>
      </Portal>
    </ChakraSelect.Root>
  );

  if (!mostrarRotulo || !label) return seletor;
  return (
    <Field.Root required={obrigatorio}>
      <Field.Label>
        {label}
        {obrigatorio && <Field.RequiredIndicator />}
      </Field.Label>
      {seletor}
    </Field.Root>
  );
};

export { Select };

export type { OpcaoSelect, SelectProps } from './types/Select.types';
