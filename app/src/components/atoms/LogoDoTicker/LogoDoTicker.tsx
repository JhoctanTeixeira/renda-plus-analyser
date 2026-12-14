import { useState } from 'react';
import { Flex, Image } from '@chakra-ui/react';
import { urlLogoDoTicker } from '../../../lib/mercado/logo';
import type { LogoDoTickerProps } from './types/LogoDoTicker.types';

// Logo do ticker vinda do servidor de ícones da brapi, num quadrado fixo. Se a imagem não carregar, mostra as letras do código
const LogoDoTicker = ({ ticker, tamanho = 'md' }: LogoDoTickerProps) => {
  const [falhou, setFalhou] = useState(false);
  const letras = ticker.slice(0, 3);

  return (
    <Flex
      boxSize={tamanho === 'sm' ? '4' : '6'}
      rounded="sm"
      bg="bg.emphasized"
      align="center"
      justify="center"
      overflow="hidden"
      flexShrink={0}
      aria-hidden
    >
      {falhou ? (
        <Flex fontSize="2xs" fontWeight="bold">
          {letras}
        </Flex>
      ) : (
        <Image src={urlLogoDoTicker(ticker)} alt="" boxSize="full" p="0.5" objectFit="contain" onError={() => setFalhou(true)} />
      )}
    </Flex>
  );
};

export { LogoDoTicker };
