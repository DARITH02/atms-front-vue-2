<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { Activity, AlertTriangle, BookOpen, Calendar, ChevronRight, Clock, Loader2, QrCode, RefreshCcw, TrendingUp, Users } from 'lucide-vue-next';
import api from '../lib/api';
import { useAppState } from '../stores/appState';

const router = useRouter();
const { t } = useAppState();
const loading = ref(true);
const data = reactive({
  summary: { cohortDensity: 0, riskIndex: 0, velocity: '0%' },
  sessions: [],
  riskStudents: [],
  attendanceTrends: [],
  performance: [],
});

const chartBars = computed(() => data.attendanceTrends.length ? data.attendanceTrends : [
  { name: 'Mon', value: 85 },
  { name: 'Tue', value: 90 },
  { name: 'Wed', value: 88 },
  { name: 'Thu', value: 92 },
  { name: 'Fri', value: 89 },
]);

function statusName(session) {
  return typeof session.status === 'object' ? session.status?.name : session.status;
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

async function fetchData() {
  loading.value = true;
  try {
    const [summaryRes, sessionsRes, studentsRes] = await Promise.all([
      api.get('/teacher/summary'),
      api.get('/teacher/sessions'),
      api.get('/teacher/students'),
    ]);
    const s = summaryRes.data || {};
    data.summary = {
      cohortDensity: s.total_students || 0,
      riskIndex: s.total_classes || 0,
      velocity: `${s.attendance_rate || 0}%`,
    };
    data.sessions = sessionsRes.data || [];
    data.riskStudents = (studentsRes.data || [])
      .filter((student) => (student.attendance_percentage || 0) < 75)
      .slice(0, 4);
    data.attendanceTrends = s.trends || [];
    data.performance = s.performance || [];
  } catch (err) {
    console.error('Dashboard fetch error', err);
  } finally {
    loading.value = false;
  }
}

onMounted(fetchData);
</script>

<template>
  <div v-if="loading" class="h-[60vh] flex flex-col items-center justify-center gap-4 text-accent-muted">
    <Loader2 class="w-10 h-10 animate-spin text-blue-600" />
    <p class="animate-pulse">{{ t('gatheringIntelligence') }}</p>
  </div>
  <div v-else class="space-y-8 pb-10">
    <header class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h2 class="text-3xl font-bold tracking-tight">{{ t('intelligenceDashboard') }}</h2>
        <p class="text-accent-muted">{{ t('dashboardSub') }}</p>
      </div>
      <div class="flex items-center gap-3">
        <button class="glass p-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10" @click="fetchData">
          <RefreshCcw class="w-4 h-4 text-accent-muted" />
        </button>
        <div class="glass px-4 py-2 rounded-xl flex items-center gap-2">
          <div class="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span class="text-xs font-medium uppercase tracking-wider">{{ t('systemLive') }}</span>
        </div>
      </div>
    </header>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div v-for="metric in [
        { title: t('cohortDensity'), value: data.summary.cohortDensity, sub: t('activeStudentsSub'), icon: Users },
        { title: t('riskIndex'), value: data.summary.riskIndex, sub: t('interventionSub'), icon: AlertTriangle },
        { title: t('engagementVelocity'), value: data.summary.velocity, sub: t('avgParticipationSub'), icon: TrendingUp },
      ]" :key="metric.title" class="glass p-6 rounded-3xl relative overflow-hidden group border border-white/5">
        <component :is="metric.icon" class="absolute top-4 right-4 w-16 h-16 opacity-5" />
        <p class="text-sm text-accent-muted font-medium mb-2">{{ metric.title }}</p>
        <h3 class="text-4xl font-bold tracking-tight">{{ metric.value }}</h3>
        <p class="text-xs text-accent-muted mt-2">{{ metric.sub }}</p>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div class="lg:col-span-2 space-y-8">
        <section class="space-y-6">
          <div class="flex items-center justify-between">
            <h3 class="text-xl font-semibold flex items-center gap-2">
              <Activity class="w-5 h-5 text-accent-muted" /> {{ t('activeSessions') }}
            </h3>
            <button class="text-sm text-accent-muted hover:text-blue-600" @click="router.push('/sessions')">
              {{ t('viewAllArchive') }}
            </button>
          </div>
          <div class="space-y-4">
            <button
              v-for="session in data.sessions.slice(0, 5)"
              :key="session.id"
              class="w-full text-left glass glass-hover p-5 rounded-2xl flex items-center justify-between group cursor-pointer"
              @click="router.push(`/sessions/${session.id}`)"
            >
              <div class="flex items-center gap-4">
                <div class="w-12 h-12 rounded-xl flex items-center justify-center" :class="statusName(session) === 'Active' ? 'bg-blue-600 text-white' : 'bg-blue-600/10 text-accent-muted'">
                  <QrCode v-if="statusName(session) === 'Active'" class="w-6 h-6" />
                  <Calendar v-else class="w-6 h-6" />
                </div>
                <div>
                  <h4 class="font-semibold group-hover:text-blue-600">{{ subjectName(session) }}</h4>
                  <div class="flex items-center gap-3 mt-1">
                    <span class="text-xs text-accent-muted flex items-center gap-1">
                      <Clock class="w-3 h-3" /> {{ session.start_time || session.time }}
                    </span>
                    <span class="text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-500">
                      {{ statusLabel(statusName(session)) }}
                    </span>
                  </div>
                </div>
              </div>
              <ChevronRight class="w-5 h-5 text-accent-muted" />
            </button>
            <div v-if="data.sessions.length === 0" class="glass p-10 rounded-2xl text-center text-accent-muted italic text-sm">
              {{ t('noData') }}
            </div>
          </div>
        </section>

        <section class="space-y-6">
          <h3 class="text-xl font-semibold flex items-center gap-2">
            <AlertTriangle class="w-5 h-5 text-red-500" /> {{ t('riskIntelligence') }}
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div v-for="student in data.riskStudents" :key="student.id" class="glass p-4 rounded-2xl flex items-center justify-between">
              <div>
                <p class="text-sm font-medium">{{ student.name }}</p>
                <p class="text-[10px] text-accent-muted font-mono">{{ student.code || student.student_id || student.id }}</p>
              </div>
              <p class="text-sm font-bold text-red-500">{{ Math.round(student.attendance_percentage || student.attendance || 0) }}%</p>
            </div>
            <div v-if="data.riskStudents.length === 0" class="md:col-span-2 glass p-6 rounded-2xl text-center text-accent-muted text-sm border border-green-500/20">
              {{ t('excellent') }}
            </div>
          </div>
        </section>
      </div>

      <aside class="space-y-6">
        <h3 class="text-xl font-semibold">{{ t('weeklyTrends') }}</h3>
        <div class="glass p-6 rounded-3xl h-[240px] flex items-end gap-3">
          <div v-for="bar in chartBars" :key="bar.name" class="flex-1 flex flex-col items-center gap-2">
            <div class="w-full bg-blue-600 rounded-t-lg min-h-2" :style="{ height: `${bar.value * 1.7}px` }" />
            <span class="text-[10px] text-accent-muted">{{ bar.name }}</span>
          </div>
        </div>
        <h3 class="text-xl font-semibold">{{ t('quickActions') }}</h3>
        <div class="glass p-6 rounded-3xl grid grid-cols-2 gap-3">
          <button class="glass glass-hover p-4 rounded-2xl text-center group" @click="router.push('/students')">
            <Users class="w-5 h-5 mx-auto mb-2 text-accent-muted" />
            <span class="text-xs">{{ t('directory') }}</span>
          </button>
          <button class="glass glass-hover p-4 rounded-2xl text-center group" @click="router.push('/sessions')">
            <BookOpen class="w-5 h-5 mx-auto mb-2 text-accent-muted" />
            <span class="text-xs">{{ t('sessions') }}</span>
          </button>
        </div>
      </aside>
    </div>
  </div>
</template>
