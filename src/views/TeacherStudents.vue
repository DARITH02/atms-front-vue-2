<script setup>
import { computed, onMounted, ref } from 'vue';
import { Search, Users, Loader2 } from 'lucide-vue-next';
import api from '../lib/api';
import { useAppState } from '../stores/appState';

const { t } = useAppState();
const students = ref([]);
const loading = ref(true);
const query = ref('');

const filtered = computed(() =>
  students.value.filter((student) =>
    `${student.name || ''} ${student.code || ''} ${student.student_id || ''}`
      .toLowerCase()
      .includes(query.value.toLowerCase()),
  ),
);

onMounted(async () => {
  try {
    const res = await api.get('/teacher/students');
    students.value = res.data || [];
  } catch (err) {
    console.error('Failed to fetch students', err);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="space-y-8 pb-10">
    <header>
      <h2 class="text-3xl font-bold tracking-tight">{{ t('directory') }}</h2>
      <p class="text-accent-muted">{{ t('activeStudentsSub') }}</p>
    </header>
    <div class="glass p-4 rounded-2xl flex items-center gap-3">
      <Search class="w-5 h-5 text-accent-muted" />
      <input v-model="query" class="w-full bg-transparent outline-none" :placeholder="t('searchStudentsPlaceholder')" />
    </div>
    <div v-if="loading" class="h-[40vh] flex items-center justify-center">
      <Loader2 class="w-8 h-8 animate-spin text-blue-600" />
    </div>
    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div v-for="student in filtered" :key="student.id" class="glass p-5 rounded-2xl flex items-center justify-between">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-2xl bg-blue-600/10 flex items-center justify-center text-blue-600">
            <Users class="w-6 h-6" />
          </div>
          <div>
            <p class="font-bold">{{ student.name || t('unknown') }}</p>
            <p class="text-xs text-accent-muted font-mono">{{ student.code || student.student_id || student.id }}</p>
          </div>
        </div>
        <p class="font-black" :class="(student.attendance_percentage || 0) < 75 ? 'text-red-500' : 'text-green-500'">
          {{ Math.round(student.attendance_percentage || student.attendance || 0) }}%
        </p>
      </div>
    </div>
  </div>
</template>
