import { Fragment, type ReactNode } from 'react';
import { Link, Text } from '@chakra-ui/react';
import { Collapsible } from '../Collapsible/Collapsible';

type Fonte = { rotulo: string; url: string };

type ExplanationProps = {
  children: ReactNode;
  fontes?: Fonte[];
};

// Bloco recolhível com a explicação e as fontes da seção
const Explanation = ({ children, fontes }: ExplanationProps) => (
  <Collapsible titulo={fontes && fontes.length > 0 ? 'Entenda este bloco e as fontes' : 'Entenda este bloco'}>
    {children}
    {fontes && fontes.length > 0 && (
      <Text mt={2} fontSize="xs" color="fg.muted">
        Fontes:{' '}
        {fontes.map((f, i) => (
          <Fragment key={f.url}>
            {i > 0 && ' · '}
            <Link href={f.url} target="_blank" rel="noopener noreferrer" color="fg.info">
              {f.rotulo}
            </Link>
          </Fragment>
        ))}
      </Text>
    )}
  </Collapsible>
);

export { Explanation };
export type { Fonte };
