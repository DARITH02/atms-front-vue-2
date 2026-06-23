import { computed, reactive, watch } from 'vue';
import api from '../lib/api';
import { DEFAULT_CAMPUS_LOCATION } from '../lib/location';

const en = {
  dashboard: 'Dashboard',
  sessions: 'Sessions',
  students: 'Students',
  history: 'History',
  active: 'Active',
  scheduled: 'Scheduled',
  completed: 'Completed',
  all: 'All',
  attendance: 'Attendance Rate',
  riskIndex: 'Classes',
  cohortDensity: 'Students',
  logout: 'Sign Out',
  loginAsTeacher: 'Faculty Portal',
  loginAsStudent: 'Student Portal',
  studentId: 'Student Identifier',
  checkIn: 'Confirm Presence',
  present: 'Present',
  absent: 'Absent',
  late: 'Late Arrival',
  academicMastery: 'Learning Progress',
  meanPresence: 'Average Attendance',
  scanAttendance: 'Check-in Portal',
  manualEntry: 'Manual Entry',
  location: 'Location Tracker',
  welcomeBack: 'Welcome back',
  lightMode: 'Light Mode',
  darkMode: 'Dark Mode',
  academicOS: 'Academic OS',
  intelligenceDashboard: 'Analytics Dashboard',
  dashboardSub: 'Real-time cohort insights and session monitoring',
  gatheringIntelligence: 'Retrieving academic intelligence...',
  activeSessions: 'Active Sessions',
  viewAllArchive: 'View All Archive',
  riskIntelligence: 'Risk Intelligence',
  noData: 'No recent data detected in the database',
  presentCount: 'present',
  activeStudentsSub: 'Active students in your track',
  interventionSub: 'Classes in your schedule',
  engagementVelocity: 'Engagement Velocity',
  avgParticipationSub: 'Average session participation',
  systemLive: 'System Live',
  weeklyTrends: 'Weekly Trends',
  subjectPerformance: 'Subject Performance',
  quickActions: 'Quick Actions',
  directory: 'Student Directory',
  excellent: 'Excellent. No students fall below the attendance threshold.',
  na: 'N/A',
  unknown: 'Unknown',
  academicEcosystem: 'Academic Ecosystem',
  selectPortal: 'Select your portal to continue',
  facultyAdminAccess: 'Faculty and admin access',
  studentParentPortal: 'Student and parent portal',
  backToSelection: 'Back to selection',
  loginAs: 'Login as',
  emailIdentity: 'Email Identity',
  securityKey: 'Security Key',
  authorizeConnectivity: 'Authorize Connectivity',
  loginSuccess: 'Successfully logged in.',
  loginFailed: 'Login failed. Please check your credentials.',
  logoutSuccess: 'Successfully logged out.',
  actionFailed: 'Action failed. Please try again.',
  attendanceMarked: 'Attendance marked successfully.',
  attendanceFailed: 'Failed to mark attendance.',
  verifyCheckIn: 'Verify and Check In',
  scanAdvice: "Point camera at the teacher's screen",
  confirmAttendance: 'Confirm Attendance',
  studentIdSub: 'Provide your ID to confirm presence',
  studentIdPlaceholder: 'Your student ID code',
  sessionId: 'Session ID',
  sessionIdSub: 'Ask your teacher for the session ID',
  activeSession: 'Active Session',
  verifying: 'Verifying...',
  locating: 'Locating...',
  thankYou: 'Thank You',
  attendanceSuccess: 'Your attendance has been recorded successfully.',
  exit: 'Exit',
  tryAgain: 'Try Again',
  scanAgain: 'Scan Again',
  safeToClose: 'You can close this browser now.',
  processComplete: 'Process Complete',
  cameraCheckIn: 'Camera check-in',
  typeStudentCode: 'Type student code',
  remaining: 'sessions remaining',
  attendanceLedger: 'Attendance Ledger',
  historyAnalyticsSub: 'Comprehensive history and analytics',
  noRecordsFound: 'No records found',
  outsideCampusWarning: 'Attendance is only permitted within the campus radius.',
  restrictedAccess: 'Restricted Access',
  enableGpsAdvice: 'Please enable GPS and grant location access to complete your check-in.',
  attendanceVerification: 'Attendance Verification',
  campusBoundaryVerif: 'Your location will be verified against the HRU campus boundary.',
  verifyLocation: 'Verify Current Location',
  viewCampusMap: 'View Campus Map',
  liveIntelligence: 'Live Intelligence',
  verifiedOnCampus: 'Verified on campus',
  outsideCampus: 'Outside campus',
  distance: 'Distance',
  precision: 'Precision',
  uplinkTime: 'Uplink Time',
  ready: 'Ready',
  verified: 'Verified',
  scoring: 'Grading Terminal',
  selectAssignment: 'Select Subject/Semester',
  attendanceScore: 'Attendance',
  midtermScore: 'Midterm',
  assignmentScore: 'Assignment',
  finalScore: 'Final Exam',
  saveScore: 'Save Results',
  liveMonitor: 'Live Monitor',
  attendanceList: 'Attendance Roster',
  liveDiagnostics: 'Live Diagnostics',
  liveNow: 'Live Now',
  myAttendance: 'My Attendance',
  paymentReport: 'Payment Report',
  attendanceSummarySub: 'Track attendance totals, payable sessions, and estimated school payment',
  paymentRate: 'Rate / Session',
  completedSessionsHelp: 'Sessions counted for payment',
  attendanceCountColumn: 'Attendance Count',
  noPaymentRows: 'No sessions found for this payment range.',
  teacherAttendanceSub: 'Mark and track your daily attendance record',
  attendanceRate: 'Attendance Rate',
  attendanceComplete: 'Attendance Complete',
  markAttendancePerSession: 'Mark attendance per session',
  sessionAttendanceMarked: 'Session attendance marked',
  attendanceDataFailed: 'Failed to load teacher attendance data.',
  checkOut: 'Check Out',
  checkInNow: 'Check In',
  manualCheckIn: 'Manual Check In',
  downloadReport: 'Download Report',
  export: 'Export',
  search: 'Search',
  refresh: 'Refresh',
  total: 'Total',
  estimatedPay: 'Estimated Pay',
  from: 'From',
  to: 'To',
  status: 'Status',
  date: 'Date',
  subject: 'Subject',
  classRoom: 'Class',
  time: 'Time',
  actions: 'Actions',
  generalRequest: 'General request',
  reason: 'Reason',
  reasonRequired: 'Please enter a reason.',
  removeAttendanceConfirm: 'Remove this attendance record?',
  currencyUsd: 'USD',
  absence: 'Absence',
  correction: 'Correction',
  logoAlt: 'Logo',
  universityLogoAlt: 'University Logo',
  emailOrPhonePlaceholder: 'name@university.edu or Phone',
  studentCodeLabel: 'Student Code',
  studentCodePlaceholder: 'STD-XXXXX',
  passwordPlaceholder: 'Password',
  copyright: 'Copyright',
  pasteQrPayload: 'Paste QR Payload',
  pasteQrPrompt: 'Paste QR text or check-in URL',
  waitingForUplink: 'Waiting for uplink...',
  searchStudentsPlaceholder: 'Search students...',
  updateSessionStatusFailed: 'Failed to update session status',
  roleMismatch: 'This account is registered as',
  notAsRole: 'not as',
  demoAccess: 'Demo access',
  useDemoTeacher: 'Use demo teacher',
  useDemoStudent: 'Use demo student',
  demoTeacherAccount: 'Teacher demo',
  demoStudentAccount: 'Student demo',
  demoCredentialsHint: 'Use these demo accounts to preview the interface without backend credentials.',
  documents: 'Documents',
  subjects: 'Subjects',
  today: 'Today',
  yesterday: 'Yesterday',
  daysAgo: 'd ago',
  weeksAgo: 'w ago',
  studentDocumentPortal: 'Student Document Portal',
  classMaterials: 'Class Materials',
  classMaterialsSub: 'Browse, preview, download, and annotate learning resources shared by your teachers.',
  searchDocuments: 'Search documents...',
  gridView: 'Grid view',
  listView: 'List view',
  loadingDocuments: 'Loading documents...',
  documentsFailed: 'Failed to load documents.',
  documentPreviewFailed: 'Failed to load preview.',
  documentDownloadFailed: 'Failed to download document.',
  documentUploadFailed: 'Document upload failed.',
  noDocumentsFound: 'No documents found',
  previewUnavailable: 'Preview unavailable',
  previewUnavailableSub: 'This file type cannot be previewed here. Download the file to view it.',
  teacher: 'Teacher',
  file: 'File',
  posted: 'Posted',
  read: 'Read',
  download: 'Download',
  myNotes: 'My Notes',
  notePlaceholder: 'Write a private note for this material...',
  facultyDocumentPortal: 'Faculty Document Portal',
  uploadTeachingDocs: 'Upload Teaching Documents',
  uploadTeachingDocsSub: 'Submit class materials for review and keep track of approval status.',
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
  needsChanges: 'Needs Changes',
  dragFilesHere: 'Drop files here or click to upload',
  docUploadHint: 'PDF, Word, PowerPoint, images, and other class materials are supported.',
  readyToSubmit: 'Ready to submit',
  files: 'files',
  documentTitle: 'Document title',
  chooseSubject: 'Choose class',
  removeFile: 'Remove file',
  completeEachFile: 'Add a title and class for every file before submitting.',
  addMoreFiles: 'Add more files',
  submitForReview: 'Submit for Review',
  documentSubmitted: 'Document submitted for review.',
  yourSubmissions: 'Your Submissions',
  loading: 'Loading...',
  noSubmissionsYet: 'No submissions yet',
  reviewerNote: 'Reviewer note',
};

