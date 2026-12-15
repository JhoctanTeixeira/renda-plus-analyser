import { Tabs } from '@chakra-ui/react';
import type { EditorEmAbasProps } from './types/EditorEmAbas.types';
import { useAoAbrir } from '../../../lib/useAoAbrir';
import { ModalDialog } from '../../atoms/ModalDialog/ModalDialog';
import { RodapeDoEditor } from '../RodapeDoEditor/RodapeDoEditor';

// Estrutura dos editores em diálogo: abas, e Padrões, Cancelar e Ok. Cada editor define o conteúdo das suas abas
const EditorEmAbas = ({ aberto, onAbertoChange, titulo, abas, aoAbrir, onPadroes, onOk, dentroDaTelaCheia = false }: EditorEmAbasProps) => {
  useAoAbrir(aberto, aoAbrir);
  return (
    <ModalDialog titulo={titulo} aberto={aberto} onAbertoChange={onAbertoChange} dentroDaTelaCheia={dentroDaTelaCheia} largura="xl">
      <Tabs.Root defaultValue={abas[0]?.valor} variant="line" size="md">
        <Tabs.List>
          {abas.map((aba) => (
            <Tabs.Trigger key={aba.valor} value={aba.valor}>
              {aba.icone}
              {aba.rotulo}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {abas.map((aba) => (
          <Tabs.Content key={aba.valor} value={aba.valor} pt={4}>
            {aba.conteudo}
          </Tabs.Content>
        ))}
      </Tabs.Root>
      <RodapeDoEditor onPadroes={onPadroes} onCancelar={() => onAbertoChange(false)} onOk={onOk} />
    </ModalDialog>
  );
};

export { EditorEmAbas };

export type { EditorEmAbasProps } from './types/EditorEmAbas.types';
