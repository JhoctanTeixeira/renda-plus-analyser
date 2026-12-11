import type { ReactNode } from 'react';

export type DataTableProps = {
  children: ReactNode;
  // Tabela com muitas colunas: a rolagem horizontal fica disponível também no computador
  rolavel?: boolean;
};
