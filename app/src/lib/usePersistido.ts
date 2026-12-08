import { useEffect, useState } from 'react';

// Estado salvo no localStorage deste navegador. Falhas de leitura ou gravação são ignoradas.
const usePersistido = <T,>(chave: string, padrao: T): [T, (valor: T | ((anterior: T) => T)) => void] => {
  const [valor, setValor] = useState<T>(() => {
    try {
      const salvo = localStorage.getItem(chave);
      return salvo !== null ? (JSON.parse(salvo) as T) : padrao;
    } catch {
      return padrao;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(chave, JSON.stringify(valor));
    } catch {
      // armazenamento indisponível: segue só em memória
    }
  }, [chave, valor]);

  return [valor, setValor];
};

export { usePersistido };
