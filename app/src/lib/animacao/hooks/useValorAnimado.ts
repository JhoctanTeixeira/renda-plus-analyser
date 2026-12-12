import { useEffect, useRef, useState } from 'react';
import { valorNoPasso } from '../contagem';

// Duração da contagem de um valor até o novo número
const DURACAO_MS = 500;

// Número que anima de um valor ao outro quando o alvo muda; com "reduzir movimento" ativo, troca direto
const useValorAnimado = (alvo: number | null): number | null => {
  const [exibido, setExibido] = useState<number | null>(alvo);
  const ultimo = useRef<number | null>(alvo);

  useEffect(() => {
    if (alvo === null || !Number.isFinite(alvo)) {
      ultimo.current = alvo;
      return;
    }
    const de = ultimo.current !== null && Number.isFinite(ultimo.current) ? ultimo.current : alvo;
    const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const inicio = performance.now();
    let quadro = 0;
    const passo = (agora: number) => {
      const t = reduzido ? 1 : (agora - inicio) / DURACAO_MS;
      const valor = t >= 1 ? alvo : valorNoPasso(de, alvo, t);
      ultimo.current = valor;
      setExibido(valor);
      if (t < 1) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [alvo]);

  return alvo === null || !Number.isFinite(alvo) ? alvo : exibido;
};

export { useValorAnimado };
