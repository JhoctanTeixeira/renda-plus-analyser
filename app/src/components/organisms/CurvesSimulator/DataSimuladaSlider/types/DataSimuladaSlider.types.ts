export type DataSimuladaSliderProps = {
  // Data de início da passagem do tempo, dd/mm/aaaa
  dataInicial: string;
  // Dias corridos até o vencimento: limite do controle
  totalDias: number;
  // Dias corridos escolhidos e salvos na tela
  valor: number;
  onSoltar: (dias: number) => void;
};
