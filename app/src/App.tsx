import { ChakraProvider } from '@chakra-ui/react';
import { sistema } from './theme';
import { Layout } from './templates/Layout';
import { TemaProvider } from './templates/TemaProvider';
import { Home } from './pages/Home';

const App = () => (
  <ChakraProvider value={sistema}>
    <TemaProvider>
      <Layout>
        <Home />
      </Layout>
    </TemaProvider>
  </ChakraProvider>
);

export { App };
