import { Box, Flex, Stack } from '@chakra-ui/react';
import { CheckboxField } from '../../atoms/CheckboxField/CheckboxField';
import { ColorPicker } from '../../atoms/ColorPicker/ColorPicker';
import { Select } from '../../atoms/Select/Select';
import { PainelDaAparenciaDaLinha } from '../PainelDaAparenciaDaLinha/PainelDaAparenciaDaLinha';
import { COR_SERIES } from '../../../lib/constants';
import { TIPOS_DE_LINHA, type ConfigDaLinha } from '../../../lib/indicadores/estiloDasLinhas';
import type { LinhaDeEstiloDoIndicadorProps } from './types/LinhaDeEstiloDoIndicador.types';
import { ICONE_DO_TIPO } from './utils/iconesDaLinha';

// Uma linha do indicador no editor de estilo: mostrar, nome, cor com espessura e traço, e o tipo de desenho
const LinhaDeEstiloDoIndicador = ({ nome, cor, onMudarCor, config, tiposDisponiveis, onMudarConfig, dentroDaTelaCheia = false }: LinhaDeEstiloDoIndicadorProps) => (
  <Flex gap={3} wrap="wrap" align="center" justify="space-between" className="group">
    <Box flex="1" minW={0}>
      <CheckboxField marcado={config.visivel} onMudar={(visivel) => onMudarConfig({ visivel })} label={nome} nomeAcessivel={`Mostrar ${nome}`} truncar />
    </Box>
    <Stack direction="row" gap={2} align="center" flexShrink={0}>
      <ColorPicker
        valor={cor}
        onMudar={onMudarCor}
        nomeAcessivel={`Cor da linha ${nome}`}
        cores={[...COR_SERIES]}
        conteudoExtra={<PainelDaAparenciaDaLinha nome={nome} config={config} onMudarConfig={onMudarConfig} />}
        dentroDaTelaCheia={dentroDaTelaCheia}
      />
      <Select
        label={`Tipo da linha ${nome}`}
        value={config.tipo}
        onChange={(tipo) => onMudarConfig({ tipo: tipo as ConfigDaLinha['tipo'] })}
        opcoes={TIPOS_DE_LINHA.filter((tipo) => tiposDisponiveis.includes(tipo.valor)).map((tipo) => ({ ...tipo, icone: ICONE_DO_TIPO[tipo.valor] }))}
        largura="7.5rem"
        dentroDaTelaCheia={dentroDaTelaCheia}
      />
    </Stack>
  </Flex>
);

export { LinhaDeEstiloDoIndicador };

export type { LinhaDeEstiloDoIndicadorProps } from './types/LinhaDeEstiloDoIndicador.types';
