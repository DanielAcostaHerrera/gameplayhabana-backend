function aGigabytes(tamano: number): number {
  const gb = Number(tamano);

  if (!Number.isFinite(gb) || gb < 0) {
    throw new Error('Tamano invalido');
  }

  return gb;
}

export function normalizarTamano(tamano: number): number {
  const gb = aGigabytes(tamano);

  if (gb < 1) {
    return Math.round(gb * 1024) / 1024;
  }

  return Math.round(gb * 100) / 100;
}

export function formatearTamano(tamanoGb: number): string {
  const gb = normalizarTamano(tamanoGb);

  if (gb < 1) {
    return `${Math.round(gb * 1024)} Mb`;
  }

  const texto = gb.toFixed(2).replace(/\.?0+$/, '');
  return `${texto} Gb`;
}
