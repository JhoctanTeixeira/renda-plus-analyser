// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { importarPlanilha } from './importarPlanilha';

const CABECALHO = 'Ticker;F.M.;Mod.;Strike;A/I/OTM;Dist. (%) do Strike;Último;Var. (%);Data/Hora;Núm. de Neg.;Vol. Financeiro;Vol. Impl. (%);Delta;Gamma';
// Mesma linha de PETRN40 usada nos testes da planilha, com vírgula decimal como no CSV brasileiro
const LINHA = 'PETRN40;;E;37,98;OTM;-6,43%;0,83;27,69%;;7;14666;32,44;-0,2329;0,0538';

describe('importarPlanilha', () => {
  it('lê um CSV com separador ponto e vírgula e devolve as opções reconhecidas', async () => {
    const arquivo = new File([`${CABECALHO}\n${LINHA}`], 'opcoes.csv', { type: 'text/csv' });
    const { opcoes, ignoradas } = await importarPlanilha(arquivo);
    expect(ignoradas).toBe(0);
    expect(opcoes).toHaveLength(1);
    expect(opcoes[0]).toMatchObject({ ticker: 'PETRN40', tipo: 'put', strike: 37.98, premio: 0.83 });
  });

  it('recusa arquivos que não são .xlsx nem .csv', async () => {
    const arquivo = new File(['qualquer coisa'], 'opcoes.pdf');
    await expect(importarPlanilha(arquivo)).rejects.toThrow('Escolha um arquivo .xlsx ou .csv.');
  });
});
