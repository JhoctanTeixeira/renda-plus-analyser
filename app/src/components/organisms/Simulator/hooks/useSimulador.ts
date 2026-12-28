import type { View } from '../types/Simulator.types';
import { useContext, useEffect, useMemo, useState } from 'react';
import { formatNumber, parseBR } from '../../../../lib/formatacao/numbers';
import { strikesForAsset, strikesParaEscolha } from '../../../../lib/simulador/strikes';
import { useMercado } from '../../../../lib/mercado/hooks/useMercado';
import { usePersistido } from '../../../../lib/persistencia/hooks/usePersistido';
import { DEFAULT_LEGS, simulatorParams, taxaDeJuros, type SavedLeg } from '../../../../lib/simulador/simulator';
import { volDeReferencia } from '../../../../lib/simulador/cesta';
import { opcoesDeVencimentoBrapi, opcoesVencimento } from '../../../../lib/simulador/vencimentos';
import { useSeriesDaBrapiPorSerie, useVencimentosDaBrapi } from '../../../../lib/mercado/hooks/useOpcoesDaBrapi';
import { ajustarStrikeNaBrapi } from '../../../../lib/simulador/cestaBrapi';
import { chaveDaSerie, paraDataIso } from '../../../../lib/simulador/volatilidadeBrapi';
import { useAnaliseOpcoes } from '../../../../lib/mercado/hooks/useAnaliseOpcoes';
import { PERNA_NOVA, aplicarAlteracaoPerna, novaPernaParaCotacao, pernaComPremio, pernaDaOpcao } from '../../../../lib/simulador/cesta';
import {
  PERNA_COMPRA_PADRAO,
  chaveDaVendaTrava,
  sugerirCompraImportada,
  sugerirCompraPelaRegra,
  type OrigemPernaCompra,
  type PernaCompraTrava,
} from '../../../../lib/simulador/trava';
import { DEFAULT_CURVES, type SavedCurve, type SimulatorMode } from '../../../../lib/simulador/curvas';
import { curvasSemOpcao } from '../../../../lib/simulador/curvasDasPernas';
import { codigoDaOpcao, linhasDaCesta, totaisDaCesta } from '../../../../lib/simulador/linhaDaCesta';
import { mensagemDaOpcao, type OpcaoImportada } from '../../../../lib/planilha/planilhaOpcoes';
import { hojeComoTexto } from '../../../../lib/datas/diasUteis';
import { ContextoValoresSimulacao, VALORES_VAZIOS } from '../../../../lib/simulador/valoresSimulacao';
import { useAppDispatch, useAppSelector } from '../../../../store/hooks';
import { setModo as definirModo, setPernaCompraTrava as definirPernaCompraTrava, setVisao as definirVisao } from '../../../../store/simuladorSlice';

