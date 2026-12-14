import { useEffect, useState } from 'react';
import { Flex } from '@chakra-ui/react';
import { estaNoPregao } from '../../../lib/mercado/pregao';
import { INTERVALO_DO_PREGAO_MS } from './types/IndicadorPregao.types';

// Ponto colorido com o estado do pregão da B3: azul quando aberto, cinza quando fechado. O rótulo aparece no tooltip (title)
const IndicadorPregao = () => {
  const [agora, setAgora] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setAgora(Date.now()), INTERVALO_DO_PREGAO_MS);
    return () => clearInterval(id);
  }, []);

  const aberto = estaNoPregao(agora);
  const rotulo = aberto ? 'Pregão aberto' : 'Pregão fechado';
  return (
    <Flex align="center" gap={1} flexShrink={0} title={rotulo} role="status" aria-label={rotulo}>
      <Flex boxSize={2} rounded="full" bg={aberto ? 'ganho.solid' : 'fg.muted'} flexShrink={0} />
    </Flex>
  );
};

export { IndicadorPregao };
