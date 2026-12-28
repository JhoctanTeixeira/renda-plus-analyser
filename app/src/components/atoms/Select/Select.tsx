import { createListCollection, Field, Flex, Portal, Select as ChakraSelect } from '@chakra-ui/react';
import { useMemo } from 'react';
import { LuCheck, LuChevronDown } from 'react-icons/lu';
import type { SelectProps } from './types/Select.types';
import { containerDeTelaCheia } from '../../../lib/tela/containerDeTelaCheia';

// Seletor com a aparência do app: gatilho com a cor da marca e lista suspensa própria, no lugar do seletor nativo
const Select = ({ value, onChange, opcoes, label, mostrarRotulo = false, largura, obrigatorio = false, dentroDaTelaCheia = false }: SelectProps) => {
  const iconeDo = (valorEscolhido: string) => opcoes.find((opcao) => opcao.valor === valorEscolhido)?.icone;
  const colecao = useMemo(() => createListCollection({ items: opcoes.map((o) => ({ label: o.label, value: o.valor })) }), [opcoes]);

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
      flexShrink={0}
      positioning={{ sameWidth: true }}
    >
      <ChakraSelect.Control>
        <ChakraSelect.Trigger
          aria-label={label}
          minH="8"
          cursor="pointer"
          bg="pastelGreen.subtle"
          borderColor="pastelGreen.solid"
          _hover={{ borderColor: 'pastelGreen.emphasized' }}
          _open={{ borderColor: 'pastelGreen.emphasized' }}
        >
          {iconeDo(value) ? (
            <Flex as="span" align="center" gap={2} minW={0}>
              <Flex as="span" align="center" flexShrink={0}>
                {iconeDo(value)}
              </Flex>
              <ChakraSelect.ValueText />
            </Flex>
          ) : (
            <ChakraSelect.ValueText />
          )}
        </ChakraSelect.Trigger>
        <ChakraSelect.IndicatorGroup>
          <ChakraSelect.Indicator>
            <LuChevronDown />
          </ChakraSelect.Indicator>
        </ChakraSelect.IndicatorGroup>
      </ChakraSelect.Control>
      <Portal container={containerDeTelaCheia(dentroDaTelaCheia)}>
        <ChakraSelect.Positioner>
          <ChakraSelect.Content
            bg="bg.panel"
            borderWidth="1px"
            borderColor="pastelGreen.solid"
            rounded="md"
            shadow="lg"
            p={1}
            maxH="280px"
            minW="max-content"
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
                whiteSpace="nowrap"
                cursor="pointer"
                _highlighted={{ bg: 'pastelGreen.subtle' }}
              >
                <Flex as="span" align="center" gap={3} flex="1" minW={0}>
                  {iconeDo(item.value) && (
                    <Flex as="span" align="center" flexShrink={0}>
                      {iconeDo(item.value)}
                    </Flex>
                  )}
                  <ChakraSelect.ItemText>{item.label}</ChakraSelect.ItemText>
                </Flex>
                <ChakraSelect.ItemIndicator ms={3}>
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
