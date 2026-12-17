// =========================================================
// GLOBAL PROCESS LOADER (SELF-CONTAINED CSS + JS)
// =========================================================
function ensureProcessLoaderDOM() {
  if (!document.getElementById('process-loader-style')) {
    const style = document.createElement('style');
    style.id = 'process-loader-style';
    style.textContent = `
      #process-loader-overlay {
        position: fixed;
        inset: 0;
        z-index: 99999;
        display: none;
        align-items: center;
        justify-content: center;
        background: rgba(15, 23, 42, 0.72);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
      }
      #process-loader-overlay.active {
        display: flex !important;
      }
      .loader-card {
        background: linear-gradient(145deg, #1e293b, #0f172a);
        border: 1px solid rgba(251, 191, 36, 0.35);
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6), 0 0 30px rgba(239, 68, 68, 0.15);
        border-radius: 20px;
        padding: 28px 36px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 16px;
        min-width: 240px;
        text-align: center;
      }
      .orbit-spinner { position: relative; width: 64px; height: 64px; }
      .orbit-ring { position: absolute; inset: 0; border-radius: 50%; border: 3px solid transparent; }
      .orbit-ring-outer {
        border-top-color: #ef4444;
        border-right-color: #f59e0b;
        animation: spinCW 0.9s cubic-bezier(0.55, 0.15, 0.45, 0.85) infinite;
      }
      .orbit-ring-inner {
        inset: 10px;
        border-bottom-color: #fbbf24;
        border-left-color: #dc2626;
        animation: spinCCW 0.7s linear infinite;
      }
      .orbit-core {
        position: absolute;
        inset: 22px;
        background: radial-gradient(circle, #fbbf24 0%, #ef4444 100%);
        border-radius: 50%;
        box-shadow: 0 0 16px rgba(251, 191, 36, 0.8);
        animation: pulseCore 1s ease-in-out infinite alternate;
      }
      @keyframes spinCW { to { transform: rotate(360deg); } }
      @keyframes spinCCW { to { transform: rotate(-360deg); } }
      @keyframes pulseCore {
        from { transform: scale(0.75); opacity: 0.7; }
        to { transform: scale(1.1); opacity: 1; }
      }
      .loader-dots span { display: inline-block; animation: bounceDot 1.2s infinite ease-in-out; }
      .loader-dots span:nth-child(2) { animation-delay: 0.2s; }
      .loader-dots span:nth-child(3) { animation-delay: 0.4s; }
      @keyframes bounceDot {
        0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
        40% { transform: translateY(-4px); opacity: 1; }
      }
    `;
    document.head.appendChild(style);
  }

  if (document.getElementById('process-loader-overlay')) return;
  const div = document.createElement('div');
  div.id = 'process-loader-overlay';
  div.innerHTML = `
    <div class="loader-card">
      <div class="orbit-spinner">
        <div class="orbit-ring orbit-ring-outer"></div>
        <div class="orbit-ring orbit-ring-inner"></div>
        <div class="orbit-core"></div>
      </div>
      <div>
        <p id="process-loader-title" class="text-sm font-extrabold text-white tracking-wide">
          Memproses Data<span class="loader-dots"><span>.</span><span>.</span><span>.</span></span>
        </p>
        <p id="process-loader-subtitle" class="text-[11px] text-amber-300/90 mt-1 font-medium">
          Mohon tunggu sebentar
        </p>
      </div>
    </div>
  `;
  document.body.appendChild(div);
}

function showProcessLoader(title = 'Memproses Data', subtitle = 'Mohon tunggu sebentar...') {
  ensureProcessLoaderDOM();
  const overlay = document.getElementById('process-loader-overlay');
  const titleEl = document.getElementById('process-loader-title');
  const subEl = document.getElementById('process-loader-subtitle');

  if (titleEl) {
    titleEl.innerHTML = `${title}<span class="loader-dots"><span>.</span><span>.</span><span>.</span></span>`;
  }
  if (subEl) subEl.textContent = subtitle;
  if (overlay) overlay.classList.add('active');
}

function hideProcessLoader() {
  const overlay = document.getElementById('process-loader-overlay');
  if (overlay) overlay.classList.remove('active');
}
// =========================================================
// FINANCE LOADER - DIAMOND SPINNER (KHUSUS PANEL KEUANGAN)
// =========================================================
function ensureFinanceLoaderDOM() {
  if (!document.getElementById('finance-loader-style')) {
    const style = document.createElement('style');
    style.id = 'finance-loader-style';
    style.textContent = `
      #finance-loader-overlay {
        position: fixed;
        inset: 0;
        z-index: 99999;
        display: none;
        align-items: center;
        justify-content: center;
        background: rgba(15, 23, 42, 0.72);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
      }
      #finance-loader-overlay.active {
        display: flex !important;
      }
      .finance-loader-card {
        background: linear-gradient(145deg, #1e293b, #0f172a);
        border: 1px solid rgba(251, 191, 36, 0.35);
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6), 0 0 28px rgba(251, 191, 36, 0.14);
        border-radius: 20px;
        padding: 30px 38px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 20px;
        min-width: 240px;
        text-align: center;
      }
      .diamond-spinner {
        width: 46px;
        height: 46px;
        border: 3px solid #fbbf24;
        border-radius: 7px;
        box-shadow: 0 0 18px rgba(251, 191, 36, 0.55);
        animation: financeDiamondSpin 1.4s cubic-bezier(0.68, -0.55, 0.27, 1.55) infinite;
        position: relative;
      }
      .diamond-spinner::after {
        content: '';
        position: absolute;
        inset: 9px;
        background: #ef4444;
        border-radius: 4px;
        animation: financeDiamondInner 1.4s ease-in-out infinite alternate;
      }
      @keyframes financeDiamondSpin {
        0% { transform: rotate(0deg); }
        50% { transform: rotate(180deg); border-color: #ef4444; }
        100% { transform: rotate(360deg); }
      }
      @keyframes financeDiamondInner {
        from { transform: scale(0.6); }
        to { transform: scale(1); }
      }
    `;
    document.head.appendChild(style);
  }

  if (document.getElementById('finance-loader-overlay')) return;
  const div = document.createElement('div');
  div.id = 'finance-loader-overlay';
  div.innerHTML = `
    <div class="finance-loader-card">
      <div class="diamond-spinner"></div>
      <div>
        <p id="finance-loader-title" class="text-sm font-extrabold text-white tracking-wide">
          Memuat Data Keuangan<span class="loader-dots"><span>.</span><span>.</span><span>.</span></span>
        </p>
        <p id="finance-loader-subtitle" class="text-[11px] text-amber-300/90 mt-1 font-medium">
          Mohon tunggu sebentar
        </p>
      </div>
    </div>
  `;
  document.body.appendChild(div);
}

function showFinanceLoader(title = 'Memuat Data Keuangan', subtitle = 'Mohon tunggu sebentar...') {
  ensureFinanceLoaderDOM();
  const overlay = document.getElementById('finance-loader-overlay');
  const titleEl = document.getElementById('finance-loader-title');
  const subEl = document.getElementById('finance-loader-subtitle');

  if (titleEl) {
    titleEl.innerHTML = `${title}<span class="loader-dots"><span>.</span><span>.</span><span>.</span></span>`;
  }
  if (subEl) subEl.textContent = subtitle;
  if (overlay) overlay.classList.add('active');
}

function hideFinanceLoader() {
  const overlay = document.getElementById('finance-loader-overlay');
  if (overlay) overlay.classList.remove('active');
}
// =========================================================
// MASTER DATABASE SISWA (BELAJAR, INTERVIEW, JEPANG) & CICILAN
// =========================================================

const STUDENT_STAGE_OPTIONS = [
  'Masih Belajar',
  'Nunggu Interview',
  'Proses COE / Visa',
  'Kerja di Jepang',
  'Resign',
  'Back to Bali'
];

const CICILAN_STATUS_OPTIONS = [
  'Belum Lunas',
  'Lunas'
];

function getCicilanStatusBadgeClass(statusCicilan) {
  return statusCicilan === 'Lunas'
    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
    : 'bg-amber-50 text-amber-800 border-amber-200';
}

function setAdminCicilanFilter(filterVal) {
  state.adminCicilanFilter = filterVal || 'Semua';
  triggerAdminRender();
}

async function quickUpdateCicilanStatus(studentId, newStatus) {
  const student = state.students.find(s => s.id === studentId);
  if (!student || student.statusCicilan === newStatus) return;

  const prevStatus = student.statusCicilan;
  student.statusCicilan = newStatus;

  const { error } = await sbClient
    .from('siswa')
    .update({ status_cicilan: newStatus })
    .eq('id', studentId);

  if (error) {
    student.statusCicilan = prevStatus;
    showToast('Gagal mengubah status cicilan: ' + error.message, 'error');
    triggerAdminRender();
    return;
  }

  showToast(`Status cicilan ${student.nama} diubah ke "${newStatus}".`, 'success');
  triggerAdminRender();
}
function triggerAdminRender() {
  if (typeof adminPortalState !== 'undefined' && adminPortalState.loggedIn && adminPortalState.view === 'billing' && typeof renderAdminPortal === 'function') {
    renderAdminPortal();
    return;
  }
  if (typeof render === 'function') {
    render();
  }
}