const kh = {
  dashboard: 'ផ្ទាំងគ្រប់គ្រង',
  sessions: 'វគ្គសិក្សា',
  students: 'និស្សិត',
  history: 'ប្រវត្តិ',
  active: 'កំពុងដំណើរការ',
  scheduled: 'បានកំណត់ពេល',
  completed: 'បានបញ្ចប់',
  all: 'ទាំងអស់',
  attendance: 'អត្រាវត្តមាន',
  riskIndex: 'ថ្នាក់សិក្សា',
  cohortDensity: 'និស្សិត',
  logout: 'ចាកចេញពីប្រព័ន្ធ',
  loginAsTeacher: 'ច្រកចូលសាស្ត្រាចារ្យ',
  loginAsStudent: 'ច្រកចូលនិស្សិត',
  studentId: 'អត្តសញ្ញាណនិស្សិត',
  checkIn: 'បញ្ជាក់វត្តមាន',
  present: 'មានវត្តមាន',
  absent: 'អវត្តមាន',
  late: 'មកយឺត',
  academicMastery: 'វឌ្ឍនភាពសិក្សា',
  meanPresence: 'មធ្យមភាគវត្តមាន',
  scanAttendance: 'ច្រកចុះវត្តមាន',
  manualEntry: 'បញ្ចូលដោយដៃ',
  location: 'តាមដានទីតាំង',
  welcomeBack: 'សូមស្វាគមន៍ការត្រឡប់មកវិញ',
  lightMode: 'របៀបភ្លឺ',
  darkMode: 'របៀបងងឹត',
  academicOS: 'ប្រព័ន្ធសិក្សា',
  intelligenceDashboard: 'ផ្ទាំងវិភាគទិន្នន័យ',
  dashboardSub: 'ព័ត៌មានស្ថិតិនិស្សិត និងការតាមដានវគ្គសិក្សាបច្ចុប្បន្ន',
  gatheringIntelligence: 'កំពុងទាញយកទិន្នន័យសិក្សា...',
  activeSessions: 'វគ្គកំពុងដំណើរការ',
  viewAllArchive: 'មើលបណ្ណសារទាំងអស់',
  riskIntelligence: 'ការវិភាគហានិភ័យ',
  noData: 'មិនមានទិន្នន័យថ្មីក្នុងប្រព័ន្ធទេ',
  presentCount: 'មានវត្តមាន',
  activeStudentsSub: 'និស្សិតសកម្មក្នុងក្រុមសិក្សារបស់អ្នក',
  interventionSub: 'ថ្នាក់សិក្សាក្នុងកាលវិភាគរបស់អ្នក',
  engagementVelocity: 'ល្បឿនចូលរួម',
  avgParticipationSub: 'មធ្យមភាគការចូលរួមវគ្គសិក្សា',
  systemLive: 'ប្រព័ន្ធកំពុងដំណើរការ',
  weeklyTrends: 'និន្នាការប្រចាំសប្តាហ៍',
  subjectPerformance: 'លទ្ធផលតាមមុខវិជ្ជា',
  quickActions: 'សកម្មភាពរហ័ស',
  directory: 'បញ្ជីនិស្សិត',
  excellent: 'ល្អណាស់។ មិនមាននិស្សិតណាធ្លាក់ក្រោមកម្រិតវត្តមានដែលបានកំណត់ទេ។',
  na: 'មិនមាន',
  unknown: 'មិនស្គាល់',
  academicEcosystem: 'ប្រព័ន្ធគ្រប់គ្រងសិក្សា',
  selectPortal: 'សូមជ្រើសរើសច្រកចូលដើម្បីបន្ត',
  facultyAdminAccess: 'សិទ្ធិចូលប្រើសម្រាប់សាស្ត្រាចារ្យ និងរដ្ឋបាល',
  studentParentPortal: 'ច្រកចូលសម្រាប់និស្សិត និងអាណាព្យាបាល',
  backToSelection: 'ត្រឡប់ទៅការជ្រើសរើស',
  loginAs: 'ចូលប្រើជា',
  emailIdentity: 'អត្តសញ្ញាណអ៊ីមែល',
  securityKey: 'ពាក្យសម្ងាត់សុវត្ថិភាព',
  authorizeConnectivity: 'អនុញ្ញាតឱ្យចូលប្រើ',
  loginSuccess: 'បានចូលប្រព័ន្ធដោយជោគជ័យ។',
  loginFailed: 'ចូលប្រព័ន្ធមិនបានសម្រេច។ សូមពិនិត្យព័ត៌មានសម្គាល់របស់អ្នក។',
  logoutSuccess: 'បានចាកចេញពីប្រព័ន្ធដោយជោគជ័យ។',
  actionFailed: 'ប្រតិបត្តិការមិនបានសម្រេច។ សូមព្យាយាមម្តងទៀត។',
  attendanceMarked: 'បានកត់ត្រាវត្តមានដោយជោគជ័យ។',
  attendanceFailed: 'មិនអាចកត់ត្រាវត្តមានបានទេ។',
  verifyCheckIn: 'ផ្ទៀងផ្ទាត់ និងចុះវត្តមាន',
  scanAdvice: 'សូមតម្រង់កាមេរ៉ាទៅកាន់អេក្រង់របស់សាស្ត្រាចារ្យ',
  confirmAttendance: 'បញ្ជាក់វត្តមាន',
  studentIdSub: 'សូមបញ្ចូលលេខសម្គាល់និស្សិតដើម្បីបញ្ជាក់វត្តមាន',
  studentIdPlaceholder: 'លេខសម្គាល់និស្សិតរបស់អ្នក',
  sessionId: 'លេខសម្គាល់វគ្គ',
  sessionIdSub: 'សូមសួរសាស្ត្រាចារ្យអំពីលេខសម្គាល់វគ្គ',
  activeSession: 'វគ្គកំពុងដំណើរការ',
  verifying: 'កំពុងផ្ទៀងផ្ទាត់...',
  locating: 'កំពុងកំណត់ទីតាំង...',
  thankYou: 'សូមអរគុណ',
  attendanceSuccess: 'វត្តមានរបស់អ្នកត្រូវបានកត់ត្រាដោយជោគជ័យ។',
  exit: 'ចាកចេញ',
  tryAgain: 'ព្យាយាមម្តងទៀត',
  scanAgain: 'ស្កេនម្តងទៀត',
  safeToClose: 'អ្នកអាចបិទកម្មវិធីរុករកនេះបានហើយ។',
  processComplete: 'ដំណើរការបានបញ្ចប់',
  cameraCheckIn: 'ចុះវត្តមានតាមកាមេរ៉ា',
  typeStudentCode: 'បញ្ចូលលេខកូដនិស្សិត',
  remaining: 'វគ្គនៅសល់',
  attendanceLedger: 'កំណត់ត្រាវត្តមាន',
  historyAnalyticsSub: 'ប្រវត្តិ និងការវិភាគទិន្នន័យពេញលេញ',
  noRecordsFound: 'រកមិនឃើញកំណត់ត្រា',
  outsideCampusWarning: 'ការចុះវត្តមានអនុញ្ញាតតែក្នុងរង្វង់ទីតាំងសាកលវិទ្យាល័យប៉ុណ្ណោះ។',
  restrictedAccess: 'សិទ្ធិចូលប្រើត្រូវបានកម្រិត',
  enableGpsAdvice: 'សូមបើក GPS និងអនុញ្ញាតការចូលប្រើទីតាំង ដើម្បីបញ្ចប់ការចុះវត្តមាន។',
  attendanceVerification: 'ការផ្ទៀងផ្ទាត់វត្តមាន',
  campusBoundaryVerif: 'ទីតាំងរបស់អ្នកនឹងត្រូវបានផ្ទៀងផ្ទាត់ជាមួយព្រំដែនសាកលវិទ្យាល័យ HRU។',
  verifyLocation: 'ផ្ទៀងផ្ទាត់ទីតាំងបច្ចុប្បន្ន',
  viewCampusMap: 'មើលផែនទីសាកលវិទ្យាល័យ',
  liveIntelligence: 'ព័ត៌មានបច្ចុប្បន្ន',
  verifiedOnCampus: 'បានផ្ទៀងផ្ទាត់ថាស្ថិតក្នុងបរិវេណសាកលវិទ្យាល័យ',
  outsideCampus: 'នៅក្រៅបរិវេណសាកលវិទ្យាល័យ',
  distance: 'ចម្ងាយ',
  precision: 'ភាពត្រឹមត្រូវ',
  uplinkTime: 'ពេលវេលាបញ្ជូនទិន្នន័យ',
  ready: 'រួចរាល់',
  verified: 'បានផ្ទៀងផ្ទាត់',
  scoring: 'ប្រព័ន្ធបញ្ចូលពិន្ទុ',
  selectAssignment: 'ជ្រើសរើសមុខវិជ្ជា/ឆមាស',
  attendanceScore: 'ពិន្ទុវត្តមាន',
  midtermScore: 'ពិន្ទុប្រឡងពាក់កណ្តាលឆមាស',
  assignmentScore: 'ពិន្ទុកិច្ចការ',
  finalScore: 'ពិន្ទុប្រឡងបញ្ចប់',
  saveScore: 'រក្សាទុកលទ្ធផល',
  liveMonitor: 'ការតាមដានផ្ទាល់',
  attendanceList: 'បញ្ជីវត្តមាន',
  liveDiagnostics: 'ព័ត៌មានតាមដានបច្ចុប្បន្ន',
  liveNow: 'កំពុងដំណើរការ',
  myAttendance: 'វត្តមានរបស់ខ្ញុំ',
  paymentReport: 'របាយការណ៍ទូទាត់',
  attendanceSummarySub: 'តាមដានចំនួនវត្តមាន វគ្គដែលអាចទូទាត់ និងការប៉ាន់ស្មានប្រាក់បង់របស់សាលា',
  paymentRate: 'តម្លៃក្នុងមួយវគ្គ',
  completedSessionsHelp: 'វគ្គដែលត្រូវបានរាប់សម្រាប់ការទូទាត់',
  attendanceCountColumn: 'ចំនួនវត្តមាន',
  noPaymentRows: 'រកមិនឃើញវគ្គសម្រាប់ចន្លោះពេលទូទាត់នេះទេ។',
  teacherAttendanceSub: 'កត់ត្រា និងតាមដានវត្តមានប្រចាំថ្ងៃរបស់អ្នក',
  attendanceRate: 'អត្រាវត្តមាន',
  attendanceComplete: 'វត្តមានបានបញ្ចប់',
  markAttendancePerSession: 'កត់ត្រាវត្តមានតាមវគ្គ',
  sessionAttendanceMarked: 'បានកត់ត្រាវត្តមានវគ្គ',
  attendanceDataFailed: 'មិនអាចផ្ទុកទិន្នន័យវត្តមានសាស្ត្រាចារ្យបានទេ។',
  checkOut: 'ចេញពីវគ្គ',
  checkInNow: 'ចូលវគ្គ',
  manualCheckIn: 'ចុះវត្តមានដោយដៃ',
  downloadReport: 'ទាញយករបាយការណ៍',
  export: 'នាំចេញ',
  search: 'ស្វែងរក',
  refresh: 'ធ្វើបច្ចុប្បន្នភាព',
  total: 'សរុប',
  estimatedPay: 'ប្រាក់ប៉ាន់ស្មាន',
  from: 'ចាប់ពី',
  to: 'ដល់',
  status: 'ស្ថានភាព',
  date: 'កាលបរិច្ឆេទ',
  subject: 'មុខវិជ្ជា',
  classRoom: 'ថ្នាក់',
  time: 'ពេលវេលា',
  actions: 'សកម្មភាព',
  generalRequest: 'សំណើទូទៅ',
  reason: 'មូលហេតុ',
  reasonRequired: 'សូមបញ្ចូលមូលហេតុ។',
  removeAttendanceConfirm: 'តើអ្នកចង់លុបកំណត់ត្រាវត្តមាននេះឬ?',
  currencyUsd: 'ដុល្លារ​អាមេរិក',
  absence: 'អវត្តមាន',
  correction: 'ការកែតម្រូវ',
  logoAlt: 'និមិត្តសញ្ញា',
  universityLogoAlt: 'និមិត្តសញ្ញាសាកលវិទ្យាល័យ',
  emailOrPhonePlaceholder: 'អ៊ីមែលសាកលវិទ្យាល័យ ឬលេខទូរស័ព្ទ',
  studentCodeLabel: 'លេខកូដនិស្សិត',
  studentCodePlaceholder: 'STD-XXXXX',
  passwordPlaceholder: 'ពាក្យសម្ងាត់',
  copyright: 'រក្សាសិទ្ធិ',
  pasteQrPayload: 'បិទភ្ជាប់ទិន្នន័យ QR',
  pasteQrPrompt: 'សូមបិទភ្ជាប់អត្ថបទ QR ឬតំណចុះវត្តមាន',
  waitingForUplink: 'កំពុងរង់ចាំការបញ្ជូនទិន្នន័យ...',
  searchStudentsPlaceholder: 'ស្វែងរកនិស្សិត...',
  updateSessionStatusFailed: 'មិនអាចធ្វើបច្ចុប្បន្នភាពស្ថានភាពវគ្គបានទេ',
  roleMismatch: 'គណនីនេះត្រូវបានចុះបញ្ជីជា',
  notAsRole: 'មិនមែនជា',
  demoAccess: 'ចូលប្រើសាកល្បង',
  useDemoTeacher: 'ប្រើគណនីសាស្ត្រាចារ្យសាកល្បង',
  useDemoStudent: 'ប្រើគណនីនិស្សិតសាកល្បង',
  demoTeacherAccount: 'គណនីសាស្ត្រាចារ្យសាកល្បង',
  demoStudentAccount: 'គណនីនិស្សិតសាកល្បង',
  demoCredentialsHint: 'ប្រើគណនីសាកល្បងទាំងនេះ ដើម្បីមើលផ្ទៃប្រើប្រាស់ដោយមិនចាំបាច់មានគណនីពីម៉ាស៊ីនមេ។',
  documents: 'ឯកសារ',
  subjects: 'មុខវិជ្ជា',
  today: 'ថ្ងៃនេះ',
  yesterday: 'ម្សិលមិញ',
  daysAgo: 'ថ្ងៃមុន',
  weeksAgo: 'សប្តាហ៍មុន',
  studentDocumentPortal: 'ច្រកឯកសារនិស្សិត',
  classMaterials: 'ឯកសារសិក្សា',
  classMaterialsSub: 'មើលជាមុន ទាញយក និងកត់ចំណាំឯកសារសិក្សាដែលសាស្ត្រាចារ្យបានចែករំលែក។',
  searchDocuments: 'ស្វែងរកឯកសារ...',
  gridView: 'ទម្រង់ក្រឡាចត្រង្គ',
  listView: 'ទម្រង់បញ្ជី',
  loadingDocuments: 'កំពុងផ្ទុកឯកសារ...',
  documentsFailed: 'មិនអាចផ្ទុកឯកសារបានទេ។',
  documentPreviewFailed: 'មិនអាចបង្ហាញឯកសារជាមុនបានទេ។',
  documentDownloadFailed: 'មិនអាចទាញយកឯកសារបានទេ។',
  documentUploadFailed: 'មិនអាចបង្ហោះឯកសារបានទេ។',
  noDocumentsFound: 'រកមិនឃើញឯកសារ',
  previewUnavailable: 'មិនអាចមើលជាមុនបាន',
  previewUnavailableSub: 'ប្រភេទឯកសារនេះមិនអាចមើលជាមុននៅទីនេះបានទេ។ សូមទាញយកឯកសារដើម្បីមើល។',
  teacher: 'សាស្ត្រាចារ្យ',
  file: 'ឯកសារ',
  posted: 'បានបង្ហោះ',
  read: 'អាន',
  download: 'ទាញយក',
  myNotes: 'កំណត់ចំណាំរបស់ខ្ញុំ',
  notePlaceholder: 'សរសេរកំណត់ចំណាំផ្ទាល់ខ្លួនសម្រាប់ឯកសារនេះ...',
  facultyDocumentPortal: 'ច្រកឯកសារសាស្ត្រាចារ្យ',
  uploadTeachingDocs: 'បង្ហោះឯកសារបង្រៀន',
  uploadTeachingDocsSub: 'ដាក់ស្នើឯកសារសម្រាប់ពិនិត្យ និងតាមដានស្ថានភាពអនុម័ត។',
  pending: 'កំពុងរង់ចាំ',
  approved: 'បានអនុម័ត',
  rejected: 'បានបដិសេធ',
  needsChanges: 'ត្រូវការកែប្រែ',
  dragFilesHere: 'ទម្លាក់ឯកសារនៅទីនេះ ឬចុចដើម្បីបង្ហោះ',
  docUploadHint: 'គាំទ្រ PDF, Word, PowerPoint, រូបភាព និងឯកសារសិក្សាផ្សេងៗ។',
  readyToSubmit: 'រួចរាល់សម្រាប់ដាក់ស្នើ',
  files: 'ឯកសារ',
  documentTitle: 'ចំណងជើងឯកសារ',
  chooseSubject: 'ជ្រើសរើសថ្នាក់',
  removeFile: 'លុបឯកសារ',
  completeEachFile: 'សូមបំពេញចំណងជើង និងថ្នាក់សម្រាប់ឯកសារនីមួយៗមុនពេលដាក់ស្នើ។',
  addMoreFiles: 'បន្ថែមឯកសារ',
  submitForReview: 'ដាក់ស្នើឱ្យពិនិត្យ',
  documentSubmitted: 'បានដាក់ស្នើឯកសារឱ្យពិនិត្យ។',
  yourSubmissions: 'ឯកសារដែលអ្នកបានដាក់ស្នើ',
  loading: 'កំពុងផ្ទុក...',
  noSubmissionsYet: 'មិនទាន់មានការដាក់ស្នើទេ',
  reviewerNote: 'កំណត់ចំណាំអ្នកពិនិត្យ',
};

