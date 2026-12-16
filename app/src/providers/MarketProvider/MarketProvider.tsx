import { useMemo, useState, type ReactNode } from 'react';
import { ContextoMercado, type ValorMercado } from '../../lib/mercado/mercadoContexto';
import { usePersistido } from '../../lib/persistencia/hooks/usePersistido';
import { CHAVE_OPCOES_IMPORTADAS, type OpcaoImportada } from '../../lib/planilha/planilhaOpcoes';
import { CHAVE_TAXA_BASE, TAXA_BASE_INICIAL, TICKER_INICIAL } from './types/MarketProvider.types';
import { erroDaConsulta } from './utils/erroDaConsulta';
import { useConsultasMercado } from './hooks/useConsultasMercado';

// Cotação e histórico do ticker consultado, globais para toda a aplicação: duas consultas, com validades diferentes
const MarketProvider = ({ children }: { children: ReactNode }) => {
  const [ticker, setTicker] = useState(TICKER_INICIAL);
  const [simbolo, setSimbolo] = useState(TICKER_INICIAL);
  const [taxaDigitada, setTaxaBase] = usePersistido<string>(CHAVE_TAXA_BASE, '');
  // A planilha importada fica só nesta sessão do navegador: some ao fechar a aba
  const [opcoes, setOpcoes] = usePersistido<OpcaoImportada[]>(CHAVE_OPCOES_IMPORTADAS, [], sessionStorage);

  const { cotacao, historico, selic, dolar, recarregarPelaLupa } = useConsultasMercado(simbolo);
  // Sem taxa digitada, o campo mostra a Selic meta consultada no Banco Central (ou a inicial, se a consulta falhar)
  const taxaBase = taxaDigitada !== '' ? taxaDigitada : selic ? String(selic.taxa).replace('.', ',') : TAXA_BASE_INICIAL;

  const valor: ValorMercado = useMemo(
    () => ({
      ticker,
      setTicker,
      buscar: () => {
        const novo = ticker.trim().toUpperCase();
        if (!novo) return;
        // Mesmo ticker: a lupa busca de novo a cotação (e o histórico no primeiro clique), mesmo com o cache válido
        if (novo === simbolo) void recarregarPelaLupa();
        else setSimbolo(novo);
      },
      escolherTicker: (escolhido: string) => {
        const novo = escolhido.trim().toUpperCase();
        if (!novo) return;
        setTicker(novo);
        setSimbolo(novo);
      },
      simbolo,
      historico: {
        dados: historico.data ?? null,
        carregando: cotacao.isFetching || historico.isFetching,
        erro: erroDaConsulta(historico.error ?? cotacao.error),
      },
      cotacao: cotacao.data ?? null,
      taxaBase,
      setTaxaBase,
      selic,
      dolar,
      opcoes,
      setOpcoes,
    }),
    [
      selic,
      dolar,
      ticker,
      simbolo,
      recarregarPelaLupa,
      cotacao.data,
      cotacao.isFetching,
      cotacao.error,
      historico.data,
      historico.isFetching,
      historico.error,
      taxaBase,
      setTaxaBase,
      opcoes,
      setOpcoes,
    ],
  );

  return <ContextoMercado.Provider value={valor}>{children}</ContextoMercado.Provider>;
};

export { MarketProvider };
