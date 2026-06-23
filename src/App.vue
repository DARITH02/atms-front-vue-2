<script setup>
import { onMounted } from 'vue';
import { RouterView } from 'vue-router';
import { Loader2 } from 'lucide-vue-next';
import AppLayout from './components/AppLayout.vue';
import { bootstrapApp, useAppState } from './stores/appState';

const { loading, t } = useAppState();

onMounted(async () => {
  await bootstrapApp();
});
</script>

<template>
  <div
    v-if="loading"
    class="min-h-screen flex flex-col items-center justify-center gap-6 bg-noir-950 text-accent relative overflow-hidden"
  >
    <Loader2 class="w-8 h-8 animate-spin text-blue-600 dark:text-white" />
    <p class="text-accent-muted uppercase tracking-[0.3em] text-[10px] animate-pulse">
      {{ t('gatheringIntelligence') }}
    </p>
  </div>
  <AppLayout v-else>
    <RouterView />
  </AppLayout>
</template>
