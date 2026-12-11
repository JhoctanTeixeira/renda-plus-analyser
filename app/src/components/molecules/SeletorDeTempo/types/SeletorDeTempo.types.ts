type OpcaoDeTempo = {
  valor: string;
  label: string;
};

type SeletorDeTempoProps = {
  opcoes: OpcaoDeTempo[];
  valor: string;
  aoEscolher: (valor: string) => void;
  nomeDoGrupo: string;
  // No celular, os botões dividem a linha inteira sem quebrar (períodos curtos)
  distribuirNoCelular?: boolean;
};

export type { OpcaoDeTempo, SeletorDeTempoProps };
