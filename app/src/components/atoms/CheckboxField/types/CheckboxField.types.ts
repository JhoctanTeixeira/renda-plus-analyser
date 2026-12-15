export type CheckboxFieldProps = {
  marcado: boolean;
  onMudar: (marcado: boolean) => void;
  label?: string;
  nomeAcessivel: string;
  // Opção indisponível no momento (ex.: limite de indicadores atingido)
  desabilitado?: boolean;
  // Nome longo: corta com reticências e mostra o nome completo na dica
  truncar?: boolean;
};
