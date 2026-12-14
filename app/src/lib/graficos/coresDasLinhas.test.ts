import { describe, expect, it } from 'vitest';
import { CORES_DAS_LINHAS_PADRAO, mesclarCoresDasLinhas } from './coresDasLinhas';

describe('mesclarCoresDasLinhas', () => {
  it('sem nada salvo, usa as cores padrão', () => {
    expect(mesclarCoresDasLinhas()).toEqual(CORES_DAS_LINHAS_PADRAO);
  });

  it('usa a cor salva quando é hexadecimal válido', () => {
    expect(mesclarCoresDasLinhas({ media: '#ff8800' }).media).toBe('#ff8800');
  });

  it('volta ao padrão quando a cor salva é inválida', () => {
    expect(mesclarCoresDasLinhas({ rsi: 'vermelho' }).rsi).toBe(CORES_DAS_LINHAS_PADRAO.rsi);
    expect(mesclarCoresDasLinhas({ precoAtual: '#123456' }).precoAtual).toBe('#123456');
    expect(mesclarCoresDasLinhas({ strike: '#654321', equilibrio: '#abcdef' })).toMatchObject({ strike: '#654321', equilibrio: '#abcdef' });
    expect(mesclarCoresDasLinhas({ media50: '#abc' }).media50).toBe(CORES_DAS_LINHAS_PADRAO.media50);
  });

  it('mantém as demais cores ao trocar uma só', () => {
    const cores = mesclarCoresDasLinhas({ bandaUmDesvio: '#00aa55' });
    expect(cores.bandaDoisDesvios).toBe(CORES_DAS_LINHAS_PADRAO.bandaDoisDesvios);
    expect(cores.bandaUmDesvio).toBe('#00aa55');
  });
});
