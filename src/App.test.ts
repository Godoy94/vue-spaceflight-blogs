import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App.vue";
import { mockSpaceflight } from "./test/fixtures";

async function montar() {
  const w = mount(App, { attachTo: document.body });
  await flushPromises();
  return w;
}

function urls(fetchMock: ReturnType<typeof mockSpaceflight>) {
  return fetchMock.mock.calls.map((c) => decodeURIComponent(String(c[0])).replace(/\+/g, " "));
}

beforeEach(() => {
  localStorage.clear();
  document.body.innerHTML = "";
  vi.stubGlobal("fetch", mockSpaceflight());
});

afterEach(() => vi.unstubAllGlobals());

describe("App Portal Espacial", () => {
  it("carrega blogs recentes com manchete e grade", async () => {
    const fetchMock = mockSpaceflight();
    vi.stubGlobal("fetch", fetchMock);
    const w = await montar();
    expect(w.find("h1").text()).toBe("Portal Espacial");
    expect(urls(fetchMock)[0]).toContain("/v4/blogs/?limit=24&offset=0&ordering=-published_at");
    expect(w.find('[data-test="manchete"]').text()).toContain("Spacewalkers");
    expect(w.findAll('[data-test="publicacao"]')).toHaveLength(3);
    expect(w.find('[data-test="total"]').text()).toBe("2.258");
    expect(w.find('[data-test="fontes-pagina"]').text()).toContain("NASA");
  });

  it("mostra carregamento", async () => {
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
    const w = mount(App);
    await w.vm.$nextTick();
    expect(w.find(".state-loading").exists()).toBe(true);
  });

  it("mostra erro e tenta novamente", async () => {
    vi.stubGlobal("fetch", mockSpaceflight({ falhar: true }));
    const w = await montar();
    expect(w.find(".state-error").exists()).toBe(true);
    vi.stubGlobal("fetch", mockSpaceflight());
    await w.find(".state-error button").trigger("click");
    await flushPromises();
    expect(w.find('[data-test="manchete"]').exists()).toBe(true);
  });

  it("mostra vazio quando a API não retorna publicações", async () => {
    vi.stubGlobal("fetch", mockSpaceflight({ vazio: true }));
    const w = await montar();
    expect(w.find(".state-empty").text()).toContain("Nenhuma publicação encontrada");
  });

  it("troca para a aba de relatórios", async () => {
    const fetchMock = mockSpaceflight();
    vi.stubGlobal("fetch", fetchMock);
    const w = await montar();
    await w.find('[data-test="aba-reports"]').trigger("click");
    await flushPromises();
    expect(urls(fetchMock).at(-1)).toContain("/v4/reports/");
    expect(w.find('[data-test="descricao-aba"]').text()).toContain("Relatórios técnicos");
    expect(w.find('[data-test="total"]').text()).toBe("1.415");
    expect(w.find('[data-test="filtro-fonte"]').text()).toContain("Boeing");
  });

  it("pesquisa por palavra-chave e limpa a busca", async () => {
    const fetchMock = mockSpaceflight();
    vi.stubGlobal("fetch", fetchMock);
    const w = await montar();
    await w.find('[data-test="busca"]').setValue("crew");
    await w.find("form.busca").trigger("submit");
    await flushPromises();
    expect(urls(fetchMock).at(-1)).toContain("search=crew");
    expect(w.findAll('[data-test="publicacao"]')).toHaveLength(1);
    expect(w.find('[data-test="manchete"]').exists()).toBe(false);
    await w.find('[data-test="busca"]').setValue("zzz");
    await w.find("form.busca").trigger("submit");
    await flushPromises();
    expect(w.find(".state-empty").exists()).toBe(true);
    await w.find('[data-test="limpar-busca"]').trigger("click");
    await flushPromises();
    expect(w.find('[data-test="manchete"]').exists()).toBe(true);
  });

  it("filtra por fonte no servidor", async () => {
    const fetchMock = mockSpaceflight();
    vi.stubGlobal("fetch", fetchMock);
    const w = await montar();
    await w.find('[data-test="filtro-fonte"]').setValue("United Launch Alliance");
    await flushPromises();
    expect(urls(fetchMock).at(-1)).toContain("news_site=United Launch Alliance");
    expect(w.find('[data-test="descricao-aba"]').text()).toContain("United Launch Alliance");
    expect(w.findAll('[data-test="publicacao"]')).toHaveLength(1);
  });

  it("ordena pelas mais antigas", async () => {
    const fetchMock = mockSpaceflight();
    vi.stubGlobal("fetch", fetchMock);
    const w = await montar();
    await w.find('[data-test="ordenacao"]').setValue("published_at");
    await flushPromises();
    expect(urls(fetchMock).at(-1)).toContain("ordering=published_at");
    expect(w.find('[data-test="manchete"]').text()).toContain("Planetary Society");
  });

  it("filtra localmente as publicações carregadas", async () => {
    const w = await montar();
    await w.find('[data-test="filtro-local"]').setValue("ula vulcan");
    expect(w.findAll('[data-test="publicacao"]')).toHaveLength(1);
    await w.find('[data-test="filtro-local"]').setValue("inexistente");
    expect(w.find(".state-empty").text()).toContain("filtro");
  });

  it("carrega mais publicações", async () => {
    const w = await montar();
    expect(w.find('[data-test="carregar-mais"]').text()).toContain("4 de 2.258");
    await w.find('[data-test="carregar-mais"]').trigger("click");
    await flushPromises();
    expect(w.findAll('[data-test="publicacao"]')).toHaveLength(4);
    expect(w.find('[data-test="carregar-mais"]').exists()).toBe(false);
  });

  it("salva publicações na lista de leitura", async () => {
    const w = await montar();
    await w.find('[data-test="manchete-salvar"]').trigger("click");
    await w.findAll('[data-test="salvar"]')[0].trigger("click");
    expect(w.find('[data-test="total-salvos"]').text()).toBe("2");
    expect(JSON.parse(localStorage.getItem("vue-spaceflight-blogs:leitura") ?? "[]")).toHaveLength(2);
    await w.find('[data-test="ver-salvos"]').trigger("click");
    expect(w.find('[data-test="descricao-aba"]').text()).toContain("salvas para ler depois");
    expect(w.findAll('[data-test="publicacao"]')).toHaveLength(2);
    await w.findAll('[data-test="salvar"]')[0].trigger("click");
    await w.findAll('[data-test="salvar"]')[0].trigger("click");
    expect(w.find(".state-empty").text()).toContain("lista de leitura está vazia");
  });

  it("abre o painel de leitura com resumo e link original", async () => {
    const w = await montar();
    await w.find('[data-test="manchete"] .titulo-botao').trigger("click");
    const painel = w.find('[data-test="leitura"]');
    expect(painel.exists()).toBe(true);
    expect(painel.find('[data-test="resumo"]').text()).toContain("Resumo da publicação 1");
    expect(painel.text()).toContain("1 lançamento(s)");
    expect(painel.find("a.btn-primario").attributes("href")).toBe("https://www.example.com/1");
    await painel.find('[data-test="leitura-salvar"]').trigger("click");
    expect(w.find('[data-test="total-salvos"]').text()).toBe("1");
    await painel.find('[aria-label="Fechar leitura"]').trigger("click");
    expect(w.find('[data-test="leitura"]').exists()).toBe(false);
  });

  it("mostra imagem substituta quando a imagem falha", async () => {
    const w = await montar();
    await w.find('[data-test="publicacao"] img').trigger("error");
    expect(w.find('[data-test="publicacao"] .sem-imagem').exists()).toBe(true);
  });
});
