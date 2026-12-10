export type DateFieldProps = {
  valor: string; // yyyy-mm-dd, ou vazio
  onMudar: (valor: string) => void;
  nomeAcessivel: string;
  largura?: string;
};