const translations = { en, kh };

const demoAccounts = {
  teacher: {
    email: 'teacher@demo.hru',
    password: 'demo123',
    user: {
      id: 'demo-teacher',
      name: 'Demo Teacher',
      email: 'teacher@demo.hru',
      role: 'teacher',
    },
  },
  student: {
    email: 'student@demo.hru',
    password: 'STD-DEMO',
    user: {
      id: 'demo-student',
      name: 'Demo Student',
      email: 'student@demo.hru',
      student_id: 'STD-DEMO',
      code: 'STD-DEMO',
      role: 'student',
    },
  },
};

const DEMO_TOKEN = 'demo-ui-token';

export const appState = reactive({
  lang: localStorage.getItem('lang') || 'en',
  theme:
    localStorage.getItem('theme') ||
    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
  user: null,
  loading: true,
  branding: {
    university: 'HRU',
    systemName: 'Attendance System',
    logo: 'https://res.cloudinary.com/dnrblpkal/image/upload/q_auto/f_auto/v1775536855/branding/k6obqtagifkszo8pehnd.png',
    campusLat: DEFAULT_CAMPUS_LOCATION.lat,
    campusLng: DEFAULT_CAMPUS_LOCATION.lng,
    campusRadius: DEFAULT_CAMPUS_LOCATION.radius,
    requireLocation: true,
  },
});

