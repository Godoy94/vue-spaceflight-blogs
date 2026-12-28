import { afterEach, describe, expect, it, vi } from "vitest";
import { mockSpaceflight } from "../test/fixtures";
import { buscarProximaPagina, buscarPublicacoes, urlPublicacoes } from "./spaceflightApi";

afterEach(() => vi.unstubAllGlobals());

const base = { aba: "blogs" as const, busca: "", fonte: "", ordenacao: "-published_at" as const, limite: 24, offset: 0 };

describe("spaceflightApi", () => {
  it("monta URL com paginação e ordenação", () => {
    const url = new URL(urlPublicacoes(base));
    expect(url.origin + url.pathname).toBe("https://api.spaceflightnewsapi.net/v4/blogs/");
    expect(url.searchParams.get("limit")).toBe("24");
    expect(url.searchParams.get("ordering")).toBe("-published_at");
    expect(url.searchParams.has("search")).toBe(false);
  });

  it("inclui busca e fonte quando informadas", () => {
    const url = new URL(urlPublicacoes({ ...base, aba: "reports", busca: " starliner ", fonte: "Boeing" }));
    expect(url.pathname).toBe("/v4/reports/");
    expect(url.searchParams.get("search")).toBe("starliner");
    expect(url.searchParams.get("news_site")).toBe("Boeing");
  });

  it("busca publicações e próxima página", async () => {
    vi.stubGlobal("fetch", mockSpaceflight());
    const pagina = await buscarPublicacoes(base);
    expect(pagina.publicacoes).toHaveLength(4);
    expect(pagina.total).toBe(2258);
    expect(pagina.proxima).toContain("offset=24");
    const proxima = await buscarProximaPagina(pagina.proxima ?? "");
    expect(proxima.publicacoes[0].titulo).toBe("Segunda página");
    expect(proxima.proxima).toBeNull();
  });

  it("falha com erro HTTP, formato inesperado e rede", async () => {
    vi.stubGlobal("fetch", mockSpaceflight({ falhar: true }));
    await expect(buscarPublicacoes(base)).rejects.toThrow("erro 502");
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ foo: 1 }), { status: 200 })));
    await expect(buscarPublicacoes(base)).rejects.toThrow("formato inesperado");
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new TypeError("offline"))));
    await expect(buscarPublicacoes(base)).rejects.toThrow("Não foi possível conectar");
  });
});
