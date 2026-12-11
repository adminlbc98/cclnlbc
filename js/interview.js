// =========================================================
// MODUL KANDIDAT SIAP INTERVIEW (EXCEL LIST & DETAIL)
// =========================================================

const interviewState = {
  list: [],
  searchQuery: '',
  filterSsw: 'Semua',
  filterBahasa: 'Semua',
  filterStatus: 'Semua',
  selectedCandidateId: null, // null = tampilan tabel Excel, diisi id = tampilan detail kandidat
  tempPhotoBlob: null,
  tempCvFile: null
};

const NAMA_BULAN_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

// Format nilai bulan_ready ('YYYY-MM' -> 'Januari 2027', tetap dukung teks lama)
function formatBulanReadyDisplay(val) {
  if (!val) return '-';
  const str = String(val).trim();
  const match = /^(\d{4})-(\d{2})$/.exec(str);
  if (match) {
    const year = match[1];
    const monthIdx = parseInt(match[2], 10) - 1;
    if (monthIdx >= 0 && monthIdx < 12) {
      return `${NAMA_BULAN_ID[monthIdx]} ${year}`;
    }
  }
  return str;
}

// Konversi teks bulan lama ('Januari 2027') ke '2027-01' untuk value <input type="month">
function toMonthInputValue(val) {
  if (!val) return '';
  const str = String(val).trim();
  if (/^\d{4}-\d{2}$/.test(str)) return str;
  const parts = str.split(/\s+/);
  if (parts.length === 2) {
    const mIdx = NAMA_BULAN_ID.findIndex(b => b.toLowerCase() === parts[0].toLowerCase());
    if (mIdx !== -1 && /^\d{4}$/.test(parts[1])) {
      return `${parts[1]}-${String(mIdx + 1).padStart(2, '0')}`;
    }
  }
  return '';
}

// Hitung usia otomatis dari tanggal lahir (YYYY-MM-DD)
function calculateAgeFromDob(dobStr) {
  if (!dobStr) return '-';
  const dob = new Date(dobStr);
  if (Number.isNaN(dob.getTime())) return '-';
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age >= 0 ? age : 0;
}

