import { useContext } from 'react';
import { ContextoModoApp } from './modoContexto';

const useModo = () => useContext(ContextoModoApp);

export { useModo };
