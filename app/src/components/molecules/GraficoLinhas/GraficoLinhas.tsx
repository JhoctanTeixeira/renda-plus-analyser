import { Box, Text } from '@chakra-ui/react';

type Curva = { cor: string; nome: string; pontos: { S: number; v: number }[] };

type GraficoLinhasProps = {
  curvas: Curva[];
  minS: number;
  maxS: number;
  precoAtual: number;
};

const W = 800;
const H = 260;
const PAD = { l: 56, r: 16, t: 14, b: 26 };

const formatar = (v: number) => v.toFixed(2).replace('.', ',');

// Curvas de resultado em função do preço do ativo, em SVG simples
const GraficoLinhas = ({ curvas, minS, maxS, precoAtual }: GraficoLinhasProps) => {
  if (curvas.length === 0) {
    return <Text fontSize="sm" color="fg.muted">Marque ao menos uma curva para ver o gráfico.</Text>;
  }
  const valores = curvas.flatMap((k) => k.pontos.map((q) => q.v)).concat([0]);
  const yMin = Math.min(...valores);
  let yMax = Math.max(...valores);
  if (yMax - yMin < 1e-9) yMax = yMin + 1;
  const x = (S: number) => PAD.l + ((S - minS) / (maxS - minS)) * (W - PAD.l - PAD.r);
  const y = (v: number) => PAD.t + (1 - (v - yMin) / (yMax - yMin)) * (H - PAD.t - PAD.b);
  const grade = [0, 1, 2, 3, 4];

  return (
    <Box>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto' }} role="img" aria-label="Gráfico do simulador">
        {grade.map((i) => {
          const v = yMin + ((yMax - yMin) * i) / 4;
          return (
            <g key={`h${i}`}>
              <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} stroke="#8884" />
              <text x={PAD.l - 6} y={y(v) + 4} fontSize="11" textAnchor="end" fill="currentColor">{formatar(v)}</text>
            </g>
          );
        })}
        {grade.map((i) => {
          const S = minS + ((maxS - minS) * i) / 4;
          return (
            <text key={`v${i}`} x={x(S)} y={H - 8} fontSize="11" textAnchor="middle" fill="currentColor">{formatar(S)}</text>
          );
        })}
        <line x1={PAD.l} x2={W - PAD.r} y1={y(0)} y2={y(0)} stroke="currentColor" strokeDasharray="4 4" />
        <line x1={x(precoAtual)} x2={x(precoAtual)} y1={PAD.t} y2={H - PAD.b} stroke="#f23645" strokeDasharray="2 3" />
        {curvas.map((k, idx) => (
          <path
            key={idx}
            d={k.pontos.map((q, i) => `${i ? 'L' : 'M'}${x(q.S).toFixed(1)},${y(q.v).toFixed(1)}`).join(' ')}
            fill="none"
            stroke={k.cor}
            strokeWidth={2}
          />
        ))}
      </svg>
      <Box display="flex" gap={4} flexWrap="wrap" fontSize="xs" color="fg.muted" mt={1}>
        {curvas.map((k, idx) => (
          <span key={idx} style={{ color: k.cor }}>● {k.nome}</span>
        ))}
      </Box>
    </Box>
  );
};

export { GraficoLinhas };
export type { Curva };