function selectAdminStudent(studentId) {
  state.adminSelectedStudentId = studentId;
  triggerAdminRender();
}

function setAdminStageFilter(stage) {
  state.adminStageFilter = stage || 'Semua';
  triggerAdminRender();
}

function handleAdminSearch(query) {
  state.adminSearchQuery = query || '';
  triggerAdminRender();
  const input = document.getElementById('admin-search-input');
  if (input) {
    input.focus();
    const len = input.value.length;
    input.setSelectionRange(len, len);
  }
}

function getStageBadgeClass(stage) {
  switch (stage) {
    case 'Masih Belajar':
      return 'bg-sky-100 text-sky-800 border-sky-200';
    case 'Nunggu Interview':
      return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'Proses COE / Visa':
      return 'bg-indigo-100 text-indigo-800 border-indigo-200';
    case 'Kerja di Jepang':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'Selesai / Lunas':
      return 'bg-slate-200 text-slate-800 border-slate-300';
    case 'Resign':
      return 'bg-rose-100 text-rose-800 border-rose-200';
    case 'Back to Bali':
      return 'bg-purple-100 text-purple-800 border-purple-200';
    default:
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
  }
}

function formatStudentWaLink(rawPhone, studentName = '') {
  let digits = String(rawPhone || '').replace(/\D/g, '');
  if (digits.startsWith('0')) digits = '62' + digits.slice(1);
  else if (digits.startsWith('8')) digits = '62' + digits;
  if (!digits) return '';
  const text = encodeURIComponent(`Halo ${studentName}, admin LPK Bali Costa ingin menginformasikan terkait administrasi siswa.`);
  return `https://wa.me/${digits}?text=${text}`;
}

async function quickUpdateStudentStage(studentId, newStage) {
  const student = state.students.find(s => s.id === studentId);
  if (!student || student.statusSiswa === newStage) return;

  const prevStage = student.statusSiswa;
  student.statusSiswa = newStage;

  const { error } = await sbClient
    .from('siswa')
    .update({ status_siswa: newStage })
    .eq('id', studentId);

  if (error) {
    student.statusSiswa = prevStage;
    showToast('Gagal mengubah tahap siswa: ' + error.message, 'error');
    triggerAdminRender();
    return;
  }

  showToast(`Status ${student.nama} diubah ke "${newStage}".`, 'success');
  triggerAdminRender();
}

function getPaymentRowKey(studentId, idx) {
  return `${studentId}_${idx}`;
}

function syncPaymentDraftFromForm(student) {
  if (!student || !Array.isArray(student.cicilan)) return;
  student.cicilan.forEach((item, idx) => {
    const nominalEl = document.querySelector(`[name="nominal_${idx}"]`);
    const tanggalEl = document.querySelector(`[name="tanggal_${idx}"]`);
    const metodeEl = document.querySelector(`[name="metode_${idx}"]`);
    const terbayarEl = document.querySelector(`[name="terbayar_${idx}"]`);

    if (nominalEl && nominalEl.value !== '') {
      item.nominal = Math.max(0, Number(nominalEl.value) || 0);
    }
    if (tanggalEl) {
      item.tanggal = tanggalEl.value || null;
    }
    if (metodeEl) {
      item.metodeBayar = metodeEl.value === 'Transfer' ? 'Transfer' : 'Cash';
    }
    if (terbayarEl && terbayarEl.value !== '') {
      item.terbayar = Math.max(0, Number(terbayarEl.value) || 0);
    }
  });
}

function startEditPaymentRow(studentId, idx) {
  const student = state.students.find(s => s.id === studentId);
  if (student) syncPaymentDraftFromForm(student);
  if (!state.editingPaymentRows || typeof state.editingPaymentRows !== 'object') {
    state.editingPaymentRows = {};
  }
  state.editingPaymentRows[getPaymentRowKey(studentId, idx)] = true;
  triggerAdminRender();
  const input = document.getElementById(`input-terbayar-${idx}`);
  if (input) {
    input.focus();
    input.select();
  }
}

function doneEditPaymentRow(studentId, idx) {
  const student = state.students.find(s => s.id === studentId);
  if (student && student.cicilan[idx]) {
    const input = document.getElementById(`input-terbayar-${idx}`);
    if (input) {
      student.cicilan[idx].terbayar = Math.max(0, Number(input.value) || 0);
    }
    syncPaymentDraftFromForm(student);
  }
  if (state.editingPaymentRows) {
    delete state.editingPaymentRows[getPaymentRowKey(studentId, idx)];
  }
  triggerAdminRender();
}

function addCicilanRow(studentId) {
  const student = state.students.find(s => s.id === studentId);
  if (!student) return;
  syncPaymentDraftFromForm(student);

  const nextNo = student.cicilan.length + 1;
  student.cicilan.push({
    id: null,
    no: nextNo,
    label: `CICILAN ${nextNo}`,
    nominal: 1000000,
    tanggal: null,
    metodeBayar: 'Cash',
    terbayar: 0,
    editableNominal: true
  });
  triggerAdminRender();
}

function removeUnsavedCicilanRow(studentId, idx) {
  const student = state.students.find(s => s.id === studentId);
  if (!student || !student.cicilan[idx] || student.cicilan[idx].id) return;
  syncPaymentDraftFromForm(student);
  student.cicilan.splice(idx, 1);
  student.cicilan.forEach((item, i) => {
    item.no = i + 1;
    item.label = `CICILAN ${i + 1}`;
  });
  triggerAdminRender();
}

