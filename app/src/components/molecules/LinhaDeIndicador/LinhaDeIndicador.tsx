import { Box, Flex } from '@chakra-ui/react';
import type { LinhaDeIndicadorProps } from './types/LinhaDeIndicador.types';
import { CheckboxField } from '../../atoms/CheckboxField/CheckboxField';
import { SeletorDeCor } from '../SeletorDeCor/SeletorDeCor';

// Uma linha do seletor: caixa de marcação do indicador e, à direita, a cor de cada linha dele
const LinhaDeIndicador = ({
  marcado,
  onMudar,
  label,
  nomeAcessivel,
  desabilitado = false,
  cores,
  dentroDaTelaCheia = false,
}: LinhaDeIndicadorProps) => (
  <Flex align="center" gap={2} minW={0}>
    <Box flex="1" minW={0}>
      <CheckboxField marcado={marcado} onMudar={onMudar} label={label} nomeAcessivel={nomeAcessivel} desabilitado={desabilitado} />
    </Box>
    {cores.map((corDaLinha) => (
      <SeletorDeCor
        key={corDaLinha.nome}
        cor={corDaLinha.cor}
        nome={corDaLinha.nome}
        onMudar={corDaLinha.onMudar}
        dentroDaTelaCheia={dentroDaTelaCheia}
      />
    ))}
  </Flex>
);

export { LinhaDeIndicador };

export type { LinhaDeIndicadorProps } from './types/LinhaDeIndicador.types';
