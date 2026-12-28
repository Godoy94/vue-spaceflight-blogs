<script setup lang="ts">
import { ref } from "vue";
import type { Publicacao } from "../types/espaco";
import { formatarData, tempoRelativo } from "../utils/espaco";

defineProps<{ publicacao: Publicacao; salva: boolean }>();
const emit = defineEmits<{ abrir: [p: Publicacao]; salvar: [p: Publicacao] }>();
const falhou = ref(false);
</script>

<template>
  <article class="publicacao" data-test="publicacao">
    <button type="button" class="publicacao-imagem" :aria-label="`Ler resumo de ${publicacao.titulo}`" @click="emit('abrir', publicacao)">
      <img v-if="publicacao.imagem && !falhou" :src="publicacao.imagem" :alt="`Imagem de ${publicacao.titulo}`" loading="lazy" @error="falhou = true" />
      <span v-else class="sem-imagem" aria-hidden="true">🚀</span>
      <span class="fonte-selo">{{ publicacao.fonte }}</span>
      <span v-if="publicacao.destaque" class="destaque-selo">★ Destaque</span>
    </button>
    <div class="publicacao-corpo">
      <p class="publicacao-data">
        <time :datetime="publicacao.publicadoEm">{{ formatarData(publicacao.publicadoEm) }}</time>
        · {{ tempoRelativo(publicacao.publicadoEm) }}
      </p>
      <h3><button type="button" class="titulo-botao" @click="emit('abrir', publicacao)">{{ publicacao.titulo }}</button></h3>
      <p class="publicacao-resumo">{{ publicacao.resumo }}</p>
      <div class="publicacao-rodape">
        <span class="autores">{{ publicacao.autores.length ? publicacao.autores.join(", ") : publicacao.fonte }}</span>
        <button
          type="button"
          class="btn-salvar"
          :class="{ ativo: salva }"
          :aria-pressed="salva"
          :aria-label="salva ? `Remover ${publicacao.titulo} da lista de leitura` : `Salvar ${publicacao.titulo} na lista de leitura`"
          data-test="salvar"
          @click="emit('salvar', publicacao)"
        >
          {{ salva ? "★" : "☆" }}
        </button>
      </div>
    </div>
  </article>
</template>
