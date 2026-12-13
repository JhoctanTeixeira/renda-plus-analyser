import { useState } from 'react';
import { Heading, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import type { SeletorIndicadoresProps } from './types/SeletorIndicadores.types';
import { CATEGORIAS_ORDEM, ROTULOS_CATEGORIAS } from './types/SeletorIndicadores.types';
import { ModalDialog } from '../../atoms/ModalDialog/ModalDialog';
import { CheckboxField } from '../../atoms/CheckboxField/CheckboxField';
import { TextInput } from '../../atoms/TextInput/TextInput';
import { LIMITE_INDICADORES_LIGADOS, LIMITE_PAINEIS } from '../../../lib/indicadores/catalogo';
import { agruparPorCategoria, filtrarIndicadores } from '../../../lib/indicadores/buscar';
import { idsBloqueados } from '../../../lib/indicadores/limites';

// Diálogo com todos os indicadores do catálogo, agrupados por categoria e com busca
const SeletorIndicadores = ({ aberto, onAbertoChange, dentroDaTelaCheia = false, ligados, onMudar }: SeletorIndicadoresProps) => {
  const [termo, setTermo] = useState('');
  const bloqueados = idsBloqueados(ligados);
  const grupos = agruparPorCategoria(filtrarIndicadores(termo), CATEGORIAS_ORDEM);

  return (
    <ModalDialog titulo="Indicadores" aberto={aberto} onAbertoChange={onAbertoChange} dentroDaTelaCheia={dentroDaTelaCheia}>
      <Stack gap={4}>
        <Text color="fg.muted">
          Até {LIMITE_INDICADORES_LIGADOS} indicadores ao mesmo tempo, com no máximo {LIMITE_PAINEIS} em painel próprio abaixo do preço. Ligados:{' '}
          {ligados.length} de {LIMITE_INDICADORES_LIGADOS}.
        </Text>
        <TextInput valor={termo} onMudar={setTermo} nomeAcessivel="Buscar indicador" placeholder="Buscar indicador pelo nome" />
        {grupos.length === 0 && <Text color="fg.muted">Nenhum indicador encontrado.</Text>}
        {grupos.map((grupo) => (
          <Stack key={grupo.categoria} gap={2}>
            <Heading size="md">{ROTULOS_CATEGORIAS[grupo.categoria]}</Heading>
            <SimpleGrid columns={{ base: 1, md: 2 }} gap={2}>
              {grupo.itens.map((indicador) => (
                <CheckboxField
                  key={indicador.id}
                  marcado={ligados.includes(indicador.id)}
                  onMudar={(marcado) => onMudar(indicador.id, marcado)}
                  label={indicador.local === 'painel' ? `${indicador.nome} (painel)` : indicador.nome}
                  nomeAcessivel={indicador.nome}
                  desabilitado={bloqueados.has(indicador.id)}
                />
              ))}
            </SimpleGrid>
          </Stack>
        ))}
      </Stack>
    </ModalDialog>
  );
};

export { SeletorIndicadores };

export type { SeletorIndicadoresProps } from './types/SeletorIndicadores.types';
