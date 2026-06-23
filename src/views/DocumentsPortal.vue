<script setup>
import { computed } from 'vue';
import TeacherDocumentUpload from './TeacherDocumentUpload.vue';
import StudentDocuments from './StudentDocuments.vue';
import { useAppState } from '../stores/appState';

const { state } = useAppState();
const activeComponent = computed(() =>
  state.user?.role === 'teacher' ? TeacherDocumentUpload : StudentDocuments,
);
</script>

<template>
  <component :is="activeComponent" />
</template>
