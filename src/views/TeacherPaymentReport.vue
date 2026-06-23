<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { CalendarDays, DollarSign, Loader2, ReceiptText, RefreshCw, Users } from 'lucide-vue-next';
import api from '../lib/api';
import { useAppState } from '../stores/appState';

const { lang, t } = useAppState();
const loading = ref(true);
const error = ref('');
const sessions = ref([]);
const fromDate = ref(firstDayOfMonth());
const toDate = ref(new Date().toISOString().slice(0, 10));
const ratePerSession = ref(localStorage.getItem('teacher_payment_rate') || '');

const filteredSessions = computed(() =>
  sessions.value.filter((session) => {
    const date = sessionDate(session);
    if (!date) return true;
    return date >= fromDate.value && date <= toDate.value;
  }),
);

const totals = computed(() => {
  const sessionCount = filteredSessions.value.length;
  const attendanceCount = filteredSessions.value.reduce((sum, session) => sum + readAttendanceCount(session), 0);
  const rate = Number.parseFloat(ratePerSession.value) || 0;
  return {
    sessionCount,
    attendanceCount,
    averageAttendance: sessionCount ? (attendanceCount / sessionCount).toFixed(1) : '0.0',
    estimatedPay: sessionCount * rate,
  };
});

watch(ratePerSession, (value) => localStorage.setItem('teacher_payment_rate', value));

function firstDayOfMonth() {
  const date = new Date();
  return new Date(date.getFullYear(), date.getMonth(), 1).toISOString().slice(0, 10);
}

function readName(value, fallback = t('unknown')) {
  if (!value) return fallback;
  if (typeof value === 'string') return value;
  return value.name || value.title || fallback;
}

function sessionDate(session) {
  const raw = session.attendance_date || session.start_time || session.scheduled_date || session.created_at;
  if (!raw) return '';
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? String(raw).slice(0, 10) : parsed.toISOString().slice(0, 10);
}

