import { EventoWebhook } from "../../models/EventoWebhook";

describe("EventoWebhook", () => {
  it("aceita eventos dos dois gateways usados pelo checkout", () => {
    const valores = EventoWebhook.schema.path("origem").enumValues;
    expect(valores).toEqual(expect.arrayContaining(["pagbank", "mercadopago"]));
  });
});
