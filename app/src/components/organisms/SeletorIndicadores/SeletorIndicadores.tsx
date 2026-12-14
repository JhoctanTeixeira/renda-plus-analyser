import { useState } from 'react';
import { Flex, Heading, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import type { SecaoSeletor, SeletorCamada, SeletorIndicadoresProps } from './types/SeletorIndicadores.types';
import { CATEGORIAS_ORDEM, ROTULOS_CATEGORIAS } from './types/SeletorIndicadores.types';
import { itensDaNavegacao, tituloDaSecao } from './utils/secoesDoSeletor';
import { ModalDialog } from '../../atoms/ModalDialog/ModalDialog';
import { TextInput } from '../../atoms/TextInput/TextInput';
import { NavegacaoDoSeletor } from '../../molecules/NavegacaoDoSeletor/NavegacaoDoSeletor';
import { LinhaDeIndicador } from '../../molecules/LinhaDeIndicador/LinhaDeIndicador';
import { CATALOGO_INDICADORES, LIMITE_INDICADORES_LIGADOS, LIMITE_PAINEIS, type DefinicaoIndicador } from '../../../lib/indicadores/catalogo';
import { agruparPorCategoria, filtrarIndicadores } from '../../../lib/indicadores/buscar';
import { idsBloqueados } from '../../../lib/indicadores/limites';

type ContextoDaLista = Pick<SeletorIndicadoresProps, 'ligados' | 'onMudar' | 'coresDosIndicadores' | 'dentroDaTelaCheia'> & {
  bloqueados: Set<string>;
};

// Lista de indicadores em duas colunas no desktop: cada um com caixa de marcação e cores das linhas
const listaDeIndicadores = (indicadores: DefinicaoIndicador[], contexto: ContextoDaLista) => (
  <SimpleGrid columns={{ base: 1, md: 2 }} gap={2} columnGap={5}>
    {indicadores.map((indicador) => (
      <LinhaDeIndicador
        key={indicador.id}
        marcado={contexto.ligados.includes(indicador.id)}
        onMudar={(marcado) => contexto.onMudar(indicador.id, marcado)}
        label={indicador.local === 'painel' ? `${indicador.nome} (painel)` : indicador.nome}
        nomeAcessivel={indicador.nome}
        desabilitado={contexto.bloqueados.has(indicador.id)}
        cores={contexto.coresDosIndicadores[indicador.id] ?? []}
        dentroDaTelaCheia={contexto.dentroDaTelaCheia}
      />
    ))}
  </SimpleGrid>
);

// Camadas do gráfico: uma por linha, com a cor da camada quando ela tem uma
const listaDeCamadas = (camadas: SeletorCamada[], dentroDaTelaCheia: boolean) => (
  <Stack gap={2}>
    {camadas.map((camada) => (
      <LinhaDeIndicador
        key={camada.valor}
        marcado={camada.marcado}
        onMudar={camada.onMudar}
        label={camada.label}
        nomeAcessivel={camada.label}
        cores={camada.cores ?? []}
        dentroDaTelaCheia={dentroDaTelaCheia}
      />
    ))}
  </Stack>
);

// Diálogo com a barra lateral de seções (ligados, categorias e camadas do gráfico) e a busca no topo
const SeletorIndicadores = ({
  aberto,
  onAbertoChange,
  dentroDaTelaCheia = false,
  ligados,
  onMudar,
  coresDosIndicadores,
  corDoPreco,
  coresDoSimulador = [],
  camadas,
}: SeletorIndicadoresProps) => {
  const camadasLigadas = camadas.filter((camada) => camada.marcado);
  const [termo, setTermo] = useState('');
  const [secao, setSecao] = useState<SecaoSeletor>(() => (ligados.length + camadasLigadas.length > 0 ? 'ligados' : 'medias'));
  const contexto: ContextoDaLista = {
    ligados,
    onMudar,
    coresDosIndicadores,
    dentroDaTelaCheia,
    bloqueados: idsBloqueados(ligados),
  };
  const pesquisando = termo.trim() !== '';

  // Com busca, a lista mostra os resultados de todas as categorias; sem busca, só a seção escolhida
  const conteudoDaBusca = () => {
    const grupos = agruparPorCategoria(filtrarIndicadores(termo), CATEGORIAS_ORDEM);
    if (grupos.length === 0) return <Text color="fg.muted">Nenhum indicador encontrado.</Text>;
    return grupos.map((grupo) => (
      <Stack key={grupo.categoria} gap={2}>
        <Heading size="md">{ROTULOS_CATEGORIAS[grupo.categoria]}</Heading>
        {listaDeIndicadores(grupo.itens, contexto)}
      </Stack>
    ));
  };

  const conteudoDaSecao = () => {
    if (secao === 'camadas') {
      return (
        <>
          <Heading size="md">{tituloDaSecao(secao)}</Heading>
          {listaDeCamadas(camadas, dentroDaTelaCheia)}
        </>
      );
    }
    if (secao === 'ligados') {
      const ligadosDefinicoes = CATALOGO_INDICADORES.filter((indicador) => ligados.includes(indicador.id));
      const nenhumLigado = ligadosDefinicoes.length === 0 && camadasLigadas.length === 0;
      return (
        <>
          <Heading size="md">{tituloDaSecao(secao)}</Heading>
          <Stack gap={3}>
            {/* A linha de preço está sempre ligada: aparece primeiro e não entra na contagem de ligados */}
            <LinhaDeIndicador
              marcado
              desabilitado
              onMudar={() => undefined}
              label="Preço da ação"
              nomeAcessivel="Preço da ação"
              cores={[corDoPreco]}
              dentroDaTelaCheia={dentroDaTelaCheia}
            />
            {/* Strike e equilíbrio da opção, quando o gráfico os mostra: também sempre ligados */}
            {coresDoSimulador.map((linha) => (
              <LinhaDeIndicador
                key={linha.nome}
                marcado
                desabilitado
                onMudar={() => undefined}
                label={linha.nome}
                nomeAcessivel={linha.nome}
                cores={[linha]}
                dentroDaTelaCheia={dentroDaTelaCheia}
              />
            ))}
            {nenhumLigado ? (
              <Text color="fg.muted">Nenhum indicador ligado. Escolha nas outras seções.</Text>
            ) : (
              <>
                {ligadosDefinicoes.length > 0 && listaDeIndicadores(ligadosDefinicoes, contexto)}
                {camadasLigadas.length > 0 && listaDeCamadas(camadasLigadas, dentroDaTelaCheia)}
              </>
            )}
          </Stack>
        </>
      );
    }
    const indicadores = CATALOGO_INDICADORES.filter((indicador) => indicador.categoria === secao);
    return (
      <>
        <Heading size="md">{tituloDaSecao(secao)}</Heading>
        {listaDeIndicadores(indicadores, contexto)}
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
          {!pesquisando && (
            <NavegacaoDoSeletor itens={itensDaNavegacao(ligados.length + camadasLigadas.length, camadas.length)} ativa={secao} onMudar={setSecao} />
          )}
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
