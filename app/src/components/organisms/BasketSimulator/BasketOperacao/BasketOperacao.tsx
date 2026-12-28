import { Table } from '@chakra-ui/react';
import { indiceDaOpcao } from '../../../../lib/simulador/cesta';
import { formatNumber, parseBR } from '../../../../lib/formatacao/numbers';
import type { SavedLeg } from '../../../../lib/simulador/simulator';
import { NumericInput } from '../../../atoms/NumericInput/NumericInput';
import { Select } from '../../../atoms/Select/Select';
import type { BasketOperacaoProps } from './types/BasketOperacao.types';

const SEM_IMPORTADA = 'manual';

// Células editáveis de uma opção da cesta, na ordem das colunas de COLUNAS_DA_OPERACAO.
// A cotação e as gregas dela vêm da tabela, na mesma linha
const BasketOperacao = ({
  numero,
  opcao,
  opcoesImportadas,
  opcoesVencimento,
  strikesDisponiveis,
  codigoDaBrapi,
  codigoCarregando,
  onAlterar,
  onEscolherImportada,
}: BasketOperacaoProps) => {
  const indiceImportada = indiceDaOpcao(opcao, opcoesImportadas);
  // Código da brapi aparece só para o strike escolhido; a escolha do strike fica na coluna Strike
  const valorDaBrapi = 'brapi';
  const opcoesDoCodigo = [
    { valor: SEM_IMPORTADA, label: 'Manual' },
    // Só o código: tipo, strike e vencimento já estão nas outras colunas da linha
    ...opcoesImportadas.map((o, idx) => ({ valor: String(idx), label: o.ticker })),
    ...(codigoDaBrapi && indiceImportada === -1 ? [{ valor: valorDaBrapi, label: codigoDaBrapi }] : []),
  ];
  const valorDoCodigo = indiceImportada !== -1 ? String(indiceImportada) : codigoDaBrapi ? valorDaBrapi : codigoCarregando ? '' : SEM_IMPORTADA;

  return (
    <>
      <Table.Cell>
        <Select
          label={`C/V da opção ${numero}`}
          value={opcao.cv}
          largura="4.5rem"
          onChange={(v) => onAlterar({ cv: v as SavedLeg['cv'] })}
          opcoes={[
            { valor: 'venda', label: 'Venda' },
            { valor: 'compra', label: 'Compra' },
          ]}
        />
      </Table.Cell>
      <Table.Cell>
        <NumericInput
          nomeAcessivel={`Quantidade da opção ${numero}`}
          casas={0}
          valor={opcao.qtd}
          onMudar={(qtd) => onAlterar({ qtd })}
          placeholder="ex.: 200"
          largura="5rem"
        />
      </Table.Cell>
      <Table.Cell>
        <Select
          label={`Tipo da opção ${numero}`}
          value={opcao.tipo}
          largura="5rem"
          onChange={(v) => onAlterar({ tipo: v as SavedLeg['tipo'] })}
          opcoes={[
            { valor: 'put', label: 'PUT' },
            { valor: 'call', label: 'CALL' },
          ]}
        />
      </Table.Cell>
      <Table.Cell>
        <Select
          label={`Vencimento da opção ${numero}`}
          value={opcao.venc}
          largura="11rem"
          onChange={(v) => onAlterar({ venc: v })}
          opcoes={opcoesVencimento}
        />
      </Table.Cell>
      <Table.Cell>
        {strikesDisponiveis && strikesDisponiveis.length > 0 ? (
          <Select
            label={`Strike da opção ${numero}`}
            value={formatNumber(parseBR(opcao.strike), 2)}
            largura="5.5rem"
            onChange={(v) => onAlterar({ strike: v })}
            opcoes={strikesDisponiveis.map((s) => ({ valor: formatNumber(s, 2), label: formatNumber(s, 2) }))}
          />
        ) : (
          <NumericInput
            nomeAcessivel={`Strike da opção ${numero}`}
            casas={2}
            valor={opcao.strike}
            onMudar={(strike) => onAlterar({ strike })}
            largura="5.5rem"
          />
        )}
      </Table.Cell>
      <Table.Cell minW="8rem">
        <Select
          label={`Código da opção ${numero}`}
          value={valorDoCodigo}
          largura="100%"
          onChange={(v) => {
            if (v !== SEM_IMPORTADA && v !== valorDaBrapi) onEscolherImportada(opcoesImportadas[Number(v)]);
          }}
          opcoes={opcoesDoCodigo}
        />
      </Table.Cell>
      <Table.Cell>
        <NumericInput
          nomeAcessivel={`Preço de entrada da opção ${numero}`}
          casas={2}
          moeda
          valor={opcao.entrada}
          onMudar={(entrada) => onAlterar({ entrada })}
          placeholder="0,00"
          largura="5.5rem"
        />
      </Table.Cell>
    </>
  );
};

export { BasketOperacao };
