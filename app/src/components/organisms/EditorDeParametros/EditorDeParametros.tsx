import { Flex, Stack, Text } from '@chakra-ui/react';
import { useState } from 'react';
import type { EditorDeParametrosProps } from './types/EditorDeParametros.types';
import { parseBR } from '../../../lib/formatacao/numbers';
import { NumberField } from '../../atoms/NumberField/NumberField';
import { EditorEmAbas } from '../../molecules/EditorEmAbas/EditorEmAbas';
import { SeletorDeCor } from '../../molecules/SeletorDeCor/SeletorDeCor';

const textoDoValor = (valor: number): string => String(valor).replace('.', ',');

// Casas decimais do campo: inteiro quando o padrão é inteiro, senão duas
const casasDo = (padrao: number): number => (Number.isInteger(padrao) ? 0 : 2);

// Editor de parâmetros no mesmo padrão do editor de volume: abas, rascunho, Padrões, Cancelar e Ok
const EditorDeParametros = ({
  aberto,
  onAbertoChange,
  titulo,
  campos,
  onSalvar,
  cores,
  onSalvarCores,
  dentroDaTelaCheia = false,
}: EditorDeParametrosProps) => {
  // Texto digitado de cada campo; só ao confirmar com Ok o valor chega ao indicador
  const [textos, setTextos] = useState<Record<string, string>>({});
  // Cor escolhida de cada linha, na ordem de cores; só ao confirmar com Ok ela é gravada
  const [coresRascunho, setCoresRascunho] = useState<string[]>([]);

  // Cada abertura começa dos valores salvos; o que foi editado e cancelado não fica
  const comecarDosValoresSalvos = () => {
    setTextos(Object.fromEntries(campos.map((campo) => [campo.chave, textoDoValor(campo.valor)])));
    setCoresRascunho(cores.map((item) => item.cor));
  };

  // Padrões volta os campos e as cores ao padrão do catálogo; ainda vale só com Ok
  const padroes = () => {
    setTextos(Object.fromEntries(campos.map((campo) => [campo.chave, textoDoValor(campo.padrao)])));
    setCoresRascunho(cores.map((item) => item.padrao));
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
    onAbertoChange(false);
  };

  const alterarCorDaLinha = (indice: number, cor: string) =>
    setCoresRascunho((atuais) => atuais.map((atual, posicao) => (posicao === indice ? cor : atual)));

  return (
    <EditorEmAbas
      aberto={aberto}
      onAbertoChange={onAbertoChange}
      titulo={titulo}
      dentroDaTelaCheia={dentroDaTelaCheia}
      aoAbrir={comecarDosValoresSalvos}
      onPadroes={padroes}
      onOk={confirmar}
      abas={[
        {
          valor: 'entradas',
          rotulo: 'Entradas',
          conteudo: (
            <Flex gap={3} wrap="wrap" align="end">
              {campos.map((campo) => (
                <NumberField
                  key={campo.chave}
                  label={campo.rotulo}
                  valor={textos[campo.chave] ?? textoDoValor(campo.valor)}
                  onMudar={(texto) => setTextos((atuais) => ({ ...atuais, [campo.chave]: texto }))}
                  casas={casasDo(campo.padrao)}
                  placeholder={textoDoValor(campo.padrao)}
                />
              ))}
            </Flex>
          ),
        },
        {
          valor: 'estilo',
          rotulo: 'Estilo',
          conteudo: (
            <Stack gap={4}>
              {cores.map((item, indice) => (
                <Flex key={item.nome} align="center" gap={3}>
                  <SeletorDeCor
                    cor={coresRascunho[indice] ?? item.cor}
                    nome={item.nome}
                    onMudar={(cor) => alterarCorDaLinha(indice, cor)}
                    dentroDaTelaCheia={dentroDaTelaCheia}
                  />
                  <Text>{item.nome}</Text>
                </Flex>
              ))}
            </Stack>
          ),
        },
      ]}
    />
  );
};

export { EditorDeParametros };

export type { EditorDeParametrosProps } from './types/EditorDeParametros.types';
