export type TextInputProps = {
  valor: string;
  onMudar: (texto: string) => void;
  nomeAcessivel: string;
  largura?: string;
  // Texto de ajuda exibido enquanto o campo está vazio
  placeholder?: string;
};
