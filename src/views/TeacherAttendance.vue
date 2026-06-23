<script setup>
import { computed, onMounted, ref } from 'vue';
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  Loader2,
  LogIn,
  LogOut,
  RefreshCw,
  ShieldAlert,
} from 'lucide-vue-next';
import api from '../lib/api';
import { useAppState } from '../stores/appState';

const { t, triggerAlert } = useAppState();
const loading = ref(true);
const saving = ref(false);
const error = ref('');
const todaySessions = ref([]);
const history = ref([]);
const corrections = ref([]);
const permissionForm = ref({
  attendanceSessionId: '',
  type: 'late',
  reason: '',
});

const topSession = computed(() => todaySessions.value[0] || history.value[0] || null);
const totals = computed(() => {
  const present = history.value.filter((item) => normalizeStatus(item.attendance_status) === 'present').length;
  const completed = history.value.filter((item) => normalizeStatus(item.attendance_status) === 'completed').length;
  const eligible = history.value.length || 1;
  return {
    present,
    completed,
    pending: Math.max(history.value.length - present - completed, 0),
    rate: Math.round(((present + completed) / eligible) * 100),
  };
});

function normalizeStatus(value) {
  return String(value || '').toLowerCase();
}

function statusLabel(value) {
  const key = normalizeStatus(value);
  return ['active', 'scheduled', 'completed', 'present', 'absent', 'late', 'absence', 'correction', 'status'].includes(key)
    ? t(key)
    : value || t('unknown');
}

function readName(value, fallback = t('unknown')) {
  if (!value) return fallback;
  if (typeof value === 'string') return value;
  return value.name || value.title || fallback;
}

