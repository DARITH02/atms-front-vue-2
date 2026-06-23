<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ArrowLeft, Camera, CheckCircle2, Loader2, User, XCircle } from 'lucide-vue-next';
import api from '../lib/api';
import { buildLocationPayload } from '../lib/location';
import { useAppState } from '../stores/appState';

const route = useRoute();
const router = useRouter();
const { branding, t, triggerAlert } = useAppState();
const mode = computed(() => route.params.mode || 'choice');
const token = computed(() => route.params.token || route.query.token);
const sessionId = computed(() => route.params.sessionId || route.query.session);

const studentCode = ref('');
const manualSessionId = ref('');
const sessionInfo = ref(null);
const loadingSession = ref(false);
const submitting = ref(false);
const capturingLocation = ref(false);
const result = ref(null);

onMounted(async () => {
  if (mode.value === 'confirm' && (!token.value || !sessionId.value)) {
    router.push('/checkin');
    return;
  }
  if (mode.value === 'confirm') {
    loadingSession.value = true;
    try {
      const res = await api.get(`/student/scan/${sessionId.value}`);
      sessionInfo.value = res.data?.data || res.data || {};
    } catch (err) {
      sessionInfo.value = {};
    } finally {
      loadingSession.value = false;
    }
  }
});

function resolveQrText() {
  const raw = window.prompt(t('pasteQrPrompt'));
  if (!raw) return;
  const qrText = raw.trim();
  try {
    if (qrText.startsWith('checkin:')) {
      const parts = qrText.split(':');
      router.push(`/checkin/confirm/${parts[1]}/${encodeURIComponent(parts.slice(2).join(':'))}`);
      return;
    }
    if (qrText.startsWith('http')) {
      const url = new URL(qrText);
      const pathParts = url.pathname.split('/');
      const qToken = url.searchParams.get('token');
      const qSession = url.searchParams.get('session');
      if (pathParts.includes('confirm')) {
        const index = pathParts.indexOf('confirm');
        router.push(`/checkin/confirm/${pathParts[index + 1]}/${encodeURIComponent(pathParts.slice(index + 2).join('/'))}`);
      } else if (qToken && qSession) {
        router.push(`/checkin/confirm/${qSession}/${encodeURIComponent(qToken)}`);
      }
    }
  } catch (err) {
    triggerAlert('attendanceFailed');
  }
}

async function verify(payloadBase) {
  submitting.value = true;
  const perform = async (locationData = {}) => {
    try {
      const res = await api.post('/student/verify', { ...payloadBase, ...locationData });
      result.value = { success: true, message: res.data?.message || t('attendanceMarked') };
      triggerAlert('attendanceMarked');
    } catch (err) {
      result.value = { success: false, message: err.response?.data?.message || t('attendanceFailed') };
      triggerAlert('attendanceFailed');
    } finally {
      submitting.value = false;
      capturingLocation.value = false;
    }
  };

  if (!navigator.geolocation) {
    if (branding.value.requireLocation !== false) {
      result.value = { success: false, message: t('enableGpsAdvice') };
      submitting.value = false;
      return;
    }
    await perform();
    return;
  }

  capturingLocation.value = true;
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const locationPayload = buildLocationPayload(
        {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        },
        branding.value,
      );
      if (branding.value.requireLocation !== false && !locationPayload.isInsideCampus) {
        result.value = { success: false, message: t('outsideCampusWarning') };
        submitting.value = false;
        capturingLocation.value = false;
        return;
      }
      perform(locationPayload);
    },
    () => {
      if (branding.value.requireLocation !== false) {
        result.value = { success: false, message: `${t('restrictedAccess')}: ${t('enableGpsAdvice')}` };
        submitting.value = false;
        capturingLocation.value = false;
      } else {
        perform();
      }
    },
    { enableHighAccuracy: true, timeout: 8000 },
  );
}

function submitConfirm() {
  if (!studentCode.value.trim()) return;
  verify({
    qr_token: token.value,
    session_id: Number.parseInt(sessionId.value, 10),
    student_code: studentCode.value.trim(),
  });
}

function submitManual() {
  verify({
    session_id: Number.parseInt(manualSessionId.value, 10),
    student_code: studentCode.value.trim(),
  });
}
</script>

