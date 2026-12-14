import { useState } from 'react';
import { Flex, Heading, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import type { SecaoSeletor, SeletorCamada, SeletorIndicadoresProps } from './types/SeletorIndicadores.types';
import { CATEGORIAS_ORDEM, ROTULOS_CATEGORIAS } from './types/SeletorIndicadores.types';
import { itensDaNavegacao, tituloDaSecao } from './utils/secoesDoSeletor';
import { ModalDialog } from '../../atoms/ModalDialog/ModalDialog';
import { CheckboxField } from '../../atoms/CheckboxField/CheckboxField';
import { TextInput } from '../../atoms/TextInput/TextInput';
import { NavegacaoDoSeletor } from '../../molecules/NavegacaoDoSeletor/NavegacaoDoSeletor';
import { CATALOGO_INDICADORES, LIMITE_INDICADORES_LIGADOS, LIMITE_PAINEIS, type DefinicaoIndicador } from '../../../lib/indicadores/catalogo';
import { agruparPorCategoria, filtrarIndicadores } from '../../../lib/indicadores/buscar';
import { idsBloqueados } from '../../../lib/indicadores/limites';

// Lista de indicadores em duas colunas no desktop: cada um com caixa de marcação
const listaDeIndicadores = (
  indicadores: DefinicaoIndicador[],
  ligados: string[],
  bloqueados: Set<string>,
  onMudar: SeletorIndicadoresProps['onMudar'],
) => (
  <SimpleGrid columns={{ base: 1, md: 2 }} gap={2}>
    {indicadores.map((indicador) => (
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
);

const listaDeCamadas = (camadas: SeletorCamada[]) => (
  <Stack gap={2}>
    {camadas.map((camada) => (
      <CheckboxField key={camada.valor} marcado={camada.marcado} onMudar={camada.onMudar} label={camada.label} nomeAcessivel={camada.label} />
    ))}
  </Stack>
);

// Diálogo com a barra lateral de seções (ligados, categorias e camadas do gráfico) e a busca no topo
const SeletorIndicadores = ({ aberto, onAbertoChange, dentroDaTelaCheia = false, ligados, onMudar, camadas }: SeletorIndicadoresProps) => {
  const [termo, setTermo] = useState('');
  const [secao, setSecao] = useState<SecaoSeletor>(() => (ligados.length > 0 ? 'ligados' : 'medias'));
  const bloqueados = idsBloqueados(ligados);
  const pesquisando = termo.trim() !== '';

  // Com busca, a lista mostra os resultados de todas as categorias; sem busca, só a seção escolhida
  const conteudoDaBusca = () => {
    const grupos = agruparPorCategoria(filtrarIndicadores(termo), CATEGORIAS_ORDEM);
    if (grupos.length === 0) return <Text color="fg.muted">Nenhum indicador encontrado.</Text>;
    return grupos.map((grupo) => (
      <Stack key={grupo.categoria} gap={2}>
        <Heading size="md">{ROTULOS_CATEGORIAS[grupo.categoria]}</Heading>
        {listaDeIndicadores(grupo.itens, ligados, bloqueados, onMudar)}
      </Stack>
    ));
  };

  const conteudoDaSecao = () => {
    if (secao === 'camadas') {
      return (
        <>
          <Heading size="md">{tituloDaSecao(secao)}</Heading>
          {listaDeCamadas(camadas)}
        </>
      );
    }
    if (secao === 'ligados') {
      const ligadosDefinicoes = CATALOGO_INDICADORES.filter((indicador) => ligados.includes(indicador.id));
      return (
        <>
          <Heading size="md">{tituloDaSecao(secao)}</Heading>
          {ligadosDefinicoes.length === 0 ? (
            <Text color="fg.muted">Nenhum indicador ligado. Escolha nas outras seções.</Text>
          ) : (
            listaDeIndicadores(ligadosDefinicoes, ligados, bloqueados, onMudar)
          )}
        </>
      );
    }
    const indicadores = CATALOGO_INDICADORES.filter((indicador) => indicador.categoria === secao);
    return (
      <>
        <Heading size="md">{tituloDaSecao(secao)}</Heading>
        {listaDeIndicadores(indicadores, ligados, bloqueados, onMudar)}
      </>
    );
  };

  return (
    <ModalDialog titulo="Indicadores" aberto={aberto} onAbertoChange={onAbertoChange} dentroDaTelaCheia={dentroDaTelaCheia}>
      <Stack gap={4}>
        <Text color="fg.muted">
          Até {LIMITE_INDICADORES_LIGADOS} indicadores ao mesmo tempo, com no máximo {LIMITE_PAINEIS} em painel próprio abaixo do preço. Ligados:{' '}
          {ligados.length} de {LIMITE_INDICADORES_LIGADOS}.
        </Text>
        <TextInput valor={termo} onMudar={setTermo} nomeAcessivel="Buscar indicador" placeholder="Buscar indicador pelo nome" largura="100%" />
        <Flex direction={{ base: 'column', md: 'row' }} gap={4} align="flex-start">
          {!pesquisando && <NavegacaoDoSeletor itens={itensDaNavegacao(ligados.length, camadas.length)} ativa={secao} onMudar={setSecao} />}
          <Stack gap={3} flex="1" minW={0} w="full">
            {pesquisando ? conteudoDaBusca() : conteudoDaSecao()}
          </Stack>
        </Flex>
      </Stack>
    </ModalDialog>
  );
};

export { SeletorIndicadores };

export type { SeletorIndicadoresProps } from './types/SeletorIndicadores.types';
