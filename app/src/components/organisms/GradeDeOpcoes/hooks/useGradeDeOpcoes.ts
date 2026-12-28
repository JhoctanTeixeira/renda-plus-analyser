import { useMemo, useState } from 'react';
import {
  faixaInicialDosStrikes,
  filtrarGrade,
  linhasDaGrade,
  ordenarGrade,
  type ColunaDaGrade,
  type DirecaoDaOrdem,
  type FiltroDaGrade,
  type FiltroEstilo,
  type FiltroPosicao,
  type TipoFiltro,
} from '../../../../lib/grade/gradeOpcoes';
import { useMercado } from '../../../../lib/mercado/hooks/useMercado';
import { useDadosDaGrade } from '../../../../lib/mercado/hooks/useDadosDaGrade';
import { useVencimentosDaBrapi } from '../../../../lib/mercado/hooks/useOpcoesDaBrapi';
import { diasUteisAte } from '../../../../lib/datas/diasUteis';

// Data AAAA-MM-DD em dd/mm/aaaa, para o rótulo do seletor
const paraDataBr = (iso: string): string => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;

// Estado da grade: vencimento escolhido, filtros, ordenação. Só leitura: nada aqui altera a cesta
const useGradeDeOpcoes = () => {
  const { simbolo, cotacao } = useMercado();
  const S = cotacao?.preco ?? 0;
  const habilitado = S > 0;
  const vencimentos = useVencimentosDaBrapi(simbolo, habilitado);
  const [vencimentoEscolhido, setVencimentoEscolhido] = useState<string | null>(null);
  const vencimentoIso = vencimentoEscolhido ?? vencimentos?.[0] ?? null;
  const { cadeia, analises, posicoes, carregando } = useDadosDaGrade(simbolo, vencimentoIso, habilitado);

  const [tipo, setTipo] = useState<TipoFiltro>('todas');
  const [estilo, setEstilo] = useState<FiltroEstilo>('todos');
  const [posicao, setPosicao] = useState<FiltroPosicao>('todas');
  // Faixa de strikes escolhida pelo usuário; sem escolha, vale a faixa de R$ 2,00 em torno do preço atual
  const [faixaEscolhida, setFaixaEscolhida] = useState<[number, number] | null>(null);
  const limitesDosStrikes = useMemo<[number, number]>(() => {
    if (cadeia.length === 0) return [0, 0];
    const strikes = cadeia.map((s) => s.strike);
    return [Math.floor(Math.min(...strikes)), Math.ceil(Math.max(...strikes))];
  }, [cadeia]);
  const faixa = faixaEscolhida ?? faixaInicialDosStrikes(S, limitesDosStrikes);
  const [ordem, setOrdem] = useState<{ coluna: ColunaDaGrade; direcao: DirecaoDaOrdem }>({ coluna: 'strike', direcao: 1 });

  // Clicar na coluna ordena por ela; clicar de novo inverte
  const ordenarPor = (coluna: ColunaDaGrade) =>
    setOrdem((atual) => (atual.coluna === coluna ? { coluna, direcao: atual.direcao === 1 ? -1 : 1 } : { coluna, direcao: 1 }));

  const linhas = useMemo(() => {
    const filtro: FiltroDaGrade = { tipo, strikeMin: faixa[0], strikeMax: faixa[1], estilo, posicao };
    const linhasDaCotacao = S > 0 ? linhasDaGrade(cadeia, analises, S, posicoes) : [];
    return ordenarGrade(filtrarGrade(linhasDaCotacao, filtro), ordem.coluna, ordem.direcao);
  }, [cadeia, analises, posicoes, S, tipo, faixa, estilo, posicao, ordem]);

  const opcoesVencimento = useMemo(
    () => [...(vencimentos ?? [])].sort().map((iso) => ({ valor: iso, label: `${paraDataBr(iso)} · ${diasUteisAte(paraDataBr(iso))} dias úteis` })),
    [vencimentos],
  );

  return {
    simbolo,
    opcoesVencimento,
    vencimentoIso,
    definirVencimento: setVencimentoEscolhido,
    tipo,
    definirTipo: setTipo,
    estilo,
    definirEstilo: setEstilo,
    posicao,
    definirPosicao: setPosicao,
    faixa,
    limitesDosStrikes,
    definirFaixa: setFaixaEscolhida,
    linhas,
    carregando,
    ordem,
    ordenarPor,
  };
};

export { useGradeDeOpcoes };
