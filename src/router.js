import { createRouter, createWebHistory } from 'vue-router';
import { appState } from './stores/appState';
import Login from './views/Login.vue';
import TeacherDashboard from './views/TeacherDashboard.vue';
import TeacherSessions from './views/TeacherSessions.vue';
import TeacherStudents from './views/TeacherStudents.vue';
import TeacherScores from './views/TeacherScores.vue';
import TeacherAttendance from './views/TeacherAttendance.vue';
import TeacherPaymentReport from './views/TeacherPaymentReport.vue';
import LiveSessionMonitor from './views/LiveSessionMonitor.vue';
import StudentPortal from './views/StudentPortal.vue';
import StudentHistory from './views/StudentHistory.vue';
import StudentCheckIn from './views/StudentCheckIn.vue';
import LocationTracker from './views/LocationTracker.vue';
import DocumentsPortal from './views/DocumentsPortal.vue';

const routes = [
  { path: '/', redirect: () => (appState.user?.role === 'student' ? '/portal' : '/dashboard') },
  { path: '/login', component: Login, meta: { public: true } },
  { path: '/dashboard', component: TeacherDashboard, meta: { role: 'teacher' } },
  { path: '/sessions', component: TeacherSessions, meta: { role: 'teacher' } },
  { path: '/sessions/:id', component: LiveSessionMonitor, meta: { role: 'teacher' } },
  { path: '/students', component: TeacherStudents, meta: { role: 'teacher' } },
  { path: '/scores/:classId', component: TeacherScores, meta: { role: 'teacher' } },
  { path: '/attendance', component: TeacherAttendance, meta: { role: 'teacher' } },
  { path: '/payments', component: TeacherPaymentReport, meta: { role: 'teacher' } },
  { path: '/documents', component: DocumentsPortal },
  { path: '/portal', component: StudentPortal, meta: { role: 'student' } },
  { path: '/history', component: StudentHistory, meta: { role: 'student' } },
  { path: '/checkin', component: StudentCheckIn, meta: { public: true } },
  { path: '/checkin/:mode', component: StudentCheckIn, meta: { public: true } },
  { path: '/checkin/confirm/:sessionId/:token', component: StudentCheckIn, meta: { public: true } },
  { path: '/location', component: LocationTracker, meta: { public: true } },
  { path: '/:pathMatch(.*)*', redirect: '/' },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to) => {
  if (appState.loading || to.meta.public) return true;
  if (!appState.user) return '/login';
  if (to.meta.role && appState.user.role !== to.meta.role) {
    return appState.user.role === 'student' ? '/portal' : '/dashboard';
  }
  return true;
});

export default router;