function formatDate(value) {
  if (!value) return '-';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString(lang.value === 'kh' ? 'km-KH' : undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatTime(value) {
  if (!value) return '--:--';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return String(value).slice(0, 5);
  return parsed.toLocaleTimeString(lang.value === 'kh' ? 'km-KH' : [], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function readAttendanceCount(session) {
  return Number(
    session.attendance_count ??
      session.presence_count ??
      session.present_count ??
      session.attendances_count ??
      session.students_present ??
      0,
  );
}

function formatMoney(value) {
  return new Intl.NumberFormat(lang.value === 'kh' ? 'km-KH' : undefined, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(value || 0);
}

function statusLabel(value) {
  const key = String(value || '').toLowerCase();
  return ['active', 'scheduled', 'completed', 'present', 'absent', 'late', 'absence', 'correction'].includes(key)
    ? t(key)
    : value || t('unknown');
}

function readRows(payload) {
  return payload?.data || payload?.sessions || payload?.items || payload || [];
}

async function fetchSessions() {
  loading.value = true;
  error.value = '';
  try {
    const res = await api.get('/teacher/attendance/sessions', { params: { per_page: 200 } });
    sessions.value = readRows(res.data);
  } catch (err) {
    console.error('Failed to fetch teacher sessions for payment report', err);
    error.value = err.response?.data?.message || t('attendanceDataFailed');
  } finally {
    loading.value = false;
  }
}

onMounted(fetchSessions);
</script>

<template>
  <div v-if="loading" class="h-[60vh] flex flex-col items-center justify-center gap-4 text-accent-muted">
    <Loader2 class="w-10 h-10 animate-spin text-blue-600" />
    <p>{{ t('gatheringIntelligence') }}</p>
  </div>

  <div v-else class="space-y-6 pb-10">
    <header class="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
      <div>
        <h2 class="text-3xl font-bold tracking-tight">{{ t('paymentReport') }}</h2>
        <p class="text-accent-muted">{{ t('attendanceSummarySub') }}</p>
      </div>
      <div class="flex flex-wrap gap-3">
        <label class="rounded-xl bg-black/5 dark:bg-white/5 px-3 py-2">
          <span class="block text-[10px] uppercase tracking-widest text-accent-muted font-bold">{{ t('from') }}</span>
          <input v-model="fromDate" type="date" class="bg-transparent outline-none text-sm" />
        </label>
        <label class="rounded-xl bg-black/5 dark:bg-white/5 px-3 py-2">
          <span class="block text-[10px] uppercase tracking-widest text-accent-muted font-bold">{{ t('to') }}</span>
          <input v-model="toDate" type="date" class="bg-transparent outline-none text-sm" />
        </label>
        <label class="rounded-xl bg-black/5 dark:bg-white/5 px-3 py-2">
          <span class="block text-[10px] uppercase tracking-widest text-accent-muted font-bold">{{ t('paymentRate') }}</span>
          <div class="flex items-center gap-2">
            <input v-model="ratePerSession" type="number" min="0" step="0.01" class="bg-transparent outline-none text-sm w-24" placeholder="0.00" />
            <span class="text-xs font-bold text-accent-muted">{{ t('currencyUsd') }}</span>
          </div>
        </label>
        <button class="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white" @click="fetchSessions">
          <RefreshCw class="w-4 h-4" />
          {{ t('refresh') }}
        </button>
      </div>
    </header>

    <div v-if="error" class="glass rounded-2xl p-4 text-red-500">{{ error }}</div>

    <section class="grid grid-cols-1 sm:grid-cols-4 gap-4">
      <div class="glass rounded-3xl p-5">
        <CalendarDays class="w-5 h-5 text-blue-600 mb-3" />
        <p class="text-3xl font-black">{{ totals.sessionCount }}</p>
        <p class="text-xs text-accent-muted uppercase font-bold">{{ t('sessions') }}</p>
      </div>
      <div class="glass rounded-3xl p-5">
        <Users class="w-5 h-5 text-green-500 mb-3" />
        <p class="text-3xl font-black">{{ totals.attendanceCount }}</p>
        <p class="text-xs text-accent-muted uppercase font-bold">{{ t('attendanceCountColumn') }}</p>
      </div>
      <div class="glass rounded-3xl p-5">
        <ReceiptText class="w-5 h-5 text-amber-500 mb-3" />
        <p class="text-3xl font-black">{{ totals.averageAttendance }}</p>
        <p class="text-xs text-accent-muted uppercase font-bold">{{ t('meanPresence') }}</p>
      </div>
      <div class="glass rounded-3xl p-5">
        <DollarSign class="w-5 h-5 text-blue-600 mb-3" />
        <p class="text-3xl font-black">{{ formatMoney(totals.estimatedPay) }}</p>
        <p class="text-xs text-accent-muted uppercase font-bold">{{ t('estimatedPay') }}</p>
      </div>
    </section>

    <section class="glass rounded-3xl overflow-hidden">
      <div class="p-5 border-b border-black/5 dark:border-white/5">
        <h3 class="text-xl font-black">{{ t('completedSessionsHelp') }}</h3>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left">
          <thead class="text-[10px] uppercase tracking-widest text-accent-muted">
            <tr>
              <th class="px-5 py-4">{{ t('date') }}</th>
              <th class="px-5 py-4">{{ t('subject') }}</th>
              <th class="px-5 py-4">{{ t('classRoom') }}</th>
              <th class="px-5 py-4">{{ t('time') }}</th>
              <th class="px-5 py-4">{{ t('status') }}</th>
              <th class="px-5 py-4 text-right">{{ t('attendanceCountColumn') }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-black/5 dark:divide-white/5">
            <tr v-for="session in filteredSessions" :key="session.id">
              <td class="px-5 py-4">{{ formatDate(sessionDate(session)) }}</td>
              <td class="px-5 py-4 font-bold">{{ readName(session.subject) }}</td>
              <td class="px-5 py-4 text-accent-muted">{{ readName(session.classRoom || session.class_room, '-') }}</td>
              <td class="px-5 py-4 text-sm text-accent-muted">{{ formatTime(session.scheduled_start_time || session.start_time) }}</td>
              <td class="px-5 py-4">
                <span class="rounded-full bg-blue-500/10 px-3 py-1 text-xs font-bold text-blue-500">
                  {{ statusLabel(session.attendance_status || session.status || 'completed') }}
                </span>
              </td>
              <td class="px-5 py-4 text-right font-black">{{ readAttendanceCount(session) }}</td>
            </tr>
            <tr v-if="!filteredSessions.length">
              <td colspan="6" class="px-5 py-12 text-center text-accent-muted">{{ t('noPaymentRows') }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>
