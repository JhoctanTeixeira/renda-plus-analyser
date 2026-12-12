import { useContext, useMemo, useState } from 'react';
import { calculate } from '../../../../lib/financas/calculator';
import { diasUteisAteVencimento, hojeComoTexto } from '../../../../lib/datas/diasUteis';
import { parseBR } from '../../../../lib/formatacao/numbers';
import { useMercado } from '../../../../lib/mercado/hooks/useMercado';
import { ContextoValoresSimulacao } from '../../../../lib/simulador/valoresSimulacao';
import { entradasValidas } from '../schema/entradasValidas';

// Campos da calculadora, sincronizados com o simulador, e o resultado do retorno da operação
const useCalculadoraRetorno = () => {
  const [premio, setPremio] = useState('');
  const [qtd, setQtd] = useState('');
  const [strike, setStrike] = useState('');
  const [garantiaManual, setGarantiaManual] = useState('');
  const [preco, setPreco] = useState('');
  const [recompra, setRecompra] = useState('');
  // Taxa da Renda Plus é a taxa de juros compartilhada pela página (barra de mercado e demais seções)
  const { taxaBase, setTaxaBase } = useMercado();

  // Prêmio, quantidade e strike seguem o simulador a cada mudança nele; depois, os campos continuam editáveis
  const { valores } = useContext(ContextoValoresSimulacao);
  const [valoresVistos, setValoresVistos] = useState(valores);
  // Dias digitados pelo usuário; nulo enquanto o campo segue o vencimento do simulador
  const [diasDigitados, setDiasDigitados] = useState<string | null>(null);
  if (valoresVistos !== valores) {
    setValoresVistos(valores);
    setPremio(valores.premio);
    setQtd(valores.qtd);
    setStrike(valores.strike);
    // Vencimento novo no simulador: os dias voltam a ser contados até ele
    if (valoresVistos.venc !== valores.venc) setDiasDigitados(null);
  }

  // Dias úteis de hoje (fixo ao abrir a página) até o vencimento do simulador, a mesma contagem do simulador
  const [hoje] = useState(() => hojeComoTexto());
  const diasDoVencimento = diasUteisAteVencimento(valores.venc, hoje);
  const dias = diasDigitados ?? (diasDoVencimento === null ? '' : String(diasDoVencimento));
  const setDias = (novo: string) => setDiasDigitados(novo);

  const { resultado, valido } = useMemo(() => {
    const valido = entradasValidas({ premio, qtd, strike, garantiaManual, recompra, dias });
    if (!valido) return { resultado: null, valido: false };
    const p = parseBR(premio);
    const q = parseBR(qtd);
    const k = parseBR(strike);
    const g = garantiaManual.trim() === '' ? NaN : parseBR(garantiaManual);
    const rc = parseBR(recompra);
    const d = dias.trim() === '' ? NaN : parseBR(dias);
    const t = taxaBase.trim() === '' ? NaN : parseBR(taxaBase) / 100;
    return {
      valido: true,
      resultado: calculate({
        premio: p,
        qtd: q,
        strike: k,
        garantia: g,
        preco: parseBR(preco),
        recompra: recompra.trim() === '' ? NaN : rc,
        dias: d,
        taxa: t,
      }),
    };
  }, [premio, qtd, strike, garantiaManual, preco, recompra, dias, taxaBase]);

  return {
    premio, setPremio, qtd, setQtd, strike, setStrike, garantiaManual, setGarantiaManual,
    preco, setPreco, recompra, setRecompra, dias, setDias, taxaBase, setTaxaBase, resultado, valido,
  };
};

export { useCalculadoraRetorno };
