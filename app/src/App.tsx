import { ChakraProvider } from '@chakra-ui/react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { sistema } from './theme';
import { Layout } from './templates/Layout';
import { TemaProvider } from './templates/TemaProvider';
import { MercadoProvider } from './templates/MercadoProvider';
import { Home } from './pages/Home';
import { GuidePage } from './pages/GuidePage';
import { OptionsPage } from './pages/OptionsPage';
import { OperationsPage } from './pages/OperationsPage';
import { ProjectionPage } from './pages/ProjectionPage';

const App = () => (
  <ChakraProvider value={sistema}>
    <TemaProvider>
      <MercadoProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/guia" element={<GuidePage />} />
            <Route path="/operacoes" element={<OperationsPage />} />
            <Route path="/opcoes" element={<OptionsPage />} />
            <Route path="/projecao" element={<ProjectionPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
      </MercadoProvider>
    </TemaProvider>
  </ChakraProvider>
);

export { App };