<template>
  <div v-if="result" class="min-h-[60vh] flex flex-col items-center justify-center gap-8 p-6 max-w-md mx-auto text-center">
    <div class="w-32 h-32 rounded-4xl flex items-center justify-center shadow-2xl border" :class="result.success ? 'bg-green-500/10 border-green-500/20' : 'bg-red-500/10 border-red-500/20'">
      <CheckCircle2 v-if="result.success" class="w-16 h-16 text-green-500" />
      <XCircle v-else class="w-16 h-16 text-red-500" />
    </div>
    <div>
      <h3 class="text-3xl font-black mb-3" :class="result.success ? 'text-green-500' : 'text-red-500'">
        {{ result.success ? t('thankYou') : t('attendanceFailed') }}
      </h3>
      <p class="text-accent-muted font-medium">{{ result.success ? t('attendanceSuccess') : result.message }}</p>
    </div>
    <button class="w-full bg-blue-600 text-white py-4 rounded-2xl text-sm font-black" @click="router.push('/checkin')">
      {{ result.success ? t('exit') : t('tryAgain') }}
    </button>
  </div>

  <div v-else-if="mode === 'scan'" class="space-y-6 max-w-md mx-auto text-left">
    <div class="flex items-center gap-3">
      <button class="text-accent-muted hover:text-blue-600" @click="router.push('/checkin')">
        <ArrowLeft class="w-5 h-5" />
      </button>
      <div>
        <h2 class="text-2xl font-bold tracking-tight">{{ t('scanAttendance') }}</h2>
        <p class="text-accent-muted text-sm">{{ t('scanAdvice') }}</p>
      </div>
    </div>
    <div class="glass p-8 rounded-4xl flex flex-col items-center gap-6 border border-black/5 dark:border-white/10 shadow-2xl">
      <div class="w-full aspect-square max-w-xs relative rounded-3xl overflow-hidden border-2 border-black/10 dark:border-white/20 flex items-center justify-center bg-black/5 dark:bg-white/5">
        <Camera class="w-24 h-24 text-blue-600" />
      </div>
      <button class="w-full bg-blue-600 text-white py-4 rounded-2xl font-black" @click="resolveQrText">
        {{ t('pasteQrPayload') }}
      </button>
    </div>
  </div>

  <div v-else-if="mode === 'confirm'" class="space-y-6 max-w-md mx-auto text-left">
    <div class="flex items-center gap-3">
      <button class="text-accent-muted hover:text-blue-600" @click="router.push('/checkin/scan')">
        <ArrowLeft class="w-5 h-5" />
      </button>
      <div>
        <h2 class="text-2xl font-bold tracking-tight">{{ t('confirmAttendance') }}</h2>
        <p class="text-accent-muted text-sm">{{ t('studentIdSub') }}</p>
      </div>
    </div>
    <div v-if="loadingSession" class="h-48 flex items-center justify-center">
      <Loader2 class="w-8 h-8 animate-spin text-blue-600" />
    </div>
    <form v-else class="glass p-8 rounded-4xl space-y-6" @submit.prevent="submitConfirm">
      <p class="text-sm text-accent-muted">{{ sessionInfo?.subject_name || sessionInfo?.subject?.name || `${t('activeSession')} #${sessionId}` }}</p>
      <input v-model="studentCode" type="text" required autofocus class="w-full bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-2xl py-5 px-6 text-xl focus:outline-none focus:border-blue-600 font-mono tracking-[0.2em] text-center font-black" :placeholder="t('studentIdPlaceholder')" @input="studentCode = studentCode.toUpperCase()" />
      <button type="submit" :disabled="submitting" class="w-full bg-blue-600 text-white font-black py-5 rounded-2xl disabled:opacity-40 flex items-center justify-center gap-3">
        <Loader2 v-if="submitting" class="w-6 h-6 animate-spin" />
        {{ submitting ? (capturingLocation ? t('locating') : t('verifying')) : t('verifyCheckIn') }}
      </button>
    </form>
  </div>

  <div v-else-if="mode === 'manual'" class="space-y-8 max-w-md mx-auto text-left">
    <div class="flex items-center gap-4">
      <button class="text-accent-muted hover:text-blue-600 p-2 glass rounded-xl" @click="router.push('/checkin')">
        <ArrowLeft class="w-5 h-5" />
      </button>
      <div>
        <h2 class="text-3xl font-black tracking-tight">{{ t('manualEntry') }}</h2>
        <p class="text-accent-muted font-medium">{{ t('sessionIdSub') }}</p>
      </div>
    </div>
    <form class="glass p-8 rounded-4xl space-y-6" @submit.prevent="submitManual">
      <input v-model="studentCode" type="text" required class="w-full bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-2xl py-4 px-5 text-lg focus:outline-none focus:border-blue-600 font-mono font-bold" :placeholder="t('studentIdPlaceholder')" @input="studentCode = studentCode.toUpperCase()" />
      <input v-model="manualSessionId" type="number" required class="w-full bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-2xl py-4 px-5 text-lg focus:outline-none focus:border-blue-600 font-mono font-bold" :placeholder="t('sessionId')" />
      <button type="submit" :disabled="submitting" class="w-full bg-blue-600 text-white font-black py-5 rounded-2xl disabled:opacity-40 flex items-center justify-center gap-3">
        <Loader2 v-if="submitting" class="w-6 h-6 animate-spin" />
        {{ submitting ? (capturingLocation ? t('locating') : t('verifying')) : t('verifyCheckIn') }}
      </button>
    </form>
  </div>

  <div v-else class="space-y-8 mx-auto text-left">
    <h2 class="text-3xl font-black tracking-tight">{{ t('checkIn') }}</h2>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
      <button class="glass glass-hover p-10 rounded-4xl flex flex-col items-center gap-6 group" @click="router.push('/checkin/scan')">
        <div class="w-20 h-20 rounded-3xl bg-blue-600 text-white flex items-center justify-center">
          <Camera class="w-10 h-10" />
        </div>
        <p class="font-black text-xl">{{ t('scanAttendance') }}</p>
      </button>
      <button class="glass glass-hover p-10 rounded-4xl flex flex-col items-center gap-6 group" @click="router.push('/checkin/manual')">
        <div class="w-20 h-20 rounded-3xl bg-black/5 dark:bg-white/5 text-accent-muted flex items-center justify-center">
          <User class="w-10 h-10" />
        </div>
        <p class="font-black text-xl">{{ t('manualEntry') }}</p>
      </button>
    </div>
  </div>
</template>
