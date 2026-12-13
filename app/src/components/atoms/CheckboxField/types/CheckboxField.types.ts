export type CheckboxFieldProps = {
  marcado: boolean;
  onMudar: (marcado: boolean) => void;
  label?: string;
  nomeAcessivel: string;
  // Opção indisponível no momento (ex.: limite de indicadores atingido)
  desabilitado?: boolean;
};