// Hitung BMI otomatis & kategori standar
function calculateBmiData(tbCm, bbKg) {
  const tb = Number(tbCm);
  const bb = Number(bbKg);
  if (!tb || !bb || tb <= 0 || bb <= 0) {
    return { value: '-', category: '-', badgeClass: 'bg-slate-100 text-slate-600' };
  }
  const heightM = tb / 100;
  const bmi = bb / (heightM * heightM);
  const rounded = bmi.toFixed(1);

  if (bmi < 18.5) {
    return { value: rounded, category: 'Kurus', badgeClass: 'bg-amber-100 text-amber-800 border-amber-200' };
  }
  if (bmi < 25.0) {
    return { value: rounded, category: 'Normal / Ideal', badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
  }
  if (bmi < 30.0) {
    return { value: rounded, category: 'Gemuk', badgeClass: 'bg-orange-100 text-orange-800 border-orange-200' };
  }
  return { value: rounded, category: 'Obesitas', badgeClass: 'bg-red-100 text-red-800 border-red-200' };
}

function formatDobDisplay(dobStr) {
  if (!dobStr) return '-';
  const parts = String(dobStr).split('-');
  if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
  return dobStr;
}

function getDisplaySsw(c) {
  if (c.bidang_ssw === 'Lainnya' && c.bidang_ssw_lainnya) {
    return `Lainnya (${c.bidang_ssw_lainnya})`;
  }
  return c.bidang_ssw || '-';
}

function getStatusSiswaBadge(status) {
  if (status === 'Lulus / Naitei') {
    return 'bg-emerald-100 text-emerald-800 border-emerald-300';
  }
  if (status === 'Proses Interview') {
    return 'bg-amber-100 text-amber-800 border-amber-300';
  }
  if (status === 'Kelas Kaiwa/Belum Cukup') {
    return 'bg-purple-100 text-purple-800 border-purple-300';
  }
  return 'bg-sky-100 text-sky-800 border-sky-300';
}

async function fetchInterviewCandidates() {
  const { data, error } = await sbClient
    .from('kandidat_interview')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error('Gagal memuat data kandidat interview: ' + error.message);
  interviewState.list = data || [];
}

async function openInterviewPage() {
  try {
    await fetchInterviewCandidates();
  } catch (err) {
    showToast(err.message, 'error');
  }
  interviewState.selectedCandidateId = null;
  setAdminView('interview');
}

async function refreshInterviewView() {
  try {
    await fetchInterviewCandidates();
    renderAdminPortal();
    showToast('Daftar kandidat interview diperbarui.', 'info');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function openCandidateDetail(id) {
  interviewState.selectedCandidateId = id;
  renderAdminPortal();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function backToCandidateExcelList() {
  interviewState.selectedCandidateId = null;
  renderAdminPortal();
}

function handleInterviewSearch(val) {
  interviewState.searchQuery = val;
  renderAdminPortal();
  const el = document.getElementById('int-search-input');
  if (el) {
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }
}

function handleInterviewFilter(type, val) {
  if (type === 'ssw') interviewState.filterSsw = val;
  if (type === 'bahasa') interviewState.filterBahasa = val;
  if (type === 'status') interviewState.filterStatus = val;
  renderAdminPortal();
}

function getFilteredCandidates() {
  const q = interviewState.searchQuery.toLowerCase();
  return interviewState.list.filter(c => {
    const matchSsw = interviewState.filterSsw === 'Semua' || c.bidang_ssw === interviewState.filterSsw;
    const matchBahasa = interviewState.filterBahasa === 'Semua' || c.sertifikat_bahasa === interviewState.filterBahasa;
    const matchStatus = interviewState.filterStatus === 'Semua' || c.status_interview === interviewState.filterStatus;
    const bulanText = formatBulanReadyDisplay(c.bulan_ready).toLowerCase();
    const matchQuery = !q ||
      (c.nama_lengkap || '').toLowerCase().includes(q) ||
      (c.domisili || '').toLowerCase().includes(q) ||
      bulanText.includes(q) ||
      (c.bidang_ssw || '').toLowerCase().includes(q) ||
      (c.bidang_ssw_lainnya || '').toLowerCase().includes(q) ||
      (c.keterangan || '').toLowerCase().includes(q);
    return matchSsw && matchBahasa && matchStatus && matchQuery;
  });
}

function exportCandidatesToCsv() {
  const rows = getFilteredCandidates();
  if (!rows.length) {
    showToast('Tidak ada data kandidat untuk di-export.', 'error');
    return;
  }

  const headers = [
    'No', 'Nama Lengkap', 'Tanggal Lahir', 'Usia (Th)', 'Gender',
    'Tinggi (cm)', 'Berat (kg)', 'BMI', 'Kategori BMI',
    'Sertifikat Bahasa', 'Bidang SSW', 'SIM Mobil', 'Paspor',
    'Pernikahan', 'Pengalaman', 'Domisili', 'Bulan Ready', 'Status Siswa', 'Keterangan'
  ];

  const csvLines = [headers.join(',')];
  rows.forEach((c, idx) => {
    const usia = calculateAgeFromDob(c.tanggal_lahir);
    const bmi = calculateBmiData(c.tinggi_badan, c.berat_badan);
    const cols = [
      idx + 1,
      c.nama_lengkap,
      formatDobDisplay(c.tanggal_lahir),
      usia,
      c.gender,
      c.tinggi_badan,
      c.berat_badan,
      bmi.value,
      bmi.category,
      c.sertifikat_bahasa,
      getDisplaySsw(c),
      c.sim_mobil,
      c.status_paspor,
      c.status_pernikahan,
      c.pengalaman_kerja,
      c.domisili,
      formatBulanReadyDisplay(c.bulan_ready),
      c.status_interview,
      c.keterangan
    ].map(v => `"${String(v ?? '').replace(/"/g, '""')}"`);
    csvLines.push(cols.join(','));
  });

  const blob = new Blob(['\uFEFF' + csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Kandidat_Interview_LPK_Bali_Costa_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('File Excel (CSV) kandidat berhasil diunduh.', 'success');
}

// =========================================================
// RENDER UTAMA (EXCEL LIST vs DETAIL KANDIDAT)
// =========================================================
function renderInterviewPage() {
  const selected = interviewState.selectedCandidateId
    ? interviewState.list.find(c => c.id === interviewState.selectedCandidateId)
    : null;

  return `
    <header class="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-xl bg-white p-1 flex items-center justify-center shrink-0">
            <img src="${LOGO_URL}" alt="Logo LPK Bali Costa" class="w-full h-full object-contain" />
          </div>
          <div>
            <h1 class="text-base sm:text-lg font-bold tracking-tight">KANDIDAT SIAP INTERVIEW - LPK BALI COSTA</h1>
            <p class="text-xs text-slate-300">Database Kandidat Matching, JFT/JLPT, SSW &amp; CV Online</p>
          </div>
        </div>
        <div class="flex items-center gap-2">
          ${adminPortalState.role === 'admin' ? `
            <button type="button" onclick="setAdminView('menu')" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold border border-slate-700 cursor-pointer">
              <i data-lucide="layout-grid" class="w-3.5 h-3.5"></i>
              Menu
            </button>
          ` : `
            <span class="px-3 py-2 rounded-xl bg-slate-800 text-amber-300 text-xs font-semibold border border-slate-700">
              Mode Sensei
            </span>
          `}
          <button type="button" onclick="openPartnersPage()" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 cursor-pointer">
            <i data-lucide="handshake" class="w-3.5 h-3.5 text-indigo-400"></i>
            TSK &amp; P3MI
          </button>
          <button type="button" onclick="portalLogout()" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 cursor-pointer">
            <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
            Keluar
          </button>
        </div>
      </div>
    </header>

    <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6">
      ${selected ? renderCandidateDetailView(selected) : renderCandidateExcelTableView()}
    </main>
  `;
}

// =========================================================
// TAMPILAN 1: LIST GAYA EXCEL
// =========================================================
function renderCandidateExcelTableView() {
  const filtered = getFilteredCandidates();
  const readyCount = interviewState.list.filter(c => c.status_interview === 'Ready').length;

  return `
    <div class="space-y-4">
      <!-- TOOLBAR & FILTER -->
      <div class="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-sm sm:text-base font-extrabold text-slate-900">
              Daftar Kandidat Siap Interview (${filtered.length} dari ${interviewState.list.length} Siswa)
            </h2>
            <p class="text-xs text-slate-500">
              Status Ready: <strong class="text-emerald-700">${readyCount} Kandidat</strong> &bull; Klik baris siswa mana saja untuk membuka profil lengkap &amp; CV.
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button type="button" onclick="refreshInterviewView()" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer">
              <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
              Refresh
            </button>
            <button type="button" onclick="exportCandidatesToCsv()" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-xs cursor-pointer">
              <i data-lucide="file-spreadsheet" class="w-3.5 h-3.5"></i>
              Export Excel (.CSV)
            </button>
            <button type="button" onclick="openCandidateFormModal()" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs cursor-pointer">
              <i data-lucide="user-plus" class="w-3.5 h-3.5"></i>
              Tambah Kandidat
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
          <input type="text" id="int-search-input" value="${escapeHtml(interviewState.searchQuery)}" oninput="handleInterviewSearch(this.value)" placeholder="Cari nama, domisili, bulan ready..." class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white" />

          <select onchange="handleInterviewFilter('ssw', this.value)" class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700">
            <option value="Semua" ${interviewState.filterSsw === 'Semua' ? 'selected' : ''}>Semua Bidang SSW</option>
            <option value="Caregiver (Kaigo)" ${interviewState.filterSsw === 'Caregiver (Kaigo)' ? 'selected' : ''}>Caregiver (Kaigo)</option>
            <option value="Agriculture (Pertanian)" ${interviewState.filterSsw === 'Agriculture (Pertanian)' ? 'selected' : ''}>Agriculture (Pertanian)</option>
            <option value="Lainnya" ${interviewState.filterSsw === 'Lainnya' ? 'selected' : ''}>Lainnya</option>
          </select>

          <select onchange="handleInterviewFilter('bahasa', this.value)" class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700">
            <option value="Semua" ${interviewState.filterBahasa === 'Semua' ? 'selected' : ''}>Semua Sertifikat Bahasa</option>
            <option value="JFT-Basic A2" ${interviewState.filterBahasa === 'JFT-Basic A2' ? 'selected' : ''}>JFT-Basic A2</option>
            <option value="JLPT N4" ${interviewState.filterBahasa === 'JLPT N4' ? 'selected' : ''}>JLPT N4</option>
            <option value="JLPT N3" ${interviewState.filterBahasa === 'JLPT N3' ? 'selected' : ''}>JLPT N3</option>
            <option value="JLPT N2" ${interviewState.filterBahasa === 'JLPT N2' ? 'selected' : ''}>JLPT N2</option>
            <option value="JLPT N1" ${interviewState.filterBahasa === 'JLPT N1' ? 'selected' : ''}>JLPT N1</option>
            <option value="Belum Lulus / Proses Ujian" ${interviewState.filterBahasa === 'Belum Lulus / Proses Ujian' ? 'selected' : ''}>Belum Lulus / Proses Ujian</option>
          </select>

          <select onchange="handleInterviewFilter('status', this.value)" class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700">
            <option value="Semua" ${interviewState.filterStatus === 'Semua' ? 'selected' : ''}>Semua Status Siswa</option>
            <option value="Ready" ${interviewState.filterStatus === 'Ready' ? 'selected' : ''}>Ready</option>
            <option value="Kelas Kaiwa/Belum Cukup" ${interviewState.filterStatus === 'Kelas Kaiwa/Belum Cukup' ? 'selected' : ''}>Kelas Kaiwa/Belum Cukup</option>
            <option value="Proses Interview" ${interviewState.filterStatus === 'Proses Interview' ? 'selected' : ''}>Proses Interview</option>
            <option value="Lulus / Naitei" ${interviewState.filterStatus === 'Lulus / Naitei' ? 'selected' : ''}>Lulus / Naitei</option>
          </select>
        </div>
      </div>

      <!-- TABEL EXCEL GRID -->
      <div class="bg-white rounded-2xl border border-slate-300 shadow-sm overflow-hidden">
        <div class="overflow-x-auto max-h-[68vh]">
          <table class="w-full border-collapse text-left text-xs whitespace-nowrap">
            <thead class="bg-slate-800 text-white sticky top-0 z-10 select-none">
              <tr>
                <th class="border border-slate-700 px-2.5 py-2.5 text-center font-bold w-10">No</th>
                <th class="border border-slate-700 px-2.5 py-2.5 text-center font-bold w-12">Foto</th>
                <th class="border border-slate-700 px-3 py-2.5 font-bold">Nama Lengkap</th>
                <th class="border border-slate-700 px-2.5 py-2.5 text-center font-bold">L/P</th>
                <th class="border border-slate-700 px-2.5 py-2.5 text-center font-bold">Tgl Lahir</th>
                <th class="border border-slate-700 px-2.5 py-2.5 text-center font-bold">Usia</th>
                <th class="border border-slate-700 px-2.5 py-2.5 text-center font-bold">TB / BB</th>
                <th class="border border-slate-700 px-2.5 py-2.5 text-center font-bold">BMI (Standar)</th>
                <th class="border border-slate-700 px-3 py-2.5 font-bold">Sertifikat Bahasa</th>
                <th class="border border-slate-700 px-3 py-2.5 font-bold">Bidang SSW</th>
                <th class="border border-slate-700 px-2.5 py-2.5 text-center font-bold">SIM Mobil</th>
                <th class="border border-slate-700 px-2.5 py-2.5 text-center font-bold">Paspor</th>
                <th class="border border-slate-700 px-3 py-2.5 font-bold">Bulan Ready</th>
                <th class="border border-slate-700 px-2.5 py-2.5 text-center font-bold">CV</th>
                <th class="border border-slate-700 px-2.5 py-2.5 text-center font-bold">Status Siswa</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200">
              ${filtered.length === 0 ? `
                <tr>
                  <td colspan="15" class="px-4 py-12 text-center text-slate-500">
                    Belum ada data kandidat siap interview sesuai filter. Klik <strong>Tambah Kandidat</strong> untuk menginput data baru.
                  </td>
                </tr>
              ` : filtered.map((c, idx) => {
                const usia = calculateAgeFromDob(c.tanggal_lahir);
                const bmi = calculateBmiData(c.tinggi_badan, c.berat_badan);
                const statusBadge = getStatusSiswaBadge(c.status_interview);
                const isSimAda = c.sim_mobil && c.sim_mobil !== 'Tidak Ada';

                return `
                  <tr onclick="openCandidateDetail('${c.id}')" class="${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'} hover:bg-amber-50/80 transition-colors cursor-pointer">
                    <td class="border border-slate-200 px-2.5 py-2 text-center font-semibold text-slate-500">${idx + 1}</td>
                    <td class="border border-slate-200 px-2 py-1.5 text-center">
                      ${c.foto_url ? `
                        <img src="${escapeHtml(c.foto_url)}" alt="" class="w-8 h-9 rounded-md object-cover mx-auto border border-slate-300" />
                      ` : `
                        <div class="w-8 h-9 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto text-slate-400">
                          <i data-lucide="user" class="w-3.5 h-3.5"></i>
                        </div>
                      `}
                    </td>
                    <td class="border border-slate-200 px-3 py-2 font-bold text-slate-900">${escapeHtml(c.nama_lengkap)}</td>
                    <td class="border border-slate-200 px-2.5 py-2 text-center font-semibold">${c.gender === 'Wanita' ? 'P' : 'L'}</td>
                    <td class="border border-slate-200 px-2.5 py-2 text-center text-slate-600">${formatDobDisplay(c.tanggal_lahir)}</td>
                    <td class="border border-slate-200 px-2.5 py-2 text-center font-bold text-slate-800">${usia} Th</td>
                    <td class="border border-slate-200 px-2.5 py-2 text-center text-slate-700">${c.tinggi_badan} cm / ${c.berat_badan} kg</td>
                    <td class="border border-slate-200 px-2.5 py-2 text-center">
                      <span class="px-2 py-0.5 rounded-md border text-[11px] font-bold ${bmi.badgeClass}">
                        ${bmi.value} (${bmi.category})
                      </span>
                    </td>
                    <td class="border border-slate-200 px-3 py-2 font-bold text-indigo-800">${escapeHtml(c.sertifikat_bahasa)}</td>
                    <td class="border border-slate-200 px-3 py-2 font-semibold text-slate-800">${escapeHtml(getDisplaySsw(c))}</td>
                    <td class="border border-slate-200 px-2.5 py-2 text-center">
                      <span class="font-semibold ${isSimAda ? 'text-emerald-700' : 'text-slate-400'}">${isSimAda ? 'Ada' : 'Tidak Ada'}</span>
                    </td>
                    <td class="border border-slate-200 px-2.5 py-2 text-center text-slate-700">${escapeHtml(c.status_paspor || '-')}</td>
                    <td class="border border-slate-200 px-3 py-2 font-bold text-amber-800">${escapeHtml(formatBulanReadyDisplay(c.bulan_ready))}</td>
                    <td class="border border-slate-200 px-2.5 py-2 text-center">
                      ${c.cv_url ? `
                        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                          <i data-lucide="file-text" class="w-3 h-3"></i> Ada
                        </span>
                      ` : '<span class="text-slate-400">-</span>'}
                    </td>
                    <td class="border border-slate-200 px-2.5 py-2 text-center">
                      <span class="px-2 py-0.5 rounded-full border text-[11px] font-bold ${statusBadge}">
                        ${escapeHtml(c.status_interview)}
                      </span>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

// =========================================================
// TAMPILAN 2: DETAIL PROFIL KANDIDAT (SAAT BARIS DIKLIK)
// =========================================================
function renderCandidateDetailView(c) {
  const usia = calculateAgeFromDob(c.tanggal_lahir);
  const bmi = calculateBmiData(c.tinggi_badan, c.berat_badan);
  const isSimAda = c.sim_mobil && c.sim_mobil !== 'Tidak Ada';

  return `
    <div class="space-y-4">
      <!-- TOP BAR KEMBALI KE LIST EXCEL -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onclick="backToCandidateExcelList()" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-bold shadow-xs cursor-pointer">
          <i data-lucide="arrow-left" class="w-4 h-4"></i>
          Kembali ke List Excel Kandidat
        </button>

        <div class="flex flex-wrap items-center gap-2">
          <select onchange="updateCandidateInterviewStatus('${c.id}', this.value)" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-800">
            <option value="Ready" ${c.status_interview === 'Ready' ? 'selected' : ''}>Status Siswa: Ready</option>
            <option value="Kelas Kaiwa/Belum Cukup" ${c.status_interview === 'Kelas Kaiwa/Belum Cukup' ? 'selected' : ''}>Status Siswa: Kelas Kaiwa/Belum Cukup</option>
            <option value="Proses Interview" ${c.status_interview === 'Proses Interview' ? 'selected' : ''}>Status Siswa: Proses Interview</option>
            <option value="Lulus / Naitei" ${c.status_interview === 'Lulus / Naitei' ? 'selected' : ''}>Status Siswa: Lulus / Naitei</option>
          </select>

          <button type="button" onclick="openCandidateFormModal('${c.id}')" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs cursor-pointer">
            <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
            Edit Data
          </button>

          <button type="button" onclick="handleDeleteCandidate('${c.id}', '${escapeHtml(c.nama_lengkap).replace(/'/g, "\\'")}')" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs cursor-pointer">
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            Hapus
          </button>
        </div>
      </div>

      <!-- HEADER PROFIL KANDIDAT -->
      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 flex flex-col sm:flex-row items-start gap-5">
        <div class="shrink-0">
          ${c.foto_url ? `
            <button type="button" onclick="openPhotoPreviewModal('${escapeHtml(c.foto_url)}', '${escapeHtml(c.nama_lengkap).replace(/'/g, "\\'")}')" class="group relative block w-32 h-40 rounded-2xl overflow-hidden border-2 border-slate-200 hover:border-amber-500 shadow-xs cursor-pointer" title="Klik untuk perbesar foto">
              <img src="${escapeHtml(c.foto_url)}" alt="${escapeHtml(c.nama_lengkap)}" class="w-full h-full object-cover" />
              <span class="absolute inset-x-0 bottom-0 bg-slate-900/75 text-white text-[10px] font-semibold py-1 text-center opacity-0 group-hover:opacity-100 transition-opacity">Perbesar Foto</span>
            </button>
          ` : `
            <div class="w-32 h-40 rounded-2xl bg-slate-100 border border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 p-3 text-center">
              <i data-lucide="user" class="w-8 h-8 mb-1"></i>
              <span class="text-[11px] font-medium">Belum Ada Foto</span>
            </div>
          `}
        </div>

        <div class="flex-1 space-y-3">
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-900 text-xs font-extrabold">${escapeHtml(c.sertifikat_bahasa)}</span>
              <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-extrabold">${escapeHtml(getDisplaySsw(c))}</span>
              <span class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-extrabold">Ready: ${escapeHtml(formatBulanReadyDisplay(c.bulan_ready))}</span>
            </div>
            <h2 class="text-2xl font-extrabold text-slate-900 mt-2">${escapeHtml(c.nama_lengkap)}</h2>
            <p class="text-xs sm:text-sm text-slate-600 mt-0.5">
              ${escapeHtml(c.gender)} &bull; Usia <strong>${usia} Tahun</strong> (${formatDobDisplay(c.tanggal_lahir)}) &bull; Domisili: <strong>${escapeHtml(c.domisili || '-')}</strong>
            </p>
          </div>

          <!-- TOMBOL LIHAT CV ONLINE -->
          <div class="pt-1 flex flex-wrap items-center gap-2.5">
            ${c.cv_url ? `
              <button type="button" onclick="openOnlineCvViewer('${escapeHtml(c.cv_url)}', '${escapeHtml(c.nama_lengkap).replace(/'/g, "\\'")}')" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs cursor-pointer">
                <i data-lucide="file-text" class="w-4 h-4 text-amber-400"></i>
                Lihat CV Online (${escapeHtml(c.cv_nama_file || 'Dokumen CV')})
              </button>
              <a href="${escapeHtml(c.cv_url)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold">
                <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
                Buka di Tab Baru
              </a>
            ` : `
              <span class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 text-slate-500 text-xs font-semibold">
                <i data-lucide="file-x" class="w-4 h-4"></i>
                CV Belum Diupload (Klik Edit Data untuk upload CV)
              </span>
            `}
          </div>
        </div>
      </div>

      <!-- KARTU RINCIAN LENGKAP -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        ${renderCategoryCard({
          badgeNum: '1',
          title: 'Data Fisik, BMI & Kelengkapan Dokumen',
          accentClass: 'bg-sky-50/90',
          badgeClass: 'bg-sky-700 text-white',
          rows: [
            { label: 'Tanggal Lahir & Usia', value: `${formatDobDisplay(c.tanggal_lahir)} (${usia} Tahun)` },
            { label: 'Jenis Kelamin', value: escapeHtml(c.gender) },
            { label: 'Tinggi / Berat Badan', value: `${c.tinggi_badan} cm / ${c.berat_badan} kg` },
            { label: 'Perhitungan BMI Otomatis', value: `<span class="px-2 py-0.5 rounded-md border font-bold ${bmi.badgeClass}">${bmi.value} &mdash; ${bmi.category}</span>` },
            { label: 'SIM Mobil', value: isSimAda ? 'Ada' : 'Tidak Ada' },
            { label: 'Status Paspor', value: escapeHtml(c.status_paspor || '-') },
            { label: 'Status Pernikahan', value: escapeHtml(c.status_pernikahan || '-'), fullWidth: true }
          ]
        })}

        ${renderCategoryCard({
          badgeNum: '2',
          title: 'Kualifikasi Bahasa, SSW & Kesiapan',
          accentClass: 'bg-emerald-50/90',
          badgeClass: 'bg-emerald-700 text-white',
          rows: [
            { label: 'Sertifikat Bahasa Jepang', value: escapeHtml(c.sertifikat_bahasa) },
            { label: 'Bidang SSW', value: escapeHtml(getDisplaySsw(c)) },
            { label: 'Bulan Ready Interview', value: escapeHtml(formatBulanReadyDisplay(c.bulan_ready)) },
            { label: 'Status Siswa', value: escapeHtml(c.status_interview) },
            { label: 'Pengalaman Kerja / Magang', value: escapeHtml(c.pengalaman_kerja || '-') },
            { label: 'Domisili / Asal Daerah', value: escapeHtml(c.domisili || '-') },
            { label: 'Keterangan Tambahan', value: escapeHtml(c.keterangan || '-'), fullWidth: true }
          ]
        })}
      </div>
    </div>
  `;
}

// Modal pratinjau CV Online (PDF maupun Gambar)
function openOnlineCvViewer(cvUrl, candidateName) {
  if (!cvUrl) return;
  const isPdf = /\.pdf(\?|$)/i.test(cvUrl);
  const modal = document.getElementById('modal-container');
  modal.classList.remove('hidden');
  modal.classList.add('flex');

  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl overflow-hidden my-auto">
      <div class="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between gap-3">
        <div class="flex items-center gap-2 min-w-0">
          <i data-lucide="file-text" class="w-4 h-4 text-amber-400 shrink-0"></i>
          <h3 class="text-xs sm:text-sm font-bold truncate">CV Online &mdash; ${escapeHtml(candidateName)}</h3>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <a href="${escapeHtml(cvUrl)}" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold">
            Download / Tab Baru
          </a>
          <button type="button" onclick="closeModal()" class="text-slate-400 hover:text-white cursor-pointer">
            <i data-lucide="x" class="w-5 h-5"></i>
          </button>
        </div>
      </div>
      <div class="bg-slate-100 p-2 sm:p-4 h-[78vh] flex items-center justify-center">
        ${isPdf
          ? `<iframe src="${escapeHtml(cvUrl)}" class="w-full h-full rounded-xl border border-slate-300 bg-white"></iframe>`
          : `<img src="${escapeHtml(cvUrl)}" alt="CV ${escapeHtml(candidateName)}" class="max-h-full max-w-full rounded-xl object-contain shadow-sm" />`
        }
      </div>
    </div>
  `;
  refreshIconsSafe();
}

// =========================================================
// MODAL TAMBAH / EDIT KANDIDAT INTERVIEW
// =========================================================
function compressCandidatePhoto(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca foto.'));
    reader.onload = ev => {
      const img = new Image();
      img.onerror = () => reject(new Error('File foto tidak valid.'));
      img.onload = () => {
        const maxDim = 800;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) { h = Math.round((h * maxDim) / w); w = maxDim; }
          else { w = Math.round((w * maxDim) / h); h = maxDim; }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Gagal kompresi foto.')), 'image/jpeg', 0.85);
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
}

async function handleCandidatePhotoPick(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const blob = await compressCandidatePhoto(file);
    interviewState.tempPhotoBlob = blob;
    const label = document.getElementById('cand-foto-status');
    if (label) label.textContent = `Foto siap upload (${Math.round(blob.size / 1024)} KB)`;
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function handleCandidateCvPick(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  if (file.size > 10 * 1024 * 1024) {
    showToast('Ukuran file CV maksimal 10 MB.', 'error');
    e.target.value = '';
    return;
  }
  interviewState.tempCvFile = file;
  const label = document.getElementById('cand-cv-status');
  if (label) label.textContent = `File terpilih: ${file.name}`;
}

function updateLiveCandidateCalculators() {
  const dob = document.getElementById('cand-dob')?.value || '';
  const tb = document.getElementById('cand-tb')?.value || '';
  const bb = document.getElementById('cand-bb')?.value || '';

  const usiaEl = document.getElementById('cand-live-usia');
  if (usiaEl) {
    const u = calculateAgeFromDob(dob);
    usiaEl.textContent = u !== '-' ? `${u} Tahun` : '-';
  }

  const bmiEl = document.getElementById('cand-live-bmi');
  if (bmiEl) {
    const b = calculateBmiData(tb, bb);
    bmiEl.textContent = b.value !== '-' ? `${b.value} (${b.category})` : '-';
  }
}

function toggleSswLainnyaInput() {
  const val = document.getElementById('cand-ssw')?.value;
  const wrap = document.getElementById('cand-ssw-lainnya-wrap');
  if (wrap) wrap.classList.toggle('hidden', val !== 'Lainnya');
}

function openCandidateFormModal(id = null) {
  const c = id ? interviewState.list.find(x => x.id === id) : null;
  interviewState.tempPhotoBlob = null;
  interviewState.tempCvFile = null;

  const isSimAda = c?.sim_mobil && c.sim_mobil !== 'Tidak Ada';
  const monthInputVal = toMonthInputValue(c?.bulan_ready);

  const modal = document.getElementById('modal-container');
  modal.classList.remove('hidden');
  modal.classList.add('flex');

  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden my-auto">
      <div class="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
        <h3 class="text-base font-bold">${c ? 'Edit Kandidat Interview' : 'Tambah Kandidat Siap Interview'}</h3>
        <button type="button" onclick="closeModal()" class="text-slate-400 hover:text-white cursor-pointer"><i data-lucide="x" class="w-5 h-5"></i></button>
      </div>

      <form onsubmit="handleSaveCandidateForm(event, '${id || ''}')" class="p-6 space-y-4 max-h-[82vh] overflow-y-auto text-xs">
        <!-- UPLOAD FOTO & CV -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
          <div>
            <label class="block font-bold text-slate-700 mb-1">Upload Foto Kandidat (JPG/PNG)</label>
            <input type="file" accept="image/jpeg,image/png,image/webp" onchange="handleCandidatePhotoPick(event)" class="w-full text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-900 file:text-white file:font-semibold" />
            <p id="cand-foto-status" class="text-[11px] text-slate-500 mt-1">${c?.foto_url ? 'Foto sudah tersimpan (upload baru untuk mengganti)' : 'Belum ada foto'}</p>
          </div>
          <div>
            <label class="block font-bold text-slate-700 mb-1">Upload CV Siswa (PDF / JPG / PNG)</label>
            <input type="file" accept=".pdf,image/jpeg,image/png,image/webp" onchange="handleCandidateCvPick(event)" class="w-full text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-amber-600 file:text-white file:font-semibold" />
            <p id="cand-cv-status" class="text-[11px] text-slate-500 mt-1">${c?.cv_url ? `CV tersimpan: ${escapeHtml(c.cv_nama_file || 'Ada')}` : 'Opsional (bisa dilihat online)'}</p>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div class="sm:col-span-2">
            <label class="block font-semibold text-slate-600 mb-1">Nama Lengkap *</label>
            <input type="text" id="cand-nama" required value="${escapeHtml(c?.nama_lengkap || '')}" placeholder="Contoh: I MADE ADI PUTRA" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl uppercase" />
          </div>

          <div>
            <label class="block font-semibold text-slate-600 mb-1">Tanggal Lahir *</label>
            <input type="date" id="cand-dob" required value="${escapeHtml(c?.tanggal_lahir || '')}" onchange="updateLiveCandidateCalculators()" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
            <p class="text-[11px] text-amber-800 font-bold mt-1">Usia Otomatis: <span id="cand-live-usia">-</span></p>
          </div>

          <div>
            <label class="block font-semibold text-slate-600 mb-1">Gender *</label>
            <select id="cand-gender" required class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
              <option value="Pria" ${c?.gender === 'Pria' ? 'selected' : ''}>Pria</option>
              <option value="Wanita" ${c?.gender === 'Wanita' ? 'selected' : ''}>Wanita</option>
            </select>
          </div>

          <div>
            <label class="block font-semibold text-slate-600 mb-1">Tinggi Badan (cm) *</label>
            <input type="number" step="0.1" id="cand-tb" required value="${escapeHtml(c?.tinggi_badan || '')}" oninput="updateLiveCandidateCalculators()" placeholder="cth: 170" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>

          <div>
            <label class="block font-semibold text-slate-600 mb-1">Berat Badan (kg) *</label>
            <input type="number" step="0.1" id="cand-bb" required value="${escapeHtml(c?.berat_badan || '')}" oninput="updateLiveCandidateCalculators()" placeholder="cth: 62" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
            <p class="text-[11px] text-emerald-800 font-bold mt-1">BMI Otomatis: <span id="cand-live-bmi">-</span></p>
          </div>

          <div>
            <label class="block font-semibold text-slate-600 mb-1">Sertifikat Bahasa Jepang *</label>
            <select id="cand-bahasa" required class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
              <option value="JFT-Basic A2" ${(c?.sertifikat_bahasa || 'JFT-Basic A2') === 'JFT-Basic A2' ? 'selected' : ''}>JFT-Basic A2</option>
              <option value="JLPT N4" ${c?.sertifikat_bahasa === 'JLPT N4' ? 'selected' : ''}>JLPT N4</option>
              <option value="JLPT N3" ${c?.sertifikat_bahasa === 'JLPT N3' ? 'selected' : ''}>JLPT N3</option>
              <option value="JLPT N2" ${c?.sertifikat_bahasa === 'JLPT N2' ? 'selected' : ''}>JLPT N2</option>
              <option value="JLPT N1" ${c?.sertifikat_bahasa === 'JLPT N1' ? 'selected' : ''}>JLPT N1</option>
              <option value="Belum Lulus / Proses Ujian" ${c?.sertifikat_bahasa === 'Belum Lulus / Proses Ujian' ? 'selected' : ''}>Belum Lulus / Proses Ujian</option>
            </select>
          </div>

          <div>
            <label class="block font-semibold text-slate-600 mb-1">Bidang SSW *</label>
            <select id="cand-ssw" required onchange="toggleSswLainnyaInput()" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
              <option value="Caregiver (Kaigo)" ${(c?.bidang_ssw || 'Caregiver (Kaigo)') === 'Caregiver (Kaigo)' ? 'selected' : ''}>Caregiver (Kaigo)</option>
              <option value="Agriculture (Pertanian)" ${c?.bidang_ssw === 'Agriculture (Pertanian)' ? 'selected' : ''}>Agriculture (Pertanian)</option>
              <option value="Lainnya" ${c?.bidang_ssw === 'Lainnya' ? 'selected' : ''}>Lainnya</option>
            </select>
          </div>

          <div id="cand-ssw-lainnya-wrap" class="${c?.bidang_ssw === 'Lainnya' ? '' : 'hidden'} sm:col-span-2">
            <label class="block font-semibold text-slate-600 mb-1">Sebutkan Bidang SSW Lainnya</label>
            <input type="text" id="cand-ssw-lainnya" value="${escapeHtml(c?.bidang_ssw_lainnya || '')}" placeholder="Contoh: Pengolahan Makanan / Konstruksi / Restoran" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>

          <div>
            <label class="block font-semibold text-slate-600 mb-1">SIM Mobil *</label>
            <select id="cand-sim" required class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
              <option value="Tidak Ada" ${!isSimAda ? 'selected' : ''}>Tidak Ada</option>
              <option value="Ada" ${isSimAda ? 'selected' : ''}>Ada</option>
            </select>
          </div>

          <div>
            <label class="block font-semibold text-slate-600 mb-1">Bulan Ready Untuk Interview *</label>
            <input type="month" id="cand-ready" required value="${escapeHtml(monthInputVal)}" onclick="this.showPicker && this.showPicker()" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer" />
          </div>

          <div>
            <label class="block font-semibold text-slate-600 mb-1">Status Paspor</label>
            <select id="cand-paspor" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
              <option value="Belum Ada" ${(c?.status_paspor || 'Belum Ada') === 'Belum Ada' ? 'selected' : ''}>Belum Ada</option>
              <option value="Sedang Proses" ${c?.status_paspor === 'Sedang Proses' ? 'selected' : ''}>Sedang Proses</option>
              <option value="Ada (Aktif)" ${c?.status_paspor === 'Ada (Aktif)' ? 'selected' : ''}>Ada (Aktif)</option>
            </select>
          </div>

          <div>
            <label class="block font-semibold text-slate-600 mb-1">Status Siswa *</label>
            <select id="cand-status" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
              <option value="Ready" ${(c?.status_interview || 'Ready') === 'Ready' ? 'selected' : ''}>Ready</option>
              <option value="Kelas Kaiwa/Belum Cukup" ${c?.status_interview === 'Kelas Kaiwa/Belum Cukup' ? 'selected' : ''}>Kelas Kaiwa/Belum Cukup</option>
              <option value="Proses Interview" ${c?.status_interview === 'Proses Interview' ? 'selected' : ''}>Proses Interview</option>
              <option value="Lulus / Naitei" ${c?.status_interview === 'Lulus / Naitei' ? 'selected' : ''}>Lulus / Naitei</option>
            </select>
          </div>

          <div>
            <label class="block font-semibold text-slate-600 mb-1">Status Pernikahan</label>
            <select id="cand-nikah" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
              <option value="Lajang" ${(c?.status_pernikahan || 'Lajang') === 'Lajang' ? 'selected' : ''}>Lajang</option>
              <option value="Menikah" ${c?.status_pernikahan === 'Menikah' ? 'selected' : ''}>Menikah</option>
            </select>
          </div>

          <div>
            <label class="block font-semibold text-slate-600 mb-1">Pengalaman Kerja / Magang</label>
            <select id="cand-pengalaman" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
              <option value="Fresh / Pemula" ${(c?.pengalaman_kerja || 'Fresh / Pemula') === 'Fresh / Pemula' ? 'selected' : ''}>Fresh / Pemula</option>
              <option value="Ex-Kenshusei / Magang Jepang" ${c?.pengalaman_kerja === 'Ex-Kenshusei / Magang Jepang' ? 'selected' : ''}>Ex-Kenshusei / Magang Jepang</option>
              <option value="Pengalaman Kerja Luar Negeri" ${c?.pengalaman_kerja === 'Pengalaman Kerja Luar Negeri' ? 'selected' : ''}>Pengalaman Kerja Luar Negeri</option>
              <option value="Pengalaman Kerja Lokal" ${c?.pengalaman_kerja === 'Pengalaman Kerja Lokal' ? 'selected' : ''}>Pengalaman Kerja Lokal</option>
            </select>
          </div>

          <div class="sm:col-span-2">
            <label class="block font-semibold text-slate-600 mb-1">Domisili / Asal Daerah</label>
            <input type="text" id="cand-domisili" value="${escapeHtml(c?.domisili || '')}" placeholder="Contoh: Badung, Bali" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>

          <div class="sm:col-span-2">
            <label class="block font-semibold text-slate-600 mb-1">Keterangan Tambahan</label>
            <textarea id="cand-ket" rows="2" placeholder="Catatan tambahan (misal: Sertifikat SSW Caregiver sudah lulus, siap berangkat cepat, dll)..." class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">${escapeHtml(c?.keterangan || '')}</textarea>
          </div>
        </div>

        <div class="pt-3 border-t border-slate-100 flex justify-end gap-2">
          <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold cursor-pointer">Batal</button>
          <button type="submit" id="btn-save-cand" class="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold cursor-pointer">Simpan Kandidat</button>
        </div>
      </form>
    </div>
  `;
  updateLiveCandidateCalculators();
  refreshIconsSafe();
}

async function handleSaveCandidateForm(e, id) {
  e.preventDefault();
  const btn = document.getElementById('btn-save-cand');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Menyimpan...';
  }

  try {
    const existing = id ? interviewState.list.find(x => x.id === id) : null;
    const nama = document.getElementById('cand-nama').value.trim().toUpperCase();
    const cleanSlug = nama.replace(/[^A-Z0-9]/g, '_').slice(0, 25);

    let fotoUrl = existing?.foto_url || '';
    let cvUrl = existing?.cv_url || '';
    let cvNamaFile = existing?.cv_nama_file || '';

    // 1. Upload Foto jika dipilih
    if (interviewState.tempPhotoBlob) {
      const photoPath = `foto/${Date.now()}_${cleanSlug}.jpg`;
      const { error: upPhotoErr } = await sbClient.storage
        .from('dokumen-kandidat')
        .upload(photoPath, interviewState.tempPhotoBlob, { contentType: 'image/jpeg' });
      if (upPhotoErr) throw new Error('Upload foto gagal: ' + upPhotoErr.message);

      const { data: pubPhoto } = sbClient.storage.from('dokumen-kandidat').getPublicUrl(photoPath);
      fotoUrl = pubPhoto?.publicUrl || '';
    }

    // 2. Upload CV jika dipilih
    if (interviewState.tempCvFile) {
      const ext = interviewState.tempCvFile.name.split('.').pop() || 'pdf';
      const cvPath = `cv/${Date.now()}_${cleanSlug}.${ext}`;
      const { error: upCvErr } = await sbClient.storage
        .from('dokumen-kandidat')
        .upload(cvPath, interviewState.tempCvFile, { contentType: interviewState.tempCvFile.type });
      if (upCvErr) throw new Error('Upload CV gagal: ' + upCvErr.message);

      const { data: pubCv } = sbClient.storage.from('dokumen-kandidat').getPublicUrl(cvPath);
      cvUrl = pubCv?.publicUrl || '';
      cvNamaFile = interviewState.tempCvFile.name;
    }

    const sswVal = document.getElementById('cand-ssw').value;
    const rawMonth = document.getElementById('cand-ready').value.trim();

    const payload = {
      foto_url: fotoUrl,
      cv_url: cvUrl,
      cv_nama_file: cvNamaFile,
      nama_lengkap: nama,
      tanggal_lahir: document.getElementById('cand-dob').value,
      gender: document.getElementById('cand-gender').value,
      tinggi_badan: Number(document.getElementById('cand-tb').value),
      berat_badan: Number(document.getElementById('cand-bb').value),
      sertifikat_bahasa: document.getElementById('cand-bahasa').value,
      bidang_ssw: sswVal,
      bidang_ssw_lainnya: sswVal === 'Lainnya' ? document.getElementById('cand-ssw-lainnya').value.trim() : '',
      sim_mobil: document.getElementById('cand-sim').value,
      bulan_ready: formatBulanReadyDisplay(rawMonth),
      status_paspor: document.getElementById('cand-paspor').value,
      status_interview: document.getElementById('cand-status').value,
      status_pernikahan: document.getElementById('cand-nikah').value,
      pengalaman_kerja: document.getElementById('cand-pengalaman').value,
      domisili: document.getElementById('cand-domisili').value.trim(),
      keterangan: document.getElementById('cand-ket').value.trim()
    };

    const res = id
      ? await sbClient.from('kandidat_interview').update(payload).eq('id', id)
      : await sbClient.from('kandidat_interview').insert(payload).select().single();

    if (res.error) throw new Error(res.error.message);

    await fetchInterviewCandidates();
    closeModal();
    renderAdminPortal();
    showToast('Data kandidat interview berhasil disimpan!', 'success');
  } catch (err) {
    showToast('Gagal menyimpan kandidat: ' + err.message, 'error');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Simpan Kandidat';
    }
  }
}

async function updateCandidateInterviewStatus(id, newStatus) {
  const { error } = await sbClient
    .from('kandidat_interview')
    .update({ status_interview: newStatus })
    .eq('id', id);

  if (error) {
    showToast('Gagal mengubah status siswa: ' + error.message, 'error');
    return;
  }
  await fetchInterviewCandidates();
  renderAdminPortal();
  showToast(`Status siswa diubah menjadi ${newStatus}`, 'success');
}

async function handleDeleteCandidate(id, nama) {
  if (!confirm(`Hapus kandidat "${nama}" dari daftar siap interview?`)) return;
  try {
    const { error } = await sbClient.from('kandidat_interview').delete().eq('id', id);
    if (error) throw new Error(error.message);

    interviewState.selectedCandidateId = null;
    await fetchInterviewCandidates();
    renderAdminPortal();
    showToast(`Kandidat ${nama} berhasil dihapus.`, 'success');
  } catch (err) {
    showToast('Gagal menghapus kandidat: ' + err.message, 'error');
  }
}
