<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { AlertCircle, ArrowRight, GraduationCap, Loader2, UserCircle } from 'lucide-vue-next';
import { useAppState } from '../stores/appState';

const router = useRouter();
const { branding, demoAccounts, login, t, triggerAlert } = useAppState();
const email = ref('');
const password = ref('');
const role = ref(null);
const loading = ref(false);
const error = ref('');

async function handleSubmit() {
  loading.value = true;
  error.value = '';

  const payload = {
    email: email.value.trim(),
    role: role.value,
    password: role.value === 'student' ? password.value.trim() : password.value,
  };
  if (role.value === 'student') payload.student_code = password.value.trim();

  const res = await login(payload);
  if (!res.success) {
    error.value = res.message;
    triggerAlert('loginFailed');
  } else {
    triggerAlert('loginSuccess');
    router.push(role.value === 'student' ? '/portal' : '/dashboard');
  }
  loading.value = false;
}

async function useDemo(demoRole) {
  role.value = demoRole;
  email.value = demoAccounts[demoRole].email;
  password.value = demoAccounts[demoRole].password;
  loading.value = true;
  error.value = '';

  const res = await login({
    email: demoAccounts[demoRole].email,
    password: demoAccounts[demoRole].password,
    student_code: demoRole === 'student' ? demoAccounts[demoRole].password : undefined,
    role: demoRole,
  });

  if (!res.success) {
    error.value = res.message;
    triggerAlert('loginFailed');
  } else {
    triggerAlert('loginSuccess');
    router.push(demoRole === 'student' ? '/portal' : '/dashboard');
  }
  loading.value = false;
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center p-6 bg-noir-950 relative overflow-hidden text-accent">
    <div class="noise-overlay" />
    <div class="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/5 blur-[120px] rounded-full" />
    <div class="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/5 blur-[120px] rounded-full" />

    <div v-if="!role" class="w-full max-w-md glass p-8 md:p-10 rounded-3xl relative z-10">
      <div class="text-center mb-10">
        <div
          class="w-20 h-20 bg-white dark:bg-white/10 rounded-3xl flex items-center justify-center mx-auto mb-2 shadow-2xl border border-black/5 dark:border-white/10 overflow-hidden"
        >
          <img v-if="branding.logo" :src="branding.logo" :alt="t('universityLogoAlt')" class="w-full h-full object-contain p-3" />
          <GraduationCap v-else class="w-10 h-10 text-blue-600" />
        </div>
        <h1 class="text-blue-700 font-black tracking-tight mb-2 uppercase text-4xl">
          {{ branding.university || t('academicEcosystem') }}
        </h1>
        <p class="text-accent-muted text-sm font-medium">{{ t('selectPortal') }}</p>
      </div>

      <div class="space-y-4">
        <button
          class="w-full group glass glass-hover p-6 rounded-2xl flex items-center justify-between transition-all border border-black/5 dark:border-white/5"
          @click="role = 'teacher'"
        >
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-blue-600/10 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <UserCircle class="w-6 h-6" />
            </div>
            <div class="text-left">
              <h3 class="font-semibold">{{ t('loginAsTeacher') }}</h3>
              <p class="text-xs text-accent-muted">{{ t('facultyAdminAccess') }}</p>
            </div>
          </div>
          <ArrowRight class="w-5 h-5 text-accent-muted group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
        </button>

        <button
          class="w-full group glass glass-hover p-6 rounded-2xl flex items-center justify-between transition-all border border-black/5 dark:border-white/5"
          @click="role = 'student'"
        >
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-blue-600/10 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <GraduationCap class="w-6 h-6" />
            </div>
            <div class="text-left">
              <h3 class="font-semibold">{{ t('loginAsStudent') }}</h3>
              <p class="text-xs text-accent-muted">{{ t('studentParentPortal') }}</p>
            </div>
          </div>
          <ArrowRight class="w-5 h-5 text-accent-muted group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
        </button>
      </div>

      <div class="mt-8 rounded-2xl bg-blue-600/10 border border-blue-600/15 p-4">
        <p class="text-xs font-black uppercase tracking-[0.2em] text-blue-600">{{ t('demoAccess') }}</p>
        <p class="mt-1 text-xs text-accent-muted">{{ t('demoCredentialsHint') }}</p>
        <div class="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            class="rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-700 transition-colors"
            @click="useDemo('teacher')"
          >
            {{ t('useDemoTeacher') }}
          </button>
          <button
            class="rounded-xl bg-black/5 dark:bg-white/10 px-4 py-3 text-sm font-bold hover:bg-black/10 dark:hover:bg-white/15 transition-colors"
            @click="useDemo('student')"
          >
            {{ t('useDemoStudent') }}
          </button>
        </div>
      </div>
      <p class="text-xs text-center mt-8">{{ t('copyright') }} <span class="font-bold">HRU</span> | 2026 @Darith</p>
    </div>

    <div v-else class="w-full max-w-md glass p-8 md:p-10 rounded-3xl relative z-10">
      <button class="text-xs text-accent-muted hover:text-blue-600 mb-6 flex items-center gap-1" @click="role = null">
        &larr; {{ t('backToSelection') }}
      </button>
      <div class="mb-8">
        <h1 class="text-2xl font-bold tracking-tight mb-2">{{ t('welcomeBack') }}</h1>
        <p class="text-accent-muted italic">
          {{ t('loginAs') }} <span class="capitalize text-blue-600 font-bold">{{ role }}</span>
        </p>
      </div>

      <form class="space-y-5" @submit.prevent="handleSubmit">
        <div class="rounded-2xl bg-blue-600/10 border border-blue-600/15 p-4 text-xs">
          <p class="font-black uppercase tracking-[0.2em] text-blue-600">{{ t('demoAccess') }}</p>
          <div class="mt-2 space-y-1 text-accent-muted">
            <p>
              <span class="font-bold text-accent">{{ t('demoTeacherAccount') }}:</span>
              {{ demoAccounts.teacher.email }} / {{ demoAccounts.teacher.password }}
            </p>
            <p>
              <span class="font-bold text-accent">{{ t('demoStudentAccount') }}:</span>
              {{ demoAccounts.student.email }} / {{ demoAccounts.student.password }}
            </p>
          </div>
        </div>
        <div class="space-y-2">
          <label class="text-xs font-bold uppercase tracking-widest text-accent-muted">{{ t('emailIdentity') }} / Phone</label>
          <input v-model="email" type="text" required class="w-full bg-black/5 dark:bg-white/5 border border-black/10 rounded-xl px-4 py-3 focus:border-blue-600 focus:outline-none" :placeholder="t('emailOrPhonePlaceholder')" />
        </div>
        <div class="space-y-2">
          <label class="text-xs font-bold uppercase tracking-widest text-accent-muted">
            {{ role === 'student' ? t('studentCodeLabel') : t('securityKey') }}
          </label>
          <input v-model="password" :type="role === 'student' ? 'text' : 'password'" required class="w-full bg-black/5 dark:bg-white/5 border border-black/10 rounded-xl px-4 py-3 focus:border-blue-600 focus:outline-none" :placeholder="role === 'student' ? t('studentCodePlaceholder') : t('passwordPlaceholder')" />
        </div>
        <div v-if="error" class="flex items-center gap-2 text-red-500 bg-red-500/10 p-3 rounded-lg text-sm border border-red-500/20">
          <AlertCircle class="w-4 h-4 shrink-0" />
          {{ error }}
        </div>
        <button type="submit" :disabled="loading" class="w-full bg-blue-600 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-blue-700 disabled:opacity-50">
          <Loader2 v-if="loading" class="w-5 h-5 animate-spin" />
          <span v-else>{{ t('authorizeConnectivity') }}</span>
        </button>
      </form>
    </div>
  </div>
</template>
