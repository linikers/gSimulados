export interface ImagemBbox {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Mantém apenas regiões que podem ser usadas como viewBox da página.
 *
 * A IA pode devolver números fora da página, NaN ou uma região minúscula.
 * Nesses casos, o chamador deve mostrar a página inteira e exigir revisão
 * humana, em vez de publicar um recorte silenciosamente errado.
 */
export function normalizarImagemBbox(
  bbox: Partial<ImagemBbox> | null | undefined,
): ImagemBbox | undefined {
  if (!bbox) return undefined;

  const valores = [bbox.x, bbox.y, bbox.w, bbox.h];
  if (valores.some((valor) => typeof valor !== "number" || !Number.isFinite(valor))) {
    return undefined;
  }

  const { x, y, w, h } = bbox as ImagemBbox;
  if (x < 0 || y < 0 || w <= 0 || h <= 0) return undefined;
  if (x + w > 1 || y + h > 1) return undefined;

  // Regiões menores que 1% da página tendem a ser ruído do modelo e
  // tornam o recorte ilegível. A página inteira continuará disponível.
  if (w * h < 0.01) return undefined;

  return { x, y, w, h };
}

export function precisaRevisaoImagem(args: {
  temImagem?: boolean;
  imagemUrl?: string;
  imagemBbox?: ImagemBbox;
}): boolean {
  return Boolean(
    args.temImagem && (!args.imagemUrl || !normalizarImagemBbox(args.imagemBbox)),
  );
}
