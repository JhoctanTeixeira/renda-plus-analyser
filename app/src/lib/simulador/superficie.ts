import { position } from '../financas/position';
import { positionParams, type PricingParams } from './simulator';

// Grade da superfície 3D: preços da ação entre 60% e 140% da cotação atual, e dias úteis do vencimento até zero
const NUMERO_DE_PRECOS = 40;
const NUMERO_DE_DIAS = 30;

export const gradeDaSuperficie = (p: PricingParams, vol: number) => {
  const precos: number[] = [];
  const dias: number[] = [];
  for (let i = 0; i <= NUMERO_DE_PRECOS; i++) precos.push(Math.round((p.S * 0.6 + (p.S * 0.8 * i) / NUMERO_DE_PRECOS) * 100) / 100);
  for (let j = 0; j <= NUMERO_DE_DIAS; j++) dias.push(Math.round((p.diasAte * j) / NUMERO_DE_DIAS));
  const z = dias.map((d) => precos.map((S) => position(positionParams(p), S, vol, d).pl));
  return { precos, dias, z };
};
