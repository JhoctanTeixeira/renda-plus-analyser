import { SecaoAncora } from '../components/molecules/SecaoAncora/SecaoAncora';
import { GuiaPut } from '../components/organisms/GuiaPut/GuiaPut';
import { GraficoBollinger } from '../components/organisms/GraficoBollinger/GraficoBollinger';
import { Simulador } from '../components/organisms/Simulador/Simulador';
import { TabelaOperacoes } from '../components/organisms/TabelaOperacoes/TabelaOperacoes';
import { ResumoGanhos } from '../components/organisms/ResumoGanhos/ResumoGanhos';
import { CalculadoraRetorno } from '../components/organisms/CalculadoraRetorno/CalculadoraRetorno';
import { ProjecaoPatrimonio } from '../components/organisms/ProjecaoPatrimonio/ProjecaoPatrimonio';

// Página única: todas as seções em sequência, alcançáveis pelo menu
const Inicio = () => (
  <>
    <SecaoAncora id="guia"><GuiaPut /></SecaoAncora>
    <SecaoAncora id="grafico"><GraficoBollinger /></SecaoAncora>
    <SecaoAncora id="simulador"><Simulador /></SecaoAncora>
    <SecaoAncora id="operacoes"><TabelaOperacoes /></SecaoAncora>
    <SecaoAncora id="ganhos"><ResumoGanhos /></SecaoAncora>
    <SecaoAncora id="calculadora"><CalculadoraRetorno /></SecaoAncora>
    <SecaoAncora id="projecao"><ProjecaoPatrimonio /></SecaoAncora>
  </>
);

export { Inicio };
