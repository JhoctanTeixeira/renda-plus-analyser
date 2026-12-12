import { useState } from 'react';
import { Box } from '@chakra-ui/react';
import type { CelulaPiscanteProps } from './types/CelulaPiscante.types';

// Valor recalculado pisca em verde uma vez. A primeira exibição não pisca; a animação é refeita pela versão, que sobe a cada mudança
const CelulaPiscante = ({ valor, children }: CelulaPiscanteProps) => {
  const [estado, setEstado] = useState({ valor, versao: 0 });
  if (estado.valor !== valor) setEstado({ valor, versao: estado.versao + 1 });
  return (
    <Box
      key={estado.versao}
      display="block"
      rounded="sm"
      animation={estado.versao > 0 ? 'pulsoVerde 0.8s ease-out' : undefined}
      _motionReduce={{ animation: 'none' }}
    >
      {children}
    </Box>
  );
};

export { CelulaPiscante };
