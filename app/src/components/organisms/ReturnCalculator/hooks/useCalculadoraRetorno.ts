import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { calculate } from '../../../../lib/financas/calculator';
import { diasUteisAteVencimento, hojeComoTexto } from '../../../../lib/datas/diasUteis';
import { parseBR } from '../../../../lib/formatacao/numbers';
import { useMercado } from '../../../../lib/mercado/hooks/useMercado';
import { ContextoValoresSimulacao } from '../../../../lib/simulador/valoresSimulacao';
import { calcularTrava, type PernaTrava } from '../../../../lib/simulador/trava';
import { resultadosNoVencimento } from '../../../../lib/simulador/travaVencimento';
import { entradasValidas } from '../schema/entradasValidas';
import { calculadoraSlice } from '../../../../store/calculadoraSlice';
import { useAppDispatch, useAppSelector } from '../../../../store/hooks';

const acoes = calculadoraSlice.actions;

// Campos da calculadora, sincronizados com o simulador, e o resultado do retorno da operação
const useCalculadoraRetorno = () => {
  // Campos na store: continuam ao trocar de página
  const dispatch = useAppDispatch();
  const campos = useAppSelector((s) => s.calculadora);
  const { premio, qtd, strike, garantiaManual, preco, recompra } = campos;
  const setPremio = (valor: string) => dispatch(acoes.setPremio(valor));
  const setQtd = (valor: string) => dispatch(acoes.setQtd(valor));
  const setStrike = (valor: string) => dispatch(acoes.setStrike(valor));
  const setGarantiaManual = (valor: string) => dispatch(acoes.setGarantiaManual(valor));
  const setPreco = (valor: string) => dispatch(acoes.setPreco(valor));
  const setRecompra = (valor: string) => dispatch(acoes.setRecompra(valor));
  // Taxa da Renda Plus é a taxa de juros compartilhada pela página (barra de mercado e demais seções)
  const { taxaBase, setTaxaBase } = useMercado();

  // Prêmio, quantidade e strike seguem o simulador a cada mudança nele; depois, os campos continuam editáveis
  const { valores } = useContext(ContextoValoresSimulacao);
  const valoresVistos = useRef(valores);
  useEffect(() => {
    const anterior = valoresVistos.current;
    valoresVistos.current = valores;
    // Só mudança de conteúdo no simulador sincroniza: uma publicação igual (voltar à página) não sobrescreve a calculadora
    const mudou =
      anterior.premio !== valores.premio || anterior.qtd !== valores.qtd || anterior.strike !== valores.strike || anterior.venc !== valores.venc;
    if (!mudou) return;
    // Vencimento novo no simulador: os dias voltam a ser contados até ele
    dispatch(
      acoes.sincronizarComSimulador({ premio: valores.premio, qtd: valores.qtd, strike: valores.strike, zerarDias: anterior.venc !== valores.venc }),
    );
  }, [valores, dispatch]);
  // Dias digitados pelo usuário; nulo enquanto o campo segue o vencimento do simulador
  const diasDigitados = campos.dias;

  // Dias úteis de hoje (fixo ao abrir a página) até o vencimento do simulador, a mesma contagem do simulador
  const [hoje] = useState(() => hojeComoTexto());
  const diasDoVencimento = diasUteisAteVencimento(valores.venc, hoje);
  const dias = diasDigitados ?? (diasDoVencimento === null ? '' : String(diasDoVencimento));
  const setDias = (novo: string) => dispatch(acoes.setDias(novo));

  const { resultado } = useMemo(() => {
    const valido = entradasValidas({ premio, qtd, strike, garantiaManual, recompra, dias });
    if (!valido) return { resultado: null };
    const p = parseBR(premio);
    const q = parseBR(qtd);
    const k = parseBR(strike);
    const g = garantiaManual.trim() === '' ? NaN : parseBR(garantiaManual);
    const rc = parseBR(recompra);
    const d = dias.trim() === '' ? NaN : parseBR(dias);
    const t = taxaBase.trim() === '' ? NaN : parseBR(taxaBase) / 100;
    return {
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

  // Trava: a venda é a PUT desta calculadora; a compra de proteção vem do simulador (mesmo vencimento e quantidade).
  // Sem compra no simulador (ex.: sem PUT vendida), a trava não tem o que calcular.
  const mostrarTrava = campos.mostrarTrava === true;
  const setMostrarTrava = (ligada: boolean) => dispatch(acoes.setMostrarTrava(ligada));
  const travaCalculo = useMemo(() => {
    // Valor salvo por versão anterior não traz os campos da compra: ausente conta como sem compra (vazio ou undefined)
    if (!valores.compraStrike || !valores.compraPremio) {
      return { compraDisponivel: false, resultadoTrava: null, noVencimento: null, semPreco: false, precoDoCenario: null, lucroMaximo: null };
    }
    const quantidade = parseBR(qtd);
    const venda: PernaTrava = { strike: parseBR(strike), premio: parseBR(premio), quantidade };
    const compra: PernaTrava = { strike: parseBR(valores.compraStrike), premio: parseBR(valores.compraPremio), quantidade };
    // Sem preço no vencimento, o cenário é a trava exercida: a ação no strike de proteção, a partir de onde a trava limita a perda
    const precoInformado = parseBR(preco);
    const semPreco = !Number.isFinite(precoInformado);
    const precoDoCenario = semPreco ? compra.strike : precoInformado;
    const resultadoTrava = calcularTrava(venda, compra);
    return {
      compraDisponivel: true,
      resultadoTrava,
      noVencimento: resultadosNoVencimento(venda, compra, precoDoCenario),
      semPreco,
      precoDoCenario,
      // Lucro total se a trava expirar sem exercício: crédito líquido por opção × quantidade
      lucroMaximo: resultadoTrava ? resultadoTrava.creditoLiquido * quantidade : null,
    };
  }, [valores.compraStrike, valores.compraPremio, premio, qtd, strike, preco]);

  return {
    mostrarTrava,
    setMostrarTrava,
    travaCalculo,
    premio,
    setPremio,
    qtd,
    setQtd,
    strike,
    setStrike,
    garantiaManual,
    setGarantiaManual,
    preco,
    setPreco,
    recompra,
    setRecompra,
    dias,
    setDias,
    taxaBase,
    setTaxaBase,
    resultado,
  };
};

export { useCalculadoraRetorno };
