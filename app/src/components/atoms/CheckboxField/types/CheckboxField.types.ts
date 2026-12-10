export type CheckboxFieldProps = {
  marcado: boolean;
  onMudar: (marcado: boolean) => void;
  label?: string;
  nomeAcessivel: string;
};
