import type { CorDaLinhaNoSeletor } from '../../../organisms/SeletorIndicadores/types/SeletorIndicadores.types';

export type LinhaDeIndicadorProps = {
  marcado: boolean;
  onMudar: (marcado: boolean) => void;
  label: string;
  nomeAcessivel: string;
  desabilitado?: boolean;
  // Uma bolinha de cor por linha do indicador (ex.: superior, média e inferior)
  cores: CorDaLinhaNoSeletor[];
  dentroDaTelaCheia?: boolean;
};
