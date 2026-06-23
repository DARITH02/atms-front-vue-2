<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Loader2,
  MapPin,
  QrCode,
  RefreshCw,
  Search,
  Trash2,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-vue-next';
import QrcodeVue from 'qrcode.vue';
import api from '../lib/api';
import { useAppState } from '../stores/appState';

const route = useRoute();
const router = useRouter();
const { t, triggerAlert } = useAppState();

const session = ref(null);
const attendance = ref([]);
const loading = ref(true);
const refreshing = ref(false);
const error = ref('');
const search = ref('');
let refreshTimer = null;

const sessionId = computed(() => route.params.id);
const presentRows = computed(() =>
  attendance.value.filter((record) => normalizeStatus(record.status || record.attendance_status) === 'present'),
);
const absentRows = computed(() =>
  attendance.value.filter((record) => normalizeStatus(record.status || record.attendance_status) !== 'present'),
);
const filteredAttendance = computed(() => {
  const needle = search.value.trim().toLowerCase();
  if (!needle) return attendance.value;
  return attendance.value.filter((record) => {
    const student = record.student || record;
    return [student.name, student.student_id, student.code, record.student_code]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(needle));
  });
});
const qrPayload = computed(() => {
  const token = session.value?.qr_token || session.value?.token || session.value?.attendance_token || '';
  return JSON.stringify({ s: sessionId.value, t: token });
});

function normalizeStatus(value) {
  return String(value || '').toLowerCase();
}

function statusLabel(value) {
  const key = normalizeStatus(value);
  if (key === 'livenow') return t('liveNow');
  return ['active', 'scheduled', 'completed', 'present', 'absent', 'late', 'absence', 'correction'].includes(key)
    ? t(key)
    : value || t('unknown');
}

function readName(value, fallback = t('unknown')) {
  if (!value) return fallback;
  if (typeof value === 'string') return value;
  return value.name || value.title || fallback;
}

