// =========================================================
// 2. UYGULAMA DURUMU VE ÖĞRENCİ KAYIT YÖNETİMİ
// =========================================================
const state = {
  grade: '6',
  selectedTestNumber: 1,
  studentName: '',
  schoolNumber: '',
  schoolName: '',
  selectedThemeIds: new Set(GRADE_THEMES['6'].map(t => t.id)),
  activeQuestions: [],
  currentIndex: 0,
  answers: {},
  flags: new Set(),
  hintsUsed: new Set(),
  elapsedSeconds: 0,
  timerInterval: null,
  chartInstance: null,
  reportFilter: 'all',
  isRetryMode: false
};

const LAST_STUDENT_KEY = 'math_checkup_last_student_v2';
const STUDENT_RECORDS_KEY = 'math_checkup_student_records_v2';

function normalizeStudentKey(grade, schoolName, schoolNumber, studentName) {
  const clean = s => String(s || '').trim().toLowerCase().replace(/\s+/g, '_');
  return `${grade}__${clean(schoolName)}__${clean(schoolNumber)}__${clean(studentName)}`;
}

function getAllStudentRecords() {
  try {
    return JSON.parse(localStorage.getItem(STUDENT_RECORDS_KEY) || '{}');
  } catch (e) {
    return {};
  }
}

function getStudentRecord(key) {
  const all = getAllStudentRecords();
  return all[key] || { seenIds: [], completedTests: [], lastTestDate: null };
}

function saveStudentRecord(key, record) {
  try {
    const all = getAllStudentRecords();
    all[key] = record;
    localStorage.setItem(STUDENT_RECORDS_KEY, JSON.stringify(all));
  } catch (e) {}
}

// =========================================================
// 3. DOM REFERANSLARI
// =========================================================
const el = {
  headerSubtitle: document.getElementById('headerSubtitle'),
  welcomeView: document.getElementById('welcomeView'),
  quizView: document.getElementById('quizView'),
  reportView: document.getElementById('reportView'),
  headerQuizInfo: document.getElementById('headerQuizInfo'),
  headerReportInfo: document.getElementById('headerReportInfo'),
  timerDisplay: document.getElementById('timerDisplay'),
  studentNameInput: document.getElementById('studentNameInput'),
  gradeSelect: document.getElementById('gradeSelect'),
  schoolNumberInput: document.getElementById('schoolNumberInput'),
  schoolNameInput: document.getElementById('schoolNameInput'),
  studentProgressHint: document.getElementById('studentProgressHint'),
  seenCounterBadge: document.getElementById('seenCounterBadge'),
  btnResetStudentProgress: document.getElementById('btnResetStudentProgress'),
  simDateSelect: document.getElementById('simDateSelect'),
  testSeriesGrid: document.getElementById('testSeriesGrid'),
  themeSectionTitle: document.getElementById('themeSectionTitle'),
  themeSelectorGrid: document.getElementById('themeSelectorGrid'),
  selectedCountLabel: document.getElementById('selectedCountLabel'),
  btnSelectAllThemes: document.getElementById('btnSelectAllThemes'),
  nextCadenceNote: document.getElementById('nextCadenceNote'),
  btnStartQuiz: document.getElementById('btnStartQuiz'),
  startQuizBtnLabel: document.getElementById('startQuizBtnLabel'),
  lastAttemptBanner: document.getElementById('lastAttemptBanner'),
  lastAttemptTitle: document.getElementById('lastAttemptTitle'),
  lastAttemptSubtitle: document.getElementById('lastAttemptSubtitle'),
  btnFillLastStudent: document.getElementById('btnFillLastStudent'),
  progressLabel: document.getElementById('progressLabel'),
  quizStudentBadge: document.getElementById('quizStudentBadge'),
  answeredCountLabel: document.getElementById('answeredCountLabel'),
  progressBar: document.getElementById('progressBar'),
  questionNavigator: document.getElementById('questionNavigator'),
  qTestBadge: document.getElementById('qTestBadge'),
  qThemeBadge: document.getElementById('qThemeBadge'),
  qOutcomeBadge: document.getElementById('qOutcomeBadge'),
  btnFlagQuestion: document.getElementById('btnFlagQuestion'),
  flagBtnText: document.getElementById('flagBtnText'),
  qText: document.getElementById('qText'),
  qVisualContainer: document.getElementById('qVisualContainer'),
  btnToggleHint: document.getElementById('btnToggleHint'),
  hintToggleText: document.getElementById('hintToggleText'),
  qHintBox: document.getElementById('qHintBox'),
  optionsContainer: document.getElementById('optionsContainer'),
  btnPrevQuestion: document.getElementById('btnPrevQuestion'),
  btnSkipQuestion: document.getElementById('btnSkipQuestion'),
  btnEarlyFinish: document.getElementById('btnEarlyFinish'),
  confirmFinishModal: document.getElementById('confirmFinishModal'),
  modalUnansweredText: document.getElementById('modalUnansweredText'),
  btnCancelFinish: document.getElementById('btnCancelFinish'),
  btnConfirmFinish: document.getElementById('btnConfirmFinish'),
  confirmResetModal: document.getElementById('confirmResetModal'),
  btnCancelReset: document.getElementById('btnCancelReset'),
  btnConfirmReset: document.getElementById('btnConfirmReset'),
  reportSeriesTag: document.getElementById('reportSeriesTag'),
  reportGreeting: document.getElementById('reportGreeting'),
  reportReadinessText: document.getElementById('reportReadinessText'),
  metaName: document.getElementById('metaName'),
  metaGrade: document.getElementById('metaGrade'),
  metaNumber: document.getElementById('metaNumber'),
  metaSchool: document.getElementById('metaSchool'),
  coachFeedbackIntro: document.getElementById('coachFeedbackIntro'),
  coachWeakList: document.getElementById('coachWeakList'),
  coachFeedbackOutro: document.getElementById('coachFeedbackOutro'),
  statAccuracy: document.getElementById('statAccuracy'),
  statBadge: document.getElementById('statBadge'),
  statCorrect: document.getElementById('statCorrect'),
  statWrong: document.getElementById('statWrong'),
  statTime: document.getElementById('statTime'),
  statHints: document.getElementById('statHints'),
  weakTopicsSection: document.getElementById('weakTopicsSection'),
  weakTopicsList: document.getElementById('weakTopicsList'),
  perfectScoreBanner: document.getElementById('perfectScoreBanner'),
  allOutcomesList: document.getElementById('allOutcomesList'),
  btnRetryWrong: document.getElementById('btnRetryWrong'),
  btnCopyReport: document.getElementById('btnCopyReport'),
  btnPrintReport: document.getElementById('btnPrintReport'),
  btnRestartBottom: document.getElementById('btnRestartBottom'),
  btnNewTestTop: document.getElementById('btnNewTestTop'),
  toast: document.getElementById('toast')
};