function renderAdminDashboard() {
  const allSummary = calculateAllStudentsSummary(state.students);
  const q = (state.adminSearchQuery || '').toLowerCase();
  const stageFilter = state.adminStageFilter || 'Semua';
  const cicilanFilter = state.adminCicilanFilter || 'Semua';

  const countByStage = {
    Semua: state.students.length,
    'Masih Belajar': state.students.filter(s => (s.statusSiswa || 'Kerja di Jepang') === 'Masih Belajar').length,
    'Nunggu Interview': state.students.filter(s => (s.statusSiswa || 'Kerja di Jepang') === 'Nunggu Interview').length,
    'Proses COE / Visa': state.students.filter(s => (s.statusSiswa || 'Kerja di Jepang') === 'Proses COE / Visa').length,
    'Kerja di Jepang': state.students.filter(s => (s.statusSiswa || 'Kerja di Jepang') === 'Kerja di Jepang').length,
    Resign: state.students.filter(s => (s.statusSiswa || 'Kerja di Jepang') === 'Resign').length,
    'Back to Bali': state.students.filter(s => (s.statusSiswa || 'Kerja di Jepang') === 'Back to Bali').length
  };

  const lunasCount = state.students.filter(s => (s.statusCicilan || 'Belum Lunas') === 'Lunas').length;
  const belumLunasCount = state.students.filter(s => (s.statusCicilan || 'Belum Lunas') !== 'Lunas').length;

  const filteredStudents = state.students.filter(s => {
    const stage = s.statusSiswa || 'Kerja di Jepang';
    const cicilanSt = s.statusCicilan || 'Belum Lunas';
    const matchStage = stageFilter === 'Semua' || stage === stageFilter;
    const matchCicilan = cicilanFilter === 'Semua' || cicilanSt === cicilanFilter;
    const matchQuery = !q ||
      String(s.nama || '').toLowerCase().includes(q) ||
      String(s.id || '').toLowerCase().includes(q) ||
      String(s.penempatan || '').toLowerCase().includes(q) ||
      String(s.bidang || '').toLowerCase().includes(q);
    return matchStage && matchCicilan && matchQuery;
  });

  const selectedStudent =
    filteredStudents.find(s => s.id === state.adminSelectedStudentId) ||
    filteredStudents[0] ||
    null;

  const summary = selectedStudent ? calculateStudentSummary(selectedStudent) : null;
  const waUrl = selectedStudent ? formatStudentWaLink(selectedStudent.noHpWa, selectedStudent.nama) : '';

  const filterTabs = [
    { key: 'Semua', label: `Semua (${countByStage.Semua})` },
    { key: 'Masih Belajar', label: `Belajar (${countByStage['Masih Belajar']})` },
    { key: 'Nunggu Interview', label: `Interview (${countByStage['Nunggu Interview']})` },
    { key: 'Kerja di Jepang', label: `Di Jepang (${countByStage['Kerja di Jepang']})` },
    { key: 'Resign', label: `Resign (${countByStage.Resign})` },
    { key: 'Back to Bali', label: `Back to Bali (${countByStage['Back to Bali']})` }
  ];

  return `
    <header class="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center shrink-0">
            <img src="${LOGO_URL}" alt="Logo LPK Bali Costa" class="w-full h-full object-contain" />
          </div>
          <div class="min-w-0">
            <h1 class="text-sm sm:text-base font-bold tracking-tight truncate">MASTER DATA SISWA &amp; CICILAN - LPK BALI COSTA</h1>
            <p class="text-[11px] text-slate-300 truncate">Database Siswa (Belajar, Interview, Kerja di Jepang) &amp; Mutasi Pembayaran</p>
          </div>
        </div>
        <button type="button" onclick="logout()" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors cursor-pointer shrink-0">
          <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
          Keluar
        </button>
      </div>
    </header>

    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
      <section class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div class="bg-sky-50/80 rounded-2xl border border-sky-200 p-4 shadow-sm">
          <div class="flex items-center justify-between text-sky-800 mb-1.5">
            <span class="text-[11px] font-bold uppercase tracking-wider">Belajar &amp; Interview</span>
            <i data-lucide="graduation-cap" class="w-4 h-4 text-sky-600"></i>
          </div>
          <p class="text-lg sm:text-xl font-extrabold text-sky-900">${countByStage['Masih Belajar'] + countByStage['Nunggu Interview'] + countByStage['Proses COE / Visa']} Siswa</p>
          <p class="text-[11px] text-sky-700 mt-1">Belajar: ${countByStage['Masih Belajar']} &bull; Interview: ${countByStage['Nunggu Interview']}</p>
        </div>

        <div class="bg-emerald-50/80 rounded-2xl border border-emerald-200 p-4 shadow-sm">
          <div class="flex items-center justify-between text-emerald-700 mb-1.5">
            <span class="text-[11px] font-bold uppercase tracking-wider">Kerja di Jepang</span>
            <i data-lucide="plane-takeoff" class="w-4 h-4 text-emerald-600"></i>
          </div>
          <p class="text-lg sm:text-xl font-extrabold text-emerald-800">${countByStage['Kerja di Jepang']} Siswa</p>
          <p class="text-[11px] text-emerald-700/80 mt-1">Lunas: ${lunasCount} &bull; Total: ${state.students.length} Siswa</p>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <div class="flex items-center justify-between text-slate-500 mb-1.5">
            <span class="text-[11px] font-semibold uppercase tracking-wider">Cicilan Terbayar</span>
            <i data-lucide="badge-check" class="w-4 h-4 text-emerald-600"></i>
          </div>
          <p class="text-lg sm:text-xl font-bold text-slate-900">${formatRupiah(allSummary.totalSudahDibayar)}</p>
          <p class="text-[11px] text-slate-400 mt-1">Dari total ${formatRupiah(allSummary.totalTagihanSemua)}</p>
        </div>

        <div class="bg-amber-50/70 rounded-2xl border border-amber-200 p-4 shadow-sm">
          <div class="flex items-center justify-between text-amber-800 mb-1.5">
            <span class="text-[11px] font-semibold uppercase tracking-wider">Total Sisa Cicilan</span>
            <i data-lucide="clock" class="w-4 h-4 text-amber-600"></i>
          </div>
          <p class="text-lg sm:text-xl font-bold text-amber-700">${formatRupiah(allSummary.totalSisaSemua)}</p>
          <p class="text-[11px] text-amber-700/80 mt-1">${allSummary.jumlahCicilanTerbayar} dari ${allSummary.totalSlotCicilan} slot lunas</p>
        </div>
      </section>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- KOLOM KIRI: LIST KESELURUHAN SISWA -->
        <div class="lg:col-span-4 space-y-4">
          <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
            <!-- Header Sidebar Rapi -->
            <div class="flex items-center justify-between gap-2">
              <h2 class="text-sm font-bold text-slate-900">List Siswa (${filteredStudents.length})</h2>
              <button type="button" onclick="openImportStudentsModal()" class="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold rounded-lg shadow-sm transition-colors cursor-pointer shrink-0">
                <i data-lucide="file-spreadsheet" class="w-3.5 h-3.5"></i>
                Import Excel
              </button>
            </div>
            <button type="button" onclick="openAddStudentModal()" class="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-sm transition-colors cursor-pointer">
              <i data-lucide="plus" class="w-3.5 h-3.5"></i>
              Tambah Siswa Baru
            </button>

            <!-- FILTER TAHAP SISWA -->
            <div class="space-y-2 pt-1">
              <div class="flex flex-wrap gap-1.5">
                ${filterTabs.map(tab => {
                  const active = stageFilter === tab.key;
                  return `
                    <button
                      type="button"
                      onclick="setAdminStageFilter('${tab.key}')"
                      class="px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-slate-900 text-amber-400 border-slate-900'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }"
                    >${tab.label}</button>
                  `;
                }).join('')}
              </div>

              <div class="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100">
                <span class="text-[11px] font-bold text-slate-500">Cicilan:</span>
                ${[
                  { key: 'Semua', label: `Semua (${state.students.length})` },
                  { key: 'Belum Lunas', label: `Belum (${belumLunasCount})` },
                  { key: 'Lunas', label: `Lunas (${lunasCount})` }
                ].map(cTab => `
                  <button
                    type="button"
                    onclick="setAdminCicilanFilter('${cTab.key}')"
                    class="px-2 py-0.5 rounded-md text-[10px] font-bold border cursor-pointer ${
                      cicilanFilter === cTab.key
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }"
                  >${cTab.label}</button>
                `).join('')}
              </div>
            </div>

            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <i data-lucide="search" class="w-4 h-4"></i>
              </div>
              <input type="text" id="admin-search-input" value="${state.adminSearchQuery || ''}" oninput="handleAdminSearch(this.value)" placeholder="Cari Nama, ID, Penempatan, Bidang..." class="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white" />
            </div>

            <div class="divide-y divide-slate-100 max-h-[540px] overflow-y-auto pr-1">
              ${filteredStudents.length === 0 ? `
                <p class="text-xs text-slate-500 text-center py-8">Tidak ada siswa pada kategori ini.</p>
              ` : filteredStudents.map(s => {
                const isSelected = selectedStudent && s.id === selectedStudent.id;
                const sSum = calculateStudentSummary(s);
                const stage = s.statusSiswa || 'Kerja di Jepang';
                const isLunasStatus = (s.statusCicilan || 'Belum Lunas') === 'Lunas';
                return `
                  <button type="button" onclick="selectAdminStudent('${s.id}')" class="w-full text-left p-3 rounded-xl transition-colors flex items-center justify-between gap-2 my-1 cursor-pointer ${isSelected ? 'bg-slate-900 text-white' : 'hover:bg-slate-50 text-slate-800'}">
                    <div class="min-w-0 space-y-1">
                      <p class="text-xs font-bold truncate">${s.nama}</p>
                      <p class="text-[11px] truncate ${isSelected ? 'text-amber-400' : 'text-slate-500'}">${s.id} &bull; ${s.penempatan || '-'} ${s.bidang ? `(${s.bidang})` : ''}</p>
                      <span class="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold border ${isSelected ? 'bg-slate-800 text-slate-200 border-slate-700' : getStageBadgeClass(stage)}">
                        ${stage}
                      </span>
                    </div>
                    <div class="text-right shrink-0">
                      <span class="text-[10px] font-extrabold px-2 py-0.5 rounded-md border block ${
                        isLunasStatus
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : (isSelected ? 'bg-slate-800 text-amber-400 border-slate-700' : 'bg-amber-50 text-amber-800 border-amber-200')
                      }">
                        ${isLunasStatus ? 'LUNAS' : `${sSum.persentase}%`}
                      </span>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        </div>

        <!-- KOLOM KANAN: BIODATA LENGKAP SISWA + RIWAYAT PEMBAYARAN CICILAN -->
        <div class="lg:col-span-8">
          ${selectedStudent ? `
            <div class="space-y-5">
              <!-- KARTU BIODATA & STATUS TAHAPAN SISWA -->
              <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
                <!-- Baris 1: Profil + Dropdown Status -->
                <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-100">
                  <div class="flex items-start gap-3.5 min-w-0">
                    ${selectedStudent.fotoUrl ? `
                      <img src="${escapeHtml(selectedStudent.fotoUrl)}" alt="${escapeHtml(selectedStudent.nama)}" onclick="openPhotoPreviewModal('${escapeHtml(selectedStudent.fotoUrl)}', '${escapeHtml(selectedStudent.nama)}')" class="w-16 h-16 rounded-2xl object-cover border border-slate-200 shrink-0 cursor-pointer" />
                    ` : `
                      <div class="w-16 h-16 rounded-2xl bg-slate-900 text-amber-400 font-extrabold text-xl flex items-center justify-center shrink-0">
                        ${escapeHtml((selectedStudent.nama || 'S').charAt(0))}
                      </div>
                    `}

                    <div class="min-w-0">
                      <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200 mb-1">
                        ${selectedStudent.id}
                      </span>
                      <h2 class="text-lg font-extrabold text-slate-900 leading-tight">${selectedStudent.nama}</h2>
                      <p class="text-xs text-slate-500 mt-0.5">
                        ${selectedStudent.batch} &bull; Penempatan: <strong class="text-slate-700">${selectedStudent.penempatan || '-'}</strong>
                        ${selectedStudent.bidang ? ` &bull; Bidang: <strong class="text-slate-700">${selectedStudent.bidang}</strong>` : ''}
                      </p>
                    </div>
                  </div>

                  <div class="flex flex-wrap sm:flex-col items-stretch gap-1.5 shrink-0 sm:min-w-[170px]">
                    <select
                      onchange="quickUpdateStudentStage('${selectedStudent.id}', this.value)"
                      class="px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-500 ${getStageBadgeClass(selectedStudent.statusSiswa || 'Kerja di Jepang')}"
                      title="Ubah Tahapan Siswa"
                    >
                      ${STUDENT_STAGE_OPTIONS.map(opt => `
                        <option value="${opt}" ${(selectedStudent.statusSiswa || 'Kerja di Jepang') === opt ? 'selected' : ''}>${opt}</option>
                      `).join('')}
                    </select>
                    <select
                      onchange="quickUpdateCicilanStatus('${selectedStudent.id}', this.value)"
                      class="px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500 ${getCicilanStatusBadgeClass(selectedStudent.statusCicilan || 'Belum Lunas')}"
                      title="Ubah Status Pelunasan Cicilan"
                    >
                      ${CICILAN_STATUS_OPTIONS.map(opt => `
                        <option value="${opt}" ${(selectedStudent.statusCicilan || 'Belum Lunas') === opt ? 'selected' : ''}>Cicilan: ${opt}</option>
                      `).join('')}
                    </select>
                  </div>
                </div>

                <!-- Baris 2: Toolbar Aksi Rapi Sejajar -->
                <div class="flex flex-wrap items-center gap-2">
                  ${waUrl ? `
                    <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs font-semibold transition-colors">
                      <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
                      WA Siswa
                    </a>
                  ` : ''}
                  <button type="button" onclick="openEditStudentModal('${selectedStudent.id}')" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer">
                    <i data-lucide="user-cog" class="w-3.5 h-3.5 text-amber-400"></i>
                    Edit Biodata &amp; Profil
                  </button>
                  <button type="button" onclick="handleResetStudentPin('${selectedStudent.id}', '${String(selectedStudent.nama || '').replace(/'/g, "\\'")}')" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 text-xs font-semibold transition-colors cursor-pointer">
                    <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
                    Reset PIN
                  </button>
                </div>

                <!-- GRID BIODATA LENGKAP SISWA -->
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/80">
                  <div>
                    <span class="text-slate-400 block text-[11px]">No. HP / WhatsApp</span>
                    <span class="font-bold text-slate-800">${escapeHtml(selectedStudent.noHpWa || '-')}</span>
                  </div>
                  <div>
                    <span class="text-slate-400 block text-[11px]">Tempat, Tanggal Lahir</span>
                    <span class="font-bold text-slate-800">${escapeHtml(selectedStudent.tempatTglLahir || '-')}</span>
                  </div>
                  <div>
                    <span class="text-slate-400 block text-[11px]">Jenis Kelamin &amp; Pendidikan</span>
                    <span class="font-bold text-slate-800">${escapeHtml([selectedStudent.jenisKelamin, selectedStudent.pendidikanTerakhir].filter(Boolean).join(' • ') || '-')}</span>
                  </div>
                  <div>
                    <span class="text-slate-400 block text-[11px]">Sertifikat Bahasa / SSW</span>
                    <span class="font-bold text-slate-800">${escapeHtml(selectedStudent.sertifikatBahasa || '-')}</span>
                  </div>
                  <div>
                    <span class="text-slate-400 block text-[11px]">Orang Tua / Wali &amp; Kontak</span>
                    <span class="font-bold text-slate-800">${escapeHtml([selectedStudent.namaOrtu, selectedStudent.noHpOrtu].filter(Boolean).join(' - ') || '-')}</span>
                  </div>
                  <div>
                    <span class="text-slate-400 block text-[11px]">Program Pembiayaan</span>
                    <span class="font-bold text-slate-800">${escapeHtml(selectedStudent.program || '-')}</span>
                  </div>
                  <div class="sm:col-span-3 pt-1.5 border-t border-slate-200/70">
                    <span class="text-slate-400 block text-[11px]">Alamat Domisili &amp; Catatan</span>
                    <span class="font-semibold text-slate-800">${escapeHtml(selectedStudent.alamat || '-')} ${selectedStudent.catatanSiswa ? `(${escapeHtml(selectedStudent.catatanSiswa)})` : ''}</span>
                  </div>
                </div>

                <!-- RINGKASAN TAGIHAN & SISA CICILAN -->
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div class="bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <span class="text-slate-500 block">Hutang LPK</span>
                    <span class="font-bold text-slate-800 text-sm">${formatRupiah(selectedStudent.hutangLPK)}</span>
                  </div>
                  <div class="bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <span class="text-slate-500 block">Kelas Tambahan</span>
                    <span class="font-bold text-slate-800 text-sm">${formatRupiah(selectedStudent.kelasTambahan)}</span>
                  </div>
                  <div class="bg-emerald-50/70 p-3 rounded-xl border border-emerald-100">
                    <span class="text-emerald-700 block">Total Terbayar</span>
                    <span class="font-bold text-emerald-700 text-sm">${formatRupiah(summary.totalTerbayar)}</span>
                  </div>
                  <div class="bg-amber-50/70 p-3 rounded-xl border border-amber-100">
                    <span class="text-amber-700 block">Sisa Cicilan (${summary.persentase}%)</span>
                    <span class="font-bold text-amber-700 text-sm">${formatRupiah(summary.sisaCicilan)}</span>
                  </div>
                </div>
              </div>

              <!-- TABEL RIWAYAT & UPDATE PEMBAYARAN CICILAN -->
              <form onsubmit="handleSavePayments(event, '${selectedStudent.id}')" class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div class="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <h3 class="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <i data-lucide="receipt" class="w-4 h-4 text-amber-600"></i>
                    Riwayat &amp; Update Pembayaran Cicilan di Jepang (1 - ${selectedStudent.cicilan.length})
                  </h3>
                  <span class="text-xs text-slate-500">Batas Mulai: ${selectedStudent.batasMulai}</span>
                </div>

                <div class="overflow-x-auto">
                  <table class="w-full text-left border-collapse">
                    <thead>
                      <tr class="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
                        <th class="py-3 px-4 font-semibold">Cicilan</th>
                        <th class="py-3 px-4 font-semibold">Nominal Tagihan</th>
                        <th class="py-3 px-4 font-semibold">Tanggal Bayar</th>
                        <th class="py-3 px-4 font-semibold">Metode</th>
                        <th class="py-3 px-4 font-semibold">Nominal Terbayar (Rp)</th>
                        <th class="py-3 px-4 font-semibold text-right">Kwitansi</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100 text-xs sm:text-sm">
                      ${selectedStudent.cicilan.length === 0 ? `
                        <tr>
                          <td colspan="6" class="py-6 text-center text-xs text-slate-500">
                            Belum ada data cicilan. Klik <strong>Tambah Cicilan (Ke-1)</strong> di bawah untuk mulai mencatat.
                          </td>
                        </tr>
                      ` : selectedStudent.cicilan.map((item, idx) => {
                        const rowKey = getPaymentRowKey(selectedStudent.id, idx);
                        const isEditing = !!(state.editingPaymentRows && state.editingPaymentRows[rowKey]);
                        const terbayarNum = Number(item.terbayar || 0);
                        const nominalNum = Number(item.nominal || 0);
                        const isLunas = terbayarNum >= nominalNum && nominalNum > 0;
                        const isExtraUnsaved = !item.id && idx >= 6;
                        const metodeVal = item.metodeBayar === 'Transfer' ? 'Transfer' : 'Cash';

                        return `
                          <tr class="hover:bg-slate-50/60 transition-colors">
                            <td class="py-3 px-4 font-semibold text-slate-800 whitespace-nowrap">
                              <div class="inline-flex items-center gap-1.5">
                                <span>Cicilan ${item.no}</span>
                                ${isExtraUnsaved ? `
                                  <button type="button" onclick="removeUnsavedCicilanRow('${selectedStudent.id}', ${idx})" title="Hapus baris cicilan tambahan" class="text-slate-400 hover:text-red-600 transition-colors cursor-pointer">
                                    <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                                  </button>
                                ` : ''}
                              </div>
                            </td>
                            <td class="py-3 px-4 text-slate-600 whitespace-nowrap">
                              ${item.editableNominal ? `
                                <input type="number" min="0" step="1000" name="nominal_${idx}" value="${nominalNum}" class="w-32 px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500" />
                              ` : `
                                <input type="hidden" name="nominal_${idx}" value="${nominalNum}" />
                                <span>${formatRupiah(nominalNum)}</span>
                              `}
                            </td>
                            <td class="py-3 px-4 whitespace-nowrap">
                              <input type="date" name="tanggal_${idx}" value="${item.tanggal || ''}" class="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white" />
                            </td>
                            <td class="py-3 px-4 whitespace-nowrap">
                              <select name="metode_${idx}" class="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white">
                                <option value="Cash" ${metodeVal === 'Cash' ? 'selected' : ''}>Cash</option>
                                <option value="Transfer" ${metodeVal === 'Transfer' ? 'selected' : ''}>Transfer</option>
                              </select>
                            </td>
                            <td class="py-3 px-4 whitespace-nowrap">
                              ${isEditing ? `
                                <div class="inline-flex items-center gap-1.5">
                                  <input type="number" min="0" step="1000" id="input-terbayar-${idx}" name="terbayar_${idx}" value="${terbayarNum}" class="w-32 px-2.5 py-1.5 bg-white border border-amber-400 rounded-lg text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500" />
                                  <button type="button" onclick="doneEditPaymentRow('${selectedStudent.id}', ${idx})" title="Terapkan ke tampilan Rp" class="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer">
                                    <i data-lucide="check" class="w-3.5 h-3.5 text-emerald-400"></i>
                                    OK
                                  </button>
                                </div>
                              ` : `
                                <div class="inline-flex items-center gap-2">
                                  <input type="hidden" name="terbayar_${idx}" value="${terbayarNum}" />
                                  <span class="font-semibold ${terbayarNum > 0 ? (isLunas ? 'text-emerald-600' : 'text-slate-900') : 'text-slate-500'}">
                                    ${formatRupiah(terbayarNum)}
                                  </span>
                                  <button type="button" onclick="startEditPaymentRow('${selectedStudent.id}', ${idx})" class="inline-flex items-center gap-1 px-2 py-1 bg-slate-100 hover:bg-amber-50 text-slate-600 hover:text-amber-700 border border-slate-200 hover:border-amber-200 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer">
                                    <i data-lucide="pencil" class="w-3 h-3"></i>
                                    Edit
                                  </button>
                                </div>
                              `}
                            </td>
                            <td class="py-3 px-4 text-right whitespace-nowrap">
                              <button type="button" onclick="openReceiptModal('${selectedStudent.id}', ${idx})" class="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer">
                                <i data-lucide="printer" class="w-3.5 h-3.5 text-amber-400"></i>
                                Kwitansi
                              </button>
                            </td>
                          </tr>
                        `;
                      }).join('')}
                    </tbody>
                  </table>
                </div>

                <div class="px-5 py-4 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <button type="button" onclick="addCicilanRow('${selectedStudent.id}')" class="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-amber-50 text-slate-800 hover:text-amber-700 border border-slate-300 hover:border-amber-300 text-xs font-semibold rounded-xl transition-colors cursor-pointer">
                    <i data-lucide="plus-circle" class="w-4 h-4 text-amber-600"></i>
                    Tambah Cicilan (Ke-${selectedStudent.cicilan.length + 1})
                  </button>

                  <button type="submit" id="btn-save-payments" class="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-sm transition-colors cursor-pointer">
                    <i data-lucide="save" class="w-4 h-4"></i>
                    Simpan Perubahan Pembayaran
                  </button>
                </div>
              </form>
            </div>
          ` : `
            <div class="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500 text-sm">
              Belum ada data siswa pada filter ini. Klik <strong>Tambah Siswa Baru</strong> untuk membuat akun siswa baru.
            </div>
          `}
        </div>
      </div>
    </main>
  `;
}
async function handleSavePayments(e, studentId) {
  e.preventDefault();
  const student = state.students.find(s => s.id === studentId);
  if (!student) return;

  const btn = document.getElementById('btn-save-payments');
  if (btn) btn.disabled = true;

  try {
    syncPaymentDraftFromForm(student);

    for (let i = 0; i < student.cicilan.length; i++) {
      const item = student.cicilan[i];
      const nominalVal = Math.max(0, Number(item.nominal) || 0);
      const terbayarVal = Math.max(0, Number(item.terbayar) || 0);
      const tanggalVal = item.tanggal || (terbayarVal > 0 ? new Date().toISOString().slice(0, 10) : null);
      const metodeVal = item.metodeBayar === 'Transfer' ? 'Transfer' : 'Cash';
      const urutanVal = item.no || (i + 1);
      const labelVal = item.label || `CICILAN ${urutanVal}`;

      let savedCicilanId = item.id;

      if (item.id) {
        const { error } = await sbClient
          .from('cicilan')
          .update({
            urutan: urutanVal,
            label: labelVal,
            nominal_tagihan: nominalVal,
            tanggal_bayar: tanggalVal,
            metode_bayar: metodeVal,
            terbayar: terbayarVal
          })
          .eq('id', item.id);
        if (error) throw new Error(error.message);
      } else {
        const { data: insertedRow, error } = await sbClient
          .from('cicilan')
          .insert({
            siswa_id: student.id,
            urutan: urutanVal,
            label: labelVal,
            nominal_tagihan: nominalVal,
            tanggal_bayar: tanggalVal,
            metode_bayar: metodeVal,
            terbayar: terbayarVal
          })
          .select('id')
          .single();
        if (error) throw new Error(error.message);
        savedCicilanId = insertedRow?.id;
      }

      if (savedCicilanId) {
        if (terbayarVal > 0 && typeof syncStudentPaymentToFinance === 'function') {
          await syncStudentPaymentToFinance({
            paymentId: savedCicilanId,
            namaSiswa: `${student.nama} (${student.id})`,
            tanggal: tanggalVal,
            nominal: terbayarVal,
            metodeBayar: metodeVal,
            catatan: `Cicilan ${urutanVal}`
          });
        } else if (terbayarVal === 0 && typeof removeStudentPaymentFromFinance === 'function') {
          await removeStudentPaymentFromFinance(savedCicilanId);
        }
      }
    }
    const totalHutangSiswa = (Number(student.hutangLPK) || 0) + (Number(student.kelasTambahan) || 0);
    const totalTerbayarBaru = student.cicilan.reduce((sum, c) => sum + (Number(c.terbayar) || 0), 0);
    if (totalHutangSiswa === 0 || totalTerbayarBaru >= totalHutangSiswa) {
      await sbClient.from('siswa').update({ status_cicilan: 'Lunas' }).eq('id', student.id);
    }

    state.editingPaymentRows = {};
    await fetchAllStudents();
    state.adminSelectedStudentId = student.id;
    triggerAdminRender();
    showToast(`Pembayaran cicilan ${student.nama} berhasil disimpan & disinkronkan ke Keuangan!`, 'success');
  } catch (err) {
    showToast('Gagal menyimpan pembayaran: ' + err.message, 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

function openAddStudentModal() {
  const modal = document.getElementById('modal-container');
  modal.classList.remove('hidden');
  modal.classList.add('flex');

  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden my-auto">
      <div class="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
        <h3 class="text-base font-bold">Tambah Siswa Baru (Biodata &amp; Cicilan)</h3>
        <button type="button" onclick="closeModal()" class="text-slate-400 hover:text-white cursor-pointer"><i data-lucide="x" class="w-5 h-5"></i></button>
      </div>
      <form onsubmit="handleAddStudent(event)" class="p-6 space-y-3 max-h-[82vh] overflow-y-auto text-xs">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-600 mb-1">ID Siswa Unik *</label>
            <input type="text" id="add-id" required placeholder="cth: E5-111300" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl uppercase" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Status Tahapan *</label>
            <select id="add-status-siswa" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold">
              ${STUDENT_STAGE_OPTIONS.map(opt => `
                <option value="${opt}" ${opt === 'Masih Belajar' ? 'selected' : ''}>${opt}</option>
              `).join('')}
            </select>
          </div>
          <div class="sm:col-span-2">
            <label class="block font-semibold text-slate-600 mb-1">Nama Lengkap *</label>
            <input type="text" id="add-nama" required placeholder="NAMA LENGKAP SISWA" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl uppercase" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">No. HP / WhatsApp Siswa</label>
            <input type="text" id="add-hp" placeholder="08xxxxxxxxxx" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Tempat, Tanggal Lahir</label>
            <input type="text" id="add-ttl" placeholder="Denpasar, 15 Agustus 2002" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Jenis Kelamin</label>
            <select id="add-gender" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
              <option value="Laki-laki">Laki-laki</option>
              <option value="Perempuan">Perempuan</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Pendidikan Terakhir</label>
            <input type="text" id="add-pendidikan" placeholder="SMA / SMK / D3 / S1" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Nama Orang Tua / Wali</label>
            <input type="text" id="add-ortu" placeholder="Nama Ayah / Ibu" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">No. HP Orang Tua / Wali</label>
            <input type="text" id="add-hp-ortu" placeholder="08xxxxxxxxxx" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div class="sm:col-span-2">
            <label class="block font-semibold text-slate-600 mb-1">Alamat Domisili</label>
            <input type="text" id="add-alamat" placeholder="Alamat lengkap siswa" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Batch / Kelas *</label>
            <input type="text" id="add-batch" required placeholder="cth: BATCH 12" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl uppercase" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Penempatan Jepang *</label>
            <input type="text" id="add-penempatan" required value="BELUM PENEMPATAN" placeholder="cth: OSAKA / BELUM PENEMPATAN" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl uppercase" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Bidang SSW</label>
            <input type="text" id="add-bidang" placeholder="cth: Caregiver / Pertanian" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Sertifikat Bahasa / SSW</label>
            <input type="text" id="add-sertifikat" placeholder="cth: JFT-A2 + SSW Kaigo" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Program *</label>
            <input type="text" id="add-program" required value="Dana Talangan TG" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Batas Mulai Pembayaran *</label>
            <input type="text" id="add-batas" required value="Setelah Gaji Pertama di Jepang" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Hutang LPK (Rp) *</label>
            <input type="number" id="add-hutang" required min="0" value="15000000" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Kelas Tambahan (Rp)</label>
            <input type="number" id="add-kelas" min="0" value="0" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
        </div>
        <div class="pt-3 border-t border-slate-100 flex justify-end gap-2">
          <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold cursor-pointer">Batal</button>
          <button type="submit" id="btn-add-student" class="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold cursor-pointer">Simpan Siswa</button>
        </div>
      </form>
    </div>
  `;
  if (window.lucide) window.lucide.createIcons();
}

