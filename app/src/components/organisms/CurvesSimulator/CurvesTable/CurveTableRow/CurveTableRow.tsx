import { IconButton, Table } from '@chakra-ui/react';
import { LuTrash2 } from 'react-icons/lu';
import { DATA_DO_CONTROLE, TYPE_NAMES, type SavedCurve } from '../../../../../lib/simulador/curvas';
import { textoVolDaOpcao } from '../../../../../lib/simulador/curvasDasPernas';
import { opcoesVencimento } from '../../../../../lib/simulador/vencimentos';
import { CheckboxField } from '../../../../atoms/CheckboxField/CheckboxField';
import { InfoTooltip } from '../../../../atoms/InfoTooltip/InfoTooltip';
import { NumericInput } from '../../../../atoms/NumericInput/NumericInput';
import { Select } from '../../../../atoms/Select/Select';
import { SeletorDeCor } from '../../../../molecules/SeletorDeCor/SeletorDeCor';
import type { CurveTableRowProps } from './types/CurveTableRow.types';

const opcoesDaData = (): { valor: string; label: string }[] => [
  { valor: 'hoje', label: 'Hoje' },
  { valor: DATA_DO_CONTROLE, label: 'Data do controle' },
  ...opcoesVencimento(),
];

// Uma curva como linha da tabela: mostrar, cor, tipo, data e a volatilidade de cada opção
const CurveTableRow = ({ numero, curva: c, modo, rotulosDasOpcoes, onAlterar, onAlterarVol, onRemover }: CurveTableRowProps) => (
  <Table.Row className="group">
    <Table.Cell>
      <CheckboxField marcado={c.ver} onMudar={(ver) => onAlterar({ ver })} nomeAcessivel={`Mostrar curva ${numero} no gráfico`} />
    </Table.Cell>
    <Table.Cell>
      <SeletorDeCor cor={c.cor} nome={`Curva ${numero}`} onMudar={(cor) => onAlterar({ cor })} />
    </Table.Cell>
    <Table.Cell>
      <Select
        label={`Tipo da curva ${numero}`}
        value={c.tipo}
        largura="8rem"
        onChange={(v) => onAlterar({ tipo: v as SavedCurve['tipo'] })}
        opcoes={Object.entries(TYPE_NAMES).map(([valor, label]) => ({ valor, label }))}
      />
    </Table.Cell>
    <Table.Cell>
      <Select label={`Data da curva ${numero}`} value={c.data} largura="12.5rem" onChange={(v) => onAlterar({ data: v })} opcoes={opcoesDaData()} />
    </Table.Cell>
    {rotulosDasOpcoes.map((rotulo, k) => (
      <Table.Cell key={k}>
        <NumericInput
          nomeAcessivel={`Volatilidade de ${rotulo} na curva ${numero} (%)`}
          casas={1}
          valor={textoVolDaOpcao(c, k)}
          onMudar={(texto) => onAlterarVol(k, texto)}
          placeholder={modo === 'vol' ? 'do controle' : 'implícita'}
          largura="6.5rem"
        />
      </Table.Cell>
    ))}
    <Table.Cell>
      <InfoTooltip texto={`Remover curva ${numero}`} sublinhado={false}>
        <IconButton
          size="xs"
          variant="ghost"
          color="fg"
          aria-label={`Remover curva ${numero}`}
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

export { CurveTableRow };
