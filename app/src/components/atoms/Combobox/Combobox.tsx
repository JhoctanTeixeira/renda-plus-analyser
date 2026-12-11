import { Combobox as ChakraCombobox, createListCollection, Field, Portal } from '@chakra-ui/react';
import { useMemo, useState } from 'react';
import { LuCheck, LuChevronDown } from 'react-icons/lu';
import type { ComboboxProps } from './types/Combobox.types';

// Campo de busca com lista suspensa para listas longas (ex.: strikes). Digitar filtra as opções pelo rótulo.
// busca nula mostra o rótulo da opção escolhida; texto digitado filtra a lista.
const Combobox = ({ value, onChange, opcoes, label, mostrarRotulo = false, largura, obrigatorio = false, placeholder }: ComboboxProps) => {
  const [busca, setBusca] = useState<string | null>(null);
  const rotuloEscolhido = opcoes.find((o) => o.valor === value)?.label ?? value;
  const termo = (busca ?? '').trim().toLowerCase();
  const filtradas = useMemo(() => opcoes.filter((o) => o.label.toLowerCase().includes(termo)), [opcoes, termo]);
  const colecao = useMemo(
    () => createListCollection({ items: filtradas.map((o) => ({ label: o.label, value: o.valor })) }),
    [filtradas],
  );

  // Enter com uma única opção filtrada escolhe essa opção, para quem digita o valor exato
  const aoPressionarEnter = (evento: { key: string }) => {
    if (evento.key !== 'Enter' || filtradas.length !== 1 || busca === null) return;
    const [unica] = filtradas;
    if (unica.valor !== value) onChange(unica.valor);
    setBusca(null);
  };

  const campo = (
    <ChakraCombobox.Root
      collection={colecao}
      value={value ? [value] : []}
      inputValue={busca ?? rotuloEscolhido}
      onInputValueChange={(detalhe) => setBusca(detalhe.inputValue)}
      onValueChange={(detalhe) => {
        const escolhido = detalhe.value[0];
        if (escolhido === undefined) return;
        onChange(escolhido);
        setBusca(null);
      }}
      onOpenChange={(detalhe) => {
        if (!detalhe.open) setBusca(null);
      }}
      openOnClick
      inputBehavior="autohighlight"
      size="sm"
      width={largura ?? 'auto'}
      positioning={{ sameWidth: true }}
    >
      <ChakraCombobox.Control>
        <ChakraCombobox.Input
          aria-label={label}
          placeholder={placeholder}
          onKeyDown={aoPressionarEnter}
          bg="pastelGreen.subtle"
          borderColor="pastelGreen.solid"
          _hover={{ borderColor: 'pastelGreen.emphasized' }}
          _focus={{ borderColor: 'pastelGreen.emphasized' }}
        />
        <ChakraCombobox.IndicatorGroup>
          <ChakraCombobox.Trigger aria-label={`Abrir lista de ${label}`} cursor="pointer" minW="8" minH="8">
            <LuChevronDown />
          </ChakraCombobox.Trigger>
        </ChakraCombobox.IndicatorGroup>
      </ChakraCombobox.Control>
      <Portal>
        <ChakraCombobox.Positioner>
          <ChakraCombobox.Content
            bg="bg.panel"
            borderWidth="1px"
            borderColor="pastelGreen.solid"
            rounded="md"
            shadow="lg"
            p={1}
            maxH="280px"
            overflowY="auto"
          >
            {colecao.items.length === 0 && <ChakraCombobox.Empty px={3} py={2} fontSize="sm">Nenhuma opção encontrada</ChakraCombobox.Empty>}
            {colecao.items.map((item) => (
              <ChakraCombobox.Item
                key={item.value}
                item={item}
                px={3}
                py={2}
                rounded="sm"
                fontSize="sm"
                cursor="pointer"
                _highlighted={{ bg: 'pastelGreen.subtle' }}
              >
                <ChakraCombobox.ItemText>{item.label}</ChakraCombobox.ItemText>
                <ChakraCombobox.ItemIndicator>
                  <LuCheck />
                </ChakraCombobox.ItemIndicator>
              </ChakraCombobox.Item>
            ))}
          </ChakraCombobox.Content>
        </ChakraCombobox.Positioner>
      </Portal>
    </ChakraCombobox.Root>
  );

  if (!mostrarRotulo) return campo;
  return (
    <Field.Root required={obrigatorio}>
      <Field.Label>
        {label}
        {obrigatorio && <Field.RequiredIndicator />}
      </Field.Label>
      {campo}
    </Field.Root>
  );
};

export { Combobox };
