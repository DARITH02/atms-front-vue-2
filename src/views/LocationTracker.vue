<script setup>
import { ref } from 'vue';
import { AlertCircle, CheckCircle, Loader2, Map, MapPin, Navigation } from 'lucide-vue-next';
import api from '../lib/api';
import { buildLocationPayload, getCampusSettings } from '../lib/location';
import { useAppState } from '../stores/appState';

const { branding, t } = useAppState();
const status = ref('idle');
const locationData = ref(null);
const error = ref('');
const timestamp = ref('');

const campus = () => getCampusSettings(branding.value);
const formatDistance = (meters) => (meters > 1000 ? `${(meters / 1000).toFixed(2)} km` : `${Math.round(meters)} m`);

function trackLocation() {
  if (!navigator.geolocation) {
    error.value = `${t('actionFailed')}: Geolocation not supported`;
    status.value = 'error';
    return;
  }
  status.value = 'loading';
  error.value = '';
  locationData.value = null;
  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const data = buildLocationPayload(
        {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        },
        branding.value,
      );
      locationData.value = data;
      timestamp.value = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      if (!data.isInsideCampus) {
        error.value = t('outsideCampusWarning');
        status.value = 'error';
        return;
      }
      try {
        const res = await api.post('/location/record', data);
        status.value = res.data.status ? 'success' : 'error';
        if (!res.data.status) error.value = res.data.message || t('actionFailed');
      } catch (err) {
        error.value = err.response?.data?.message || t('actionFailed');
        status.value = 'error';
      }
    },
    () => {
      error.value = t('restrictedAccess');
      status.value = 'error';
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
  );
}
</script>

<template>
  <div class="w-full min-h-[calc(100vh-120px)] flex flex-col lg:flex-row gap-6">
    <div class="flex-1">
      <div class="glass rounded-3xl p-8 border border-white/5 shadow-2xl relative overflow-hidden h-full flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between mb-8">
            <div class="bg-blue-600/10 p-3 rounded-2xl border border-blue-500/20">
              <Navigation class="w-8 h-8 text-blue-500" />
            </div>
            <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-blue-600/10 text-blue-600 uppercase">
              {{ status === 'loading' ? t('locating') : status === 'success' ? t('verified') : t('ready') }}
            </span>
          </div>
          <h1 class="text-4xl font-black mb-4 tracking-tighter uppercase leading-none">
            {{ t('attendanceVerification') }}
          </h1>
          <p class="text-accent-muted text-lg font-medium leading-relaxed max-w-md mb-12">
            {{ t('campusBoundaryVerif') }}
          </p>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <button class="rounded-2xl p-6 border-2 border-blue-600/20 bg-blue-600 text-white font-black uppercase tracking-widest flex items-center justify-center gap-3" :disabled="status === 'loading'" @click="trackLocation">
              <Loader2 v-if="status === 'loading'" class="w-6 h-6 animate-spin" />
              <Navigation v-else class="w-6 h-6" />
              {{ t('verifyLocation') }}
            </button>
            <a :href="`https://www.google.com/maps?q=${campus().lat},${campus().lng}`" target="_blank" rel="noopener noreferrer" class="bg-blue-600/10 hover:bg-blue-600/20 border-2 border-blue-600/20 rounded-2xl p-6 flex items-center justify-center gap-3">
              <Map class="w-6 h-6 text-blue-500" />
              <span class="font-black uppercase tracking-widest text-sm text-blue-500">{{ t('viewCampusMap') }}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
    <aside class="w-full lg:w-96">
      <div class="glass rounded-3xl p-6 border border-white/5 h-full">
        <h3 class="text-xs font-black uppercase tracking-[0.2em] text-accent-muted mb-6">{{ t('liveIntelligence') }}</h3>
        <div v-if="locationData" class="space-y-4">
          <div class="p-5 bg-white/5 rounded-2xl border border-white/5 space-y-4">
            <div class="flex justify-between text-xs uppercase font-black">
              <span>{{ t('distance') }}</span>
              <span>{{ formatDistance(locationData.distance) }}</span>
            </div>
            <div class="flex justify-between text-xs uppercase font-black">
              <span>{{ t('precision') }}</span>
              <span>{{ Math.round(locationData.accuracy) }}m</span>
            </div>
            <div class="flex justify-between text-xs uppercase font-black">
              <span>{{ t('uplinkTime') }}</span>
              <span>{{ timestamp }}</span>
            </div>
          </div>
        </div>
        <div v-else class="h-48 flex flex-col items-center justify-center text-center opacity-30 border-2 border-dashed border-white/10 rounded-3xl">
          <MapPin class="w-12 h-12 mb-3" />
          <p class="text-[10px] font-black uppercase tracking-widest">{{ t('waitingForUplink') }}</p>
        </div>
        <div v-if="status === 'success' && !error" class="mt-8 flex items-center gap-2 text-green-500 bg-green-500/10 p-4 rounded-xl">
          <CheckCircle class="w-5 h-5" /> {{ t('verifiedOnCampus') }}
        </div>
        <div v-if="error" class="mt-8 flex items-center gap-2 text-red-500 bg-red-500/10 p-4 rounded-xl">
          <AlertCircle class="w-5 h-5" /> {{ error }}
        </div>
      </div>
    </aside>
  </div>
</template>
