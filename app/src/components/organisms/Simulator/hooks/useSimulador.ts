import type { View } from '../types/Simulator.types';
import { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { formatNumber, parseBR } from '../../../../lib/formatacao/numbers';
import { strikesParaEscolha } from '../../../../lib/simulador/strikes';
import { camposMinimosPreenchidos } from '../schema/camposMinimosPreenchidos';
import { useMercado } from '../../../../lib/mercado/hooks/useMercado';
import { usePersistido } from '../../../../lib/persistencia/hooks/usePersistido';
import { DEFAULT_LEGS, simulatorParams, taxaDeJuros, type SimulatorState, type SavedLeg } from '../../../../lib/simulador/simulator';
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
import { effectiveStrike, strikeSugerido, strikesForAsset } from '../../../../lib/simulador/strikes';
import { acharOpcao, estadoDaOpcao, mensagemDaOpcao } from '../../../../lib/planilha/planilhaOpcoes';
import { cotacaoDaOpcao } from '../../../../lib/simulador/cotacaoOpcao';
import { hojeComoTexto } from '../../../../lib/datas/diasUteis';
import { ContextoValoresSimulacao, VALORES_VAZIOS } from '../../../../lib/simulador/valoresSimulacao';
import { useAppDispatch, useAppSelector } from '../../../../store/hooks';
import {
  aplicarCotacao,
  atualizarEstado,
  setModo as definirModo,
  setPernaCompraTrava as definirPernaCompraTrava,
  setVisao as definirVisao,
} from '../../../../store/simuladorSlice';

// Estado e regras do simulador: posição, valores derivados, publicação para a calculadora, cesta e curvas.
// A tela só mostra o que este hook devolve.
const useSimulador = () => {
  // Nenhuma visão no início: o gráfico só aparece depois de escolher 2D, 3D ou Basket
  // Visão, estado e modo ficam na store: continuam ao trocar de página
  const dispatch = useAppDispatch();
  // Quem escolheu a aba Basket antes cai na 2D, que agora mostra a cesta junto do gráfico
  const visaoSalva = useAppSelector((s) => s.simulador.visao) as string | null;
  const visao = (visaoSalva === 'basket' ? '2d' : visaoSalva) as View | null;
  const estado = useAppSelector((s) => s.simulador.estado);
  const modo = useAppSelector((s) => s.simulador.modo);
  const chaveSincronizada = useAppSelector((s) => s.simulador.chaveSincronizada);
  const setVisao = (novo: View | null) => dispatch(definirVisao(novo));
  const setModo = (novo: SimulatorMode) => dispatch(definirModo(novo));
  const pernaCompraTrava = useAppSelector((s) => s.simulador.pernaCompraTrava);
  const chaveDaCompraTrava = useAppSelector((s) => s.simulador.chaveDaCompraTrava);
  const [curvas, setCurvas] = usePersistido<SavedCurve[]>('simulador-curvas-v1', DEFAULT_CURVES);
  const [pernas, setPernas] = usePersistido<SavedLeg[]>('simulador-basket-v1', DEFAULT_LEGS);
  // A planilha importada fica só nesta sessão do navegador: some ao fechar a aba
  const [status, setStatus] = useState('');
  // Ativo, cotação e juros vêm do estado global, alimentado pela consulta do gráfico
  const { simbolo, cotacao: cotacaoAtual, taxaBase, setTaxaBase, opcoes } = useMercado();
  // Cotação e taxa para a trava: sem cotação válida, a trava fica sem gráfico
  const parametrosTrava = useMemo(() => {
    const S = parseBR(estado.cotacao) || 0;
    return S > 0 ? { S, r: taxaDeJuros(taxaBase) } : null;
  }, [estado.cotacao, taxaBase]);
  const atualizar = (parcial: Partial<SimulatorState>) => dispatch(atualizarEstado(parcial));

  const S = parseBR(estado.cotacao) || 40;
  const strikesImportados = useMemo(() => opcoes.map((opcao) => opcao.strike), [opcoes]);
  const lista = useMemo(() => strikesForAsset(estado.ativo, S, strikesImportados), [estado.ativo, S, strikesImportados]);
  const strikeAtual = effectiveStrike(lista, estado.strike, S);
  const strikes = useMemo(() => strikesParaEscolha(lista, opcoes, estado.tipo, estado.venc), [lista, opcoes, estado.tipo, estado.venc]);
  // Quando a cotação chega, o strike vai para o mais próximo de R$ 2,00 abaixo dela, entre os que existem para o tipo e vencimento
  const strikeParaCotacao = useCallback(
    (ativo: string, cotacaoTexto: string): number => {
      const cotacaoNumerica = parseBR(cotacaoTexto) || 40;
      const disponiveis = strikesParaEscolha(strikesForAsset(ativo, cotacaoNumerica, strikesImportados), opcoes, estado.tipo, estado.venc);
      return strikeSugerido(disponiveis, cotacaoNumerica);
    },
    [strikesImportados, opcoes, estado.tipo, estado.venc],
  );
  const estadoGlobal = useMemo(() => ({ ...estado, ativo: simbolo || estado.ativo, juros: taxaBase }), [estado, simbolo, taxaBase]);
  // Data de hoje guardada ao abrir o simulador, usada quando a opção não tem último negócio na planilha
  const [dataDeHojeInicial] = useState(() => hojeComoTexto());
  const opcaoSelecionada = useMemo(
    () => acharOpcao(opcoes, { tipo: estado.tipo, strike: strikeAtual, venc: estado.venc }),
    [opcoes, estado.tipo, estado.venc, strikeAtual],
  );
  // Preço de entrada digitado tem prioridade; vazio, usa o prêmio da opção da planilha
  const entradaEfetiva =
    estado.entrada.trim() !== '' ? estado.entrada : opcaoSelecionada?.premio != null ? formatNumber(opcaoSelecionada.premio, 2) : '';
  const temEntrada = entradaEfetiva !== '';
  const vazio = !camposMinimosPreenchidos(estado.cotacao, estado.qtd);
  // Sem preço de entrada digitado, o prêmio é o do último negócio da planilha: sua volatilidade usa a ação daquele dia
  const negocioDaEntrada = useMemo(
    () =>
      estado.entrada.trim() === '' && opcaoSelecionada ? { precoAcao: opcaoSelecionada.precoAcao, data: opcaoSelecionada.dataUltimoNegocio } : null,
    [estado.entrada, opcaoSelecionada],
  );
  const p = useMemo(
    () => (vazio ? null : simulatorParams({ ...estadoGlobal, entrada: entradaEfetiva, strike: strikeAtual }, negocioDaEntrada)),
    [estadoGlobal, entradaEfetiva, strikeAtual, vazio, negocioDaEntrada],
  );
  // Preço da ação e juros para a 2D, que mostra a cesta e não depende da quantidade da posição acima
  const pCesta = useMemo(
    () =>
      estadoGlobal.cotacao.trim() === ''
        ? null
        : simulatorParams(
            { ...estadoGlobal, qtd: estadoGlobal.qtd.trim() === '' ? '0' : estadoGlobal.qtd, entrada: entradaEfetiva, strike: strikeAtual },
            negocioDaEntrada,
          ),
    [estadoGlobal, entradaEfetiva, strikeAtual, negocioDaEntrada],
  );
  // A volatilidade aparece no campo mesmo sem ser digitada: é a implícita no preço de entrada, a que o cálculo usa
  const estadoPosicao = useMemo(
    () => ({
      ...estadoGlobal,
      strike: strikeAtual,
      vol: estado.vol.trim() !== '' ? estado.vol : p?.volImp != null ? formatNumber(p.volImp * 100, 2) : '',
    }),
    [estadoGlobal, strikeAtual, estado.vol, p],
  );
  const cotacao = useMemo(() => (p ? cotacaoDaOpcao(p, opcaoSelecionada) : null), [p, opcaoSelecionada]);

  // Na trava, a venda é a própria posição quando ela é uma PUT vendida; sem isso, a visão pede essa escolha
  // Sem preço de entrada digitado, a venda usa o preço simulado da própria posição, como a tabela mostra
  const entradaDaVenda = entradaEfetiva !== '' ? entradaEfetiva : cotacao ? formatNumber(cotacao.linha.precoSimulado, 2) : '';
  const vendaTrava = useMemo<SavedLeg | null>(
    () =>
      estado.lado === 'venda' && estado.tipo === 'put'
        ? {
            cv: 'venda',
            qtd: estado.qtd,
            tipo: 'put',
            venc: estado.venc,
            strike: formatNumber(strikeAtual, 2),
            entrada: entradaDaVenda,
            vol: estadoPosicao.vol,
          }
        : null,
    [estado.lado, estado.tipo, estado.qtd, estado.venc, strikeAtual, entradaDaVenda, estadoPosicao.vol],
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
    if (parametrosTrava) {
      const pelaRegra = sugerirCompraPelaRegra(strikesForAsset(simbolo, parametrosTrava.S), parametrosTrava.S, parametrosTrava.r, vendaTrava);
      if (pelaRegra) return { compra: pelaRegra, origem: 'regra' };
    }
    return { compra: PERNA_COMPRA_PADRAO, origem: 'padrao' };
  }, [pernaCompraTrava, chaveDaCompraTrava, chaveVenda, vendaTrava, opcoes, parametrosTrava, simbolo]);
  // Compra digitada na tela: fica marcada com a venda atual
  const setPernaCompraTrava = (nova: PernaCompraTrava) => dispatch(definirPernaCompraTrava({ compra: nova, chaveDaVenda: chaveVenda }));

  // Preço de entrada da venda (o mesmo da trava), quantidade, strike e a compra de proteção vão para a calculadora e o gráfico
  const { publicar } = useContext(ContextoValoresSimulacao);
  useEffect(() => {
    const ativo = estado.ativo.trim().toUpperCase();
    const compraPublicada = vendaTrava ? { compraStrike: pernaCompra.strike, compraPremio: pernaCompra.entrada, compraVol: pernaCompra.vol } : null;
    publicar(
      vazio
        ? { ...VALORES_VAZIOS, ativo, venc: estado.venc }
        : {
            ativo,
            premio: entradaDaVenda,
            qtd: estado.qtd,
            strike: formatNumber(strikeAtual, 2),
            vol: p ? formatNumber(p.vol * 100, 2) : '',
            venc: estado.venc,
            codigo: opcaoSelecionada?.ticker ?? '',
            compraStrike: compraPublicada?.compraStrike ?? '',
            compraPremio: compraPublicada?.compraPremio ?? '',
            compraVol: compraPublicada?.compraVol ?? '',
          },
    );
  }, [publicar, vazio, p, entradaDaVenda, estado.qtd, estado.ativo, estado.venc, strikeAtual, opcaoSelecionada, vendaTrava, pernaCompra]);

  // Trocar strike ou vencimento traz prêmio e volatilidade da opção correspondente na planilha.
  // A cotação só é preenchida se estiver vazia, para não sobrescrever uma cotação atual buscada na brapi.
  const alterarPosicao = (parcial: Partial<SimulatorState>) => {
    if (parcial.cotacao !== undefined && parcial.cotacao !== estado.cotacao && parcial.strike === undefined) {
      return atualizar({ ...parcial, strike: strikeParaCotacao(estado.ativo, parcial.cotacao) });
    }
    const mudouOpcao = parcial.strike !== undefined || parcial.venc !== undefined;
    if (!mudouOpcao || opcoes.length === 0) return atualizar(parcial);
    const alvo = { ...estado, ...parcial };
    const opcao = acharOpcao(opcoes, alvo);
    if (!opcao) {
      atualizar({ ...parcial, vol: '' });
      setStatus('Strike ' + formatNumber(alvo.strike, 2) + ' com vencimento ' + alvo.venc + ' não está na planilha importada.');
      return;
    }
    const campos = estadoDaOpcao(opcao);
    const cotacao = estado.cotacao.trim() === '' ? (campos.cotacao ?? '') : estado.cotacao;
    atualizar({ ...parcial, ...campos, cotacao });
    setStatus(mensagemDaOpcao(opcao));
  };

  // Ativo e juros vêm do estado global na própria renderização; a cotação nova atualiza preço e strike sugerido
  const chaveCotacao = cotacaoAtual && simbolo ? `${simbolo}|${cotacaoAtual.preco}` : '';
  useEffect(() => {
    if (!chaveCotacao || chaveCotacao === chaveSincronizada || !cotacaoAtual) return;
    const preco = cotacaoAtual.preco.toFixed(2);
    dispatch(aplicarCotacao({ chave: chaveCotacao, cotacao: preco, strike: strikeParaCotacao(simbolo, preco) }));
  }, [chaveCotacao, chaveSincronizada, cotacaoAtual, simbolo, strikeParaCotacao, dispatch]);

  // Remover uma opção da cesta também tira a volatilidade dela de cada curva
  const removerPerna = (indice: number) => {
    setPernas(pernas.filter((_, idx) => idx !== indice));
    setCurvas(curvasSemOpcao(curvas, indice));
  };

  // Juros do simulador é a taxa base global
  const aoMudarPosicao = (parcial: Partial<SimulatorState>) => {
    if (parcial.juros !== undefined) return setTaxaBase(parcial.juros);
    return alterarPosicao(parcial);
  };

  return {
    visao,
    setVisao,
    estado,
    modo,
    setModo,
    curvas,
    setCurvas,
    pernas,
    setPernas,
    removerPerna,
    vendaTrava,
    pernaCompra,
    origemPernaCompra,
    setPernaCompraTrava,
    parametrosTrava,
    status,
    estadoGlobal,
    estadoPosicao,
    strikeAtual,
    lista,
    strikes,
    cotacao,
    temEntrada,
    p,
    pCesta,
    opcaoSelecionada,
    dataDeHojeInicial,
    aoMudarPosicao,
  };
};

export { useSimulador };
