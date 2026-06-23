<script setup>
import { computed, onMounted, ref } from 'vue';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  File,
  FileImage,
  FileText,
  FolderOpen,
  Plus,
  Presentation,
  Send,
  Trash2,
  UploadCloud,
  XCircle,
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
const STATUS_META = {
  pending: { icon: Clock, className: 'text-amber-500 bg-amber-500/10 border-amber-500/20' },
  approved: { icon: CheckCircle2, className: 'text-green-500 bg-green-500/10 border-green-500/20' },
  rejected: { icon: XCircle, className: 'text-red-500 bg-red-500/10 border-red-500/20' },
};

const fileInput = ref(null);
const queue = ref([]);
const history = ref([]);
const classes = ref([]);
const isLoading = ref(true);
const isSubmitting = ref(false);
const uploadProgress = ref(0);
const error = ref('');
const isDragging = ref(false);
const justSubmitted = ref(false);

function extToType(name) {
  const ext = name.split('.').pop()?.toLowerCase() || '';
  if (ext === 'pdf') return 'pdf';
  if (['doc', 'docx'].includes(ext)) return 'doc';
  if (['ppt', 'pptx'].includes(ext)) return 'ppt';
  if (['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(ext)) return 'image';
  return 'other';
}

function formatSize(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatAge(value) {
  const date = value instanceof Date ? value : new Date(value || Date.now());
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

function statusMeta(status) {
  return STATUS_META[status] || STATUS_META.pending;
}

function normalizeDocument(item) {
  const rawStatus = item.status || item.review_status || 'pending';
  const status = String(rawStatus).toLowerCase();
  const dateValue = item.date || item.created_at || item.updated_at;
  const title = item.title || item.name || item.original_name || t('documentTitle');
  const ext = item.ext || item.extension || item.file_extension || title.split('.').pop() || 'file';

  return {
    ...item,
    id: item.id || `history-${title}-${dateValue || Date.now()}`,
    title: title.replace(/\.[^/.]+$/, ''),
    subject: item.subject || item.class_name || item.class?.name || item.course_name || '-',
    status: STATUS_META[status] ? status : 'pending',
    comment: item.comment || item.reviewer_note || item.review_note || '',
    ext,
    type: item.type || extToType(`file.${ext}`),
    size: item.size || item.file_size || '-',
    date: dateValue ? new Date(dateValue) : new Date(),
  };
}

async function fetchDocuments() {
  const response = await api.get('/teacher/documents');
  history.value = (response.data?.documents || response.data?.data || []).map(normalizeDocument);
}

async function loadData() {
  isLoading.value = true;
  error.value = '';
  try {
    const [classResponse, documentResponse] = await Promise.all([
      api.get('/teacher/classes'),
      api.get('/teacher/documents'),
    ]);
    classes.value = classResponse.data || [];
    history.value = (documentResponse.data?.documents || documentResponse.data?.data || []).map(normalizeDocument);
  } catch (err) {
    error.value = err.response?.data?.message || t('documentsFailed');
  } finally {
    isLoading.value = false;
  }
}

function addFiles(fileList) {
  const items = Array.from(fileList || []).map((file, index) => ({
    id: `queued-${Date.now()}-${index}`,
    file,
    title: file.name.replace(/\.[^/.]+$/, ''),
    class_id: classes.value.length === 1 ? String(classes.value[0].id) : '',
    type: extToType(file.name),
    ext: file.name.split('.').pop()?.toLowerCase() || 'file',
    size: formatSize(file.size),
  }));
  queue.value = [...queue.value, ...items];
}

function updateQueueItem(id, field, value) {
  queue.value = queue.value.map((item) => (item.id === id ? { ...item, [field]: value } : item));
}

function removeQueueItem(id) {
  queue.value = queue.value.filter((item) => item.id !== id);
}

async function submitDocuments() {
  if (!canSubmit.value) return;

  isSubmitting.value = true;
  uploadProgress.value = 0;
  error.value = '';

  const formData = new FormData();
  queue.value.forEach((item, index) => {
    formData.append(`documents[${index}][file]`, item.file);
    formData.append(`documents[${index}][title]`, item.title.trim());
    formData.append(`documents[${index}][class_id]`, item.class_id);
  });

  try {
    await api.post('/teacher/documents', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (event) => {
        if (event.total) uploadProgress.value = Math.round((event.loaded / event.total) * 100);
      },
    });
    queue.value = [];
    justSubmitted.value = true;
    await fetchDocuments();
    window.alert(t('documentSubmitted'));
    window.setTimeout(() => {
      justSubmitted.value = false;
    }, 3200);
  } catch (err) {
    const validation = err.response?.data?.errors;
    const firstValidation = validation ? Object.values(validation).flat()[0] : null;
    error.value = firstValidation || err.response?.data?.message || t('documentUploadFailed');
  } finally {
    isSubmitting.value = false;
    uploadProgress.value = 0;
  }
}

const counts = computed(() =>
  history.value.reduce(
    (acc, item) => {
      acc[item.status] = (acc[item.status] || 0) + 1;
      return acc;
    },
    { pending: 0, approved: 0, rejected: 0 },
  ),
);
const canSubmit = computed(
  () => !isSubmitting.value && queue.value.length > 0 && queue.value.every((item) => item.title.trim() && item.class_id),
);

onMounted(loadData);
</script>

<template>
  <div class="space-y-8 pb-10">
    <header class="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
      <div>
        <p class="text-[10px] font-bold uppercase tracking-[0.3em] text-blue-600 mb-3">
          {{ t('facultyDocumentPortal') }}
        </p>
        <h2 class="text-3xl font-bold tracking-tight">{{ t('uploadTeachingDocs') }}</h2>
        <p class="text-accent-muted max-w-2xl mt-2">{{ t('uploadTeachingDocsSub') }}</p>
      </div>
      <div class="grid grid-cols-3 gap-3">
        <div class="glass px-4 py-3 rounded-2xl min-w-[96px] text-center border border-black/5 dark:border-white/10">
          <p class="text-2xl font-black leading-none text-amber-500">{{ counts.pending }}</p>
          <p class="text-[10px] uppercase tracking-widest text-accent-muted mt-1">{{ t('pending') }}</p>
        </div>
        <div class="glass px-4 py-3 rounded-2xl min-w-[96px] text-center border border-black/5 dark:border-white/10">
          <p class="text-2xl font-black leading-none text-green-500">{{ counts.approved }}</p>
          <p class="text-[10px] uppercase tracking-widest text-accent-muted mt-1">{{ t('approved') }}</p>
        </div>
        <div class="glass px-4 py-3 rounded-2xl min-w-[96px] text-center border border-black/5 dark:border-white/10">
          <p class="text-2xl font-black leading-none text-red-500">{{ counts.rejected }}</p>
          <p class="text-[10px] uppercase tracking-widest text-accent-muted mt-1">{{ t('needsChanges') }}</p>
        </div>
      </div>
    </header>

    <section
      :class="cn('glass cursor-pointer rounded-[2rem] border-2 border-dashed p-8 md:p-12 text-center transition-all', isDragging ? 'border-blue-600 bg-blue-600/10 shadow-lg shadow-blue-600/10' : 'border-black/10 dark:border-white/10 hover:border-blue-600/50 hover:bg-blue-600/5')"
      @click="fileInput?.click()"
      @dragover.prevent="isDragging = true"
      @dragleave="isDragging = false"
      @drop.prevent="
        isDragging = false;
        addFiles($event.dataTransfer.files);
      "
    >
      <input
        ref="fileInput"
        type="file"
        multiple
        class="hidden"
        @change="
          addFiles($event.target.files);
          $event.target.value = '';
        "
      />
      <div class="w-16 h-16 rounded-2xl bg-blue-600/10 text-blue-600 flex items-center justify-center mx-auto mb-5">
        <UploadCloud class="w-8 h-8" />
      </div>
      <p class="font-bold text-lg">{{ t('dragFilesHere') }}</p>
      <p class="text-sm text-accent-muted mt-2">{{ t('docUploadHint') }}</p>
    </section>

    <div v-if="error" class="glass rounded-2xl px-5 py-4 text-red-500 flex items-center gap-3 border border-red-500/20 bg-red-500/10">
      <AlertCircle class="w-5 h-5 shrink-0" />
      <span class="font-semibold">{{ error }}</span>
    </div>

    <section v-if="queue.length > 0" class="glass rounded-[1.75rem] border border-black/5 dark:border-white/10 overflow-hidden">
      <div class="flex items-center justify-between px-5 py-4 bg-black/5 dark:bg-white/5">
        <p class="text-xs font-bold uppercase tracking-widest text-accent-muted">{{ t('readyToSubmit') }}</p>
        <p class="text-xs font-bold text-blue-600">{{ queue.length }} {{ t('files') }}</p>
      </div>

      <div class="divide-y divide-black/5 dark:divide-white/5">
        <div v-for="item in queue" :key="item.id" class="p-5 flex flex-col md:flex-row gap-4">
          <div :class="cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', typeMeta(item.type).className)">
            <component :is="typeMeta(item.type).icon" class="w-5 h-5" />
          </div>
          <div class="flex-1 grid grid-cols-1 md:grid-cols-12 gap-3 min-w-0">
            <input
              :value="item.title"
              :placeholder="t('documentTitle')"
              class="md:col-span-5 rounded-xl bg-white/80 dark:bg-noir-900/80 border border-black/10 dark:border-white/10 px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10"
              @input="updateQueueItem(item.id, 'title', $event.target.value)"
            />
            <select
              :value="item.class_id"
              class="md:col-span-4 rounded-xl bg-white/80 dark:bg-noir-900/80 border border-black/10 dark:border-white/10 px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10"
              @change="updateQueueItem(item.id, 'class_id', $event.target.value)"
            >
              <option value="">{{ t('chooseSubject') }}</option>
              <option v-for="classItem in classes" :key="classItem.id" :value="classItem.id">
                {{ classItem.name }}{{ classItem.group_name && classItem.group_name !== 'N/A' ? ` · ${classItem.group_name}` : '' }}
              </option>
            </select>
            <div class="md:col-span-2 rounded-xl bg-black/5 dark:bg-white/5 px-4 py-3 text-xs text-accent-muted flex items-center">
              {{ item.size }} · .{{ item.ext }}
            </div>
            <button
              type="button"
              :title="t('removeFile')"
              class="md:col-span-1 rounded-xl text-red-500 hover:bg-red-500/10 flex items-center justify-center transition-colors min-h-11"
              @click="removeQueueItem(item.id)"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div v-if="!canSubmit" class="px-5 py-3 bg-amber-500/10 text-amber-500 text-sm flex items-center gap-2">
        <AlertCircle class="w-4 h-4" />
        {{ t('completeEachFile') }}
      </div>

      <div class="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-black/5 dark:border-white/5">
        <button
          type="button"
          class="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-accent-muted bg-black/5 dark:bg-white/5 hover:text-blue-600 transition-colors"
          @click="fileInput?.click()"
        >
          <Plus class="w-4 h-4" />
          {{ t('addMoreFiles') }}
        </button>
        <button
          type="button"
          :disabled="!canSubmit"
          class="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold bg-blue-600 text-white shadow-lg shadow-blue-600/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          @click="submitDocuments"
        >
          <Send class="w-4 h-4" />
          {{ isSubmitting ? `${uploadProgress || 1}%` : t('submitForReview') }}
        </button>
      </div>
    </section>

    <div v-if="justSubmitted" class="glass rounded-2xl px-5 py-4 text-green-500 flex items-center gap-3 border border-green-500/20 bg-green-500/10">
      <CheckCircle2 class="w-5 h-5" />
      <span class="font-semibold">{{ t('documentSubmitted') }}</span>
    </div>

    <section class="space-y-4">
      <div class="flex items-center gap-3">
        <FolderOpen class="w-5 h-5 text-blue-600" />
        <h3 class="text-xl font-bold">{{ t('yourSubmissions') }}</h3>
      </div>

      <div v-if="isLoading" class="glass rounded-[1.75rem] border border-dashed border-black/10 dark:border-white/10 py-16 text-center text-accent-muted">
        {{ t('loading') }}
      </div>
      <div
        v-else-if="history.length === 0"
        class="glass rounded-[1.75rem] border border-dashed border-black/10 dark:border-white/10 py-16 text-center text-accent-muted"
      >
        <AlertCircle class="w-8 h-8 mx-auto mb-3 opacity-40" />
        {{ t('noSubmissionsYet') }}
      </div>
      <div v-else class="glass rounded-[1.75rem] border border-black/5 dark:border-white/10 overflow-hidden divide-y divide-black/5 dark:divide-white/5">
        <div v-for="item in history" :key="item.id" class="p-5 flex flex-col md:flex-row md:items-start gap-4">
          <div :class="cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', typeMeta(item.type).className)">
            <component :is="typeMeta(item.type).icon" class="w-5 h-5" />
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <p class="font-bold truncate">{{ item.title }}</p>
              <span class="text-[10px] font-bold uppercase tracking-widest text-accent-muted">.{{ item.ext }}</span>
            </div>
            <p class="text-sm text-accent-muted mt-1">{{ item.subject }} · {{ item.size }} · {{ formatAge(item.date) }}</p>
            <p v-if="item.comment" class="mt-3 rounded-xl bg-red-500/10 text-red-500 px-4 py-3 text-sm">
              <span class="font-bold">{{ t('reviewerNote') }}:</span> {{ item.comment }}
            </p>
          </div>
          <div :class="cn('inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold w-max', statusMeta(item.status).className)">
            <component :is="statusMeta(item.status).icon" class="w-3.5 h-3.5" />
            {{ t(item.status) }}
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
