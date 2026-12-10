import { useEffect, useState } from 'react';

// Estado salvo no navegador: localStorage por padrão (guarda entre visitas) ou sessionStorage (só até fechar a aba).
// Falhas de leitura ou gravação são ignoradas.
const usePersistido = <T,>(
  chave: string,
  padrao: T,
  armazenamento: Storage = localStorage,
): [T, (valor: T | ((anterior: T) => T)) => void] => {
  const [valor, setValor] = useState<T>(() => {
    try {
      const salvo = armazenamento.getItem(chave);
      return salvo !== null ? (JSON.parse(salvo) as T) : padrao;
    } catch {
      return padrao;
    }
  });

  useEffect(() => {
    try {
      armazenamento.setItem(chave, JSON.stringify(valor));
    } catch {
      // armazenamento indisponível: segue só em memória
    }
  }, [armazenamento, chave, valor]);

  return [valor, setValor];
};

export { usePersistido };
