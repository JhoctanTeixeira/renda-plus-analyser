type OpcaoDeTempo = {
  valor: string;
  label: string;
  // Fica de fora no celular, exceto quando é o período escolhido
  soNoDesktop?: boolean;
};

type SeletorDeTempoProps = {
  opcoes: OpcaoDeTempo[];
  valor: string;
  aoEscolher: (valor: string) => void;
  nomeDoGrupo: string;
  // No celular, os botões dividem a linha com os outros controles, sem quebrar (períodos curtos)
  distribuirNoCelular?: boolean;
};

export type { OpcaoDeTempo, SeletorDeTempoProps };