watch(() => appState.lang, (lang) => localStorage.setItem('lang', lang));
watch(
  () => appState.theme,
  (theme) => {
    localStorage.setItem('theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  },
  { immediate: true },
);

export function useAppState() {
  const t = (key) => translations[appState.lang]?.[key] || translations.en[key] || key;

  const login = async (credentials) => {
    const requestedRole = credentials.role?.toLowerCase();
    const demo = demoAccounts[requestedRole];
    const submittedSecret = credentials.student_code || credentials.password;

    if (
      demo &&
      credentials.email?.trim().toLowerCase() === demo.email &&
      submittedSecret === demo.password
    ) {
      localStorage.setItem('token', DEMO_TOKEN);
      localStorage.setItem('demo_user', JSON.stringify(demo.user));
      appState.user = demo.user;
      return { success: true };
    }

    try {
      const res = await api.post('/login', credentials);
      const { token, user } = res.data;
      const returnedRole = user?.role?.toLowerCase();

      if (requestedRole && returnedRole && returnedRole !== requestedRole) {
        return {
          success: false,
          message: `${t('roleMismatch')} ${user.role}, ${t('notAsRole')} ${credentials.role}.`,
        };
      }

      localStorage.setItem('token', token);
      localStorage.removeItem('demo_user');
      appState.user = user;
      return { success: true };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || t('loginFailed') };
    }
  };

  const logout = async () => {
    try {
      if (localStorage.getItem('token') !== DEMO_TOKEN) {
        await api.post('/logout');
      }
    } catch (err) {
      console.error('Logout error', err);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('demo_user');
      appState.user = null;
    }
  };

  return {
    state: appState,
    user: computed(() => appState.user),
    loading: computed(() => appState.loading),
    branding: computed(() => appState.branding),
    theme: computed(() => appState.theme),
    lang: computed(() => appState.lang),
    t,
    login,
    logout,
    toggleLang: () => {
      appState.lang = appState.lang === 'en' ? 'kh' : 'en';
    },
    toggleTheme: () => {
      appState.theme = appState.theme === 'dark' ? 'light' : 'dark';
    },
    triggerAlert: (key) => window.alert(t(key)),
    demoAccounts,
  };
}

export async function bootstrapApp() {
  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    if (token === DEMO_TOKEN) {
      try {
        appState.user = JSON.parse(localStorage.getItem('demo_user'));
      } catch (err) {
        localStorage.removeItem('token');
        localStorage.removeItem('demo_user');
      }
      return;
    }

    try {
      const res = await api.get('/profile');
      appState.user = res.data.user || res.data;
    } catch (err) {
      localStorage.removeItem('token');
      appState.user = null;
    }
  };

  const fetchBranding = async () => {
    try {
      const res = await api.get('/branding');
      if (!res.data) return;

      const backendUrl = api.defaults.baseURL.replace(/\/api$/, '');
      let logoUrl = res.data.app_logo || res.data.logo;
      if (logoUrl && !logoUrl.startsWith('http') && !logoUrl.startsWith('//')) {
        logoUrl = `${backendUrl}${logoUrl.startsWith('/') ? logoUrl : `/${logoUrl}`}`;
      }

      appState.branding = {
        ...appState.branding,
        systemName: res.data.system_name || res.data.app_sub || appState.branding.systemName,
        logo: logoUrl || appState.branding.logo,
        university: res.data.university || res.data.app_name || appState.branding.university,
        campusLat: Number.parseFloat(res.data.campus_lat ?? res.data.campusLat) || DEFAULT_CAMPUS_LOCATION.lat,
        campusLng: Number.parseFloat(res.data.campus_lng ?? res.data.campusLng) || DEFAULT_CAMPUS_LOCATION.lng,
        campusRadius:
          Number.parseInt(res.data.campus_radius_meters ?? res.data.campusRadius, 10) ||
          DEFAULT_CAMPUS_LOCATION.radius,
        requireLocation: res.data.require_location !== undefined ? res.data.require_location : true,
      };
    } catch (err) {
      console.error('Failed to fetch branding', err);
    }
  };

  await Promise.allSettled([checkAuth(), fetchBranding()]);
  appState.loading = false;
}
