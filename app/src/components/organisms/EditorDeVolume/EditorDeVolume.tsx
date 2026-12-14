import { Flex, Stack, Text } from '@chakra-ui/react';
import { useState } from 'react';
import type { EditorDeVolumeProps, ValoresDoVolume } from './types/EditorDeVolume.types';
import { VALORES_PADRAO_DO_VOLUME, comprimentoDoTexto } from './utils/valoresDoVolume';
import { CheckboxField } from '../../atoms/CheckboxField/CheckboxField';
import { NumberField } from '../../atoms/NumberField/NumberField';
import { EditorEmAbas } from '../../molecules/EditorEmAbas/EditorEmAbas';
import { SeletorDeCor } from '../../molecules/SeletorDeCor/SeletorDeCor';

// Editor do volume: abas de entradas, estilo e visibilidade, com Padrões, Cancelar e Ok
const EditorDeVolume = ({ aberto, onAbertoChange, dentroDaTelaCheia = false, valores, onSalvar }: EditorDeVolumeProps) => {
  const [rascunho, setRascunho] = useState<ValoresDoVolume>(valores);
  const [comprimentoTexto, setComprimentoTexto] = useState(String(valores.comprimento));

  // Cada abertura começa dos valores salvos; o que foi editado e cancelado não fica
  const comecarDosValoresSalvos = () => {
    setRascunho(valores);
    setComprimentoTexto(String(valores.comprimento));
  };

  const padroes = () => {
    setRascunho(VALORES_PADRAO_DO_VOLUME);
    setComprimentoTexto(String(VALORES_PADRAO_DO_VOLUME.comprimento));
  };

  const confirmar = () => {
    onSalvar({ ...rascunho, comprimento: comprimentoDoTexto(comprimentoTexto) });
    onAbertoChange(false);
  };

  return (
    <EditorEmAbas
      aberto={aberto}
      onAbertoChange={onAbertoChange}
      titulo="Volume"
      dentroDaTelaCheia={dentroDaTelaCheia}
      aoAbrir={comecarDosValoresSalvos}
      onPadroes={padroes}
      onOk={confirmar}
      abas={[
        {
          valor: 'entradas',
          rotulo: 'Entradas',
          conteudo: (
            <Stack gap={4}>
              <NumberField label="Comprimento da média" valor={comprimentoTexto} onMudar={setComprimentoTexto} casas={0} />
              <CheckboxField
                marcado={rascunho.corPelaBarra}
                onMudar={(marcado) => setRascunho({ ...rascunho, corPelaBarra: marcado })}
                label="Colorir pela barra anterior"
                nomeAcessivel="Colorir pela barra anterior"
              />
            </Stack>
          ),
        },
        {
          valor: 'estilo',
          rotulo: 'Estilo',
          conteudo: (
            <Stack gap={4}>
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
          ),
        },
        {
          valor: 'visibilidade',
          rotulo: 'Visibilidade',
          conteudo: (
            <Stack gap={4}>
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
          ),
        },
      ]}
    />
  );
};

export { EditorDeVolume };

export type { EditorDeVolumeProps } from './types/EditorDeVolume.types';
