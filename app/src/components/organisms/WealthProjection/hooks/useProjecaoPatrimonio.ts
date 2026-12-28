import { useState } from 'react';
import { formatInput, formatNumber, parseBR } from '../../../../lib/formatacao/numbers';
import { DEFAULT_PROJECTION, simulate, simulateSemAportes, type Projection } from '../../../../lib/financas/projection';
import { usePersistido } from '../../../../lib/persistencia/hooks/usePersistido';
import { useMercado } from '../../../../lib/mercado/hooks/useMercado';
import { CHAVE_PROJECAO } from '../types/WealthProjection.types';
import { paraNumero } from '../utils/paraNumero';

// Projeção salva e os textos dos campos; a taxa de juros é compartilhada pela página e convertida para o mês pelo modelo
const useProjecaoPatrimonio = () => {
  const [proj, setProj] = usePersistido<Projection>(CHAVE_PROJECAO, DEFAULT_PROJECTION);
  const [operacaoTxt, setOperacaoTxt] = useState(proj.operacao ? formatNumber(proj.operacao * 100, 3) : '');
  const { taxaBase, setTaxaBase } = useMercado();
  const [aporteIniTxt, setAporteIniTxt] = useState(proj.aporteInicial ? formatInput(String(proj.aporteInicial), 2, true) : '');
  const [aporteMensalTxt, setAporteMensalTxt] = useState(proj.aporteMensal ? formatInput(String(proj.aporteMensal), 2, true) : '');

  const parametros = { ...proj, selic: parseBR(taxaBase) / 100 };
  const meses = simulate(parametros);
  const mesesSemAportes = simulateSemAportes(parametros);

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

  return {
    proj,
    operacaoTxt,
    aporteIniTxt,
    aporteMensalTxt,
    taxaBase,
    setTaxaBase,
    meses,
    mesesSemAportes,
    alterarAporteInicial,
    alterarAporteMensal,
    alterarOperacao,
  };
};

export { useProjecaoPatrimonio };
