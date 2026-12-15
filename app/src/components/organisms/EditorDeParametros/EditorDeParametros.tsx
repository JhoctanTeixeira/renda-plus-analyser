import { Grid, Stack, Text } from '@chakra-ui/react';
import { useState } from 'react';
import { LuEye, LuPalette, LuSlidersHorizontal } from 'react-icons/lu';
import type { EditorDeParametrosProps } from './types/EditorDeParametros.types';
import { parseBR } from '../../../lib/formatacao/numbers';
import { CheckboxField } from '../../atoms/CheckboxField/CheckboxField';
import { EditorEmAbas } from '../../molecules/EditorEmAbas/EditorEmAbas';
import { SeletorDeCor } from '../../molecules/SeletorDeCor/SeletorDeCor';
import { CampoDeParametroEmLinha } from '../../molecules/CampoDeParametroEmLinha/CampoDeParametroEmLinha';
import { LinhaDeEstiloDoIndicador } from '../../molecules/LinhaDeEstiloDoIndicador/LinhaDeEstiloDoIndicador';
import type { ConfigDaLinha } from '../../../lib/indicadores/estiloDasLinhas';

const textoDoValor = (valor: number): string => String(valor).replace('.', ',');

// Casas decimais do campo: inteiro quando o padrão é inteiro, senão duas
const casasDo = (padrao: number): number => (Number.isInteger(padrao) ? 0 : 2);

