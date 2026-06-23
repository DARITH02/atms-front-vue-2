<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import {
  AlertCircle,
  BookOpen,
  Clock,
  Download,
  Eye,
  File,
  FileImage,
  FileText,
  Grid3X3,
  List,
  Loader2,
  NotebookPen,
  Presentation,
  Search,
  User,
  X,
} from 'lucide-vue-next';
import api from '../lib/api';
import { cn } from '../lib/utils';
import { useAppState } from '../stores/appState';

const { t } = useAppState();

const TYPE_META = {
  pdf: { icon: FileText, className: 'text-red-500 bg-red-500/10' },
  doc: { icon: FileText, className: 'text-blue-600 bg-blue-600/10' },
  ppt: { icon: Presentation, className: 'text-orange-500 bg-orange-500/10' },
  image: { icon: FileImage, className: 'text-green-500 bg-green-500/10' },
  other: { icon: File, className: 'text-accent-muted bg-black/5 dark:bg-white/10' },
};

const documents = ref([]);
const loading = ref(true);
const error = ref('');
const query = ref('');
const subject = ref('all');
const view = ref('grid');
const selected = ref(null);
const previewUrl = ref('');
const previewLoading = ref(false);
const previewError = ref('');
const notes = ref(readNotes());

function readNotes() {
  try {
    return JSON.parse(localStorage.getItem('student_document_notes') || '{}');
  } catch {
    return {};
  }
}

function readCollection(payload) {
  if (Array.isArray(payload?.documents)) return payload.documents;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload)) return payload;
  return [];
}

function formatAge(value) {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) return t('today');
  const days = Math.floor((Date.now() - date.getTime()) / 86400000);
  if (days <= 0) return t('today');
  if (days === 1) return t('yesterday');
  if (days < 7) return `${days} ${t('daysAgo')}`;
  return `${Math.floor(days / 7)} ${t('weeksAgo')}`;
}

function typeMeta(type) {
  return TYPE_META[type] || TYPE_META.other;
}

function closePreview() {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value);
  previewUrl.value = '';
  previewError.value = '';
  previewLoading.value = false;
  selected.value = null;
}

async function fetchDocuments() {
  loading.value = true;
  error.value = '';
  try {
    const response = await api.get('/student/documents');
    documents.value = readCollection(response.data);
  } catch (err) {
    error.value = err.response?.data?.message || t('documentsFailed');
  } finally {
    loading.value = false;
  }
}

async function openPreview(document) {
  closePreview();
  selected.value = document;
  if (!document.can_preview) return;

  previewLoading.value = true;
  try {
    const response = await api.get(`/student/documents/${document.id}/preview`, { responseType: 'blob' });
    previewUrl.value = URL.createObjectURL(response.data);
  } catch (err) {
    previewError.value = err.response?.data?.message || t('documentPreviewFailed');
  } finally {
    previewLoading.value = false;
  }
}

async function downloadDocument(document) {
  try {
    const response = await api.get(`/student/documents/${document.id}/download`, { responseType: 'blob' });
    const url = URL.createObjectURL(response.data);
    const anchor = window.document.createElement('a');
    anchor.href = url;
    anchor.download = document.original_name || `${document.title}.${document.ext}`;
    window.document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  } catch (err) {
    window.alert(err.response?.data?.message || t('documentDownloadFailed'));
  }
}

const subjects = computed(() => [...new Set(documents.value.map((item) => item.subject).filter(Boolean))].sort());
const subjectCounts = computed(() =>
  documents.value.reduce((acc, item) => {
    acc[item.subject] = (acc[item.subject] || 0) + 1;
    return acc;
  }, {}),
);
const filteredDocuments = computed(() =>
  documents.value.filter((item) => {
    if (subject.value !== 'all' && item.subject !== subject.value) return false;
    if (!query.value.trim()) return true;
    const needle = query.value.toLowerCase();
    return [item.title, item.subject, item.teacher, item.class_name, item.original_name]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(needle));
  }),
);

watch(notes, (value) => localStorage.setItem('student_document_notes', JSON.stringify(value)), { deep: true });
onMounted(fetchDocuments);
onBeforeUnmount(closePreview);
</script>

