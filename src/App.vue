<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import LeituraPainel from "./components/LeituraPainel.vue";
import PublicacaoCard from "./components/PublicacaoCard.vue";
import StatePanel from "./components/StatePanel.vue";
import { useLocalStorage } from "./composables/useLocalStorage";
import { ABAS, CHAVE_LEITURA, FONTES, LIMITE } from "./config";
import { mensagemDeErro } from "./services/http";
import { buscarProximaPagina, buscarPublicacoes } from "./services/spaceflightApi";
import type { Aba, Ordenacao, Publicacao } from "./types/espaco";
import { chavePublicacao, contarPorFonte, filtrarLocal, formatarNumero } from "./utils/espaco";

interface ItemSalvo extends Publicacao {
  aba: Aba;
}

const salvos = useLocalStorage<ItemSalvo[]>(CHAVE_LEITURA, []);

const aba = ref<Aba>("blogs");
const verSalvos = ref(false);
const busca = ref("");
const buscaAplicada = ref("");
const fonte = ref("");
const ordenacao = ref<Ordenacao>("-published_at");
const filtroLocal = ref("");

const publicacoes = ref<Publicacao[]>([]);
const total = ref(0);
const proxima = ref<string | null>(null);
const carregando = ref(false);
const carregandoMais = ref(false);
const erro = ref("");
const aberta = ref<{ publicacao: Publicacao; aba: Aba } | null>(null);

let controlador: AbortController | null = null;

async function carregar() {
  controlador?.abort();
  controlador = new AbortController();
  carregando.value = true;
  erro.value = "";
  try {
    const pagina = await buscarPublicacoes(
      { aba: aba.value, busca: buscaAplicada.value, fonte: fonte.value, ordenacao: ordenacao.value, limite: LIMITE, offset: 0 },
      controlador.signal,
    );
    publicacoes.value = pagina.publicacoes;
    total.value = pagina.total;
    proxima.value = pagina.proxima;
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") return;
    erro.value = mensagemDeErro(err);
    publicacoes.value = [];
    total.value = 0;
    proxima.value = null;
  } finally {
    carregando.value = false;
  }
}

async function carregarMais() {
  if (!proxima.value) return;
  carregandoMais.value = true;
  try {
    const pagina = await buscarProximaPagina(proxima.value, controlador?.signal);
    const ids = new Set(publicacoes.value.map((p) => p.id));
    publicacoes.value = [...publicacoes.value, ...pagina.publicacoes.filter((p) => !ids.has(p.id))];
    proxima.value = pagina.proxima;
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") return;
    erro.value = mensagemDeErro(err);
  } finally {
    carregandoMais.value = false;
  }
}

onMounted(carregar);

function selecionarAba(nova: Aba) {
  verSalvos.value = false;
  if (aba.value === nova) return;
  aba.value = nova;
  if (fonte.value && !FONTES[nova].includes(fonte.value)) fonte.value = "";
  carregar();
}

function pesquisar() {
  buscaAplicada.value = busca.value.trim();
  verSalvos.value = false;
  carregar();
}

function limparBusca() {
  busca.value = "";
  buscaAplicada.value = "";
  carregar();
}

function aoMudarFiltroServidor() {
  carregar();
}

const listaSalvos = computed<Publicacao[]>(() => salvos.value);
const fonteAtual = computed(() => (verSalvos.value ? listaSalvos.value : publicacoes.value));
const visiveis = computed(() => filtrarLocal(fonteAtual.value, filtroLocal.value, false));
const fontesNaPagina = computed(() => contarPorFonte(fonteAtual.value));
const abaAtual = computed(() => ABAS.find((a) => a.valor === aba.value) ?? ABAS[0]);
const manchete = computed(() => (!verSalvos.value && !buscaAplicada.value && publicacoes.value.length > 1 ? publicacoes.value[0] : null));
const grade = computed(() => (manchete.value ? visiveis.value.filter((p) => p.id !== manchete.value?.id) : visiveis.value));

