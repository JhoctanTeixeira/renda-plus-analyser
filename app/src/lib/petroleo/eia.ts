import { createHttpClient } from '../http';
import { HttpError } from '../http/httpError';
import { lerSerieWti, parametrosWti, type PontoWti, type RespostaEiaWti } from './wti';

const eia = createHttpClient({ baseURL: 'https://api.eia.gov/v2' });

// Chave da EIA vem do .env (VITE_EIA_API_KEY); sem ela, a consulta nem sai do navegador
const buscarSerieWti = async (chave: string, signal?: AbortSignal): Promise<PontoWti[]> => {
  if (!chave) throw new Error('Chave da EIA não configurada (VITE_EIA_API_KEY no .env).');
  try {
    const resposta = await eia.get<RespostaEiaWti>('/petroleum/pri/spt/data/', { params: parametrosWti(chave), signal });
    return lerSerieWti(resposta);
  } catch (erro) {
    if (erro instanceof HttpError && erro.status === 403) {
      throw new Error('chave da EIA recusada (confira VITE_EIA_API_KEY no .env)');
    }
    throw erro;
  }
};

export { buscarSerieWti };
