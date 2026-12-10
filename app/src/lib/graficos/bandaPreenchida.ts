import type {
  IPrimitivePaneRenderer,
  IPrimitivePaneView,
  ISeriesPrimitive,
  SeriesAttachedParameter,
  Time,
} from 'lightweight-charts';

type Ponto = { time: number; value: number };

type CanvasAlvo = Parameters<IPrimitivePaneRenderer['draw']>[0];

// Desenha o preenchimento entre a banda superior e a inferior, como no TradingView
class BandaPreenchida implements ISeriesPrimitive<Time> {
  private superior: Ponto[] = [];
  private inferior: Ponto[] = [];
  private anexado?: SeriesAttachedParameter<Time>;
  private readonly cor: string;

  constructor(cor: string) {
    this.cor = cor;
  }

  attached(parametros: SeriesAttachedParameter<Time>) {
    this.anexado = parametros;
  }

  detached() {
    this.anexado = undefined;
  }

  setDados(superior: Ponto[], inferior: Ponto[]) {
    this.superior = superior;
    this.inferior = inferior;
    this.anexado?.requestUpdate();
  }

  updateAllViews() {}

  paneViews() {
    return [new VistaBanda(this)];
  }

  // Usados pela vista para desenhar
  dados() {
    return { superior: this.superior, inferior: this.inferior, anexado: this.anexado, cor: this.cor };
  }
}

class VistaBanda implements IPrimitivePaneView {
  private readonly banda: BandaPreenchida;

  constructor(banda: BandaPreenchida) {
    this.banda = banda;
  }

  zOrder() {
    return 'bottom' as const;
  }

  renderer(): IPrimitivePaneRenderer {
    return { draw: (alvo: CanvasAlvo) => desenhar(alvo, this.banda.dados()) };
  }
}

const desenhar = (alvo: CanvasAlvo, { superior, inferior, anexado, cor }: ReturnType<BandaPreenchida['dados']>) => {
  if (!anexado || superior.length < 2) return;
  const escalaTempo = anexado.chart.timeScale();
  const serie = anexado.series;
  alvo.useBitmapCoordinateSpace(({ context: ctx, horizontalPixelRatio: hr, verticalPixelRatio: vr }) => {
    const converter = (pontos: Ponto[]) =>
      pontos.flatMap((p) => {
        const x = escalaTempo.timeToCoordinate(p.time as Time);
        const y = serie.priceToCoordinate(p.value);
        return x === null || y === null ? [] : [[x * hr, y * vr] as const];
      });
    const topo = converter(superior);
    const base = converter(inferior).reverse();
    if (topo.length < 2) return;
    ctx.beginPath();
    topo.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    base.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.closePath();
    ctx.fillStyle = cor;
    ctx.fill();
  });
};

export { BandaPreenchida };
