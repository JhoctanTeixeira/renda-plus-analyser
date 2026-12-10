import { ChakraProvider } from '@chakra-ui/react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { sistema } from './theme';
import { Layout } from './templates/Layout';
import { TemaProvider } from './templates/TemaProvider';
import { Home } from './pages/Home';
import { OperationsPage } from './pages/OperationsPage';
import { EarningsPage } from './pages/EarningsPage';
import { ProjectionPage } from './pages/ProjectionPage';

const App = () => (
  <ChakraProvider value={sistema}>
    <TemaProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/operacoes" element={<OperationsPage />} />
            <Route path="/ganhos" element={<EarningsPage />} />
            <Route path="/projecao" element={<ProjectionPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </TemaProvider>
  </ChakraProvider>
);

export { App };
