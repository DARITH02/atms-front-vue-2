<script setup>
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  BookOpen,
  CalendarCheck,
  DollarSign,
  FileUp,
  History,
  Languages,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Navigation,
  QrCode,
  Sun,
  Users,
  X,
} from 'lucide-vue-next';
import { useAppState } from '../stores/appState';

const router = useRouter();
const route = useRoute();
const { branding, lang, logout, state, t, theme, toggleLang, toggleTheme, triggerAlert } =
  useAppState();
const isMobileMenuOpen = ref(false);

const isPublicStandalone = computed(
  () =>
    !state.user &&
    (route.path.startsWith('/checkin') || route.path === '/location' || route.path === '/login'),
);
const homePath = computed(() => (state.user?.role === 'student' ? '/portal' : '/dashboard'));
const menuItems = computed(() =>
  state.user?.role === 'teacher'
    ? [
        { id: 'dashboard', path: '/dashboard', label: t('dashboard'), icon: LayoutDashboard },
        { id: 'sessions', path: '/sessions', label: t('sessions'), icon: BookOpen },
        { id: 'students', path: '/students', label: t('students'), icon: Users },
        { id: 'attendance', path: '/attendance', label: t('myAttendance'), icon: CalendarCheck },
        { id: 'payments', path: '/payments', label: t('paymentReport'), icon: DollarSign },
        { id: 'documents', path: '/documents', label: t('documents'), icon: FileUp },
        { id: 'location', path: '/location', label: t('location'), icon: Navigation },
      ]
    : [
        { id: 'portal', path: '/portal', label: t('dashboard'), icon: LayoutDashboard },
        { id: 'checkin', path: '/checkin', label: t('checkIn'), icon: QrCode },
        { id: 'documents', path: '/documents', label: t('documents'), icon: FileUp },
        { id: 'history', path: '/history', label: t('history'), icon: History },
        { id: 'location', path: '/location', label: t('location'), icon: Navigation },
      ],
);

function go(path) {
  router.push(path);
  isMobileMenuOpen.value = false;
}

async function handleLogout() {
  await logout();
  triggerAlert('logoutSuccess');
  router.push('/login');
}
</script>

<template>
  <div
    v-if="isPublicStandalone"
    class="min-h-screen relative overflow-x-hidden transition-colors duration-500 bg-noir-950 text-accent"
  >
    <div class="noise-overlay" />
    <div
      class="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-white/5 blur-[120px] rounded-full pointer-events-none"
    />
    <div
      class="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-white/5 blur-[120px] rounded-full pointer-events-none"
    />
    <div class="relative z-10 flex flex-col justify-center min-h-screen p-4 md:p-8">
      <slot />
    </div>
  </div>

  <div v-else class="min-h-screen flex flex-col md:flex-row transition-colors duration-500 bg-noir-950 text-accent">
    <div class="noise-overlay" />

    <header class="md:hidden glass sticky top-0 z-40 p-4 flex items-center justify-between">
      <button class="flex items-center gap-3 active:scale-95 transition-transform" @click="go(homePath)">
        <div
          class="bg-blue-600/10 p-1.5 rounded-xl border border-blue-600/10 flex items-center justify-center shrink-0"
        >
          <img :src="branding.logo" :alt="t('logoAlt')" class="w-8 h-8 object-contain drop-shadow-sm" />
        </div>
        <span class="font-bold tracking-tight">{{ branding.systemName }}</span>
      </button>
      <button
        class="p-2 hover:bg-white/5 rounded-lg transition-colors"
        @click="isMobileMenuOpen = !isMobileMenuOpen"
      >
        <X v-if="isMobileMenuOpen" class="w-6 h-6" />
        <Menu v-else class="w-6 h-6" />
      </button>
    </header>

    <aside
      class="fixed inset-y-0 left-0 z-50 w-64 glass border-r border-white/5 transform transition-transform duration-300 md:sticky md:top-0 md:h-screen md:translate-x-0 shrink-0"
      :class="isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'"
    >
      <div class="p-6 flex flex-col h-full overflow-y-auto">
        <button
          class="hidden md:flex items-center gap-4 mb-12 group cursor-pointer text-left w-full hover:opacity-90 transition-all"
          @click="go(homePath)"
        >
          <div
            class="bg-linear-to-br from-blue-600/20 to-blue-600/5 p-3 rounded-2xl border border-blue-500/20 flex items-center justify-center shrink-0"
          >
            <img :src="branding.logo" :alt="t('logoAlt')" class="w-11 h-11 object-contain drop-shadow-sm" />
          </div>
          <div>
            <p
              class="text-xl font-black text-blue-600 dark:text-blue-500 uppercase tracking-tighter leading-none mb-1"
            >
              {{ branding.university || t('academicOS') }}
            </p>
            <p class="text-[8px] text-accent-muted font-bold uppercase tracking-[0.2em]">
              {{ branding.systemName }}
            </p>
          </div>
        </button>

        <nav class="flex-1 space-y-2">
          <button
            v-for="item in menuItems"
            :key="item.id"
            class="w-full flex cursor-pointer items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group"
            :class="
              route.path === item.path
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                : 'hover:bg-blue-600/5 text-accent-muted hover:text-blue-600 dark:hover:text-blue-400'
            "
            @click="go(item.path)"
          >
            <component :is="item.icon" class="w-5 h-5" />
            <span class="font-medium">{{ item.label }}</span>
          </button>
        </nav>

        <div class="pt-6 border-t border-black/5 dark:border-white/5 space-y-2">
          <button
            class="w-full flex cursor-pointer items-center gap-3 px-4 py-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-accent-muted transition-colors"
            @click="toggleLang"
          >
            <Languages class="w-4 h-4" />
            <span class="text-sm">{{ lang === 'en' ? 'Khmer' : 'English' }}</span>
          </button>
          <button
            class="w-full flex cursor-pointer items-center gap-3 px-4 py-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-accent-muted transition-colors"
            @click="toggleTheme"
          >
            <Sun v-if="theme === 'dark'" class="w-4 h-4" />
            <Moon v-else class="w-4 h-4" />
            <span class="text-sm">{{ theme === 'dark' ? t('lightMode') : t('darkMode') }}</span>
          </button>
          <button
            class="w-full flex cursor-pointer items-center gap-3 px-4 py-2 rounded-xl hover:bg-red-500/10 text-red-500 transition-colors mt-4"
            @click="handleLogout"
          >
            <LogOut class="w-4 h-4" />
            <span class="text-sm">{{ t('logout') }}</span>
          </button>
        </div>
      </div>
    </aside>

    <main class="flex-1 p-4 md:p-10 overflow-y-auto relative">
      <div class="max-w-6xl mx-auto">
        <slot />
      </div>
    </main>
  </div>
</template>
