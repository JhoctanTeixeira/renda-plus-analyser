import { useEffect, useState } from 'react';
import { Icon } from '@chakra-ui/react';
import { LuCircle, LuCircleDot } from 'react-icons/lu';
import { InfoTooltip } from '../../atoms/InfoTooltip/InfoTooltip';
import { estaNoPregao } from '../../../lib/mercado/pregao';
import { INTERVALO_DO_PREGAO_MS } from './types/IndicadorPregao.types';

// Verde da marca quando aberto, âmbar quando fechado: cores distintas, com contraste para ícone (3:1) nos dois modos
const COR_ABERTO = { base: 'pastelGreen.600', _dark: 'pastelGreen.400' };
const COR_FECHADO = { base: 'yellow.600', _dark: 'yellow.400' };

// Ícone com o estado do pregão da B3: círculo com ponto e cor de ganho quando aberto, círculo vazio em cinza quando fechado. O rótulo aparece num tooltip do Chakra
const IndicadorPregao = () => {
  const [agora, setAgora] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setAgora(Date.now()), INTERVALO_DO_PREGAO_MS);
    return () => clearInterval(id);
  }, []);

  const aberto = estaNoPregao(agora);
  const rotulo = aberto ? 'Pregão aberto' : 'Pregão fechado';
  return (
    <InfoTooltip texto={rotulo} sublinhado={false}>
      <Icon
        boxSize={3}
        color={aberto ? COR_ABERTO : COR_FECHADO}
        animation={aberto ? 'pulsoPregao 2s ease-in-out infinite' : undefined}
        _motionReduce={{ animation: 'none' }}
        flexShrink={0}
        role="img"
        aria-label={rotulo}
        tabIndex={0}
      >
        {aberto ? <LuCircleDot /> : <LuCircle />}
      </Icon>
    </InfoTooltip>
  );
};

export { IndicadorPregao };
