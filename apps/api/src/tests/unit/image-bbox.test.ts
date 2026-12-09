import {
  normalizarImagemBbox,
  precisaRevisaoImagem,
} from "../../services/image-bbox.service";

describe("image-bbox.service", () => {
  it("aceita uma região válida dentro da página", () => {
    expect(
      normalizarImagemBbox({ x: 0.1, y: 0.2, w: 0.5, h: 0.3 }),
    ).toEqual({ x: 0.1, y: 0.2, w: 0.5, h: 0.3 });
  });

  it.each([
    { x: -0.1, y: 0, w: 0.5, h: 0.5 },
    { x: 0, y: 0, w: 1.1, h: 0.5 },
    { x: 0.8, y: 0, w: 0.3, h: 0.5 },
    { x: 0, y: 0, w: 0, h: 0.5 },
    { x: 0, y: 0, w: 0.05, h: 0.05 },
    { x: Number.NaN, y: 0, w: 0.5, h: 0.5 },
  ])("rejeita bbox inválido: %#", (bbox) => {
    expect(normalizarImagemBbox(bbox)).toBeUndefined();
  });

  it("exige revisão quando uma questão com imagem não tem página ou bbox confiável", () => {
    expect(
      precisaRevisaoImagem({ temImagem: true, imagemUrl: "https://img/p.png" }),
    ).toBe(true);
    expect(
      precisaRevisaoImagem({
        temImagem: true,
        imagemUrl: "https://img/p.png",
        imagemBbox: { x: 0.1, y: 0.1, w: 0.5, h: 0.5 },
      }),
    ).toBe(false);
    expect(precisaRevisaoImagem({ temImagem: false })).toBe(false);
  });
});
