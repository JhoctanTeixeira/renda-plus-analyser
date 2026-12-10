import { useState } from 'react';
import { formatInput, formatNumber, parseBR } from '../../../../lib/formatacao/numbers';
import { DEFAULT_PROJECTION, simulate, type Projection } from '../../../../lib/financas/projection';
import { usePersistido } from '../../../../lib/persistencia/hooks/usePersistido';
import { useMercado } from '../../../../lib/mercado/hooks/useMercado';
import { PROJECTION_STORAGE_KEY } from '../types/WealthProjection.types';
import { paraNumero } from '../utils/paraNumero';

// Projeção salva e os textos dos campos; a SELIC é a taxa base global, convertida para o mês pelo modelo
const useProjecaoPatrimonio = () => {
  const [proj, setProj] = usePersistido<Projection>(PROJECTION_STORAGE_KEY, DEFAULT_PROJECTION);
  const [operacaoTxt, setOperacaoTxt] = useState(proj.operacao ? formatNumber(proj.operacao * 100, 3) : '');
  const { taxaBase, setTaxaBase } = useMercado();
  const [aporteIniTxt, setAporteIniTxt] = useState(proj.aporteInicial ? formatInput(String(proj.aporteInicial), 2, true) : '');
  const [aporteMensalTxt, setAporteMensalTxt] = useState(proj.aporteMensal ? formatInput(String(proj.aporteMensal), 2, true) : '');

  const meses = simulate({ ...proj, selic: parseBR(taxaBase) / 100 });

  const alterarAporteInicial = (texto: string) => {
    setAporteIniTxt(texto);
    setProj({ ...proj, aporteInicial: paraNumero(texto) });
  };
  const alterarAporteMensal = (texto: string) => {
    setAporteMensalTxt(texto);
    setProj({ ...proj, aporteMensal: paraNumero(texto) });
  };
  const alterarOperacao = (texto: string) => {
    setOperacaoTxt(texto);
    setProj({ ...proj, operacao: paraNumero(texto) / 100 });
  };

  return { proj, operacaoTxt, aporteIniTxt, aporteMensalTxt, taxaBase, setTaxaBase, meses, alterarAporteInicial, alterarAporteMensal, alterarOperacao };
};

export { useProjecaoPatrimonio };
