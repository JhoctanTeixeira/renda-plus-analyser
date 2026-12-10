import { lazy, Suspense } from 'react';
import { ChakraProvider } from '@chakra-ui/react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { sistema } from './theme';
import { Layout } from './templates/Layout/Layout';
import { TemaProvider } from './providers/TemaProvider/TemaProvider';
import { MercadoProvider } from './providers/MercadoProvider/MercadoProvider';
import { Home } from './pages/Home';
// Páginas que não são a inicial carregam só quando o usuário as abre, para reduzir o primeiro carregamento
const GuidePage = lazy(() => import('./pages/GuidePage').then((m) => ({ default: m.GuidePage })));
const OptionsPage = lazy(() => import('./pages/OptionsPage').then((m) => ({ default: m.OptionsPage })));
const OperationsPage = lazy(() => import('./pages/OperationsPage').then((m) => ({ default: m.OperationsPage })));
const ProjectionPage = lazy(() => import('./pages/ProjectionPage').then((m) => ({ default: m.ProjectionPage })));

const App = () => (
  <ChakraProvider value={sistema}>
    <TemaProvider>
      <MercadoProvider>
      <BrowserRouter>
        <Layout>
          <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/guia" element={<GuidePage />} />
            <Route path="/operacoes" element={<OperationsPage />} />
            <Route path="/opcoes" element={<OptionsPage />} />
            <Route path="/projecao" element={<ProjectionPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          </Suspense>
        </Layout>
      </BrowserRouter>
      </MercadoProvider>
    </TemaProvider>
  </ChakraProvider>
);

export { App };
