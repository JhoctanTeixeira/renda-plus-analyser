import { IconButton, Table } from '@chakra-ui/react';
import { LuTrash2 } from 'react-icons/lu';
import { corDoValor, formatNumber } from '../../../../lib/formatacao/numbers';
import { indiceDaOpcao, rotuloDaOpcao } from '../../../../lib/simulador/cesta';
import type { SavedLeg } from '../../../../lib/simulador/simulator';
import { opcoesVencimento } from '../../../../lib/simulador/vencimentos';
import { InfoTooltip } from '../../../atoms/InfoTooltip/InfoTooltip';
import { NumericInput } from '../../../atoms/NumericInput/NumericInput';
import { Select } from '../../../atoms/Select/Select';
import { ESTILO_NUMERICO, TRACO_SEM_VALOR } from '../types/BasketSimulator.types';
import type { BasketRowProps } from './types/BasketRow.types';

const SEM_IMPORTADA = 'manual';

// Uma opção da cesta como linha da tabela, com as colunas na ordem da tela de referência.
// Código preenche os campos a partir da opção importada; os campos seguem editáveis
const BasketRow = ({ numero, opcao, opcoesImportadas, linha, negocio, onAlterar, onEscolherImportada, onRemover }: BasketRowProps) => {
  const indiceImportada = indiceDaOpcao(opcao, opcoesImportadas);
  const opcoesDoCodigo = [
    { valor: SEM_IMPORTADA, label: 'Manual' },
    ...opcoesImportadas.map((o, idx) => ({ valor: String(idx), label: rotuloDaOpcao(o) })),
  ];

  return (
    <Table.Row className="group">
      <Table.Cell minW="14rem">
        <Select
          label={`Código da opção ${numero}`}
          value={indiceImportada === -1 ? SEM_IMPORTADA : String(indiceImportada)}
          largura="100%"
          onChange={(v) => {
            if (v !== SEM_IMPORTADA) onEscolherImportada(opcoesImportadas[Number(v)]);
          }}
          opcoes={opcoesDoCodigo}
        />
      </Table.Cell>
      <Table.Cell>
        <Select
          label={`C/V da opção ${numero}`}
          value={opcao.cv}
          largura="6.5rem"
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
          largura="6rem"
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
          largura="12.5rem"
          onChange={(v) => onAlterar({ venc: v })}
          opcoes={opcoesVencimento()}
        />
      </Table.Cell>
      <Table.Cell>
        <NumericInput
          nomeAcessivel={`Strike da opção ${numero}`}
          casas={2}
          valor={opcao.strike}
          onMudar={(strike) => onAlterar({ strike })}
          largura="6.5rem"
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
          largura="7rem"
        />
      </Table.Cell>
      <Table.Cell {...ESTILO_NUMERICO} color={corDoValor(linha.total)}>
        {formatNumber(linha.total, 2)}
      </Table.Cell>
      <Table.Cell {...ESTILO_NUMERICO}>{negocio?.preco != null ? formatNumber(negocio.preco, 2) : TRACO_SEM_VALOR}</Table.Cell>
      <Table.Cell {...ESTILO_NUMERICO}>{negocio?.vol != null ? formatNumber(negocio.vol * 100, 1) : TRACO_SEM_VALOR}</Table.Cell>
      <Table.Cell {...ESTILO_NUMERICO}>{negocio?.data ?? TRACO_SEM_VALOR}</Table.Cell>
      <Table.Cell>
        <NumericInput
          nomeAcessivel={`Volatilidade da opção ${numero} (%)`}
          casas={1}
          valor={opcao.vol}
          onMudar={(vol) => onAlterar({ vol })}
          placeholder={formatNumber(linha.volUsada * 100, 1)}
          largura="6rem"
        />
      </Table.Cell>
      <Table.Cell {...ESTILO_NUMERICO}>{formatNumber(linha.delta, 2)}</Table.Cell>
      <Table.Cell {...ESTILO_NUMERICO}>{formatNumber(linha.gama, 2)}</Table.Cell>
      <Table.Cell {...ESTILO_NUMERICO} color={corDoValor(linha.teta)}>
        {formatNumber(linha.teta, 2)}
      </Table.Cell>
      <Table.Cell {...ESTILO_NUMERICO}>{linha.tetaPct !== null ? formatNumber(linha.tetaPct, 2) : TRACO_SEM_VALOR}</Table.Cell>
      <Table.Cell {...ESTILO_NUMERICO}>{formatNumber(linha.vega, 2)}</Table.Cell>
      <Table.Cell>
        <InfoTooltip texto={`Remover opção ${numero}`} sublinhado={false}>
          <IconButton
            size="xs"
            variant="ghost"
            color="fg"
            aria-label={`Remover opção ${numero}`}
            onClick={onRemover}
            opacity={{ base: 1, md: 0 }}
            _groupHover={{ opacity: 1 }}
            _focusWithin={{ opacity: 1 }}
          >
            <LuTrash2 />
          </IconButton>
        </InfoTooltip>
      </Table.Cell>
    </Table.Row>
  );
};

export { BasketRow };
