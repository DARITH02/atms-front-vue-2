<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Calendar, ChevronRight, Clock, Loader2, QrCode } from 'lucide-vue-next';
import api from '../lib/api';
import { useAppState } from '../stores/appState';

const route = useRoute();
const router = useRouter();
const { t } = useAppState();
const sessions = ref([]);
const loading = ref(true);
const filter = ref('all');

const selectedSession = computed(() =>
  route.params.id ? sessions.value.find((session) => String(session.id) === String(route.params.id)) : null,
);
const filteredSessions = computed(() =>
  sessions.value.filter((session) => {
    if (filter.value === 'all') return true;
    return statusName(session).toLowerCase() === filter.value;
  }),
);

function statusName(session) {
  return typeof session.status === 'object' ? session.status?.name || '' : session.status || '';
}

function statusLabel(value) {
  const key = String(value || '').toLowerCase();
  return ['active', 'scheduled', 'completed', 'present', 'absent', 'late'].includes(key)
    ? t(key)
    : value || t('unknown');
}

function subjectName(session) {
  return typeof session.subject === 'object' ? session.subject?.name || t('unknown') : session.subject || t('unknown');
}

function formatTime(value) {
  if (!value) return '--:--';
  return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
}

async function fetchSessions() {
  try {
    const res = await api.get('/teacher/sessions');
    sessions.value = res.data || [];
  } catch (err) {
    console.error('Failed to fetch sessions', err);
  } finally {
    loading.value = false;
  }
}

async function updateStatus(event, session, status) {
  event.stopPropagation();
  try {
    await api.post(`/teacher/session/${session.id}/status-update`, { status });
    await fetchSessions();
  } catch (err) {
    window.alert(t('updateSessionStatusFailed'));
  }
}

onMounted(fetchSessions);
</script>

<template>
  <div v-if="loading" class="h-[60vh] flex flex-col items-center justify-center gap-4 text-accent-muted">
    <Loader2 class="w-10 h-10 animate-spin text-blue-600" />
    <p class="animate-pulse">{{ t('gatheringIntelligence') }}</p>
  </div>

  <div v-else-if="selectedSession" class="space-y-6 pb-10">
    <button class="text-sm text-accent-muted hover:text-blue-600" @click="router.push('/sessions')">&larr; {{ t('sessions') }}</button>
    <div class="glass p-8 rounded-3xl">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <p class="text-xs uppercase tracking-[0.2em] text-blue-600 font-black">{{ statusLabel(statusName(selectedSession)) }}</p>
          <h2 class="text-3xl font-black mt-2">{{ subjectName(selectedSession) }}</h2>
          <p class="text-accent-muted mt-2">
            {{ formatDate(selectedSession.start_time) }} · {{ formatTime(selectedSession.start_time) }} - {{ formatTime(selectedSession.end_time) }}
          </p>
        </div>
        <div class="w-24 h-24 rounded-3xl bg-blue-600/10 flex items-center justify-center">
          <QrCode class="w-12 h-12 text-blue-600" />
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
        <div class="bg-black/5 dark:bg-white/5 rounded-2xl p-4">
          <p class="text-xs text-accent-muted">{{ t('students') }}</p>
          <p class="text-2xl font-black">{{ selectedSession.presence_count || selectedSession.attendance_count || 0 }}</p>
        </div>
        <div class="bg-black/5 dark:bg-white/5 rounded-2xl p-4">
          <p class="text-xs text-accent-muted">{{ t('attendance') }}</p>
          <p class="text-2xl font-black">{{ selectedSession.attendance_percentage || 0 }}%</p>
        </div>
        <div class="bg-black/5 dark:bg-white/5 rounded-2xl p-4">
          <p class="text-xs text-accent-muted">{{ t('location') }}</p>
          <p class="text-2xl font-black">{{ selectedSession.room || '-' }}</p>
        </div>
      </div>
    </div>
  </div>

  <div v-else class="space-y-8 pb-10">
    <header class="flex flex-col md:flex-row md:items-center justify-between gap-6">
      <div>
        <h2 class="text-3xl font-bold tracking-tight">{{ t('sessions') }}</h2>
        <p class="text-accent-muted">{{ t('dashboardSub') }}</p>
      </div>
      <div class="glass flex p-1 rounded-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 overflow-x-auto">
        <button
          v-for="item in ['all', 'active', 'scheduled', 'completed']"
          :key="item"
          class="cursor-pointer px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all"
          :class="filter === item ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-accent-muted hover:text-blue-600'"
          @click="filter = item"
        >
          {{ t(item) }}
        </button>
      </div>
    </header>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <button
        v-for="session in filteredSessions"
        :key="session.id"
        class="text-left glass glass-hover p-6 rounded-[2rem] group cursor-pointer border border-black/5 dark:border-white/5 relative overflow-hidden"
        @click="router.push(`/sessions/${session.id}`)"
      >
        <div class="flex items-center justify-between mb-6">
          <div class="w-12 h-12 rounded-2xl flex items-center justify-center" :class="statusName(session).toLowerCase() === 'active' ? 'bg-green-500 text-white' : 'bg-black/5 dark:bg-white/5 text-accent-muted'">
            <QrCode v-if="statusName(session).toLowerCase() === 'active'" class="w-6 h-6" />
            <Calendar v-else class="w-6 h-6" />
          </div>
          <select
            class="text-[10px] font-bold uppercase tracking-widest px-3 py-2 rounded-xl border outline-none bg-black/5 dark:bg-white/10"
            :value="statusName(session).toLowerCase()"
            @click.stop
            @change="updateStatus($event, session, $event.target.value)"
          >
            <option value="scheduled">{{ t('scheduled') }}</option>
            <option value="active">{{ t('active') }}</option>
            <option value="completed">{{ t('completed') }}</option>
          </select>
        </div>
        <h3 class="text-xl font-bold mb-2 group-hover:text-blue-600">{{ subjectName(session) }}</h3>
        <div class="space-y-3 mt-6">
          <div class="flex items-center gap-3 text-sm text-accent-muted bg-black/5 dark:bg-white/5 py-2 px-3 rounded-xl w-max">
            <Clock class="w-4 h-4" />
            <span>{{ formatTime(session.start_time) }} - {{ formatTime(session.end_time) }}</span>
          </div>
          <div class="flex items-center gap-3 text-sm text-accent-muted bg-black/5 dark:bg-white/5 py-2 px-3 rounded-xl w-max">
            <Calendar class="w-4 h-4" />
            <span>{{ formatDate(session.start_time) }}</span>
          </div>
        </div>
        <div class="mt-8 pt-6 border-t border-black/5 dark:border-white/5 flex items-center justify-between">
          <p class="text-sm font-bold">{{ session.presence_count || 0 }} {{ t('students') }}</p>
          <ChevronRight class="w-5 h-5 text-accent-muted" />
        </div>
      </button>
    </div>
  </div>
</template>