function formatTime(value) {
  if (!value) return '--:--';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return String(value).slice(0, 5);
  return parsed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function studentName(record) {
  return readName(record.student || record);
}

function studentCode(record) {
  return record.student?.student_id || record.student?.code || record.student_code || record.student_id || '-';
}

async function fetchSession() {
  const endpoints = [`/teacher/sessions/${sessionId.value}`, '/teacher/sessions'];
  for (const endpoint of endpoints) {
    try {
      const res = await api.get(endpoint);
      const data = Array.isArray(res.data)
        ? res.data.find((item) => String(item.id) === String(sessionId.value))
        : res.data?.data || res.data;
      if (data) {
        session.value = data;
        return;
      }
    } catch (err) {
      if (endpoint === endpoints.at(-1)) throw err;
    }
  }
}

async function fetchAttendance() {
  const endpoints = [
    `/teacher/sessions/${sessionId.value}/attendance`,
    `/teacher/session/${sessionId.value}/attendance`,
    `/teacher/attendance/sessions/${sessionId.value}`,
  ];

  for (const endpoint of endpoints) {
    try {
      const res = await api.get(endpoint);
      attendance.value = res.data?.attendance || res.data?.data || res.data || [];
      return;
    } catch (err) {
      if (endpoint === endpoints.at(-1)) throw err;
    }
  }
}

async function refreshData(isSoft = false) {
  if (isSoft) refreshing.value = true;
  else loading.value = true;
  error.value = '';

  try {
    await Promise.all([fetchSession(), fetchAttendance()]);
  } catch (err) {
    console.error('Failed to load live session workflow', err);
    error.value = err.response?.data?.message || t('attendanceDataFailed');
  } finally {
    loading.value = false;
    refreshing.value = false;
  }
}

async function markManual() {
  const studentCodeValue = window.prompt(t('studentIdPlaceholder'));
  if (!studentCodeValue) return;

  try {
    await api.post(`/teacher/sessions/${sessionId.value}/manual-attendance`, {
      student_id: studentCodeValue,
      status: 'present',
    });
    triggerAlert('attendanceMarked');
    await refreshData(true);
  } catch (err) {
    window.alert(err.response?.data?.message || t('attendanceFailed'));
  }
}

async function removeRecord(record) {
  const id = record.attendance_id || record.id;
  if (!id || !window.confirm(t('removeAttendanceConfirm'))) return;

  try {
    await api.delete(`/teacher/attendance/${id}`);
    await refreshData(true);
  } catch (err) {
    window.alert(err.response?.data?.message || t('actionFailed'));
  }
}

async function downloadReport() {
  try {
    const res = await api.get(`/teacher/sessions/${sessionId.value}/attendance/export`, {
      responseType: 'blob',
    });
    const url = URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.download = `attendance_${sessionId.value}.xlsx`;
    link.click();
    URL.revokeObjectURL(url);
  } catch (err) {
    window.alert(err.response?.data?.message || t('actionFailed'));
  }
}

onMounted(() => {
  refreshData();
  refreshTimer = window.setInterval(() => refreshData(true), 10000);
});

onBeforeUnmount(() => {
  if (refreshTimer) window.clearInterval(refreshTimer);
});
</script>

<template>
  <div v-if="loading" class="h-[60vh] flex flex-col items-center justify-center gap-4 text-accent-muted">
    <Loader2 class="w-10 h-10 animate-spin text-blue-600" />
    <p>{{ t('gatheringIntelligence') }}</p>
  </div>

  <div v-else class="space-y-6 pb-10">
    <button class="inline-flex items-center gap-2 text-sm text-accent-muted hover:text-blue-600" @click="router.push('/sessions')">
      <ArrowLeft class="w-4 h-4" />
      {{ t('sessions') }}
    </button>

    <div v-if="error" class="glass rounded-2xl p-4 text-red-500">{{ error }}</div>

    <section class="glass rounded-3xl p-6 md:p-8">
      <div class="flex flex-col lg:flex-row gap-8 justify-between">
        <div class="min-w-0">
          <p class="text-xs uppercase tracking-[0.2em] text-blue-600 font-black">{{ t('liveMonitor') }}</p>
          <h2 class="mt-2 text-3xl font-black tracking-tight">{{ readName(session?.subject) }}</h2>
          <div class="mt-4 flex flex-wrap gap-3 text-sm text-accent-muted">
            <span class="inline-flex items-center gap-2 rounded-xl bg-black/5 dark:bg-white/5 px-3 py-2">
              <MapPin class="w-4 h-4" />
              {{ readName(session?.classRoom || session?.class_room || session?.room, '-') }}
            </span>
            <span class="rounded-xl bg-black/5 dark:bg-white/5 px-3 py-2">
              {{ formatTime(session?.start_time || session?.scheduled_start_time) }} - {{ formatTime(session?.end_time || session?.scheduled_end_time) }}
            </span>
            <span class="rounded-xl bg-green-500/10 px-3 py-2 text-green-500 font-bold">
              {{ statusLabel(session?.status?.name || session?.status || 'liveNow') }}
            </span>
          </div>
        </div>

        <div class="flex flex-col items-center gap-3">
          <div class="rounded-3xl bg-white p-4 shadow-lg">
            <QrcodeVue :value="qrPayload" :size="132" level="M" />
          </div>
          <p class="text-xs text-accent-muted font-bold uppercase tracking-widest">Session #{{ sessionId }}</p>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
        <div class="rounded-2xl bg-black/5 dark:bg-white/5 p-5">
          <Users class="w-5 h-5 text-blue-600 mb-3" />
          <p class="text-3xl font-black">{{ attendance.length }}</p>
          <p class="text-xs text-accent-muted uppercase font-bold">{{ t('total') }}</p>
        </div>
        <div class="rounded-2xl bg-black/5 dark:bg-white/5 p-5">
          <CheckCircle2 class="w-5 h-5 text-green-500 mb-3" />
          <p class="text-3xl font-black">{{ presentRows.length }}</p>
          <p class="text-xs text-accent-muted uppercase font-bold">{{ t('present') }}</p>
        </div>
        <div class="rounded-2xl bg-black/5 dark:bg-white/5 p-5">
          <XCircle class="w-5 h-5 text-red-500 mb-3" />
          <p class="text-3xl font-black">{{ absentRows.length }}</p>
          <p class="text-xs text-accent-muted uppercase font-bold">{{ t('absent') }}</p>
        </div>
      </div>
    </section>

    <section class="glass rounded-3xl overflow-hidden">
      <div class="p-5 border-b border-black/5 dark:border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 class="text-xl font-black">{{ t('attendanceList') }}</h3>
          <p class="text-sm text-accent-muted">{{ t('liveDiagnostics') }}</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <label class="flex items-center gap-2 rounded-xl bg-black/5 dark:bg-white/5 px-3 py-2">
            <Search class="w-4 h-4 text-accent-muted" />
            <input v-model="search" class="bg-transparent outline-none text-sm w-36" :placeholder="t('search')" />
          </label>
          <button class="inline-flex items-center gap-2 rounded-xl bg-black/5 dark:bg-white/5 px-3 py-2 text-sm font-bold" @click="refreshData(true)">
            <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': refreshing }" />
            {{ t('refresh') }}
          </button>
          <button class="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-3 py-2 text-sm font-bold text-white" @click="markManual">
            <UserCheck class="w-4 h-4" />
            {{ t('manualCheckIn') }}
          </button>
          <button class="inline-flex items-center gap-2 rounded-xl bg-black/5 dark:bg-white/5 px-3 py-2 text-sm font-bold" @click="downloadReport">
            <Download class="w-4 h-4" />
            {{ t('export') }}
          </button>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left">
          <thead class="text-[10px] uppercase tracking-widest text-accent-muted">
            <tr>
              <th class="px-5 py-4">{{ t('studentId') }}</th>
              <th class="px-5 py-4">{{ t('students') }}</th>
              <th class="px-5 py-4">{{ t('status') }}</th>
              <th class="px-5 py-4">{{ t('time') }}</th>
              <th class="px-5 py-4 text-right">{{ t('actions') }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-black/5 dark:divide-white/5">
            <tr v-for="record in filteredAttendance" :key="record.attendance_id || record.id || studentCode(record)">
              <td class="px-5 py-4 font-mono text-sm">{{ studentCode(record) }}</td>
              <td class="px-5 py-4 font-bold">{{ studentName(record) }}</td>
              <td class="px-5 py-4">
                <span class="rounded-full px-3 py-1 text-xs font-bold" :class="normalizeStatus(record.status || record.attendance_status) === 'present' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'">
                  {{ statusLabel(record.status || record.attendance_status || 'present') }}
                </span>
              </td>
              <td class="px-5 py-4 text-sm text-accent-muted">{{ formatTime(record.check_in_time || record.created_at) }}</td>
              <td class="px-5 py-4 text-right">
                <button class="p-2 rounded-lg hover:bg-red-500/10 text-red-500" @click="removeRecord(record)">
                  <Trash2 class="w-4 h-4" />
                </button>
              </td>
            </tr>
            <tr v-if="!filteredAttendance.length">
              <td colspan="5" class="px-5 py-12 text-center text-accent-muted">{{ t('noRecordsFound') }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>