<template>
  <div class="space-y-8 pb-10">
    <header class="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
      <div>
        <p class="text-[10px] font-bold uppercase tracking-[0.3em] text-blue-600 mb-3">
          {{ t('studentDocumentPortal') }}
        </p>
        <h2 class="text-3xl font-bold tracking-tight">{{ t('classMaterials') }}</h2>
        <p class="text-accent-muted max-w-2xl mt-2">{{ t('classMaterialsSub') }}</p>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div class="glass rounded-2xl px-5 py-4 text-center">
          <p class="text-3xl font-black text-blue-600">{{ documents.length }}</p>
          <p class="text-[10px] uppercase tracking-widest text-accent-muted">{{ t('documents') }}</p>
        </div>
        <div class="glass rounded-2xl px-5 py-4 text-center">
          <p class="text-3xl font-black text-green-500">{{ subjects.length }}</p>
          <p class="text-[10px] uppercase tracking-widest text-accent-muted">{{ t('subjects') }}</p>
        </div>
      </div>
    </header>

    <section class="glass rounded-[1.75rem] border border-black/5 dark:border-white/10 p-4">
      <div class="flex flex-col lg:flex-row gap-3">
        <div
          class="flex-1 flex items-center gap-3 rounded-2xl bg-white/80 dark:bg-noir-900/80 border border-black/10 dark:border-white/10 px-4 py-3"
        >
          <Search class="w-5 h-5 text-accent-muted shrink-0" />
          <input v-model="query" :placeholder="t('searchDocuments')" class="w-full bg-transparent outline-none text-sm" />
          <button v-if="query" type="button" class="text-accent-muted hover:text-blue-600" @click="query = ''">
            <X class="w-4 h-4" />
          </button>
        </div>
        <div class="glass flex p-1 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 w-max">
          <button
            type="button"
            :title="t('gridView')"
            :class="cn('p-3 rounded-xl transition-colors', view === 'grid' ? 'bg-blue-600 text-white' : 'text-accent-muted hover:text-blue-600')"
            @click="view = 'grid'"
          >
            <Grid3X3 class="w-4 h-4" />
          </button>
          <button
            type="button"
            :title="t('listView')"
            :class="cn('p-3 rounded-xl transition-colors', view === 'list' ? 'bg-blue-600 text-white' : 'text-accent-muted hover:text-blue-600')"
            @click="view = 'list'"
          >
            <List class="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>

    <div class="flex gap-2 overflow-x-auto pb-2">
      <button
        type="button"
        :class="cn('shrink-0 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition-colors', subject === 'all' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'glass text-accent-muted hover:text-blue-600')"
        @click="subject = 'all'"
      >
        <BookOpen class="w-4 h-4" />
        {{ t('all') }}
        <span class="opacity-70">{{ documents.length }}</span>
      </button>
      <button
        v-for="item in subjects"
        :key="item"
        type="button"
        :class="cn('shrink-0 rounded-full px-4 py-2 text-sm font-bold transition-colors', subject === item ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'glass text-accent-muted hover:text-blue-600')"
        @click="subject = item"
      >
        {{ item }} <span class="opacity-70">{{ subjectCounts[item] || 0 }}</span>
      </button>
    </div>

    <div v-if="loading" class="h-[45vh] flex flex-col items-center justify-center gap-4 text-accent-muted">
      <Loader2 class="w-10 h-10 animate-spin text-blue-600" />
      <p class="animate-pulse">{{ t('loadingDocuments') }}</p>
    </div>
    <div v-else-if="error" class="glass rounded-[1.75rem] p-10 text-center text-red-500 border border-red-500/20">
      <AlertCircle class="w-10 h-10 mx-auto mb-3" />
      <p class="font-semibold">{{ error }}</p>
    </div>
    <div
      v-else-if="filteredDocuments.length === 0"
      class="glass rounded-[1.75rem] p-14 text-center text-accent-muted border border-dashed border-black/10 dark:border-white/10"
    >
      <AlertCircle class="w-10 h-10 mx-auto mb-3 opacity-40" />
      <p>{{ t('noDocumentsFound') }}</p>
    </div>
    <div v-else-if="view === 'grid'" class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
      <button
        v-for="document in filteredDocuments"
        :key="document.id"
        type="button"
        class="glass p-5 rounded-[1.75rem] text-left border border-black/5 dark:border-white/10 relative overflow-hidden group min-h-[220px] transition-transform hover:-translate-y-1"
        @click="openPreview(document)"
      >
        <div class="absolute top-0 right-0 w-28 h-28 bg-blue-600/5 blur-3xl -mr-10 -mt-10 group-hover:bg-blue-600/10 transition-colors" />
        <div class="flex items-start justify-between gap-4 relative z-10">
          <div :class="cn('w-11 h-11 rounded-2xl flex items-center justify-center shrink-0', typeMeta(document.type).className)">
            <component :is="typeMeta(document.type).icon" class="w-5 h-5" />
          </div>
          <span class="rounded-full bg-blue-600/10 text-blue-600 px-3 py-1 text-[10px] font-bold uppercase tracking-widest">
            .{{ document.ext }}
          </span>
        </div>
        <div class="relative z-10 mt-5">
          <p class="text-xs font-bold uppercase tracking-widest text-blue-600 mb-2">{{ document.subject }}</p>
          <h3 class="text-lg font-black leading-tight line-clamp-2">{{ document.title }}</h3>
          <p class="text-sm text-accent-muted mt-3 line-clamp-1">{{ document.teacher }}</p>
        </div>
        <div class="relative z-10 mt-6 flex items-center justify-between text-xs text-accent-muted">
          <span>{{ document.size }}</span>
          <span>{{ formatAge(document.date) }}</span>
        </div>
      </button>
    </div>
    <div v-else class="glass rounded-[1.75rem] border border-black/5 dark:border-white/10 divide-y divide-black/5 dark:divide-white/5 overflow-hidden">
      <button
        v-for="document in filteredDocuments"
        :key="document.id"
        type="button"
        class="w-full p-5 flex flex-col md:flex-row md:items-center gap-4 text-left hover:bg-blue-600/5 transition-colors"
        @click="openPreview(document)"
      >
        <div :class="cn('w-11 h-11 rounded-2xl flex items-center justify-center shrink-0', typeMeta(document.type).className)">
          <component :is="typeMeta(document.type).icon" class="w-5 h-5" />
        </div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 min-w-0">
            <p class="font-bold truncate">{{ document.title }}</p>
            <span class="text-[10px] font-bold uppercase tracking-widest text-accent-muted">.{{ document.ext }}</span>
          </div>
          <p class="text-sm text-accent-muted mt-1 truncate">
            {{ document.teacher }} · {{ document.size }} · {{ formatAge(document.date) }}
          </p>
        </div>
        <span class="w-max rounded-full bg-blue-600/10 text-blue-600 px-3 py-1 text-xs font-bold">
          {{ document.subject }}
        </span>
      </button>
    </div>

    <Teleport to="body">
      <div
        v-if="selected"
        class="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm p-4 md:p-8 flex items-center justify-center"
        @click="closePreview"
      >
        <div
          class="glass w-full max-w-6xl max-h-[90vh] overflow-hidden rounded-[2rem] border border-white/10 bg-noir-950"
          @click.stop
        >
          <div class="p-4 md:p-5 border-b border-black/5 dark:border-white/10 flex items-center justify-between gap-4">
            <div class="flex items-center gap-3 min-w-0">
              <div :class="cn('w-11 h-11 rounded-2xl flex items-center justify-center shrink-0', typeMeta(selected.type).className)">
                <component :is="typeMeta(selected.type).icon" class="w-5 h-5" />
              </div>
              <div class="min-w-0">
                <h3 class="font-black truncate">{{ selected.title }}</h3>
                <p class="text-xs text-accent-muted truncate">{{ selected.subject }} · {{ selected.size }}</p>
              </div>
            </div>
            <button type="button" class="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10" @click="closePreview">
              <X class="w-5 h-5" />
            </button>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 max-h-[calc(90vh-82px)] overflow-y-auto">
            <div class="lg:col-span-8 min-h-[420px] bg-black/5 dark:bg-white/[0.03]">
              <div v-if="previewLoading" class="h-full min-h-[420px] flex items-center justify-center text-accent-muted">
                <Loader2 class="w-8 h-8 animate-spin text-blue-600" />
              </div>
              <div v-else-if="previewError" class="h-full min-h-[420px] flex flex-col items-center justify-center text-red-500 gap-3 p-8 text-center">
                <AlertCircle class="w-10 h-10" />
                <p>{{ previewError }}</p>
              </div>
              <div v-else-if="selected.can_preview && previewUrl && selected.type === 'image'" class="min-h-[420px] flex items-center justify-center p-6">
                <img :src="previewUrl" :alt="selected.title" class="max-h-[70vh] max-w-full rounded-2xl object-contain" />
              </div>
              <iframe
                v-else-if="selected.can_preview && previewUrl"
                :title="selected.title"
                :src="previewUrl"
                class="w-full h-[70vh] min-h-[520px]"
              />
              <div v-else class="h-full min-h-[420px] flex flex-col items-center justify-center text-center p-8">
                <div :class="cn('w-16 h-16 rounded-2xl flex items-center justify-center shrink-0', typeMeta(selected.type).className)">
                  <component :is="typeMeta(selected.type).icon" class="w-8 h-8" />
                </div>
                <h4 class="font-black mt-5">{{ t('previewUnavailable') }}</h4>
                <p class="text-sm text-accent-muted mt-2 max-w-sm">{{ t('previewUnavailableSub') }}</p>
              </div>
            </div>

            <aside class="lg:col-span-4 p-5 md:p-6 space-y-6 border-t lg:border-t-0 lg:border-l border-black/5 dark:border-white/10">
              <div>
                <p class="text-[10px] font-bold uppercase tracking-[0.25em] text-blue-600 mb-2">{{ selected.subject }}</p>
                <h2 class="text-2xl font-black leading-tight">{{ selected.title }}</h2>
              </div>

              <div class="space-y-3">
                <div class="flex items-center gap-3 text-sm">
                  <User class="w-4 h-4 text-blue-600 shrink-0" />
                  <span class="text-accent-muted w-16 shrink-0">{{ t('teacher') }}</span>
                  <span class="font-semibold truncate">{{ selected.teacher }}</span>
                </div>
                <div class="flex items-center gap-3 text-sm">
                  <FileText class="w-4 h-4 text-blue-600 shrink-0" />
                  <span class="text-accent-muted w-16 shrink-0">{{ t('file') }}</span>
                  <span class="font-semibold truncate">{{ selected.size }} · .{{ selected.ext }}</span>
                </div>
                <div class="flex items-center gap-3 text-sm">
                  <Clock class="w-4 h-4 text-blue-600 shrink-0" />
                  <span class="text-accent-muted w-16 shrink-0">{{ t('posted') }}</span>
                  <span class="font-semibold truncate">{{ formatAge(selected.date) }}</span>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  class="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 text-white px-4 py-3 text-sm font-bold shadow-lg shadow-blue-600/20"
                  @click="openPreview(selected)"
                >
                  <Eye class="w-4 h-4" />
                  {{ t('read') }}
                </button>
                <button
                  type="button"
                  class="inline-flex items-center justify-center gap-2 rounded-xl bg-black/5 dark:bg-white/10 text-accent px-4 py-3 text-sm font-bold hover:text-blue-600 transition-colors"
                  @click="downloadDocument(selected)"
                >
                  <Download class="w-4 h-4" />
                  {{ t('download') }}
                </button>
              </div>

              <label class="block space-y-3">
                <span class="flex items-center gap-2 text-sm font-bold">
                  <NotebookPen class="w-4 h-4 text-blue-600" />
                  {{ t('myNotes') }}
                </span>
                <textarea
                  v-model="notes[selected.id]"
                  :placeholder="t('notePlaceholder')"
                  class="w-full min-h-40 rounded-2xl bg-white/80 dark:bg-noir-900/80 border border-black/10 dark:border-white/10 px-4 py-3 text-sm outline-none resize-y focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10"
                />
              </label>
            </aside>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
