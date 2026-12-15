import { Text } from '@chakra-ui/react';
import { SegmentedControl } from '../SegmentedControl/SegmentedControl';
import { ESPESSURAS, ESTILOS_DO_TRACO, type ConfigDaLinha, type EstiloDoTraco } from '../../../lib/indicadores/estiloDasLinhas';
import { ICONE_DO_TRACO } from '../LinhaDeEstiloDoIndicador/utils/iconesDaLinha';
import type { PainelDaAparenciaDaLinhaProps } from './types/PainelDaAparenciaDaLinha.types';

type Espessura = ConfigDaLinha['espessura'];

// Espessura e traço de uma linha, dentro do painel de cor: um controle só para a aparência da linha
const PainelDaAparenciaDaLinha = ({ nome, config, onMudarConfig }: PainelDaAparenciaDaLinhaProps) => (
  <>
    <Text fontSize="md" color="fg.muted">
      Espessura
    </Text>
    <SegmentedControl
      label={`Espessura da linha ${nome}`}
      valor={String(config.espessura) as `${Espessura}`}
      onChange={(espessura) => onMudarConfig({ espessura: Number(espessura) as Espessura })}
      opcoes={ESPESSURAS.map((opcao) => ({ valor: opcao.valor as `${Espessura}`, label: opcao.label }))}
      larguraTotal
    />
    <Text fontSize="md" color="fg.muted">
      Estilo da linha
    </Text>
    <SegmentedControl
      label={`Traço da linha ${nome}`}
      valor={config.estilo}
      onChange={(estilo: EstiloDoTraco) => onMudarConfig({ estilo })}
      opcoes={ESTILOS_DO_TRACO.map((estilo) => ({ valor: estilo.valor, label: estilo.label, icone: ICONE_DO_TRACO[estilo.valor] }))}
      somenteIcone
      larguraTotal
    />
  </>
);

export { PainelDaAparenciaDaLinha };

export type { PainelDaAparenciaDaLinhaProps } from './types/PainelDaAparenciaDaLinha.types';
