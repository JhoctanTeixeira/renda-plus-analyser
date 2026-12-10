import { parseBR } from '../../../../lib/formatacao/numbers';
import type { CamposCalculadora } from '../types/ReturnCalculator.types';

// Regra de entrada: prêmio e strike são números, quantidade e dias são inteiros, e os campos opcionais, se preenchidos, têm valor válido
export const entradasValidas = (c: CamposCalculadora): boolean => {
  const p = parseBR(c.premio);
  const q = parseBR(c.qtd);
  const k = parseBR(c.strike);
  const g = c.garantiaManual.trim() === '' ? NaN : parseBR(c.garantiaManual);
  const rc = parseBR(c.recompra);
  const d = c.dias.trim() === '' ? NaN : parseBR(c.dias);
  return (
    Number.isFinite(p) && Number.isInteger(q) && q > 0 && Number.isFinite(k) && k > 0 &&
    (c.garantiaManual.trim() === '' || (Number.isFinite(g) && g > 0)) &&
    (c.recompra.trim() === '' || Number.isFinite(rc)) &&
    (c.dias.trim() === '' || Number.isInteger(d))
  );
};
