import { Fragment, useState } from 'react';
import { IconButton, Link, Text } from '@chakra-ui/react';
import { BotaoBarra } from '../../atoms/BotaoBarra/BotaoBarra';
import { LuInfo, LuLink } from 'react-icons/lu';
import { ModalDialog } from '../../atoms/ModalDialog/ModalDialog';
import { ExplanationItem } from '../ExplanationItem/ExplanationItem';
import type { ExplanationProps, Fonte } from './types/Explanation.types';
import { InfoTooltip } from '../../atoms/InfoTooltip/InfoTooltip';
import { CarrosselDeExplicacao } from '../CarrosselDeExplicacao/CarrosselDeExplicacao';
import { passosDaExplicacao } from './utils/passosDaExplicacao';

// Ícone de informação que abre um diálogo com a explicação em passos e as fontes da seção
const Explanation = ({ titulo, children, fontes, barra = false, dentroDaTelaCheia = false }: ExplanationProps) => {
  const tituloDialogo = `Entenda: ${titulo}`;
  const [aberto, setAberto] = useState(false);
  // As fontes, quando houver, entram como último passo do guia
  const passos = [...passosDaExplicacao(children), ...(fontes && fontes.length > 0 ? [passoDeFontes(fontes)] : [])];
  return (
    <ModalDialog
      dentroDaTelaCheia={dentroDaTelaCheia}
      titulo={tituloDialogo}
      aberto={aberto}
      onAbertoChange={setAberto}
      gatilho={
        <InfoTooltip texto={tituloDialogo} sublinhado={false}>
          {barra ? (
            <BotaoBarra ariaLabel={tituloDialogo} tamanho="barra">
              <LuInfo />
            </BotaoBarra>
          ) : (
            <IconButton size="xs" variant="ghost" aria-label={tituloDialogo}>
              <LuInfo />
            </IconButton>
          )}
        </InfoTooltip>
      }
    >
      {passos.length > 1 ? <CarrosselDeExplicacao passos={passos} /> : children}
    </ModalDialog>
  );
};

// Último passo do guia: as fontes da seção, com link para cada uma
const passoDeFontes = (fontes: Fonte[]) => (
  <ExplanationItem icone={<LuLink />}>
    <Text fontSize="sm" color="fg.muted">
      Fontes:{' '}
      {fontes.map((f, i) => (
        <Fragment key={f.url}>
          {i > 0 && ' · '}
          <Link href={f.url} target="_blank" rel="noopener noreferrer" color="fg.info" display="inline-flex" alignItems="center" minH="8">
            {f.label}
          </Link>
        </Fragment>
      ))}
    </Text>
  </ExplanationItem>
);

export { Explanation };

export type { Fonte, ExplanationProps } from './types/Explanation.types';
