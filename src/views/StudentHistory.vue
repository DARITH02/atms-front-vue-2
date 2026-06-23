<script setup>
import { computed, onMounted, ref } from 'vue';
import { Calendar, CheckCircle2, Loader2, XCircle } from 'lucide-vue-next';
import api from '../lib/api';
import { useAppState } from '../stores/appState';

const { t } = useAppState();
const records = ref([]);
const loading = ref(true);
const filter = ref('all');

const filtered = computed(() =>
  records.value.filter((record) => filter.value === 'all' || String(record.status || '').toLowerCase() === filter.value),
);

function statusLabel(value) {
  const key = String(value || '').toLowerCase();
  return ['active', 'scheduled', 'completed', 'present', 'absent', 'late', 'absence', 'correction'].includes(key)
    ? t(key)
    : value || t('unknown');
}

onMounted(async () => {
  try {
    const res = await api.get('/student/history');
    records.value = res.data?.records || res.data || [];
  } catch (err) {
    console.error('Failed to fetch history', err);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="space-y-8 pb-10">
    <header>
      <h2 class="text-3xl font-bold tracking-tight">{{ t('attendanceLedger') }}</h2>
      <p class="text-accent-muted">{{ t('historyAnalyticsSub') }}</p>
    </header>
    <div class="glass flex p-1 rounded-xl w-fit">
      <button v-for="item in ['all', 'present', 'absent', 'late']" :key="item" class="px-4 py-1.5 rounded-lg text-xs font-bold uppercase" :class="filter === item ? 'bg-blue-600 text-white' : 'text-accent-muted'" @click="filter = item">
        {{ t(item) }}
      </button>
    </div>
    <div v-if="loading" class="h-[40vh] flex items-center justify-center">
      <Loader2 class="w-8 h-8 animate-spin text-blue-600" />
    </div>
    <div v-else class="space-y-4">
      <div v-for="record in filtered" :key="record.id" class="glass p-5 rounded-2xl flex items-center justify-between">
        <div class="flex items-center gap-4">
          <div class="w-11 h-11 rounded-xl bg-black/5 dark:bg-white/5 flex items-center justify-center">
            <Calendar class="w-5 h-5 text-accent-muted" />
          </div>
          <div>
            <p class="font-bold">{{ record.subject?.name || record.subject_name || record.subject || t('unknown') }}</p>
            <p class="text-xs text-accent-muted">{{ record.date || record.created_at || record.start_time }}</p>
          </div>
        </div>
        <div class="flex items-center gap-2 font-bold" :class="String(record.status).toLowerCase() === 'present' ? 'text-green-500' : 'text-red-500'">
          <CheckCircle2 v-if="String(record.status).toLowerCase() === 'present'" class="w-5 h-5" />
          <XCircle v-else class="w-5 h-5" />
          {{ statusLabel(record.status) }}
        </div>
      </div>
      <div v-if="filtered.length === 0" class="glass p-10 rounded-2xl text-center text-accent-muted">
        {{ t('noRecordsFound') }}
      </div>
    </div>
  </div>
</template>
