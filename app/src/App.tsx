import { lazy, Suspense } from 'react';
import { ChakraProvider } from '@chakra-ui/react';
import { Provider } from 'react-redux';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { sistema } from './theme';
import { Layout } from './templates/Layout/Layout';
import { ColorModeProvider } from './providers/ColorModeProvider/ColorModeProvider';
import { MarketProvider } from './providers/MarketProvider/MarketProvider';
import { SimulatorValuesProvider } from './providers/SimulatorValuesProvider/SimulatorValuesProvider';
import { store } from './store/store';
import { Home } from './pages/Home';
import { CarregandoBloco } from './components/molecules/CarregandoBloco/CarregandoBloco';
// Páginas que não são a inicial carregam só quando o usuário as abre, para reduzir o primeiro carregamento
const GuidePage = lazy(() => import('./pages/GuidePage').then((m) => ({ default: m.GuidePage })));
const OptionsPage = lazy(() => import('./pages/OptionsPage').then((m) => ({ default: m.OptionsPage })));
const GradePage = lazy(() => import('./pages/GradePage').then((m) => ({ default: m.GradePage })));
const OperationsPage = lazy(() => import('./pages/OperationsPage').then((m) => ({ default: m.OperationsPage })));
const ProjectionPage = lazy(() => import('./pages/ProjectionPage').then((m) => ({ default: m.ProjectionPage })));

const App = () => (
  <Provider store={store}>
    <ChakraProvider value={sistema}>
      <ColorModeProvider>
        <MarketProvider>
          {/* Valores publicados pelo simulador: ficam aqui para continuar ao trocar de página */}
          <SimulatorValuesProvider>
            <BrowserRouter>
              <Layout>
                <Suspense fallback={<CarregandoBloco rotulo="Carregando página" altura="60vh" />}>
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/guia" element={<GuidePage />} />
                    <Route path="/operacoes" element={<OperationsPage />} />
                    <Route path="/opcoes" element={<OptionsPage />} />
                    <Route path="/grade" element={<GradePage />} />
                    <Route path="/projecao" element={<ProjectionPage />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </Suspense>
              </Layout>
            </BrowserRouter>
          </SimulatorValuesProvider>
        </MarketProvider>
      </ColorModeProvider>
    </ChakraProvider>
  </Provider>
);

export { App };
