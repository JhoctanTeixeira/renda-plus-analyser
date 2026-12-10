import { useContext } from 'react';
import { ContextoMercado } from '../mercadoContexto';

// Acesso ao estado global de mercado (ticker, cotação, histórico e taxa base)
const useMercado = () => useContext(ContextoMercado);

export { useMercado };
