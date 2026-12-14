import { useState } from 'react';
import { Button, CloseButton, Flex, Popover, Portal, Stack, Text, Tooltip } from '@chakra-ui/react';
import { NumberField } from '../../atoms/NumberField/NumberField';
import { parseBR } from '../../../lib/formatacao/numbers';
import type { CampoDeParametro, ConfiguracaoDeParametrosProps } from './types/ConfiguracaoDeParametros.types';

const textoDoValor = (valor: number): string => String(valor).replace('.', ',');

// Casas decimais do campo: inteiro quando o padrão é inteiro, senão duas
const casasDo = (campo: CampoDeParametro): number => (Number.isInteger(campo.padrao) ? 0 : 2);

// Painel de parâmetros de um indicador: um campo por parâmetro, com a opção de voltar ao padrão
const ConfiguracaoDeParametros = ({ campos, onMudar, onRestaurar, dica, dentroDaTelaCheia = false, children }: ConfiguracaoDeParametrosProps) => {
  const [aberto, setAberto] = useState(false);
  // Texto digitado de cada campo; só valores válidos chegam ao indicador
  const [textos, setTextos] = useState<Record<string, string>>({});
  const textoDe = (campo: CampoDeParametro) => textos[campo.chave] ?? textoDoValor(campo.valor);

  const aoMudar = (campo: CampoDeParametro, texto: string) => {
    setTextos({ ...textos, [campo.chave]: texto });
    const numero = parseBR(texto);
    if (Number.isFinite(numero) && numero > 0) onMudar(campo.chave, numero);
  };

  const aoRestaurar = () => {
    setTextos({});
    onRestaurar();
  };

  return (
    <Popover.Root open={aberto} onOpenChange={(d) => setAberto(d.open)} positioning={{ placement: 'bottom-start' }} lazyMount unmountOnExit>
      <Tooltip.Root openDelay={200} positioning={{ placement: 'top' }}>
        <Popover.Trigger asChild>
          <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
        </Popover.Trigger>
        <Portal disabled={dentroDaTelaCheia}>
          <Tooltip.Positioner>
            <Tooltip.Content maxW="xs" fontSize="xs" textTransform="none" letterSpacing="normal" fontWeight="normal">
              {dica}
            </Tooltip.Content>
          </Tooltip.Positioner>
        </Portal>
      </Tooltip.Root>
      <Portal disabled={dentroDaTelaCheia}>
        <Popover.Positioner pointerEvents="auto">
          <Popover.Content w="auto" maxW="90vw" position="relative">
            <Popover.Body>
              <Stack gap={4}>
                <Text fontSize="xs" fontWeight="semibold" color="fg.muted">
                  Parâmetros
                </Text>
                <Flex gap={3} wrap="wrap" align="end">
                  {campos.map((campo) => (
                    <NumberField
                      key={campo.chave}
                      label={campo.rotulo}
                      valor={textoDe(campo)}
                      onMudar={(texto) => aoMudar(campo, texto)}
                      casas={casasDo(campo)}
                      placeholder={textoDoValor(campo.padrao)}
                    />
                  ))}
                </Flex>
                <Flex justify="flex-end">
                  <Button size="sm" variant="outline" onClick={aoRestaurar}>
                    Restaurar padrão
                  </Button>
                </Flex>
              </Stack>
            </Popover.Body>
            <Popover.CloseTrigger asChild>
              <CloseButton size="xs" variant="ghost" position="absolute" top={2} right={2} aria-label="Fechar" />
            </Popover.CloseTrigger>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
};

export { ConfiguracaoDeParametros };

export type { ConfiguracaoDeParametrosProps } from './types/ConfiguracaoDeParametros.types';
