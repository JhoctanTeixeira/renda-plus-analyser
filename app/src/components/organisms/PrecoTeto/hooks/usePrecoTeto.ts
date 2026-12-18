import { parseBR } from '../../../../lib/formatacao/numbers';
import { usePersistido } from '../../../../lib/persistencia/hooks/usePersistido';
import { custoEfetivoDaPut, distanciaDoStrike, precoTeto, precoTetoGordon, precoTetoGraham } from '../../../../lib/teto/precoTeto';
import { useAppSelector } from '../../../../store/hooks';
import { CAMPOS_PADRAO, CHAVE_PRECO_TETO, type CamposPrecoTeto } from '../types/PrecoTeto.types';

// Teto de cada método a partir dos campos digitados
const calcularTeto = (campos: CamposPrecoTeto): number | null => {
  if (campos.metodo === 'gordon') {
    return precoTetoGordon(parseBR(campos.dividendoAtual), parseBR(campos.taxaRetorno) / 100, parseBR(campos.crescimento) / 100);
  }
  if (campos.metodo === 'graham') return precoTetoGraham(parseBR(campos.lpa), parseBR(campos.vpa));
  return precoTeto(parseBR(campos.soma), parseBR(campos.meta) / 100);
};

// Lê o strike do simulador, calcula o teto pelo método escolhido e a distância e o custo efetivo a partir dos campos digitados
const usePrecoTeto = () => {
  // Mescla com o padrão: campos salvos por versões antigas não têm os campos novos
  const [salvos, setCampos] = usePersistido<CamposPrecoTeto>(CHAVE_PRECO_TETO, CAMPOS_PADRAO);
  const campos = { ...CAMPOS_PADRAO, ...salvos };
  const strikeDoSimulador = useAppSelector((s) => s.simulador.valores.strike);
  // Strike digitado no cartão; vazio, usa o do simulador
  const strike = campos.strike.trim() !== '' ? campos.strike : strikeDoSimulador;
  const teto = calcularTeto(campos);
  const distancia = teto === null ? null : distanciaDoStrike(parseBR(strike), teto);
  const custoEfetivo = custoEfetivoDaPut(parseBR(strike), parseBR(campos.premio));
  // Gordon exige taxa maior que o crescimento: se não for, o cartão diz por quê
  const taxaNaoSupera = campos.metodo === 'gordon' && parseBR(campos.taxaRetorno) <= parseBR(campos.crescimento);

  const atualizar = (parcial: Partial<CamposPrecoTeto>) => setCampos((anterior) => ({ ...anterior, ...parcial }));

  return { campos, strike, teto, distancia, custoEfetivo, taxaNaoSupera, atualizar };
};

export { usePrecoTeto };
