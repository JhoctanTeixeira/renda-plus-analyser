import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@fontsource-variable/fira-code';
import { App } from './App';

// Cache das consultas à brapi (cotação e histórico); não refaz a busca ao trocar de janela
const CLIENTE_CONSULTAS = new QueryClient({ defaultOptions: { queries: { refetchOnWindowFocus: false } } });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={CLIENTE_CONSULTAS}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);
