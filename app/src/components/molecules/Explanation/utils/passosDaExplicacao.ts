import { Children, Fragment, isValidElement, type ReactNode } from 'react';

// Cada item de primeiro nível da explicação vira um passo do guia; fragmentos são desfeitos para não contar como passo
export const passosDaExplicacao = (children: ReactNode): ReactNode[] =>
  Children.toArray(children).flatMap((filho) =>
    isValidElement<{ children?: ReactNode }>(filho) && filho.type === Fragment ? passosDaExplicacao(filho.props.children) : [filho],
  );