// Estado e regras do simulador: cesta de opções (a primeira é a posição de referência), trava, publicação para a calculadora e curvas.
// A tela só mostra o que este hook devolve.
const useSimulador = () => {
  const dispatch = useAppDispatch();
  // Visão e modo ficam na store: continuam ao trocar de página. Quem escolheu a aba Basket antes cai na 2D, que mostra a cesta junto do gráfico
  const visaoSalva = useAppSelector((s) => s.simulador.visao) as string | null;
  const visao = (visaoSalva === 'basket' ? '2d' : visaoSalva) as View | null;
  const modo = useAppSelector((s) => s.simulador.modo);
  const pernaCompraTrava = useAppSelector((s) => s.simulador.pernaCompraTrava);
  const chaveDaCompraTrava = useAppSelector((s) => s.simulador.chaveDaCompraTrava);
  const setVisao = (novo: View | null) => dispatch(definirVisao(novo));
  const setModo = (novo: SimulatorMode) => dispatch(definirModo(novo));
  const setPernaCompraTrava = (nova: PernaCompraTrava, chaveDaVenda: string) => dispatch(definirPernaCompraTrava({ compra: nova, chaveDaVenda }));
  const [curvas, setCurvas] = usePersistido<SavedCurve[]>('simulador-curvas-v1', DEFAULT_CURVES);
  // A coluna de volatilidade digitada saiu da cesta: a volatilidade salva nas pernas antigas é ignorada (a da brapi, da planilha ou a implícita vale)
  const [pernasGuardadas, setPernas] = usePersistido<SavedLeg[]>('simulador-basket-v1', DEFAULT_LEGS);
  const pernasSemVol = useMemo(() => pernasGuardadas.map((g) => ({ ...g, vol: '' })), [pernasGuardadas]);
  // A planilha importada fica só nesta sessão do navegador: some ao fechar a aba
  const [status, setStatus] = useState('');
  const { simbolo, cotacao: cotacaoAtual, taxaBase, opcoes } = useMercado();
  // Data de hoje guardada ao abrir o simulador, usada quando a opção não tem último negócio na planilha
  const [dataDeHojeInicial] = useState(() => hojeComoTexto());

  // Preço da ação e taxa de juros: sem cotação, a cesta e os gráficos esperam
  const S = cotacaoAtual?.preco ?? 0;
  const r = taxaDeJuros(taxaBase);
  const mercado = useMemo(() => (S > 0 ? { S, r } : null), [S, r]);
  const strikesImportados = useMemo(() => opcoes.map((opcao) => opcao.strike), [opcoes]);

  // Séries da brapi (strike e ticker) de cada opção da cesta e da opção nova: o seletor de strike mostra só elas
  const seriesDaBrapi = useSeriesDaBrapiPorSerie(
    simbolo,
    [...pernasSemVol, PERNA_NOVA].map((g) => ({ tipo: g.tipo, venc: g.venc })),
    mercado !== null,
  );
  // Strike fora da lista da brapi vai para o sugerido (cotação menos R$ 2)
  const pernas = useMemo(
    () => pernasSemVol.map((g) => ajustarStrikeNaBrapi(g, seriesDaBrapi[chaveDaSerie(g.tipo, g.venc)], S)),
    [pernasSemVol, seriesDaBrapi, S],
  );
  // Análises da brapi (volatilidade implícita e gregas) dos vencimentos da cesta; só PETR4 sem token
  const vencimentosIso = useMemo(() => [...new Set(pernas.map((g) => paraDataIso(g.venc)))], [pernas]);
  const { analises, carregando: carregandoAnalises } = useAnaliseOpcoes(simbolo, vencimentosIso, mercado !== null);
  // Seletor de vencimento: datas negociadas da brapi para PETR4; sem elas, a lista da plataforma
  const vencimentosBrapi = useVencimentosDaBrapi(simbolo, mercado !== null);
  const opcoesDeVencimento = useMemo(
    () => (vencimentosBrapi && vencimentosBrapi.length > 0 ? opcoesDeVencimentoBrapi(vencimentosBrapi) : opcoesVencimento()),
    [vencimentosBrapi],
  );
  // Strikes negociados da opção nova, da brapi quando disponíveis
  const strikesBrapiNova = seriesDaBrapi[chaveDaSerie(PERNA_NOVA.tipo, PERNA_NOVA.venc)]?.map((s) => s.strike);
  const linhas = useMemo(() => (mercado ? linhasDaCesta(pernas, mercado, opcoes, analises) : []), [mercado, pernas, opcoes, analises]);
  const totais = useMemo(() => totaisDaCesta(linhas), [linhas]);

  // A primeira opção é a posição de referência: o 3D, o preço × volatilidade e a trava usam ela
  const referencia = useMemo(() => (pernas[0] ? pernaComPremio(pernas[0], opcoes) : null), [pernas, opcoes]);
  const p = useMemo(
    () => (mercado && referencia ? simulatorParams(referencia, mercado.S, mercado.r, volDeReferencia(referencia, opcoes, analises)) : null),
    [mercado, referencia, opcoes, analises],
  );
  const codigoReferencia = referencia ? (codigoDaOpcao(referencia, opcoes, analises) ?? '') : '';

  // Trava: a venda é a primeira opção quando ela é uma PUT vendida com preço de entrada
  const vendaTrava = useMemo<SavedLeg | null>(
    () => (referencia && referencia.cv === 'venda' && referencia.tipo === 'put' && String(referencia.entrada).trim() !== '' ? referencia : null),
    [referencia],
  );
  // Sem compra digitada para esta venda, sugere a PUT importada do mesmo vencimento; sem ela, o prêmio vem do modelo.
  // A compra digitada vale só enquanto a venda for a mesma: ao mudar a opção da venda, volta à sugestão.
  const chaveVenda = chaveDaVendaTrava(vendaTrava);
  const { compra: pernaCompra, origem: origemPernaCompra } = useMemo<{ compra: PernaCompraTrava; origem: OrigemPernaCompra }>(() => {
    const digitadaParaEstaVenda = chaveDaCompraTrava !== '' && chaveDaCompraTrava === chaveVenda;
    if (digitadaParaEstaVenda) return { compra: pernaCompraTrava, origem: 'manual' };
    if (!vendaTrava) return { compra: PERNA_COMPRA_PADRAO, origem: 'padrao' };
    const importada = sugerirCompraImportada(opcoes, vendaTrava);
    if (importada) return { compra: importada, origem: 'importada' };
    if (mercado) {
      const pelaRegra = sugerirCompraPelaRegra(strikesForAsset(simbolo, mercado.S), mercado.S, mercado.r, vendaTrava);
      if (pelaRegra) return { compra: pelaRegra, origem: 'regra' };
    }
    return { compra: PERNA_COMPRA_PADRAO, origem: 'padrao' };
  }, [pernaCompraTrava, chaveDaCompraTrava, chaveVenda, vendaTrava, opcoes, mercado, simbolo]);
  const definirCompraTrava = (nova: PernaCompraTrava) => setPernaCompraTrava(nova, chaveVenda);

  // Posição de referência, compra de proteção e ticker vão para a calculadora e os gráficos
  const { publicar } = useContext(ContextoValoresSimulacao);
  useEffect(() => {
    const ativo = simbolo.trim().toUpperCase();
    if (!p || !referencia) {
      publicar({ ...VALORES_VAZIOS, ativo, venc: referencia?.venc ?? '' });
      return;
    }
    const compra = vendaTrava ? pernaCompra : null;
    publicar({
      ativo,
      premio: referencia.entrada,
      qtd: referencia.qtd,
      strike: formatNumber(parseBR(referencia.strike), 2),
      vol: formatNumber(p.vol * 100, 2),
      venc: referencia.venc,
      codigo: codigoReferencia,
      compraStrike: compra?.strike ?? '',
      compraPremio: compra?.entrada ?? '',
      compraVol: compra?.vol ?? '',
    });
  }, [publicar, simbolo, p, referencia, vendaTrava, pernaCompra, codigoReferencia]);

  // Mudar strike, vencimento ou tipo traz prêmio e volatilidade da opção na planilha
  const alterarPerna = (i: number, parcial: Partial<SavedLeg>) => {
    const { perna, mensagem } = aplicarAlteracaoPerna(pernas[i], parcial, opcoes, seriesDaBrapi);
    setPernas(pernas.map((g, idx) => (idx === i ? perna : g)));
    if (mensagem !== null) setStatus(mensagem);
  };

  // Escolher o código da planilha preenche strike, vencimento, prêmio e volatilidade da opção
  const escolherImportada = (i: number, opcao: OpcaoImportada) => {
    setPernas(pernas.map((g, idx) => (idx === i ? pernaDaOpcao(g, opcao) : g)));
    setStatus(mensagemDaOpcao(opcao));
  };

  // Opção nova com o strike sugerido para a cotação, entre os strikes do tipo e vencimento de exemplo
  const adicionarPerna = () => {
    const disponiveis = mercado
      ? strikesParaEscolha(
          strikesBrapiNova?.length ? strikesBrapiNova : strikesForAsset(simbolo, mercado.S, strikesImportados),
          opcoes,
          PERNA_NOVA.tipo,
          PERNA_NOVA.venc,
        )
      : [];
    setPernas([...pernas, novaPernaParaCotacao(S, disponiveis)]);
  };

  // Remover uma opção da cesta também tira a volatilidade dela de cada curva
  const removerPerna = (indice: number) => {
    setPernas(pernas.filter((_, idx) => idx !== indice));
    setCurvas(curvasSemOpcao(curvas, indice));
  };

  return {
    visao,
    setVisao,
    analises,
    opcoesVencimento: opcoesDeVencimento,
    strikesDaBrapi: seriesDaBrapi,
    carregandoAnalises,
    modo,
    setModo,
    curvas,
    setCurvas,
    pernas,
    removerPerna,
    alterarPerna,
    escolherImportada,
    adicionarPerna,
    status,
    opcoes,
    mercado,
    linhas,
    totais,
    p,
    vendaTrava,
    pernaCompra,
    origemPernaCompra,
    setPernaCompraTrava: definirCompraTrava,
    dataDeHojeInicial,
  };
};

export { useSimulador };
