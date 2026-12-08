import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { ChakraProvider, defaultSystem } from '@chakra-ui/react';
import { Layout } from './templates/Layout';
import { CalculadoraPage } from './pages/CalculadoraPage';

const App = () => (
  <ChakraProvider value={defaultSystem}>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Navigate to="/calculadora" replace />} />
          <Route path="calculadora" element={<CalculadoraPage />} />
          <Route path="*" element={<Navigate to="/calculadora" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </ChakraProvider>
);

export { App };