// =========================================================
// 4. YARDIMCI FONKSİYONLAR
// =========================================================
function showToast(msg) {
  el.toast.textContent = msg;
  el.toast.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.toast.classList.add('hidden'), 2800);
}

function formatTime(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function getThemeById(id) {
  const themes = GRADE_THEMES[state.grade] || GRADE_THEMES['6'];
  return themes.find(t => t.id === id) || themes[0];
}

function getCurrentStudentKeyIfFilled() {
  const n = el.studentNameInput.value.trim();
  const num = el.schoolNumberInput.value.trim();
  const sch = el.schoolNameInput.value.trim();
  if (!n || !num || !sch) return null;
  return normalizeStudentKey(state.grade, sch, num, n);
}

function getUnseenQuestionsForTest(testNum) {
  const bank = QUESTION_BANKS[state.grade][testNum - 1] || [];
  const key = getCurrentStudentKeyIfFilled();
  const seenSet = key ? new Set(getStudentRecord(key).seenIds || []) : new Set();
  return bank.filter(q => !seenSet.has(q.id));
}

// MEB 2026-2027 İş Takvimi: Okullar 25 Haziran 2027'de kapanır, yaz tatili 26 Haziran 2027'de başlar.
// 1. Test tatilin 10. günü (5 Temmuz 2027), sonraki her test +10 gün sonra açılır.
const SUMMER_START_YEAR = 2027;
const SUMMER_START_MONTH = 5; // Haziran (0-indexed)
const SUMMER_START_DAY = 26;

function getTestUnlockDate(testNum) {
  const d = new Date(SUMMER_START_YEAR, SUMMER_START_MONTH, SUMMER_START_DAY);
  d.setDate(d.getDate() + (testNum * 10 - 1));
  d.setHours(0, 0, 0, 0);
  return d;
}

function getEffectiveToday() {
  const val = el.simDateSelect ? el.simDateSelect.value : 'real';
  if (val && val !== 'real') {
    const [y, m, d] = val.split('-').map(Number);
    const sim = new Date(y, m - 1, d);
    sim.setHours(23, 59, 59, 999);
    return sim;
  }
  return new Date();
}

function isTestUnlocked(testNum) {
  return getEffectiveToday().getTime() >= getTestUnlockDate(testNum).getTime();
}

function formatShortDateTR(dateObj) {
  return dateObj.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' });
}

function switchView(viewName) {
  el.welcomeView.classList.add('hidden');
  el.quizView.classList.add('hidden');
  el.reportView.classList.add('hidden');
  el.headerQuizInfo.classList.add('hidden');
  el.headerReportInfo.classList.add('hidden');

  if (viewName === 'welcome') {
    el.welcomeView.classList.remove('hidden');
  } else if (viewName === 'quiz') {
    el.quizView.classList.remove('hidden');
    el.headerQuizInfo.classList.remove('hidden');
  } else if (viewName === 'report') {
    el.reportView.classList.remove('hidden');
    el.headerReportInfo.classList.remove('hidden');
  }
  try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
  try { if (window.lucide && window.lucide.createIcons) window.lucide.createIcons(); } catch (e) {}
}

// =========================================================
// 5. KARŞILAMA EKRANI VE 10 TEST SERİSİ RENDER
// =========================================================
function renderWelcomeState() {
  const gradeLabel = GRADE_LABELS[state.grade];
  const themes = GRADE_THEMES[state.grade];
  const key = getCurrentStudentKeyIfFilled();
  const record = key ? getStudentRecord(key) : { seenIds: [], completedTests: [] };
  const seenSet = new Set(record.seenIds || []);
  const totalGradeQuestions = QUESTION_BANKS[state.grade].reduce((acc, arr) => acc + arr.length, 0);

  el.seenCounterBadge.textContent = `${seenSet.size} / ${totalGradeQuestions} soru çözüldü`;
  if (key && seenSet.size > 0) {
    el.btnResetStudentProgress.classList.remove('hidden');
    el.studentProgressHint.textContent = `${el.studentNameInput.value.trim()} için çözülen sorular filtrelendi.`;
  } else {
    el.btnResetStudentProgress.classList.add('hidden');
    el.studentProgressHint.textContent = 'Bilgilerini girdiğinde çözdüğün sorular otomatik filtrelenir.';
  }

  // Açık ve çözülmemiş ilk testi otomatik öner
  const currentUnseen = getUnseenQuestionsForTest(state.selectedTestNumber);
  if (!isTestUnlocked(state.selectedTestNumber) || currentUnseen.length === 0) {
    const nextAvail = [1,2,3,4,5,6,7,8,9,10].find(num => isTestUnlocked(num) && getUnseenQuestionsForTest(num).length > 0);
    if (nextAvail) state.selectedTestNumber = nextAvail;
  }

  // 10 Test Grid (MEB Tatil Takvimine Göre Kilitli / Açık)
  el.testSeriesGrid.innerHTML = '';
  for (let num = 1; num <= 10; num++) {
    const allInTest = QUESTION_BANKS[state.grade][num - 1];
    const unseenInTest = allInTest.filter(q => !seenSet.has(q.id));
    const isDone = unseenInTest.length === 0;
    const unlocked = isTestUnlocked(num);
    const unlockDateStr = formatShortDateTR(getTestUnlockDate(num));
    const isSelected = state.selectedTestNumber === num && unlocked && !isDone;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.disabled = isDone || !unlocked;
    btn.className = `px-3 py-2 rounded-xl border text-left transition ${
      isDone
        ? 'border-emerald-200 bg-emerald-50 text-emerald-700 opacity-85 cursor-not-allowed'
        : !unlocked
          ? 'border-slate-200 bg-slate-100 text-slate-500 opacity-80 cursor-not-allowed'
          : isSelected
            ? 'border-teal-600 bg-teal-600 text-white shadow-sm'
            : 'border-slate-200 bg-white hover:border-teal-300 text-slate-700'
    }`;
    btn.innerHTML = `
      <div class="flex items-center justify-between gap-1">
        <span class="text-xs font-extrabold">${num}. Test</span>
        <span class="text-[10px] font-bold">${isDone ? 'Bitti ✓' : !unlocked ? 'Kilitli 🔒' : `${unseenInTest.length} soru`}</span>
      </div>
      <p class="text-[10px] mt-0.5 ${isSelected ? 'text-indigo-100' : 'text-slate-500'}">Açılış: ${unlockDateStr}</p>
    `;
    btn.addEventListener('click', () => {
      if (!unlocked || isDone) return;
      state.selectedTestNumber = num;
      renderWelcomeState();
    });
    el.testSeriesGrid.appendChild(btn);
  }

  // Tema Seçimi
  const activeTestQuestions = getUnseenQuestionsForTest(state.selectedTestNumber);
  el.themeSectionTitle.textContent = `Taranacak ${gradeLabel} Temaları (${state.selectedTestNumber}. Test)`;
  el.headerSubtitle.textContent = `${gradeLabel} • 10 Günde 1 Tatil Tarama Serisi`;
  el.themeSelectorGrid.innerHTML = '';

  let readyCount = 0;
  themes.forEach(theme => {
    const count = activeTestQuestions.filter(q => q.themeId === theme.id).length;
    const isSelected = state.selectedThemeIds.has(theme.id);
    if (isSelected) readyCount += count;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `text-left p-3.5 rounded-xl border transition flex items-start justify-between gap-3 ${
      isSelected
        ? 'border-teal-500 bg-cyan-50/70 ring-1 ring-teal-500/30'
        : 'border-slate-200 bg-white hover:bg-slate-50 opacity-75'
    }`;
    btn.innerHTML = `
      <div class="min-w-0">
        <div class="flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${theme.color}"></span>
          <span class="text-xs sm:text-sm font-bold text-slate-900 truncate">${theme.name}</span>
        </div>
        <p class="text-[11px] text-slate-500 mt-1 truncate">${theme.desc}</p>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        <span class="text-[11px] font-bold px-2 py-0.5 rounded-md ${isSelected ? 'bg-indigo-100 text-teal-700' : 'bg-slate-100 text-slate-600'}">${count} yeni</span>
        <span class="w-5 h-5 rounded-md flex items-center justify-center ${isSelected ? 'bg-teal-600 text-white' : 'border border-slate-300 bg-white'}">
          ${isSelected ? '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>' : ''}
        </span>
      </div>
    `;
    btn.addEventListener('click', () => {
      if (state.selectedThemeIds.has(theme.id)) {
        if (state.selectedThemeIds.size === 1) {
          showToast('En az bir tema seçili olmalıdır.');
          return;
        }
        state.selectedThemeIds.delete(theme.id);
      } else {
        state.selectedThemeIds.add(theme.id);
      }
      renderWelcomeState();
    });
    el.themeSelectorGrid.appendChild(btn);
  });

  el.selectedCountLabel.textContent = String(readyCount);
  el.startQuizBtnLabel.textContent = `${state.selectedTestNumber}. Taramaya Başla`;
}

function loadLastStudentBanner() {
  try {
    const raw = localStorage.getItem(LAST_STUDENT_KEY);
    if (!raw) {
      el.lastAttemptBanner.classList.add('hidden');
      return;
    }
    const data = JSON.parse(raw);
    if (data && data.name) {
      el.lastAttemptTitle.textContent = `Son Giriş: ${data.name} (${GRADE_LABELS[data.grade] || '6. Sınıf'})`;
      el.lastAttemptSubtitle.textContent = `${data.school || ''} • No: ${data.number || '-'} • Son Test: ${data.lastTestNumber || 1}. Test (%${data.accuracy || 0})`;
      el.lastAttemptBanner.classList.remove('hidden');
    }
  } catch (e) {
    el.lastAttemptBanner.classList.add('hidden');
  }
}

function startQuiz(questionsSubset = null, isRetry = false) {
  const nameVal = el.studentNameInput.value.trim();
  const numVal = el.schoolNumberInput.value.trim();
  const schoolVal = el.schoolNameInput.value.trim();

  if (!isRetry) {
    if (!nameVal || !numVal || !schoolVal) {
      showToast('Lütfen İsim Soyisim, Okul Numarası ve Okul İsmi alanlarını doldur.');
      if (!nameVal) el.studentNameInput.focus();
      else if (!numVal) el.schoolNumberInput.focus();
      else el.schoolNameInput.focus();
      return;
    }
    state.studentName = nameVal;
    state.schoolNumber = numVal;
    state.schoolName = schoolVal;
  }

  const gradeLabel = GRADE_LABELS[state.grade];
  state.isRetryMode = isRetry;

  if (questionsSubset) {
    state.activeQuestions = [...questionsSubset];
  } else {
    if (!isTestUnlocked(state.selectedTestNumber)) {
      const dStr = formatShortDateTR(getTestUnlockDate(state.selectedTestNumber));
      showToast(`${state.selectedTestNumber}. Test henüz kilitli. Açılış tarihi: ${dStr}`);
      return;
    }
    const unseen = getUnseenQuestionsForTest(state.selectedTestNumber);
    state.activeQuestions = unseen.filter(q => state.selectedThemeIds.has(q.themeId));
  }

  if (state.activeQuestions.length === 0) {
    showToast('Bu testteki tüm soruları zaten çözdün! Başka bir test seçebilirsin.');
    return;
  }

  state.currentIndex = 0;
  state.answers = {};
  state.flags = new Set();
  state.hintsUsed = new Set();
  state.elapsedSeconds = 0;
  el.timerDisplay.textContent = '00:00';
  el.quizStudentBadge.textContent = `${state.studentName} • ${gradeLabel} • ${state.selectedTestNumber}. Test`;

  if (state.timerInterval) clearInterval(state.timerInterval);
  state.timerInterval = setInterval(() => {
    state.elapsedSeconds += 1;
    el.timerDisplay.textContent = formatTime(state.elapsedSeconds);
  }, 1000);

  switchView('quiz');
  renderQuestion();
}

// =========================================================
// 6. SORU EKRANI RENDER VE ETKİLEŞİM
// =========================================================
function renderQuestionNavigator() {
  el.questionNavigator.innerHTML = '';
  state.activeQuestions.forEach((q, idx) => {
    const isCurrent = idx === state.currentIndex;
    const isAnswered = state.answers[q.id] !== undefined;
    const isFlagged = state.flags.has(q.id);

    const pill = document.createElement('button');
    pill.type = 'button';
    let cls = 'w-8 h-8 rounded-lg text-xs font-bold transition flex items-center justify-center relative ';
    if (isCurrent) {
      cls += 'bg-teal-600 text-white ring-2 ring-teal-300';
    } else if (isAnswered) {
      cls += 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200';
    } else {
      cls += 'bg-slate-100 text-slate-600 hover:bg-slate-200';
    }
    pill.className = cls;
    pill.textContent = String(idx + 1);
    if (isFlagged) {
      const dot = document.createElement('span');
      dot.className = 'w-2 h-2 rounded-full bg-amber-500 absolute -top-0.5 -right-0.5';
      pill.appendChild(dot);
    }
    pill.addEventListener('click', () => {
      state.currentIndex = idx;
      renderQuestion();
    });
    el.questionNavigator.appendChild(pill);
  });
}

function renderQuestion() {
  const q = state.activeQuestions[state.currentIndex];
  const total = state.activeQuestions.length;
  const theme = getThemeById(q.themeId);
  const answeredCount = Object.keys(state.answers).length;

  el.progressLabel.textContent = `Soru ${state.currentIndex + 1} / ${total}`;
  el.answeredCountLabel.textContent = `${answeredCount} cevaplandı`;
  el.progressBar.style.width = `${Math.round(((state.currentIndex + 1) / total) * 100)}%`;

  el.qTestBadge.textContent = `${q.testNumber || state.selectedTestNumber}. Test`;
  el.qThemeBadge.textContent = theme.name;
  el.qThemeBadge.style.backgroundColor = `${theme.color}15`;
  el.qThemeBadge.style.color = theme.color;
  el.qOutcomeBadge.textContent = q.outcome;

  const isFlagged = state.flags.has(q.id);
  el.flagBtnText.textContent = isFlagged ? 'İşaretli' : 'Sonra Bak';
  el.btnFlagQuestion.className = `inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition ${
    isFlagged
      ? 'border-amber-400 bg-amber-50 text-amber-800'
      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
  }`;

  el.qText.textContent = q.text;

  if (q.svg) {
    el.qVisualContainer.innerHTML = q.svg;
    el.qVisualContainer.classList.remove('hidden');
  } else {
    el.qVisualContainer.innerHTML = '';
    el.qVisualContainer.classList.add('hidden');
  }

  const hintOpen = state.hintsUsed.has(q.id);
  el.qHintBox.textContent = q.hint;
  if (hintOpen) {
    el.qHintBox.classList.remove('hidden');
    el.hintToggleText.textContent = 'İpucunu Gizle';
  } else {
    el.qHintBox.classList.add('hidden');
    el.hintToggleText.textContent = 'Küçük Bir İpucu Göster';
  }

  const letters = ['A', 'B', 'C', 'D'];
  const selectedOpt = state.answers[q.id];
  el.optionsContainer.innerHTML = '';

  q.options.forEach((optText, optIdx) => {
    const isSelected = selectedOpt === optIdx;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `option-card w-full text-left p-3.5 sm:p-4 rounded-xl border flex items-center gap-3.5 ${
      isSelected
        ? 'border-teal-600 bg-cyan-50 ring-2 ring-teal-500/25'
        : 'border-slate-200 bg-white hover:border-teal-300 hover:bg-slate-50'
    }`;
    btn.innerHTML = `
      <span class="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0 ${
        isSelected ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-700'
      }">${letters[optIdx]}</span>
      <span class="text-sm sm:text-base font-medium text-slate-800">${optText}</span>
    `;
    btn.addEventListener('click', () => {
      selectOptionAndAdvance(q.id, optIdx);
    });
    el.optionsContainer.appendChild(btn);
  });

  el.btnPrevQuestion.disabled = state.currentIndex === 0;

  renderQuestionNavigator();
  try { if (window.lucide && window.lucide.createIcons) window.lucide.createIcons(); } catch (e) {}
}

let autoAdvanceTimer = null;

function advanceToNextOrFinish() {
  if (state.currentIndex < state.activeQuestions.length - 1) {
    state.currentIndex += 1;
    renderQuestion();
  } else {
    attemptFinishQuiz();
  }
}

function selectOptionAndAdvance(questionId, optIdx) {
  if (autoAdvanceTimer) clearTimeout(autoAdvanceTimer);
  state.answers[questionId] = optIdx;
  renderQuestion();
  autoAdvanceTimer = setTimeout(() => {
    advanceToNextOrFinish();
  }, 220);
}

function attemptFinishQuiz() {
  const unanswered = state.activeQuestions.filter(q => state.answers[q.id] === undefined).length;
  if (unanswered > 0) {
    el.modalUnansweredText.textContent = `${unanswered} soru henüz boş. Boş sorular da tekrar listesine eklenecek.`;
    el.confirmFinishModal.classList.remove('hidden');
  } else {
    finalizeAndShowReport();
  }
}

// =========================================================
// 7. RAPOR HESAPLAMA VE ÖĞRENCİ SORU GEÇMİŞİ KAYDI
// =========================================================
function finalizeAndShowReport() {
  el.confirmFinishModal.classList.add('hidden');
  if (state.timerInterval) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }

  const gradeLabel = GRADE_LABELS[state.grade];
  const total = state.activeQuestions.length;
  let correct = 0;
  const weakQuestions = [];

  state.activeQuestions.forEach(q => {
    const userAns = state.answers[q.id];
    if (userAns === q.correctIndex) {
      correct += 1;
    } else {
      weakQuestions.push(q);
    }
  });

  const wrongOrBlank = total - correct;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

  // Öğrencinin çözdüğü tüm soruları (boş bırakılmayanları) profiline kaydet
  if (!state.isRetryMode) {
    const studentKey = normalizeStudentKey(state.grade, state.schoolName, state.schoolNumber, state.studentName);
    const rec = getStudentRecord(studentKey);
    const seenSet = new Set(rec.seenIds || []);
    state.activeQuestions.forEach(q => {
      if (state.answers[q.id] !== undefined) {
        seenSet.add(q.id);
      }
    });
    rec.seenIds = Array.from(seenSet);
    if (!rec.completedTests) rec.completedTests = [];
    rec.completedTests.push({
      testNumber: state.selectedTestNumber,
      accuracy,
      date: new Date().toISOString()
    });
    rec.lastTestDate = new Date().toISOString();
    saveStudentRecord(studentKey, rec);

    try {
      localStorage.setItem(LAST_STUDENT_KEY, JSON.stringify({
        name: state.studentName,
        grade: state.grade,
        number: state.schoolNumber,
        school: state.schoolName,
        lastTestNumber: state.selectedTestNumber,
        accuracy
      }));
    } catch (e) {}
  }

  let badgeText = '';
  let readinessMsg = '';
  if (accuracy >= 85) {
    badgeText = 'Güçlü Temel';
    readinessMsg = `${gradeLabel} konularını büyük ölçüde taze tutmuşsun! 10 gün sonraki taramada yeni sorularla ritmini koruyabilirsin.`;
  } else if (accuracy >= 60) {
    badgeText = 'Hafif Tekrar Gerekli';
    readinessMsg = 'Temel kavramların çoğu aklında, ancak bazı konularda ufak tekrarlar iyi olur. Aşağıdaki hatırlatma notlarına göz at.';
  } else {
    badgeText = 'Kapsamlı Tekrar Önerilir';
    readinessMsg = 'Bazı konular tatilde unutulmuş görünüyor — aşağıdaki öncelikli tekrar planı ile 10 gün sonraki teste kadar rahatça toparlayabilirsin.';
  }

  el.reportSeriesTag.textContent = `${gradeLabel} • ${state.selectedTestNumber}. Tarama Raporu`;
  el.reportGreeting.textContent = `${state.studentName} — Tarama Sonucu`;
  el.reportReadinessText.textContent = readinessMsg;
  el.metaName.textContent = state.studentName;
  el.metaGrade.textContent = `${gradeLabel} (${state.selectedTestNumber}. Test)`;
  el.metaNumber.textContent = state.schoolNumber;
  el.metaSchool.textContent = state.schoolName;

  const firstName = state.studentName.trim().split(/\s+/)[0] || state.studentName;
  const hasNextTest = state.selectedTestNumber < 10;
  const nextTestNum = Math.min(10, state.selectedTestNumber + 1);
  const nextUnlockStr = getTestUnlockDate(nextTestNum).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  const weakNames = weakQuestions.map(q => q.outcome);

  el.coachWeakList.innerHTML = '';
  if (weakNames.length > 0) {
    el.coachFeedbackIntro.textContent = `Merhaba ${firstName}! Yaz tatilin umarım güneşli, keyifli ve dinlendirici geçiyordur. ${state.selectedTestNumber}. taramayı azimle tamamladığın için seni gönülden kutluyorum! Bilgilerini taze tutmak için şu başlıklara kısa bir tekrar yapman çok iyi olur:`;
    el.coachWeakList.classList.remove('hidden');
    weakNames.forEach((name, idx) => {
      const li = document.createElement('li');
      li.className = 'flex items-center gap-2 text-xs sm:text-sm font-semibold text-rose-800';
      li.innerHTML = `<span class="w-5 h-5 rounded-full bg-rose-100 text-rose-700 text-[11px] font-extrabold flex items-center justify-center shrink-0">${idx + 1}</span><span>${name}</span>`;
      el.coachWeakList.appendChild(li);
    });
    el.coachFeedbackOutro.textContent = hasNextTest
      ? `Günde sadece 10–15 dakikanı ayırarak bu konuları kolayca hatırlayabilirsin. ${nextUnlockStr} tarihinde açılacak ${nextTestNum}. testte yeniden buluşmak üzere! Bol bol dinlenmeyi ve eğlenmeyi de unutma.`
      : `Günde sadece 10–15 dakikanı ayırarak bu son eksikleri de kolayca kapatabilirsin. 10 testlik yaz tatili serisini tamamladın, yeni eğitim yılında başarılar!`;
  } else {
    el.coachWeakList.classList.add('hidden');
    el.coachFeedbackIntro.textContent = `Merhaba ${firstName}! Yaz tatilin umarım harika geçiyordur. ${state.selectedTestNumber}. taramadaki tüm soruları sıfır hatayla çözerek gerçekten alkışı hak ettin!`;
    el.coachFeedbackOutro.textContent = hasNextTest
      ? `Tatilde bile bilgilerini bu kadar canlı tutman harika. ${nextUnlockStr} tarihinde açılacak ${nextTestNum}. testte görüşmek üzere, keyifli tatiller!`
      : `10 testlik yaz tatili maratonunu kusursuz biçimde tamamladın! Yeni eğitim döneminde başarıların daim olsun.`;
  }

  el.statAccuracy.textContent = `%${accuracy}`;
  el.statBadge.textContent = badgeText;
  el.statCorrect.textContent = String(correct);
  el.statWrong.textContent = String(wrongOrBlank);
  el.statTime.textContent = formatTime(state.elapsedSeconds);
  el.statHints.textContent = `${state.hintsUsed.size} ipucu kullanıldı`;

  renderThemeChart();
  renderWeakTopics(weakQuestions);
  state.reportFilter = 'all';
  renderAllOutcomesList();

  switchView('report');

  if (accuracy >= 80 && window.confetti) {
    try {
      confetti({ particleCount: 70, spread: 65, origin: { y: 0.65 } });
    } catch (e) {}
  }
}

