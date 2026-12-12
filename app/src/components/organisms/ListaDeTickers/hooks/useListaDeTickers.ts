import { useState } from 'react';
import { useMercado } from '../../../../lib/mercado/hooks/useMercado';
import { LISTA_INICIAL_DE_TICKERS, adicionarTicker, interpretarTickerDigitado, removerTicker } from '../../../../lib/mercado/tickersGratuitos';
import { usePersistido } from '../../../../lib/persistencia/hooks/usePersistido';
import { CHAVE_LISTA_TICKERS, MENSAGEM_SEM_TOKEN } from '../types/ListaDeTickers.types';

// Abas de tickers: a lista fica salva no navegador e cada aba troca o ticker consultado pelo gráfico
const useListaDeTickers = () => {
  const { simbolo, escolherTicker, cotacao } = useMercado();
  const [lista, setLista] = usePersistido<string[]>(CHAVE_LISTA_TICKERS, LISTA_INICIAL_DE_TICKERS);
  const [aberto, setAberto] = useState(false);
  const [rascunho, setRascunho] = useState('');
  const [erro, setErro] = useState<string | null>(null);

  const digitar = (texto: string) => {
    setRascunho(texto);
    setErro(null);
  };

  // Enter ou o botão: aceita só os gratuitos. Um ticker que exige token fica no campo, com o aviso
  const confirmarDigitado = () => {
    const resultado = interpretarTickerDigitado(rascunho);
    if (!resultado.ok) {
      if (resultado.motivo === 'sem_token') setErro(MENSAGEM_SEM_TOKEN);
      return;
    }
    setLista(adicionarTicker(lista, resultado.ticker));
    escolherTicker(resultado.ticker);
    setRascunho('');
    setErro(null);
    setAberto(false);
  };

  // Ao tirar o ticker da tela, o gráfico passa para a primeira aba que sobrou
  const remover = (ticker: string) => {
    const nova = removerTicker(lista, ticker);
    setLista(nova);
    if (ticker === simbolo && nova.length > 0) escolherTicker(nova[0]);
  };

  // A logo vem da cotação do ativo consultado: só a aba ativa tem logo
  const logoDoAtivo = cotacao?.ticker === simbolo ? cotacao.logo : null;

  return { lista, ativo: simbolo, logoDoAtivo, escolher: escolherTicker, remover, aberto, setAberto, rascunho, digitar, erro, confirmarDigitado };
};

export { useListaDeTickers };
