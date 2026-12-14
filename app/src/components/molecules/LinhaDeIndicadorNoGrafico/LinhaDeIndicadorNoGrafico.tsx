import { Flex, IconButton, Text } from '@chakra-ui/react';
import { LuEye, LuEyeOff, LuTrash2 } from 'react-icons/lu';
import type { LinhaDeIndicadorNoGraficoProps } from './types/LinhaDeIndicadorNoGrafico.types';
import { InfoTooltip } from '../../atoms/InfoTooltip/InfoTooltip';
import { SeletorDeCor } from '../SeletorDeCor/SeletorDeCor';

// Uma linha da legenda: cor, nome com parâmetros, valor e as ações. Todas as ações têm o mesmo estilo e só aparecem com o mouse sobre a linha (e sempre no celular)
const LinhaDeIndicadorNoGrafico = ({
  titulo,
  cores,
  valores,
  oculto,
  onAlternarOculto,
  onRemover,
  configuracao,
  extra,
  dentroDaTelaCheia = false,
}: LinhaDeIndicadorNoGraficoProps) => (
  <Flex className="group" align="center" gap={1.5} fontSize="xs" color="fg.muted" pointerEvents="auto" opacity={oculto ? 0.5 : 1} minW={0}>
    {cores.map((corDaLinha) => (
      <SeletorDeCor
        key={corDaLinha.nome}
        cor={corDaLinha.cor}
        nome={corDaLinha.nome}
        onMudar={corDaLinha.onMudar}
        dentroDaTelaCheia={dentroDaTelaCheia}
      />
    ))}
    {/* Nome e valores quebram entre linhas; as ações ficam sempre do lado direito, na mesma linha do nome */}
    <Flex flex="1 1 auto" wrap="wrap" align="center" columnGap={1.5} minW={0}>
      <Text as="span" color="fg">
        {titulo}
      </Text>
      {valores.map((valor, indice) => (
        <Text key={indice} as="b" color="fg">
          {valor}
        </Text>
      ))}
      {extra}
    </Flex>
    <Flex
      flexShrink={0}
      align="center"
      opacity={{ base: 1, md: 0 }}
      _groupHover={{ opacity: 1 }}
      _focusWithin={{ opacity: 1 }}
      css={{ '& button': { color: 'fg', rounded: 'sm', borderWidth: '1px', borderColor: 'transparent', _hover: { borderColor: 'fg.muted' } } }}
    >
      <InfoTooltip texto={oculto ? 'Mostrar no gráfico' : 'Ocultar no gráfico'} sublinhado={false}>
        <IconButton variant="ghost" size="xs" aria-label={`${oculto ? 'Mostrar' : 'Ocultar'} ${titulo}`} onClick={onAlternarOculto}>
          {oculto ? <LuEyeOff /> : <LuEye />}
        </IconButton>
      </InfoTooltip>
      {configuracao}
      <InfoTooltip texto="Remover do gráfico" sublinhado={false}>
        <IconButton variant="ghost" size="xs" aria-label={`Remover ${titulo}`} onClick={onRemover}>
          <LuTrash2 />
        </IconButton>
      </InfoTooltip>
    </Flex>
  </Flex>
);

export { LinhaDeIndicadorNoGrafico };

export type { LinhaDeIndicadorNoGraficoProps } from './types/LinhaDeIndicadorNoGrafico.types';