function renderThemeChart() {
  const themes = GRADE_THEMES[state.grade];
  const themeStats = [];
  themes.forEach(theme => {
    const qs = state.activeQuestions.filter(q => q.themeId === theme.id);
    if (qs.length === 0) return;
    const ok = qs.filter(q => state.answers[q.id] === q.correctIndex).length;
    themeStats.push({
      label: theme.name,
      pct: Math.round((ok / qs.length) * 100),
      detail: `${ok}/${qs.length}`
    });
  });

  const ctx = document.getElementById('themeChart').getContext('2d');
  if (state.chartInstance) {
    state.chartInstance.destroy();
  }
  state.chartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: themeStats.map(s => s.label),
      datasets: [{
        label: 'Başarı (%)',
        data: themeStats.map(s => s.pct),
        backgroundColor: themeStats.map(s => s.pct >= 75 ? '#10b981' : s.pct >= 50 ? '#f59e0b' : '#ef4444'),
        borderRadius: 8,
        barThickness: 20
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { min: 0, max: 100, ticks: { callback: val => `%${val}` }, grid: { color: '#f1f5f9' } },
        y: { grid: { display: false }, ticks: { font: { size: 11, weight: '600' } } }
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const st = themeStats[ctx.dataIndex];
              return ` Başarı: %${st.pct} (${st.detail} doğru)`;
            }
          }
        }
      }
    }
  });
}