// Editor de parâmetros no padrão do TradingView: abas Valores, Estilo e Visibilidade, com Padrões, Cancelar e Ok
const EditorDeParametros = ({
  aberto,
  onAbertoChange,
  titulo,
  campos,
  onSalvar,
  cores,
  onSalvarCores,
  estilo,
  dentroDaTelaCheia = false,
}: EditorDeParametrosProps) => {
  // Texto digitado de cada campo; só ao confirmar com Ok o valor chega ao indicador
  const [textos, setTextos] = useState<Record<string, string>>({});
  // Cor escolhida de cada linha, na ordem de cores; só ao confirmar com Ok ela é gravada
  const [coresRascunho, setCoresRascunho] = useState<string[]>([]);
  // Tipo, traço, espessura e visibilidade de cada linha, e os períodos marcados; gravados com Ok
  const [linhasRascunho, setLinhasRascunho] = useState<ConfigDaLinha[]>([]);
  const [periodosRascunho, setPeriodosRascunho] = useState<string[]>([]);

  // Cada abertura começa dos valores salvos; o que foi editado e cancelado não fica
  const comecarDosValoresSalvos = () => {
    setTextos(Object.fromEntries(campos.map((campo) => [campo.chave, textoDoValor(campo.valor)])));
    setCoresRascunho(cores.map((item) => item.cor));
    setLinhasRascunho(estilo?.linhas ?? []);
    setPeriodosRascunho(estilo?.periodos ?? []);
  };

  // Padrões volta os campos, as cores e o estilo ao padrão do catálogo; ainda vale só com Ok
  const padroes = () => {
    setTextos(Object.fromEntries(campos.map((campo) => [campo.chave, textoDoValor(campo.padrao)])));
    setCoresRascunho(cores.map((item) => item.padrao));
    setLinhasRascunho(estilo?.padrao ?? []);
    setPeriodosRascunho(estilo?.opcoesPeriodos.map((opcao) => opcao.valor) ?? []);
  };

  // Valor inválido ou vazio volta ao valor que estava salvo
  const confirmar = () => {
    const valores = Object.fromEntries(
      campos.map((campo) => {
        const numero = parseBR(textos[campo.chave] ?? '');
        return [campo.chave, Number.isFinite(numero) && numero > 0 ? numero : campo.valor];
      }),
    );
    onSalvar(valores);
    onSalvarCores(coresRascunho);
    // Sem nenhum período marcado, o indicador voltaria a aparecer em todos: nesse caso vale o que estava salvo
    if (estilo) estilo.onSalvar({ linhas: linhasRascunho, periodos: periodosRascunho.length > 0 ? periodosRascunho : estilo.periodos });
    onAbertoChange(false);
  };

  const alterarCorDaLinha = (indice: number, cor: string) =>
    setCoresRascunho((atuais) => atuais.map((atual, posicao) => (posicao === indice ? cor : atual)));

  const alterarConfigDaLinha = (indice: number, parcial: Partial<ConfigDaLinha>) =>
    setLinhasRascunho((atuais) => atuais.map((atual, posicao) => (posicao === indice ? { ...atual, ...parcial } : atual)));

  const alternarPeriodo = (valor: string, marcado: boolean) =>
    setPeriodosRascunho((atuais) => (marcado ? [...atuais, valor] : atuais.filter((atual) => atual !== valor)));

  const abas = [
    {
      valor: 'valores',
      rotulo: 'Valores',
      icone: <LuSlidersHorizontal />,
      conteudo: (
        <Stack gap={4}>
          {campos.map((campo) => (
            <CampoDeParametroEmLinha
              key={campo.chave}
              rotulo={campo.rotulo}
              valor={textos[campo.chave] ?? textoDoValor(campo.valor)}
              onMudar={(texto) => setTextos((atuais) => ({ ...atuais, [campo.chave]: texto }))}
              casas={casasDo(campo.padrao)}
              placeholder={textoDoValor(campo.padrao)}
              ajuda={campo.ajuda}
            />
          ))}
        </Stack>
      ),
    },
    {
      valor: 'estilo',
      rotulo: 'Estilo',
      icone: <LuPalette />,
      conteudo: estilo ? (
        <Stack gap={4}>
          {cores.map((item, indice) => (
            <LinhaDeEstiloDoIndicador
              key={item.nome}
              nome={item.nome}
              cor={coresRascunho[indice] ?? item.cor}
              onMudarCor={(cor) => alterarCorDaLinha(indice, cor)}
              config={linhasRascunho[indice] ?? estilo.padrao[indice]}
              tiposDisponiveis={estilo.tiposDisponiveis}
              onMudarConfig={(parcial) => alterarConfigDaLinha(indice, parcial)}
              dentroDaTelaCheia={dentroDaTelaCheia}
            />
          ))}
        </Stack>
      ) : (
        <Stack gap={4}>
          {cores.map((item, indice) => (
            <Stack key={item.nome} direction="row" align="center" gap={3}>
              <SeletorDeCor
                cor={coresRascunho[indice] ?? item.cor}
                nome={item.nome}
                onMudar={(cor) => alterarCorDaLinha(indice, cor)}
                dentroDaTelaCheia={dentroDaTelaCheia}
              />
              <Text>{item.nome}</Text>
            </Stack>
          ))}
        </Stack>
      ),
    },
  ];

  if (estilo) {
    abas.push({
      valor: 'visibilidade',
      rotulo: 'Visibilidade',
      icone: <LuEye />,
      conteudo: (
        <Stack gap={3}>
          <Text fontSize="sm" color="fg.muted">
            Mostrar o indicador nos períodos marcados:
          </Text>
          <Grid templateColumns={{ base: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' }} gap={3}>
            {estilo.opcoesPeriodos.map((opcao) => (
              <CheckboxField
                key={opcao.valor}
                marcado={periodosRascunho.includes(opcao.valor)}
                onMudar={(marcado) => alternarPeriodo(opcao.valor, marcado)}
                label={opcao.label}
                nomeAcessivel={`Mostrar no período ${opcao.label}`}
              />
            ))}
          </Grid>
        </Stack>
      ),
    });
  }

  return (
    <EditorEmAbas
      aberto={aberto}
      onAbertoChange={onAbertoChange}
      titulo={titulo}
      dentroDaTelaCheia={dentroDaTelaCheia}
      aoAbrir={comecarDosValoresSalvos}
      onPadroes={padroes}
      onOk={confirmar}
      abas={abas}
    />
  );
};

export { EditorDeParametros };

export type { EditorDeParametrosProps } from './types/EditorDeParametros.types';