function formatDate(value) {
  if (!value) return '-';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatTime(value) {
  if (!value) return '--:--';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return String(value).slice(0, 5);
  return parsed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

async function fetchAttendance() {
  loading.value = true;
  error.value = '';
  try {
    const today = new Date().toISOString().slice(0, 10);
    const [todayRes, historyRes, correctionsRes] = await Promise.allSettled([
      api.get('/teacher/attendance/sessions', { params: { from: today, to: today, per_page: 100 } }),
      api.get('/teacher/attendance/sessions', { params: { per_page: 100 } }),
      api.get('/teacher/attendance/corrections'),
    ]);

    if (todayRes.status === 'fulfilled') todaySessions.value = readRows(todayRes.value.data);
    if (historyRes.status === 'fulfilled') history.value = readRows(historyRes.value.data);
    if (correctionsRes.status === 'fulfilled') corrections.value = readRows(correctionsRes.value.data);

    const failed = [todayRes, historyRes].find((result) => result.status === 'rejected');
    if (failed) throw failed.reason;
  } catch (err) {
    console.error('Failed to fetch teacher attendance', err);
    error.value = err.response?.data?.message || t('attendanceDataFailed');
  } finally {
    loading.value = false;
  }
}

function readRows(payload) {
  return payload?.data || payload?.sessions || payload?.items || payload || [];
}

async function markSession(session, action) {
  if (!session?.id) return;
  saving.value = true;
  try {
    await api.post(`/teacher/attendance/sessions/${session.id}/${action}`, { method: 'web' });
    triggerAlert('attendanceMarked');
    await fetchAttendance();
  } catch (err) {
    window.alert(err.response?.data?.message || t('attendanceFailed'));
  } finally {
    saving.value = false;
  }
}

async function submitCorrection() {
  if (!permissionForm.value.reason.trim()) {
    window.alert(t('reasonRequired'));
    return;
  }

  saving.value = true;
  try {
    const payload = {
      type: permissionForm.value.type,
      reason: permissionForm.value.reason,
    };
    if (permissionForm.value.attendanceSessionId) {
      payload.attendance_session_id = permissionForm.value.attendanceSessionId;
    }

    await api.post('/teacher/attendance/corrections', payload);
    permissionForm.value = { attendanceSessionId: '', type: 'late', reason: '' };
    triggerAlert('sessionAttendanceMarked');
    await fetchAttendance();
  } catch (err) {
    window.alert(err.response?.data?.message || t('actionFailed'));
  } finally {
    saving.value = false;
  }
}

onMounted(fetchAttendance);
</script>

<template>
  <div v-if="loading" class="h-[60vh] flex flex-col items-center justify-center gap-4 text-accent-muted">
    <Loader2 class="w-10 h-10 animate-spin text-blue-600" />
    <p>{{ t('gatheringIntelligence') }}</p>
  </div>

  <div v-else class="space-y-6 pb-10">
    <header class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h2 class="text-3xl font-bold tracking-tight">{{ t('myAttendance') }}</h2>
        <p class="text-accent-muted">{{ t('teacherAttendanceSub') }}</p>
      </div>
      <button class="inline-flex items-center gap-2 rounded-xl bg-black/5 dark:bg-white/5 px-4 py-3 text-sm font-bold" @click="fetchAttendance">
        <RefreshCw class="w-4 h-4" />
        {{ t('refresh') }}
      </button>
    </header>

    <div v-if="error" class="glass rounded-2xl p-4 text-red-500">{{ error }}</div>

    <section class="glass rounded-3xl p-6 md:p-8">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <p class="text-xs uppercase tracking-[0.2em] text-blue-600 font-black">{{ t('markAttendancePerSession') }}</p>
          <h3 class="mt-2 text-2xl font-black">{{ readName(topSession?.subject) }}</h3>
          <p class="mt-2 text-accent-muted">
            {{ formatDate(topSession?.attendance_date || topSession?.start_time) }}
            /
            {{ formatTime(topSession?.scheduled_start_time || topSession?.start_time) }}
          </p>
        </div>
        <div class="flex flex-wrap gap-3">
          <button
            class="inline-flex items-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-bold text-white disabled:opacity-50"
            :disabled="saving || !topSession"
            @click="markSession(topSession, 'check-in')"
          >
            <LogIn class="w-4 h-4" />
            {{ t('checkInNow') }}
          </button>
          <button
            class="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white disabled:opacity-50"
            :disabled="saving || !topSession"
            @click="markSession(topSession, 'check-out')"
          >
            <LogOut class="w-4 h-4" />
            {{ t('checkOut') }}
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-4 gap-4 mt-8">
        <div class="rounded-2xl bg-black/5 dark:bg-white/5 p-5">
          <CalendarCheck class="w-5 h-5 text-blue-600 mb-3" />
          <p class="text-3xl font-black">{{ history.length }}</p>
          <p class="text-xs text-accent-muted uppercase font-bold">{{ t('sessions') }}</p>
        </div>
        <div class="rounded-2xl bg-black/5 dark:bg-white/5 p-5">
          <CheckCircle2 class="w-5 h-5 text-green-500 mb-3" />
          <p class="text-3xl font-black">{{ totals.present + totals.completed }}</p>
          <p class="text-xs text-accent-muted uppercase font-bold">{{ t('present') }}</p>
        </div>
        <div class="rounded-2xl bg-black/5 dark:bg-white/5 p-5">
          <Clock class="w-5 h-5 text-amber-500 mb-3" />
          <p class="text-3xl font-black">{{ totals.pending }}</p>
          <p class="text-xs text-accent-muted uppercase font-bold">{{ t('scheduled') }}</p>
        </div>
        <div class="rounded-2xl bg-black/5 dark:bg-white/5 p-5">
          <ShieldAlert class="w-5 h-5 text-blue-600 mb-3" />
          <p class="text-3xl font-black">{{ totals.rate }}%</p>
          <p class="text-xs text-accent-muted uppercase font-bold">{{ t('attendanceRate') }}</p>
        </div>
      </div>
    </section>

    <section class="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
      <div class="glass rounded-3xl overflow-hidden">
        <div class="p-5 border-b border-black/5 dark:border-white/5">
          <h3 class="text-xl font-black">{{ t('history') }}</h3>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead class="text-[10px] uppercase tracking-widest text-accent-muted">
              <tr>
                <th class="px-5 py-4">{{ t('date') }}</th>
                <th class="px-5 py-4">{{ t('subject') }}</th>
                <th class="px-5 py-4">{{ t('time') }}</th>
                <th class="px-5 py-4">{{ t('status') }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-black/5 dark:divide-white/5">
              <tr v-for="session in history" :key="session.id">
                <td class="px-5 py-4">{{ formatDate(session.attendance_date || session.start_time) }}</td>
                <td class="px-5 py-4 font-bold">{{ readName(session.subject) }}</td>
                <td class="px-5 py-4 text-sm text-accent-muted">{{ formatTime(session.scheduled_start_time || session.start_time) }}</td>
                <td class="px-5 py-4">
                  <span class="rounded-full px-3 py-1 text-xs font-bold bg-blue-500/10 text-blue-500">
                    {{ statusLabel(session.attendance_status || session.status || 'scheduled') }}
                  </span>
                </td>
              </tr>
              <tr v-if="!history.length">
                <td colspan="4" class="px-5 py-12 text-center text-accent-muted">{{ t('noRecordsFound') }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <aside class="glass rounded-3xl p-6 h-max">
        <h3 class="text-xl font-black">{{ t('restrictedAccess') }}</h3>
        <p class="mt-2 text-sm text-accent-muted">{{ t('attendanceDataFailed') }}</p>
        <form class="mt-6 space-y-4" @submit.prevent="submitCorrection">
          <select v-model="permissionForm.attendanceSessionId" class="w-full rounded-xl bg-black/5 dark:bg-white/5 px-4 py-3 outline-none">
            <option value="">{{ t('generalRequest') }}</option>
            <option v-for="session in history" :key="session.id" :value="session.id">
              {{ formatDate(session.attendance_date || session.start_time) }} / {{ readName(session.subject) }}
            </option>
          </select>
          <select v-model="permissionForm.type" class="w-full rounded-xl bg-black/5 dark:bg-white/5 px-4 py-3 outline-none">
            <option value="late">{{ t('late') }}</option>
            <option value="absence">{{ t('absence') }}</option>
            <option value="correction">{{ t('correction') }}</option>
          </select>
          <textarea
            v-model="permissionForm.reason"
            class="min-h-28 w-full rounded-xl bg-black/5 dark:bg-white/5 px-4 py-3 outline-none"
            :placeholder="t('reason')"
          />
          <button class="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white disabled:opacity-50" :disabled="saving">
            {{ t('saveScore') }}
          </button>
        </form>

        <div v-if="corrections.length" class="mt-6 space-y-3">
          <div v-for="item in corrections.slice(0, 3)" :key="item.id" class="rounded-xl bg-black/5 dark:bg-white/5 p-3 text-sm">
            <p class="font-bold">{{ statusLabel(item.type || 'status') }}</p>
            <p class="text-accent-muted">{{ item.reason }}</p>
          </div>
        </div>
      </aside>
    </section>
  </div>
</template>