function renderWeakTopics(weakQuestions) {
  if (weakQuestions.length === 0) {
    el.weakTopicsSection.classList.add('hidden');
    el.perfectScoreBanner.classList.remove('hidden');
    return;
  }
  el.weakTopicsSection.classList.remove('hidden');
  el.perfectScoreBanner.classList.add('hidden');
  el.weakTopicsList.innerHTML = '';

  weakQuestions.forEach((q, i) => {
    const theme = getThemeById(q.themeId);
    const userAnsIdx = state.answers[q.id];
    const userAnsText = userAnsIdx !== undefined ? q.options[userAnsIdx] : 'Boş bırakıldı';
    const correctText = q.options[q.correctIndex];

    const card = document.createElement('div');
    card.className = 'rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5 print-break-avoid';
    card.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="w-6 h-6 rounded-md bg-rose-100 text-rose-700 text-xs font-extrabold flex items-center justify-center">${i + 1}</span>
          <span class="text-sm font-bold text-slate-900">${q.outcome}</span>
        </div>
        <span class="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600">${theme.name}</span>
      </div>
      <p class="text-xs sm:text-sm text-slate-700">${q.text}</p>
      <div class="flex flex-wrap gap-2 text-xs">
        <span class="px-2.5 py-1 rounded-lg bg-rose-100/80 text-rose-800 font-semibold">Senin Cevabın: ${userAnsText}</span>
        <span class="px-2.5 py-1 rounded-lg bg-emerald-100/80 text-emerald-800 font-semibold">Doğru Cevap: ${correctText}</span>
      </div>
      <div class="bg-white border border-amber-200 rounded-lg p-3 text-xs text-slate-700 space-y-1">
        <p><strong class="text-teal-700">Çözüm:</strong> ${q.explanation}</p>
        <p><strong class="text-amber-700">Hatırlatma Notu:</strong> ${q.reminder}</p>
      </div>
    `;
    el.weakTopicsList.appendChild(card);
  });

  el.btnRetryWrong.onclick = () => startQuiz(weakQuestions, true);
}

function renderAllOutcomesList() {
  el.allOutcomesList.innerHTML = '';
  document.querySelectorAll('.filter-btn').forEach(btn => {
    const active = btn.dataset.filter === state.reportFilter;
    btn.className = `filter-btn px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
      active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
    }`;
  });

  const filtered = state.activeQuestions.filter(q => {
    const isCorrect = state.answers[q.id] === q.correctIndex;
    if (state.reportFilter === 'correct') return isCorrect;
    if (state.reportFilter === 'wrong') return !isCorrect;
    return true;
  });

  if (filtered.length === 0) {
    el.allOutcomesList.innerHTML = '<p class="py-6 text-center text-xs text-slate-500">Bu filtreye uyan kazanım bulunmuyor.</p>';
    return;
  }

  filtered.forEach(q => {
    const theme = getThemeById(q.themeId);
    const userAns = state.answers[q.id];
    const isCorrect = userAns === q.correctIndex;
    const isBlank = userAns === undefined;

    const row = document.createElement('div');
    row.className = 'py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2';
    row.innerHTML = `
      <div class="min-w-0">
        <p class="text-xs sm:text-sm font-bold text-slate-800">${q.outcome}</p>
        <p class="text-[11px] text-slate-500">${theme.name}</p>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        <span class="text-xs font-bold px-2.5 py-1 rounded-lg ${
          isCorrect ? 'bg-emerald-100 text-emerald-800' : isBlank ? 'bg-slate-100 text-slate-700' : 'bg-rose-100 text-rose-800'
        }">
          ${isCorrect ? 'Doğru' : isBlank ? 'Boş' : 'Yanlış'}
        </span>
      </div>
    `;
    el.allOutcomesList.appendChild(row);
  });
}

function copyReportSummary() {
  const gradeLabel = GRADE_LABELS[state.grade];
  const total = state.activeQuestions.length;
  const correct = state.activeQuestions.filter(q => state.answers[q.id] === q.correctIndex).length;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
  const weak = state.activeQuestions.filter(q => state.answers[q.id] !== q.correctIndex);

  let text = `${gradeLabel} Matematik Check-Up — ${state.selectedTestNumber}. Tarama Raporu\n`;
  text += `Öğrenci: ${state.studentName} | Okul No: ${state.schoolNumber} | Okul: ${state.schoolName}\n`;
  text += `Başarı: %${accuracy} (${correct}/${total} doğru) | Süre: ${formatTime(state.elapsedSeconds)}\n\n`;
  text += `${el.coachFeedbackIntro.textContent}\n`;
  if (weak.length > 0) {
    weak.forEach((q, i) => { text += `• ${q.outcome}\n`; });
  }
  text += `${el.coachFeedbackOutro.textContent}\n\n`;
  if (weak.length === 0) {
    text += `Harika! Seçili tüm kazanımlar doğru cevaplandı.`;
  } else {
    text += `Tekrar Edilmesi Gereken Kazanımlar:\n`;
    weak.forEach((q, idx) => {
      text += `${idx + 1}. ${q.outcome} (${getThemeById(q.themeId).name})\n   Not: ${q.reminder}\n`;
    });
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast('Rapor özeti panoya kopyalandı!')).catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast('Rapor özeti panoya kopyalandı!');
  } catch (e) {
    showToast('Kopyalama desteklenmiyor.');
  }
  document.body.removeChild(ta);
}

// =========================================================
// 8. OLAY DİNLEYİCİLERİ VE BAŞLATMA
// =========================================================
el.simDateSelect.addEventListener('change', () => {
  renderWelcomeState();
});

el.gradeSelect.addEventListener('change', () => {
  state.grade = el.gradeSelect.value;
  state.selectedTestNumber = 1;
  state.selectedThemeIds = new Set(GRADE_THEMES[state.grade].map(t => t.id));
  renderWelcomeState();
});

[el.studentNameInput, el.schoolNumberInput, el.schoolNameInput].forEach(inp => {
  inp.addEventListener('input', () => renderWelcomeState());
});

el.btnSelectAllThemes.addEventListener('click', () => {
  state.selectedThemeIds = new Set(GRADE_THEMES[state.grade].map(t => t.id));
  renderWelcomeState();
});

el.btnStartQuiz.addEventListener('click', () => startQuiz());

el.btnFillLastStudent.addEventListener('click', () => {
  try {
    const raw = localStorage.getItem(LAST_STUDENT_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    if (d.name) el.studentNameInput.value = d.name;
    if (d.number) el.schoolNumberInput.value = d.number;
    if (d.school) el.schoolNameInput.value = d.school;
    if (d.grade && GRADE_THEMES[d.grade]) {
      el.gradeSelect.value = d.grade;
      state.grade = d.grade;
      state.selectedThemeIds = new Set(GRADE_THEMES[d.grade].map(t => t.id));
    }
    renderWelcomeState();
    showToast('Son öğrenci bilgileri dolduruldu.');
  } catch (e) {}
});

el.btnResetStudentProgress.addEventListener('click', () => {
  el.confirmResetModal.classList.remove('hidden');
});
el.btnCancelReset.addEventListener('click', () => el.confirmResetModal.classList.add('hidden'));
el.btnConfirmReset.addEventListener('click', () => {
  const key = getCurrentStudentKeyIfFilled();
  if (key) {
    try {
      const all = getAllStudentRecords();
      delete all[key];
      localStorage.setItem(STUDENT_RECORDS_KEY, JSON.stringify(all));
    } catch (e) {}
  }
  el.confirmResetModal.classList.add('hidden');
  state.selectedTestNumber = 1;
  renderWelcomeState();
  showToast('Öğrencinin çözülen soru kaydı sıfırlandı.');
});

el.btnFlagQuestion.addEventListener('click', () => {
  const q = state.activeQuestions[state.currentIndex];
  if (state.flags.has(q.id)) state.flags.delete(q.id);
  else state.flags.add(q.id);
  renderQuestion();
});

el.btnToggleHint.addEventListener('click', () => {
  const q = state.activeQuestions[state.currentIndex];
  if (state.hintsUsed.has(q.id)) state.hintsUsed.delete(q.id);
  else state.hintsUsed.add(q.id);
  renderQuestion();
});

el.btnPrevQuestion.addEventListener('click', () => {
  if (state.currentIndex > 0) {
    state.currentIndex -= 1;
    renderQuestion();
  }
});

el.btnSkipQuestion.addEventListener('click', () => {
  if (autoAdvanceTimer) clearTimeout(autoAdvanceTimer);
  const q = state.activeQuestions[state.currentIndex];
  if (q) delete state.answers[q.id];
  advanceToNextOrFinish();
});

el.btnEarlyFinish.addEventListener('click', attemptFinishQuiz);
el.btnCancelFinish.addEventListener('click', () => el.confirmFinishModal.classList.add('hidden'));
el.btnConfirmFinish.addEventListener('click', finalizeAndShowReport);

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    state.reportFilter = btn.dataset.filter;
    renderAllOutcomesList();
  });
});

el.btnCopyReport.addEventListener('click', copyReportSummary);
el.btnPrintReport.addEventListener('click', () => window.print());

function resetToWelcome() {
  if (state.timerInterval) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }
  loadLastStudentBanner();
  renderWelcomeState();
  switchView('welcome');
}

el.btnRestartBottom.addEventListener('click', resetToWelcome);
el.btnNewTestTop.addEventListener('click', resetToWelcome);

document.addEventListener('keydown', (e) => {
  if (el.quizView.classList.contains('hidden')) return;
  if (!el.confirmFinishModal.classList.contains('hidden')) return;

  const key = e.key.toLowerCase();
  const q = state.activeQuestions[state.currentIndex];
  if (!q) return;

  const map = { '1': 0, 'a': 0, '2': 1, 'b': 1, '3': 2, 'c': 2, '4': 3, 'd': 3 };
  if (key in map) {
    selectOptionAndAdvance(q.id, map[key]);
  } else if (key === 'b' || e.key === 'ArrowRight') {
    e.preventDefault();
    el.btnSkipQuestion.click();
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    el.btnPrevQuestion.click();
  }
});

renderWelcomeState();
loadLastStudentBanner();
try { if (window.lucide && window.lucide.createIcons) window.lucide.createIcons(); } catch (e) {}
