type MenuNavegacaoProps = {
  // Lateral: coluna à esquerda no desktop. Inferior: barra fixa embaixo no celular
  orientacao: 'lateral' | 'inferior';
  // Lateral recolhida: só os ícones, com o nome no acessível e no título
  recolhido?: boolean;
};

export type { MenuNavegacaoProps };
