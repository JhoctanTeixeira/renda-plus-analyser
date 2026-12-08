import { ChakraProvider } from '@chakra-ui/react';
import { sistema } from './theme';
import { Layout } from './templates/Layout';
import { TemaProvider } from './templates/TemaProvider';
import { Inicio } from './pages/Inicio';

const App = () => (
  <ChakraProvider value={sistema}>
    <TemaProvider>
      <Layout>
        <Inicio />
      </Layout>
    </TemaProvider>
  </ChakraProvider>
);

export { App };
