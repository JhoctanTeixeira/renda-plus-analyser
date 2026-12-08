import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { ChakraProvider, defaultSystem } from '@chakra-ui/react';
import { Layout } from './templates/Layout';
import { CalculadoraPage } from './pages/CalculadoraPage';
import { GuiaPage } from './pages/GuiaPage';
import { GraficoPage } from './pages/GraficoPage';
import { SimuladorPage } from './pages/SimuladorPage';
import { OperacoesPage } from './pages/OperacoesPage';
import { GanhosPage } from './pages/GanhosPage';
import { ProjecaoPage } from './pages/ProjecaoPage';

const App = () => (
  <ChakraProvider value={defaultSystem}>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Navigate to="/guia" replace />} />
          <Route path="guia" element={<GuiaPage />} />
          <Route path="grafico" element={<GraficoPage />} />
          <Route path="simulador" element={<SimuladorPage />} />
          <Route path="operacoes" element={<OperacoesPage />} />
          <Route path="ganhos" element={<GanhosPage />} />
          <Route path="calculadora" element={<CalculadoraPage />} />
          <Route path="projecao" element={<ProjecaoPage />} />
          <Route path="*" element={<Navigate to="/guia" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </ChakraProvider>
);

export { App };
