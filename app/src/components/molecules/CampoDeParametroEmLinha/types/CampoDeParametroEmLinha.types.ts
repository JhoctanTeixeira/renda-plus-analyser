export type CampoDeParametroEmLinhaProps = {
  rotulo: string;
  valor: string;
  onMudar: (texto: string) => void;
  casas: number;
  placeholder?: string;
  // Explicação curta do parâmetro, no ícone de informação ao lado do valor
  ajuda?: string;
};
