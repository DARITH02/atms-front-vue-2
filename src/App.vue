<script setup>
import { onBeforeUnmount, onMounted } from 'vue';
import { RouterView } from 'vue-router';
import { useRoute, useRouter } from 'vue-router';
import { Loader2 } from 'lucide-vue-next';
import AppLayout from './components/AppLayout.vue';
import { bootstrapApp, useAppState } from './stores/appState';

const route = useRoute();
const router = useRouter();
const { loading, state, t } = useAppState();

function isPublicRoute() {
  return route.meta.public === true;
}

function redirectIfUnauthorized() {
  if (!state.user && !isPublicRoute()) {
    router.replace('/login');
  }
}

function handleUnauthorized() {
  state.user = null;
  if (route.path !== '/login') {
    router.replace('/login');
  }
}

onMounted(async () => {
  window.addEventListener('auth:unauthorized', handleUnauthorized);
  await bootstrapApp();
  redirectIfUnauthorized();
});

onBeforeUnmount(() => {
  window.removeEventListener('auth:unauthorized', handleUnauthorized);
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
