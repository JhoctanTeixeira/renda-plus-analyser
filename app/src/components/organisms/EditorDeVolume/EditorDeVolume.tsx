import { Button, Flex, Stack, Tabs, Text } from '@chakra-ui/react';
import { useEffect, useRef, useState } from 'react';
import type { EditorDeVolumeProps, ValoresDoVolume } from './types/EditorDeVolume.types';
import { VALORES_PADRAO_DO_VOLUME, comprimentoDoTexto } from './utils/valoresDoVolume';
import { CheckboxField } from '../../atoms/CheckboxField/CheckboxField';
import { ModalDialog } from '../../atoms/ModalDialog/ModalDialog';
import { NumberField } from '../../atoms/NumberField/NumberField';
import { SeletorDeCor } from '../../molecules/SeletorDeCor/SeletorDeCor';

// Editor do volume: abas de entradas, estilo e visibilidade, com Padrões, Cancelar e Ok
const EditorDeVolume = ({ aberto, onAbertoChange, dentroDaTelaCheia = false, valores, onSalvar }: EditorDeVolumeProps) => {
  const [rascunho, setRascunho] = useState<ValoresDoVolume>(valores);
  const [comprimentoTexto, setComprimentoTexto] = useState(String(valores.comprimento));
  const estavaAberto = useRef(false);
  // Cada abertura começa dos valores salvos; o que foi editado e cancelado não fica
  useEffect(() => {
    if (aberto && !estavaAberto.current) {
      setRascunho(valores);
      setComprimentoTexto(String(valores.comprimento));
    }
    estavaAberto.current = aberto;
  }, [aberto, valores]);

  const padroes = () => {
    setRascunho(VALORES_PADRAO_DO_VOLUME);
    setComprimentoTexto(String(VALORES_PADRAO_DO_VOLUME.comprimento));
  };

  const confirmar = () => {
    onSalvar({ ...rascunho, comprimento: comprimentoDoTexto(comprimentoTexto) });
    onAbertoChange(false);
  };

  return (
    <ModalDialog titulo="Volume" aberto={aberto} onAbertoChange={onAbertoChange} dentroDaTelaCheia={dentroDaTelaCheia}>
      <Tabs.Root defaultValue="entradas" variant="line" size="sm">
        <Tabs.List>
          <Tabs.Trigger value="entradas">Entradas</Tabs.Trigger>
          <Tabs.Trigger value="estilo">Estilo</Tabs.Trigger>
          <Tabs.Trigger value="visibilidade">Visibilidade</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="entradas">
          <Stack gap={4} pt={4}>
            <NumberField label="Comprimento da média" valor={comprimentoTexto} onMudar={setComprimentoTexto} casas={0} />
            <CheckboxField
              marcado={rascunho.corPelaBarra}
              onMudar={(marcado) => setRascunho({ ...rascunho, corPelaBarra: marcado })}
              label="Colorir pela barra anterior"
              nomeAcessivel="Colorir pela barra anterior"
            />
          </Stack>
        </Tabs.Content>
        <Tabs.Content value="estilo">
          <Stack gap={4} pt={4}>
            <Flex align="center" gap={3}>
              <SeletorDeCor
                cor={rascunho.corAlta}
                nome="Volume de alta"
                onMudar={(cor) => setRascunho({ ...rascunho, corAlta: cor })}
                dentroDaTelaCheia={dentroDaTelaCheia}
              />
              <Text>Cor de alta</Text>
            </Flex>
            <Flex align="center" gap={3}>
              <SeletorDeCor
                cor={rascunho.corBaixa}
                nome="Volume de baixa"
                onMudar={(cor) => setRascunho({ ...rascunho, corBaixa: cor })}
                dentroDaTelaCheia={dentroDaTelaCheia}
              />
              <Text>Cor de baixa</Text>
            </Flex>
          </Stack>
        </Tabs.Content>
        <Tabs.Content value="visibilidade">
          <Stack gap={4} pt={4}>
            <CheckboxField
              marcado={rascunho.mostrarVolume}
              onMudar={(marcado) => setRascunho({ ...rascunho, mostrarVolume: marcado })}
              label="Mostrar volume"
              nomeAcessivel="Mostrar volume"
            />
            <CheckboxField
              marcado={rascunho.mostrarMedia}
              onMudar={(marcado) => setRascunho({ ...rascunho, mostrarMedia: marcado })}
              label="Mostrar média de volume"
              nomeAcessivel="Mostrar média de volume"
            />
          </Stack>
        </Tabs.Content>
      </Tabs.Root>
      <Flex justify="space-between" align="center" gap={2} pt={5} wrap="wrap">
        <Button variant="outline" size="sm" onClick={padroes}>
          Padrões
        </Button>
        <Flex gap={2}>
          <Button variant="outline" size="sm" onClick={() => onAbertoChange(false)}>
            Cancelar
          </Button>
          <Button size="sm" onClick={confirmar}>
            Ok
          </Button>
        </Flex>
      </Flex>
    </ModalDialog>
  );
};

export { EditorDeVolume };

export type { EditorDeVolumeProps } from './types/EditorDeVolume.types';
