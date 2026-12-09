import { createListCollection, Field, Portal, Select as ChakraSelect } from '@chakra-ui/react';
import { useMemo } from 'react';
import { LuCheck, LuChevronDown } from 'react-icons/lu';

type OpcaoSelect = { valor: string; rotulo: string };

type SelectProps = {
  value: string;
  onChange: (valor: string) => void;
  opcoes: OpcaoSelect[];
  rotulo?: string;
  // Mostra o rótulo acima do campo, como nos demais campos de formulário
  mostrarRotulo?: boolean;
  largura?: string;
  obrigatorio?: boolean;
};

// Seletor com a aparência do app: gatilho com a cor da marca e lista suspensa própria, no lugar do seletor nativo
const Select = ({ value, onChange, opcoes, rotulo, mostrarRotulo = false, largura, obrigatorio = false }: SelectProps) => {
  const colecao = useMemo(
    () => createListCollection({ items: opcoes.map((o) => ({ label: o.rotulo, value: o.valor })) }),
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
          aria-label={rotulo}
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

  if (!mostrarRotulo || !rotulo) return seletor;
  return (
    <Field.Root required={obrigatorio}>
      <Field.Label>
        {rotulo}
        {obrigatorio && <Field.RequiredIndicator />}
      </Field.Label>
      {seletor}
    </Field.Root>
  );
};

export { Select };
export type { OpcaoSelect, SelectProps };
