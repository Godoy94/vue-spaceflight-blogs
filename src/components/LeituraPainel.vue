<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";
import type { Publicacao } from "../types/espaco";
import { dominio, formatarDataHora, tempoLeitura } from "../utils/espaco";

defineProps<{ publicacao: Publicacao; salva: boolean; rotuloAba: string }>();
const emit = defineEmits<{ fechar: []; salvar: [p: Publicacao] }>();
const falhou = ref(false);

function aoTeclar(e: KeyboardEvent) {
  if (e.key === "Escape") emit("fechar");
}
onMounted(() => window.addEventListener("keydown", aoTeclar));
onUnmounted(() => window.removeEventListener("keydown", aoTeclar));
</script>

<template>
  <div class="painel-fundo" data-test="leitura" @click.self="emit('fechar')">
    <aside class="painel" role="dialog" aria-modal="true" :aria-label="publicacao.titulo">
      <button type="button" class="painel-fechar" aria-label="Fechar leitura" @click="emit('fechar')">×</button>
      <div class="painel-imagem">
        <img v-if="publicacao.imagem && !falhou" :src="publicacao.imagem" :alt="`Imagem de ${publicacao.titulo}`" @error="falhou = true" />
        <span v-else class="sem-imagem" aria-hidden="true">🚀</span>
      </div>
      <div class="painel-corpo">
        <p class="painel-etiqueta">{{ rotuloAba }} · {{ publicacao.fonte }}</p>
        <h2>{{ publicacao.titulo }}</h2>
        <p class="painel-meta">
          {{ formatarDataHora(publicacao.publicadoEm) }}
          <template v-if="publicacao.autores.length"> · por {{ publicacao.autores.join(", ") }}</template>
        </p>
        <p class="painel-resumo" data-test="resumo">{{ publicacao.resumo || "Sem resumo disponível." }}</p>
        <ul class="painel-tags">
          <li>~{{ tempoLeitura(publicacao.resumo) }} min de leitura do resumo</li>
          <li v-if="publicacao.lancamentos">{{ publicacao.lancamentos }} lançamento(s) relacionado(s)</li>
          <li v-if="publicacao.eventos">{{ publicacao.eventos }} evento(s) relacionado(s)</li>
          <li v-if="dominio(publicacao.url)">{{ dominio(publicacao.url) }}</li>
        </ul>
        <div class="painel-acoes">
          <a class="btn btn-primario" :href="publicacao.url" target="_blank" rel="noopener">Ler na fonte original ↗</a>
          <button type="button" class="btn btn-secundario" :aria-pressed="salva" data-test="leitura-salvar" @click="emit('salvar', publicacao)">
            {{ salva ? "★ Na lista de leitura" : "☆ Salvar para ler" }}
          </button>
        </div>
      </div>
    </aside>
  </div>
</template>
