import { useMercado } from '../../../../lib/mercado/hooks/useMercado';
import { LISTA_INICIAL_DE_TICKERS, adicionarTicker, removerTicker, tickersParaAdicionar } from '../../../../lib/mercado/tickersGratuitos';
import { usePersistido } from '../../../../lib/persistencia/hooks/usePersistido';
import { CHAVE_LISTA_TICKERS } from '../types/ListaDeTickers.types';

// Abas de tickers: a lista fica salva no navegador e cada aba troca o ticker consultado pelo gráfico
const useListaDeTickers = () => {
  const { simbolo, escolherTicker } = useMercado();
  const [lista, setLista] = usePersistido<string[]>(CHAVE_LISTA_TICKERS, LISTA_INICIAL_DE_TICKERS);

  const adicionar = (ticker: string) => {
    setLista(adicionarTicker(lista, ticker));
    escolherTicker(ticker);
  };

  // Ao tirar o ticker da tela, o gráfico passa para a primeira aba que sobrou
  const remover = (ticker: string) => {
    const nova = removerTicker(lista, ticker);
    setLista(nova);
    if (ticker === simbolo && nova.length > 0) escolherTicker(nova[0]);
  };

  return { lista, ativo: simbolo, escolher: escolherTicker, adicionar, remover, disponiveis: tickersParaAdicionar(lista) };
};

export { useListaDeTickers };
