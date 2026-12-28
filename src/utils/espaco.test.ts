import { describe, expect, it } from "vitest";
import { blogs } from "../test/fixtures";
import {
  chavePublicacao,
  contarPorFonte,
  dominio,
  filtrarLocal,
  formatarData,
  formatarDataHora,
  formatarNumero,
  mapearPublicacao,
  tempoLeitura,
  tempoRelativo,
} from "./espaco";

const lista = blogs.map(mapearPublicacao);

describe("mapeamento", () => {
  it("mapeia publicação da API", () => {
    expect(lista[0]).toMatchObject({ id: 1, fonte: "NASA", autores: ["NASA"], lancamentos: 1, eventos: 0, destaque: false });
  });

  it("trata imagem nula, autores vazios e título vazio", () => {
    expect(lista[2].imagem).toBeNull();
    expect(lista[3].autores).toEqual([]);
    expect(mapearPublicacao({ id: 9, title: " ", url: "x", news_site: "", published_at: "" })).toMatchObject({
      titulo: "Sem título",
      fonte: "Fonte desconhecida",
      resumo: "",
    });
  });
});

describe("datas", () => {
  it("formata data e data/hora em UTC", () => {
    expect(formatarData("2026-12-27T18:56:46Z")).toMatch(/27 de dez\.? de 2026/);
    expect(formatarDataHora("2026-12-27T18:56:46Z")).toContain("18:56");
    expect(formatarData("invalida")).toBe("Data desconhecida");
    expect(formatarDataHora("invalida")).toBe("Data desconhecida");
  });

  it("calcula tempo relativo", () => {
    const agora = new Date("2026-12-27T20:00:00Z");
    expect(tempoRelativo("2026-12-27T18:56:46Z", agora)).toBe("há 1 hora");
    expect(tempoRelativo("2026-12-24T20:00:00Z", agora)).toBe("há 3 dias");
    expect(tempoRelativo("2026-12-27T19:30:00Z", agora)).toBe("há 30 minutos");
    expect(tempoRelativo("2025-12-27T20:00:00Z", agora)).toContain("ano");
    expect(tempoRelativo("2026-10-27T20:00:00Z", agora)).toContain("meses");
    expect(tempoRelativo("x", agora)).toBe("");
  });
});

describe("texto e links", () => {
  it("estima tempo de leitura e extrai domínio", () => {
    expect(tempoLeitura("")).toBe(1);
    expect(tempoLeitura(Array(100).fill("palavra").join(" "))).toBe(3);
    expect(dominio("https://www.nasa.gov/blogs/x")).toBe("nasa.gov");
    expect(dominio("nao-e-url")).toBe("");
  });

  it("gera chave por aba e formata números", () => {
    expect(chavePublicacao("reports", { id: 11 })).toBe("reports:11");
    expect(formatarNumero(2258)).toBe("2.258");
  });
});

describe("filtros locais", () => {
  it("filtra por texto e destaques", () => {
    expect(filtrarLocal(lista, "crew", false).map((p) => p.id)).toEqual([2]);
    expect(filtrarLocal(lista, "planetary", false).map((p) => p.id)).toEqual([4]);
    const comDestaque = lista.map((p, i) => ({ ...p, destaque: i === 0 }));
    expect(filtrarLocal(comDestaque, "", true)).toHaveLength(1);
  });

  it("conta publicações por fonte", () => {
    expect(contarPorFonte(lista)[0]).toEqual({ fonte: "NASA", total: 2 });
    expect(contarPorFonte(lista)).toHaveLength(3);
  });
});
