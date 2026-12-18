// Método de cálculo do preço teto: Bazin (padrão) ou Gordon
export type MetodoTeto = 'bazin' | 'gordon' | 'graham';

// Campos digitados do cartão. Valores em texto, como o usuário digitou.
// Bazin: soma dos dividendos dos últimos 5 anos e meta de DY (%). Gordon: dividendo atual (D0), taxa de retorno e crescimento (%).
// Graham: lucro por ação (LPA) e valor patrimonial por ação (VPA).
// Strike vazio usa o do simulador; prêmio é opcional e só serve para o custo efetivo da PUT.
export type CamposPrecoTeto = {
  metodo: MetodoTeto;
  soma: string;
  meta: string;
  dividendoAtual: string;
  taxaRetorno: string;
  crescimento: string;
  lpa: string;
  vpa: string;
  strike: string;
  premio: string;
};

export const CAMPOS_PADRAO: CamposPrecoTeto = {
  metodo: 'bazin',
  soma: '',
  meta: '6',
  dividendoAtual: '',
  taxaRetorno: '',
  crescimento: '',
  lpa: '',
  vpa: '',
  strike: '',
  premio: '',
};

// Chave do navegador do cartão (estado salvo entre visitas)
export const CHAVE_PRECO_TETO = 'renda-plus-preco-teto-v1';
