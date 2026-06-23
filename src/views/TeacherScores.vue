<script setup>
import { ref } from 'vue';
import { useRoute } from 'vue-router';
import { Save } from 'lucide-vue-next';
import api from '../lib/api';
import { useAppState } from '../stores/appState';

const route = useRoute();
const { t, triggerAlert } = useAppState();
const form = ref({ attendance: 0, midterm: 0, assignment: 0, final: 0 });
const saving = ref(false);

async function save() {
  saving.value = true;
  try {
    await api.post(`/teacher/classes/${route.params.classId}/scores`, form.value);
    triggerAlert('scoreSuccess');
  } catch (err) {
    triggerAlert('actionFailed');
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <div class="max-w-2xl space-y-8">
    <header>
      <h2 class="text-3xl font-bold tracking-tight">{{ t('scoring') }}</h2>
      <p class="text-accent-muted">{{ t('selectAssignment') }} #{{ route.params.classId }}</p>
    </header>
    <form class="glass p-8 rounded-3xl space-y-5" @submit.prevent="save">
      <label v-for="field in [
        ['attendance', t('attendanceScore')],
        ['midterm', t('midtermScore')],
        ['assignment', t('assignmentScore')],
        ['final', t('finalScore')],
      ]" :key="field[0]" class="block space-y-2">
        <span class="text-xs uppercase tracking-widest text-accent-muted font-bold">{{ field[1] }}</span>
        <input v-model.number="form[field[0]]" type="number" min="0" max="100" class="w-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-600" />
      </label>
      <button class="w-full bg-blue-600 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 disabled:opacity-50" :disabled="saving">
        <Save class="w-5 h-5" />
        {{ t('saveScore') }}
      </button>
    </form>
  </div>
</template>