async function handleAddStudent(e) {
  e.preventDefault();
  const btn = document.getElementById('btn-add-student');
  if (btn) btn.disabled = true;

  try {
    const idVal = document.getElementById('add-id').value.trim().toUpperCase();
    const namaVal = document.getElementById('add-nama').value.trim().toUpperCase();
    const statusVal = document.getElementById('add-status-siswa').value;
    const batchVal = document.getElementById('add-batch').value.trim().toUpperCase();
    const penempatanVal = document.getElementById('add-penempatan').value.trim().toUpperCase();
    const bidangVal = document.getElementById('add-bidang').value.trim();
    const programVal = document.getElementById('add-program').value.trim();
    const hutangVal = Math.max(0, Number(document.getElementById('add-hutang').value) || 0);
    const kelasVal = Math.max(0, Number(document.getElementById('add-kelas').value) || 0);
    const batasVal = document.getElementById('add-batas').value.trim();

    const { error: errSiswa } = await sbClient.from('siswa').insert({
      id: idVal,
      nama: namaVal,
      status_siswa: statusVal,
      no_hp_wa: document.getElementById('add-hp').value.trim(),
      tempat_tgl_lahir: document.getElementById('add-ttl').value.trim(),
      jenis_kelamin: document.getElementById('add-gender').value,
      pendidikan_terakhir: document.getElementById('add-pendidikan').value.trim(),
      nama_ortu: document.getElementById('add-ortu').value.trim(),
      no_hp_ortu: document.getElementById('add-hp-ortu').value.trim(),
      alamat: document.getElementById('add-alamat').value.trim(),
      sertifikat_bahasa: document.getElementById('add-sertifikat').value.trim(),
      batch: batchVal,
      penempatan: penempatanVal,
      bidang: bidangVal,
      program: programVal,
      batas_mulai: batasVal,
      hutang_lpk: hutangVal,
      kelas_tambahan: kelasVal
    });
    if (errSiswa) throw new Error(errSiswa.message);

    const defaultCicilan = [2000000, 2000000, 2500000, 2500000, 3000000, 3000000].map((nom, i) => ({
      siswa_id: idVal,
      urutan: i + 1,
      label: `CICILAN ${i + 1}`,
      tanggal_bayar: null,
      metode_bayar: 'Cash',
      nominal_tagihan: nom,
      terbayar: 0
    }));

    const { error: errCicilan } = await sbClient.from('cicilan').insert(defaultCicilan);
    if (errCicilan) throw new Error(errCicilan.message);

    await fetchAllStudents();
    state.adminStageFilter = 'Semua';
    state.adminSelectedStudentId = idVal;
    closeModal();
    triggerAdminRender();
    showToast(`Data siswa ${namaVal} (${idVal}) berhasil dibuat!`, 'success');
  } catch (err) {
    showToast('Gagal menambah siswa: ' + err.message, 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

function openEditStudentModal(studentId) {
  const student = state.students.find(s => s.id === studentId);
  if (!student) return;

  const modal = document.getElementById('modal-container');
  modal.classList.remove('hidden');
  modal.classList.add('flex');

  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden my-auto">
      <div class="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
        <div class="flex items-center gap-2.5">
          <i data-lucide="user-cog" class="w-5 h-5 text-amber-400"></i>
          <h3 class="text-base font-bold">Edit Biodata &amp; Profil Siswa (${student.id})</h3>
        </div>
        <button type="button" onclick="closeModal()" class="text-slate-400 hover:text-white transition-colors cursor-pointer">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <form onsubmit="handleUpdateStudent(event, '${student.id}')" class="p-6 space-y-4 max-h-[82vh] overflow-y-auto text-xs">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Nama Lengkap *</label>
            <input type="text" id="edit-nama" required value="${escapeHtml(student.nama)}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl uppercase" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Status Tahapan Siswa *</label>
            <select id="edit-status-siswa" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold">
              ${STUDENT_STAGE_OPTIONS.map(opt => `
                <option value="${opt}" ${(student.statusSiswa || 'Kerja di Jepang') === opt ? 'selected' : ''}>${opt}</option>
              `).join('')}
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">No. HP / WhatsApp Siswa</label>
            <input type="text" id="edit-hp" value="${escapeHtml(student.noHpWa || '')}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Tempat, Tanggal Lahir</label>
            <input type="text" id="edit-ttl" value="${escapeHtml(student.tempatTglLahir || '')}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Jenis Kelamin</label>
            <select id="edit-gender" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
              <option value="Laki-laki" ${student.jenisKelamin === 'Laki-laki' ? 'selected' : ''}>Laki-laki</option>
              <option value="Perempuan" ${student.jenisKelamin === 'Perempuan' ? 'selected' : ''}>Perempuan</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Pendidikan Terakhir</label>
            <input type="text" id="edit-pendidikan" value="${escapeHtml(student.pendidikanTerakhir || '')}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Nama Orang Tua / Wali</label>
            <input type="text" id="edit-ortu" value="${escapeHtml(student.namaOrtu || '')}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">No. HP Orang Tua / Wali</label>
            <input type="text" id="edit-hp-ortu" value="${escapeHtml(student.noHpOrtu || '')}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div class="sm:col-span-2">
            <label class="block font-semibold text-slate-600 mb-1">Alamat Domisili</label>
            <input type="text" id="edit-alamat" value="${escapeHtml(student.alamat || '')}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Batch / Keberangkatan *</label>
            <input type="text" id="edit-batch" required value="${escapeHtml(student.batch)}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl uppercase" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Penempatan Jepang *</label>
            <input type="text" id="edit-penempatan" required value="${escapeHtml(student.penempatan)}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl uppercase" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Bidang (Otomatis di Kwitansi)</label>
            <input type="text" id="edit-bidang" value="${escapeHtml(student.bidang || '')}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Sertifikat Bahasa / SSW</label>
            <input type="text" id="edit-sertifikat" value="${escapeHtml(student.sertifikatBahasa || '')}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Program *</label>
            <input type="text" id="edit-program" required value="${escapeHtml(student.program)}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Batas Mulai Pembayaran *</label>
            <input type="text" id="edit-batas" required value="${escapeHtml(student.batasMulai)}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Hutang LPK (Rp) *</label>
            <input type="number" id="edit-hutang" required min="0" value="${Number(student.hutangLPK || 0)}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Kelas Tambahan (Rp)</label>
            <input type="number" id="edit-kelas" min="0" value="${Number(student.kelasTambahan || 0)}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div class="sm:col-span-2">
            <label class="block font-semibold text-slate-600 mb-1">Catatan Tambahan Siswa</label>
            <input type="text" id="edit-catatan" value="${escapeHtml(student.catatanSiswa || '')}" placeholder="Catatan kelas, interview, atau perusahaan penerima" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
        </div>

        <div class="pt-3 border-t border-slate-100 flex justify-end gap-2">
          <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold cursor-pointer">Batal</button>
          <button type="submit" id="btn-update-student" class="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold cursor-pointer">Simpan Biodata &amp; Profil</button>
        </div>
      </form>
    </div>
  `;
  if (window.lucide) window.lucide.createIcons();
}

async function handleUpdateStudent(e, studentId) {
  e.preventDefault();
  const btn = document.getElementById('btn-update-student');
  if (btn) btn.disabled = true;

  try {
    const { error } = await sbClient
      .from('siswa')
      .update({
        nama: document.getElementById('edit-nama').value.trim().toUpperCase(),
        status_siswa: document.getElementById('edit-status-siswa').value,
        no_hp_wa: document.getElementById('edit-hp').value.trim(),
        tempat_tgl_lahir: document.getElementById('edit-ttl').value.trim(),
        jenis_kelamin: document.getElementById('edit-gender').value,
        pendidikan_terakhir: document.getElementById('edit-pendidikan').value.trim(),
        nama_ortu: document.getElementById('edit-ortu').value.trim(),
        no_hp_ortu: document.getElementById('edit-hp-ortu').value.trim(),
        alamat: document.getElementById('edit-alamat').value.trim(),
        sertifikat_bahasa: document.getElementById('edit-sertifikat').value.trim(),
        bidang: document.getElementById('edit-bidang').value.trim(),
        batch: document.getElementById('edit-batch').value.trim().toUpperCase(),
        penempatan: document.getElementById('edit-penempatan').value.trim().toUpperCase(),
        program: document.getElementById('edit-program').value.trim(),
        batas_mulai: document.getElementById('edit-batas').value.trim(),
        hutang_lpk: Math.max(0, Number(document.getElementById('edit-hutang').value) || 0),
        kelas_tambahan: Math.max(0, Number(document.getElementById('edit-kelas').value) || 0),
        catatan_siswa: document.getElementById('edit-catatan').value.trim()
      })
      .eq('id', studentId);

    if (error) throw new Error(error.message);

    await fetchAllStudents();
    state.adminSelectedStudentId = studentId;
    closeModal();
    triggerAdminRender();
    showToast('Biodata & profil siswa berhasil diperbarui!', 'success');
  } catch (err) {
    showToast('Gagal memperbarui profil: ' + err.message, 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function handleResetStudentPin(studentId, studentName) {
  const yakin = confirm(`Reset PIN login untuk siswa ${studentName} (${studentId})?`);
  if (!yakin) return;

  try {
    const newPin = String(Math.floor(100000 + Math.random() * 900000));
    const { error } = await sbClient
      .from('siswa')
      .update({ pin: newPin })
      .eq('id', studentId);

    if (error) throw new Error(error.message);

    await fetchAllStudents();
    state.adminSelectedStudentId = studentId;
    triggerAdminRender();
    alert(`PIN baru untuk ${studentName} (${studentId}): ${newPin}`);
  } catch (err) {
    showToast('Gagal reset PIN: ' + err.message, 'error');
  }
}

function buildReceiptHtml({ student, item, noKwitansi, bidang, metode, keterangan }) {
  const nominalBayar = Number(item.terbayar || 0);
  const tanggalTampil = item.tanggal ? formatTanggalIndonesia(item.tanggal) : '-';
  const bidangTampil = (bidang || '').trim() || '-';
  const metodeTampil = metode === 'Transfer' ? 'Transfer' : 'Cash';
  const ketTampil = (keterangan || '').trim() || `Pembayaran Cicilan ${item.no} - ${student.program}`;

  return `
    <div id="receipt-print-area" class="receipt-half-a4 bg-white border-2 border-slate-900 rounded-xl p-5 text-slate-900 flex flex-col justify-between">
      <div class="space-y-3.5">
        <div class="flex items-start justify-between border-b-2 border-slate-900 pb-3 gap-3">
          <div class="flex items-center gap-2.5">
            <img src="${LOGO_URL}" alt="Logo LPK Bali Costa" class="w-11 h-11 object-contain shrink-0" />
            <div>
              <h2 class="text-base font-extrabold tracking-tight text-slate-900 leading-tight">LPK BALI COSTA</h2>
              <p class="text-[11px] text-slate-600 leading-snug">Pelatihan Bahasa Jepang &amp; Program Tokutei Ginou (TG)</p>
            </div>
          </div>
          <div class="text-right">
            <p class="text-sm font-extrabold uppercase tracking-wider text-slate-900">KWITANSI PEMBAYARAN</p>
            <p class="text-[11px] text-slate-600">No: <span class="font-bold text-slate-900">${noKwitansi}</span></p>
            <p class="text-[11px] text-slate-600">Tanggal: <span class="font-bold text-slate-900">${tanggalTampil}</span></p>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-x-5 gap-y-1.5 text-xs">
          <div class="flex justify-between border-b border-slate-200 pb-1">
            <span class="text-slate-500">ID Siswa</span>
            <span class="font-bold text-slate-900">${student.id}</span>
          </div>
          <div class="flex justify-between border-b border-slate-200 pb-1">
            <span class="text-slate-500">Batch</span>
            <span class="font-semibold text-slate-900">${student.batch}</span>
          </div>
          <div class="flex justify-between border-b border-slate-200 pb-1">
            <span class="text-slate-500">Nama Siswa</span>
            <span class="font-bold text-slate-900">${student.nama}</span>
          </div>
          <div class="flex justify-between border-b border-slate-200 pb-1">
            <span class="text-slate-500">Penempatan</span>
            <span class="font-semibold text-slate-900">${student.penempatan}</span>
          </div>
          <div class="flex justify-between border-b border-slate-200 pb-1">
            <span class="text-slate-500">Bidang</span>
            <span class="font-bold text-slate-900">${bidangTampil}</span>
          </div>
          <div class="flex justify-between border-b border-slate-200 pb-1">
            <span class="text-slate-500">Metode Bayar</span>
            <span class="font-bold text-slate-900">${metodeTampil}</span>
          </div>
        </div>

        <div class="bg-slate-50 border border-slate-300 rounded-lg p-3 space-y-1.5">
          <div class="flex justify-between items-center text-xs gap-2">
            <span class="text-slate-600 font-semibold shrink-0">Untuk Pembayaran</span>
            <span class="font-semibold text-slate-900 text-right">${ketTampil}</span>
          </div>
          <div class="flex justify-between items-center pt-1.5 border-t border-slate-200">
            <span class="text-xs text-slate-600 font-semibold">Jumlah Diterima</span>
            <span class="text-base font-extrabold text-slate-900">${formatRupiah(nominalBayar)}</span>
          </div>
          <div class="text-[11px] text-slate-600 italic">
            Terbilang: <span class="font-semibold text-slate-800">${terbilang(nominalBayar)}</span>
          </div>
        </div>
      </div>

      <div class="pt-3 border-t border-dashed border-slate-300 flex items-center justify-between gap-4">
        <span class="text-[11px] text-slate-500">Dokumen resmi LPK Bali Costa (1 Lembar)</span>
        <div class="px-4 py-1.5 border-2 border-emerald-700 bg-emerald-50 text-emerald-800 rounded-lg font-extrabold text-sm tracking-widest uppercase">
          status: TERVERIFIKASI
        </div>
      </div>
    </div>
  `;
}

function openReceiptModal(studentId, idx) {
  const student = state.students.find(s => s.id === studentId);
  if (!student) return;
  syncPaymentDraftFromForm(student);

  const item = student.cicilan[idx];
  if (!item) return;

  const tanggalBayar = item.tanggal || new Date().toISOString().slice(0, 10);
  item.tanggal = tanggalBayar;

  const defaultNo = `KW/${new Date().getFullYear()}/${student.id}/C${item.no}`;
  const defaultBidang = student.bidang || '';
  const defaultMetode = item.metodeBayar === 'Transfer' ? 'Transfer' : 'Cash';
  const defaultKet = `Pembayaran Cicilan ${item.no} - ${student.program}`;
  const pngName = `kwitansi-${student.id}-cicilan-${item.no}.png`.toLowerCase();

  const modal = document.getElementById('modal-container');
  modal.classList.remove('hidden');
  modal.classList.add('flex');

  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
      <div class="bg-slate-900 text-white px-6 py-4 flex items-center justify-between no-print">
        <div class="flex items-center gap-2.5">
          <i data-lucide="printer" class="w-5 h-5 text-amber-400"></i>
          <h3 class="text-base font-bold">Preview Kwitansi (Setengah A4)</h3>
        </div>
        <button type="button" data-close-modal="true" onclick="closeModal(event)" class="text-slate-400 hover:text-white transition-colors cursor-pointer">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <div class="p-5 overflow-y-auto space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs no-print">
          <div>
            <label class="block font-semibold text-slate-600 mb-1">No. Kwitansi</label>
            <input type="text" id="rcp-no" value="${defaultNo}" oninput="refreshAdminReceiptPreview('${student.id}', ${idx})" class="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Bidang</label>
            <input type="text" id="rcp-bidang" value="${defaultBidang}" placeholder="cth: Perawat Lansia" oninput="refreshAdminReceiptPreview('${student.id}', ${idx})" class="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Metode Pembayaran</label>
            <select id="rcp-metode" onchange="refreshAdminReceiptPreview('${student.id}', ${idx})" class="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg font-medium">
              <option value="Cash" ${defaultMetode === 'Cash' ? 'selected' : ''}>Cash</option>
              <option value="Transfer" ${defaultMetode === 'Transfer' ? 'selected' : ''}>Transfer</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Keterangan</label>
            <input type="text" id="rcp-ket" value="${defaultKet}" oninput="refreshAdminReceiptPreview('${student.id}', ${idx})" class="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg" />
          </div>
        </div>

        <div id="receipt-preview-wrapper">
          ${buildReceiptHtml({
            student,
            item,
            noKwitansi: defaultNo,
            bidang: defaultBidang,
            metode: defaultMetode,
            keterangan: defaultKet
          })}
        </div>
      </div>

      <div class="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-end gap-2.5 no-print">
        <button type="button" data-close-modal="true" onclick="closeModal(event)" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-semibold cursor-pointer">Tutup</button>
        <button type="button" onclick="downloadReceiptAsPng('receipt-print-area', '${pngName}')" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-sm cursor-pointer">
          <i data-lucide="image-down" class="w-4 h-4 text-emerald-400"></i>
          Download PNG
        </button>
        <button type="button" onclick="triggerReceiptPrint()" class="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shadow-sm cursor-pointer">
          <i data-lucide="printer" class="w-4 h-4"></i>
          Cetak / Save PDF
        </button>
      </div>
    </div>
  `;
  if (window.lucide) window.lucide.createIcons();
}

function triggerReceiptPrint() {
  setTimeout(() => {
    window.print();
  }, 60);
}

function refreshAdminReceiptPreview(studentId, idx) {
  const student = state.students.find(s => s.id === studentId);
  if (!student || !student.cicilan[idx]) return;

  const wrapper = document.getElementById('receipt-preview-wrapper');
  if (!wrapper) return;

  const metodeDipilih = document.getElementById('rcp-metode')?.value || 'Cash';
  student.cicilan[idx].metodeBayar = metodeDipilih;

  wrapper.innerHTML = buildReceiptHtml({
    student,
    item: student.cicilan[idx],
    noKwitansi: document.getElementById('rcp-no')?.value || '-',
    bidang: document.getElementById('rcp-bidang')?.value || '',
    metode: metodeDipilih,
    keterangan: document.getElementById('rcp-ket')?.value || ''
  });
}
// =========================================================
// IMPORT MASSAL SISWA DARI EXCEL (.XLSX / .XLS / .CSV)
// =========================================================

function downloadStudentImportTemplate() {
  const sampleRows = [
    {
      ID_SISWA: 'E5-111301',
      NAMA_LENGKAP: 'I MADE CONTOH SISWA',
      STATUS_SISWA: 'Masih Belajar',
      BATCH: 'BATCH 12',
      PENEMPATAN: 'OSAKA',
      BIDANG: 'Perawat Lansia',
      PROGRAM: 'Dana Talangan TG',
      NO_HP_WA: '081234567890',
      TEMPAT_TGL_LAHIR: 'Denpasar, 10 Mei 2002',
      JENIS_KELAMIN: 'Laki-laki',
      PENDIDIKAN: 'SMK Keperawatan',
      NAMA_ORTU: 'I Wayan Contoh',
      NO_HP_ORTU: '081298765432',
      ALAMAT: 'Jl. Raya Kerobokan, Badung, Bali',
      SERTIFIKAT: 'JFT-A2 + SSW Kaigo',
      HUTANG_LPK: 15000000,
      KELAS_TAMBAHAN: 0,
      BATAS_MULAI: 'Setelah Gaji Pertama di Jepang',
      CATATAN: ''
    }
  ];

  const ws = XLSX.utils.json_to_sheet(sampleRows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Template_Siswa');
  XLSX.writeFile(wb, 'Template_Import_Siswa_LPK_Bali_Costa.xlsx');
}

function openImportStudentsModal() {
  const modal = document.getElementById('modal-container');
  modal.classList.remove('hidden');
  modal.classList.add('flex');

  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden my-auto">
      <div class="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <i data-lucide="file-spreadsheet" class="w-5 h-5 text-emerald-400"></i>
          <h3 class="text-base font-bold">Import Data Siswa dari Excel / CSV</h3>
        </div>
        <button type="button" onclick="closeModal()" class="text-slate-400 hover:text-white cursor-pointer"><i data-lucide="x" class="w-5 h-5"></i></button>
      </div>

      <form onsubmit="handleImportStudentsExcel(event)" class="p-6 space-y-4 text-xs">
        <div class="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 space-y-2">
          <p class="font-bold">Panduan Singkat:</p>
          <ul class="list-disc pl-4 space-y-1">
            <li>Unduh template Excel di bawah, lalu copy-paste data dari file Excel lama kamu ke kolom yang sesuai.</li>
            <li>Kolom wajib: <strong>NAMA_LENGKAP</strong> (jika <code>ID_SISWA</code> kosong, sistem otomatis membuat ID unik).</li>
            <li>Pilihan <strong>STATUS_SISWA</strong>: <code>Masih Belajar</code>, <code>Nunggu Interview</code>, <code>Proses COE / Visa</code>, <code>Kerja di Jepang</code>, <code>Selesai / Lunas</code>, <code>Resign</code>, <code>Back to Bali</code>.</li>
          </ul>
          <button type="button" onclick="downloadStudentImportTemplate()" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold mt-1 cursor-pointer">
            <i data-lucide="download" class="w-3.5 h-3.5 text-amber-400"></i>
            Download Template Excel (.xlsx)
          </button>
        </div>

        <div>
          <label class="block font-bold text-slate-700 mb-1.5">Pilih File Excel (.xlsx / .xls / .csv) *</label>
          <input type="file" id="import-excel-file" accept=".xlsx,.xls,.csv" required class="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-emerald-600 file:text-white file:font-bold cursor-pointer" />
        </div>

        <div class="flex items-center gap-2">
          <input type="checkbox" id="import-create-cicilan" checked class="rounded border-slate-300" />
          <label for="import-create-cicilan" class="text-slate-700 font-semibold">Otomatis buatkan 6 slot tagihan cicilan default untuk siswa baru</label>
        </div>

        <div class="pt-3 border-t border-slate-100 flex justify-end gap-2">
          <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold cursor-pointer">Batal</button>
          <button type="submit" id="btn-import-excel" class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer">Mulai Import Data</button>
        </div>
      </form>
    </div>
  `;
  if (window.lucide) window.lucide.createIcons();
}

async function handleImportStudentsExcel(e) {
  e.preventDefault();
  const fileInput = document.getElementById('import-excel-file');
  const file = fileInput?.files?.[0];
  if (!file) return;

  const btn = document.getElementById('btn-import-excel');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Memproses...';
  }

  try {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    const rawRows = XLSX.utils.sheet_to_json(firstSheet, { defval: '' });

    if (!rawRows.length) {
      throw new Error('File Excel kosong atau tidak memiliki baris data.');
    }

    const existingIds = new Set((state.students || []).map(s => String(s.id).toUpperCase()));
    const validStages = new Set(STUDENT_STAGE_OPTIONS);
    const createCicilan = document.getElementById('import-create-cicilan')?.checked;

    const studentsToUpsert = [];
    const newStudentIds = [];

    rawRows.forEach((row, idx) => {
      // Normalisasi nama header agar fleksibel huruf besar/kecil/spasi
      const norm = {};
      Object.keys(row).forEach(k => {
        norm[k.trim().toUpperCase().replace(/\s+/g, '_')] = row[k];
      });

      const nama = String(norm.NAMA_LENGKAP || norm.NAMA || '').trim().toUpperCase();
      if (!nama) return;

      let idVal = String(norm.ID_SISWA || norm.ID || '').trim().toUpperCase();
      if (!idVal) {
        idVal = `BC-${String(Date.now()).slice(-4)}${String(idx + 1).padStart(3, '0')}`;
      }

      const rawStatus = String(norm.STATUS_SISWA || norm.STATUS || 'Kerja di Jepang').trim();
      const matchedStatus = [...validStages].find(st => st.toLowerCase() === rawStatus.toLowerCase()) || 'Kerja di Jepang';

      const isBrandNew = !existingIds.has(idVal);
      if (isBrandNew) {
        newStudentIds.push(idVal);
        existingIds.add(idVal);
      }

      studentsToUpsert.push({
        id: idVal,
        nama,
        status_siswa: matchedStatus,
        batch: String(norm.BATCH || 'BATCH 1').trim().toUpperCase(),
        penempatan: String(norm.PENEMPATAN || 'BELUM PENEMPATAN').trim().toUpperCase(),
        bidang: String(norm.BIDANG || '').trim(),
        program: String(norm.PROGRAM || 'Dana Talangan TG').trim(),
        no_hp_wa: String(norm.NO_HP_WA || norm.NO_HP || norm.WA || '').trim(),
        tempat_tgl_lahir: String(norm.TEMPAT_TGL_LAHIR || norm.TTL || '').trim(),
        jenis_kelamin: String(norm.JENIS_KELAMIN || norm.GENDER || '').trim(),
        pendidikan_terakhir: String(norm.PENDIDIKAN || norm.PENDIDIKAN_TERAKHIR || '').trim(),
        nama_ortu: String(norm.NAMA_ORTU || norm.ORANG_TUA || '').trim(),
        no_hp_ortu: String(norm.NO_HP_ORTU || '').trim(),
        alamat: String(norm.ALAMAT || '').trim(),
        sertifikat_bahasa: String(norm.SERTIFIKAT || norm.SERTIFIKAT_BAHASA || '').trim(),
        hutang_lpk: Math.max(0, Number(String(norm.HUTANG_LPK || 15000000).replace(/\D/g, '')) || 0),
        kelas_tambahan: Math.max(0, Number(String(norm.KELAS_TAMBAHAN || 0).replace(/\D/g, '')) || 0),
        batas_mulai: String(norm.BATAS_MULAI || 'Setelah Gaji Pertama di Jepang').trim(),
        catatan_siswa: String(norm.CATATAN || norm.CATATAN_SISWA || '').trim()
      });
    });

    if (!studentsToUpsert.length) {
      throw new Error('Tidak ditemukan kolom NAMA_LENGKAP atau NAMA yang valid di Excel.');
    }

    const { error: errUpsert } = await sbClient
      .from('siswa')
      .upsert(studentsToUpsert, { onConflict: 'id' });
    if (errUpsert) throw new Error(errUpsert.message);

    if (createCicilan && newStudentIds.length > 0) {
      const cicilanRows = [];
      newStudentIds.forEach(sid => {
        [2000000, 2000000, 2500000, 2500000, 3000000, 3000000].forEach((nom, i) => {
          cicilanRows.push({
            siswa_id: sid,
            urutan: i + 1,
            label: `CICILAN ${i + 1}`,
            tanggal_bayar: null,
            metode_bayar: 'Cash',
            nominal_tagihan: nom,
            terbayar: 0
          });
        });
      });

      const { error: errCicilan } = await sbClient.from('cicilan').insert(cicilanRows);
      if (errCicilan) throw new Error(errCicilan.message);
    }

    await fetchAllStudents();
    closeModal();
    triggerAdminRender();
    showToast(`Berhasil mengimport ${studentsToUpsert.length} data siswa dari Excel!`, 'success');
  } catch (err) {
    showToast('Gagal import Excel: ' + err.message, 'error');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Mulai Import Data';
    }
  }
}
