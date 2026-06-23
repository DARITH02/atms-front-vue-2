<script setup>
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { Camera, History, Keyboard, Loader2, QrCode, TrendingUp } from 'lucide-vue-next';
import api from '../lib/api';
import { useAppState } from '../stores/appState';

const router = useRouter();
const { state, t } = useAppState();
const portalData = ref(null);
const loading = ref(true);

onMounted(async () => {
  try {
    const res = await api.get('/student/portal');
    portalData.value = res.data;
  } catch (err) {
    console.error('Failed to fetch portal data', err);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div v-if="loading" class="h-[60vh] flex flex-col items-center justify-center gap-4 text-accent-muted">
    <Loader2 class="w-10 h-10 animate-spin text-blue-600" />
    <p class="animate-pulse">{{ t('gatheringIntelligence') }}</p>
  </div>
  <div v-else class="space-y-8 mx-auto">
    <header class="flex items-center justify-between">
      <div>
        <h2 class="text-3xl font-black tracking-tight text-blue-600 dark:text-blue-500 uppercase">
          {{ t('academicMastery') }}
        </h2>
        <p class="text-accent-muted font-medium">
          {{ t('welcomeBack') }},
          <span class="text-accent font-bold">{{ portalData?.student?.name || state.user?.name }}</span>
        </p>
      </div>
      <div class="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black text-xl">
        {{ (portalData?.student?.name || state.user?.name || 'S')[0] }}
      </div>
    </header>

    <div class="grid grid-cols-2 gap-4">
      <button class="glass glass-hover p-6 rounded-3xl flex flex-col items-center gap-3 group" @click="router.push('/checkin/scan')">
        <div class="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center">
          <Camera class="w-7 h-7" />
        </div>
        <div class="text-center">
          <p class="font-black text-sm uppercase">{{ t('scanAttendance') }}</p>
          <p class="text-[9px] font-bold text-accent-muted uppercase">{{ t('cameraCheckIn') }}</p>
        </div>
      </button>
      <button class="glass glass-hover p-6 rounded-3xl flex flex-col items-center gap-3 group" @click="router.push('/checkin/manual')">
        <div class="w-14 h-14 rounded-2xl bg-black/5 dark:bg-white/5 flex items-center justify-center">
          <Keyboard class="w-7 h-7 text-accent-muted" />
        </div>
        <div class="text-center">
          <p class="font-black text-sm uppercase">{{ t('manualEntry') }}</p>
          <p class="text-[9px] font-bold text-accent-muted uppercase">{{ t('typeStudentCode') }}</p>
        </div>
      </button>
    </div>

    <div v-if="portalData?.active_session" class="glass p-6 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-6">
      <div class="flex items-center gap-5">
        <div class="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center">
          <QrCode class="w-7 h-7" />
        </div>
        <div>
          <p class="text-[10px] font-bold uppercase tracking-widest text-green-500">{{ t('activeSession') }}</p>
          <h3 class="text-lg font-bold">{{ portalData.active_session.subject?.name || t('liveNow') }}</h3>
          <p class="text-sm text-accent-muted">{{ portalData.active_session.teacher }} · {{ portalData.active_session.room }}</p>
        </div>
      </div>
      <button class="w-full sm:w-auto bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold" @click="router.push('/checkin')">
        {{ t('checkIn') }}
      </button>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div class="glass p-6 rounded-3xl">
        <div class="flex items-center justify-between mb-4">
          <TrendingUp class="w-5 h-5 text-blue-600" />
          <span class="text-[10px] font-black uppercase text-accent-muted">{{ t('meanPresence') }}</span>
        </div>
        <p class="text-5xl font-black font-mono">{{ portalData?.stats?.rate || 0 }}%</p>
        <div class="w-full bg-black/5 dark:bg-white/10 h-2 rounded-full mt-6 overflow-hidden">
          <div class="h-full bg-blue-600" :style="{ width: `${portalData?.stats?.rate || 0}%` }" />
        </div>
      </div>
      <button class="glass glass-hover p-6 rounded-3xl text-left" @click="router.push('/history')">
        <History class="w-5 h-5 text-blue-600 mb-4" />
        <p class="text-5xl font-black font-mono">{{ portalData?.stats?.total || 0 }}/30</p>
        <p class="text-[10px] font-bold text-accent-muted uppercase mt-4">
          {{ portalData?.stats?.remaining || 0 }} {{ t('remaining') }}
        </p>
      </button>
    </div>
  </div>
</template>