function estaSalvo(p: Publicacao, origem: Aba = aba.value) {
  return salvos.value.some((s) => chavePublicacao(s.aba, s) === chavePublicacao(origem, p));
}

function alternarSalvo(p: Publicacao, origem?: Aba) {
  if (!origem) {
    const salvo = verSalvos.value ? salvos.value.find((s) => s.id === p.id && s.titulo === p.titulo) : undefined;
    origem = salvo?.aba ?? aba.value;
  }
  const chave = chavePublicacao(origem, p);
  salvos.value = estaSalvo(p, origem)
    ? salvos.value.filter((s) => chavePublicacao(s.aba, s) !== chave)
    : [...salvos.value, { ...p, aba: origem }];
}

function abrir(p: Publicacao) {
  const salvo = verSalvos.value ? salvos.value.find((s) => s.id === p.id && s.titulo === p.titulo) : undefined;
  aberta.value = { publicacao: p, aba: salvo?.aba ?? aba.value };
}

function rotuloAba(a: Aba) {
  return a === "blogs" ? "Blog" : "Relatório";
}
</script>

<template>
  <div class="pagina">
    <header class="cabecalho">
      <div class="container topo">
        <div class="marca">
          <span class="marca-icone" aria-hidden="true">🛰️</span>
          <div>
            <p class="marca-kicker">Spaceflight News API</p>
            <h1>Portal Espacial</h1>
            <p>Blogs e relatórios técnicos sobre exploração espacial, missões e lançamentos.</p>
          </div>
        </div>
        <button
          type="button"
          class="btn btn-leitura"
          :class="{ ativo: verSalvos }"
          :aria-pressed="verSalvos"
          data-test="ver-salvos"
          @click="verSalvos = !verSalvos"
        >
          ★ Lista de leitura <span class="contador" data-test="total-salvos">{{ salvos.length }}</span>
        </button>
      </div>
      <div class="container">
        <form class="busca" role="search" @submit.prevent="pesquisar">
          <label class="sr-only" for="busca-espaco">Buscar publicações</label>
          <input id="busca-espaco" v-model="busca" type="search" placeholder="Buscar por palavra-chave: Mars, Artemis, Starliner…" data-test="busca" />
          <button type="submit" class="btn btn-primario" data-test="buscar">Buscar</button>
          <button v-if="buscaAplicada" type="button" class="btn btn-secundario" data-test="limpar-busca" @click="limparBusca">Limpar</button>
        </form>
      </div>
    </header>

    <main class="container">
      <div class="barra-abas">
        <div class="abas" role="tablist" aria-label="Tipo de publicação">
          <button
            v-for="a in ABAS"
            :key="a.valor"
            type="button"
            role="tab"
            class="aba"
            :class="{ ativa: !verSalvos && aba === a.valor }"
            :aria-selected="!verSalvos && aba === a.valor"
            :data-test="`aba-${a.valor}`"
            @click="selecionarAba(a.valor)"
          >
            {{ a.rotulo }}
          </button>
        </div>
        <div class="filtros-servidor">
          <label class="campo">
            <span>Fonte</span>
            <select v-model="fonte" data-test="filtro-fonte" @change="aoMudarFiltroServidor">
              <option value="">Todas as fontes</option>
              <option v-for="f in FONTES[aba]" :key="f" :value="f">{{ f }}</option>
            </select>
          </label>
          <label class="campo">
            <span>Ordenar</span>
            <select v-model="ordenacao" data-test="ordenacao" @change="aoMudarFiltroServidor">
              <option value="-published_at">Mais recentes</option>
              <option value="published_at">Mais antigas</option>
              <option value="-updated_at">Atualizadas recentemente</option>
            </select>
          </label>
          <label class="campo">
            <span>Filtrar carregadas</span>
            <input v-model="filtroLocal" type="search" placeholder="Título, resumo ou autor…" data-test="filtro-local" />
          </label>
        </div>
      </div>

      <p class="descricao-aba" data-test="descricao-aba">
        <template v-if="verSalvos">Publicações salvas para ler depois, guardadas neste navegador.</template>
        <template v-else>
          {{ abaAtual.descricao }} · <strong data-test="total">{{ formatarNumero(total) }}</strong> publicações
          <template v-if="buscaAplicada"> para “{{ buscaAplicada }}”</template>
          <template v-if="fonte"> da fonte {{ fonte }}</template>
        </template>
      </p>

      <div v-if="fontesNaPagina.length > 1" class="fontes-pagina" data-test="fontes-pagina">
        <span>Nesta página:</span>
        <span v-for="f in fontesNaPagina" :key="f.fonte" class="fonte-chip">{{ f.fonte }} <b>{{ f.total }}</b></span>
      </div>

      <StatePanel v-if="carregando && !verSalvos" kind="loading" message="Carregando publicações espaciais…" />
      <StatePanel v-else-if="erro && !verSalvos" kind="error" :message="erro" @retry="carregar" />
      <StatePanel
        v-else-if="verSalvos && salvos.length === 0"
        kind="empty"
        message="Sua lista de leitura está vazia. Toque na estrela de uma publicação para salvá-la."
      />
      <StatePanel v-else-if="fonteAtual.length === 0" kind="empty" message="Nenhuma publicação encontrada para esta consulta." />
      <StatePanel v-else-if="visiveis.length === 0" kind="empty" message="Nenhuma publicação carregada corresponde ao filtro." />
      <template v-else>
        <article v-if="manchete && grade.length !== visiveis.length" class="manchete" data-test="manchete">
          <button type="button" class="manchete-imagem" :aria-label="`Ler resumo de ${manchete.titulo}`" @click="abrir(manchete)">
            <img v-if="manchete.imagem" :src="manchete.imagem" :alt="`Imagem de ${manchete.titulo}`" />
            <span v-else class="sem-imagem" aria-hidden="true">🚀</span>
          </button>
          <div class="manchete-corpo">
            <p class="manchete-etiqueta">Mais recente · {{ manchete.fonte }}</p>
            <h2><button type="button" class="titulo-botao" @click="abrir(manchete)">{{ manchete.titulo }}</button></h2>
            <p>{{ manchete.resumo }}</p>
            <div class="manchete-acoes">
              <button type="button" class="btn btn-primario" @click="abrir(manchete)">Ler resumo</button>
              <button type="button" class="btn btn-secundario" data-test="manchete-salvar" @click="alternarSalvo(manchete)">
                {{ estaSalvo(manchete) ? "★ Salvo" : "☆ Salvar" }}
              </button>
            </div>
          </div>
        </article>

        <section class="grade" aria-label="Publicações">
          <PublicacaoCard
            v-for="p in grade"
            :key="p.id"
            :publicacao="p"
            :salva="verSalvos ? true : estaSalvo(p)"
            @abrir="abrir"
            @salvar="alternarSalvo($event)"
          />
        </section>

        <div v-if="proxima && !verSalvos" class="mais">
          <button type="button" class="btn btn-primario" :disabled="carregandoMais" data-test="carregar-mais" @click="carregarMais">
            {{ carregandoMais ? "Carregando…" : `Carregar mais (${publicacoes.length} de ${formatarNumero(total)})` }}
          </button>
        </div>
      </template>
    </main>

    <footer class="rodape">
      <div class="container">
        Dados da <a href="https://api.spaceflightnewsapi.net/v4/docs/" target="_blank" rel="noopener">Spaceflight News API v4</a> ·
        Projeto de portfólio em Vue 3.5 + TypeScript
      </div>
    </footer>

    <LeituraPainel
      v-if="aberta"
      :publicacao="aberta.publicacao"
      :salva="estaSalvo(aberta.publicacao, aberta.aba)"
      :rotulo-aba="rotuloAba(aberta.aba)"
      @fechar="aberta = null"
      @salvar="alternarSalvo($event, aberta?.aba)"
    />
  </div>
</template>
