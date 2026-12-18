// =========================================================
// MODUL MITRA TSK (JEPANG) & P3MI (INDONESIA) - LPK BALI COSTA
// (SERVER-SIDE PAGINATION & SEARCH UNTUK 12.000+ DATA ANTI-LAG)
// =========================================================

const partnerState = {
  activeTab: 'tsk', // 'tsk' | 'p3mi'
  tskList: [],
  p3miList: [],
  totalCount: 0,
  activeCount: 0,
  tskTotalBadge: 0,
  p3miTotalBadge: 0,
  searchQuery: '',
  statusFilter: 'Semua',
  bidangFilter: 'Semua',
  selectedId: null,
  currentPage: 1,
  pageSize: 50,
  isLoading: false
};

const PARTNER_BIDANG_OPTIONS = [
  'Caregiver',
  'Pertanian',
  'Pengolahan Makanan',
  'Perhotelan',
  'Restoran',
  'Konstruksi',
  'Building Cleaning',
  'Manufaktur'
];

let partnerSearchTimer = null;

async function fetchPartnersData(showLoader = true) {
  partnerState.isLoading = true;
  if (showLoader && typeof showProcessLoader === 'function') {
    showProcessLoader('Memuat Data Mitra', 'Mengambil data dari database...');
  }
  const isTsk = partnerState.activeTab === 'tsk';
  const tableName = isTsk ? 'mitra_tsk' : 'mitra_p3mi';

  const from = (partnerState.currentPage - 1) * partnerState.pageSize;
  const to = from + partnerState.pageSize - 1;
  const q = partnerState.searchQuery.trim();

  try {
    // 1. Query utama: hanya tarik 50 baris untuk halaman aktif
    let query = sbClient
      .from(tableName)
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to);

    if (partnerState.statusFilter !== 'Semua') {
      query = query.eq('status_kerjasama', partnerState.statusFilter);
    }

    if (partnerState.bidangFilter !== 'Semua') {
      query = query.ilike('bidang_ssw', `%${partnerState.bidangFilter}%`);
    }

    if (q) {
      const safeQ = q.replace(/,/g, ' ');
      if (isTsk) {
        query = query.or(
          `nama_tsk.ilike.%${safeQ}%,no_registrasi.ilike.%${safeQ}%,prefektur.ilike.%${safeQ}%,bidang_ssw.ilike.%${safeQ}%,nama_pic.ilike.%${safeQ}%,bahasa_pic.ilike.%${safeQ}%,alamat.ilike.%${safeQ}%`
        );
      } else {
        query = query.or(
          `nama_p3mi.ilike.%${safeQ}%,no_sip3mi.ilike.%${safeQ}%,bidang_ssw.ilike.%${safeQ}%,alamat_cabang_bali.ilike.%${safeQ}%,alamat_pusat.ilike.%${safeQ}%,nama_pic.ilike.%${safeQ}%`
        );
      }
    }

    // 2. Hitung total badge tab & mitra aktif secara ringan (head: true = tanpa tarik isi baris)
    const [mainRes, activeRes, tskCountRes, p3miCountRes] = await Promise.all([
      query,
      sbClient.from(tableName).select('id', { count: 'exact', head: true }).eq('status_kerjasama', 'Aktif'),
      sbClient.from('mitra_tsk').select('id', { count: 'exact', head: true }),
      sbClient.from('mitra_p3mi').select('id', { count: 'exact', head: true })
    ]);

    if (mainRes.error) throw new Error(mainRes.error.message);

    if (isTsk) {
      partnerState.tskList = mainRes.data || [];
    } else {
      partnerState.p3miList = mainRes.data || [];
    }

    partnerState.totalCount = mainRes.count || 0;
    partnerState.activeCount = activeRes.count || 0;
    partnerState.tskTotalBadge = tskCountRes.count || 0;
    partnerState.p3miTotalBadge = p3miCountRes.count || 0;
  } finally {
    partnerState.isLoading = false;
    if (showLoader && typeof hideProcessLoader === 'function') {
      hideProcessLoader();
    }
  }
}

async function openPartnersPage() {
  partnerState.selectedId = null;
  partnerState.currentPage = 1;
  try {
    await fetchPartnersData();
  } catch (err) {
    showToast('Gagal memuat mitra: ' + err.message, 'error');
  }
  setAdminView('partners');
}

async function refreshPartnersView() {
  try {
    await fetchPartnersData();
    renderAdminPortal();
    showToast('Data mitra TSK & P3MI diperbarui.', 'info');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function switchPartnerTab(tab) {
  partnerState.activeTab = tab;
  partnerState.selectedId = null;
  partnerState.searchQuery = '';
  partnerState.statusFilter = 'Semua';
  partnerState.bidangFilter = 'Semua';
  partnerState.currentPage = 1;
  try {
    await fetchPartnersData();
  } catch (err) {
    showToast(err.message, 'error');
  }
  renderAdminPortal();
}

function handlePartnerSearch(val) {
  partnerState.searchQuery = val;
  clearTimeout(partnerSearchTimer);

  // Tunggu 1000ms setelah selesai ngetik, lalu cari di background tanpa overlay
  partnerSearchTimer = setTimeout(async () => {
    partnerState.currentPage = 1;
    try {
      await fetchPartnersData(false);
      renderAdminPortal();
      const el = document.getElementById('partner-search-input');
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  }, 1000);
}

async function handlePartnerStatusFilter(val) {
  partnerState.statusFilter = val;
  partnerState.currentPage = 1;
  try {
    await fetchPartnersData();
  } catch (err) {
    showToast(err.message, 'error');
  }
  renderAdminPortal();
}

async function handlePartnerBidangFilter(val) {
  partnerState.bidangFilter = val;
  partnerState.currentPage = 1;
  try {
    await fetchPartnersData();
  } catch (err) {
    showToast(err.message, 'error');
  }
  renderAdminPortal();
}

async function changePartnerPage(newPage) {
  const totalPages = Math.max(1, Math.ceil(partnerState.totalCount / partnerState.pageSize));
  partnerState.currentPage = Math.min(Math.max(1, newPage), totalPages);
  try {
    await fetchPartnersData();
    renderAdminPortal();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function selectPartnerItem(id) {
  partnerState.selectedId = id;
  renderAdminPortal();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function backToPartnersList() {
  partnerState.selectedId = null;
  renderAdminPortal();
}

function formatPartnerWebsite(url) {
  if (!url) return '';
  const trimmed = String(url).trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return 'https://' + trimmed;
}

function formatPartnerWa(rawPhone, orgName = '') {
  let digits = String(rawPhone || '').replace(/\D/g, '');
  if (digits.startsWith('0')) {
    digits = '62' + digits.slice(1);
  } else if (digits.startsWith('8')) {
    digits = '62' + digits;
  }
  const text = encodeURIComponent(`Halo ${orgName}, kami dari LPK Bali Costa ingin berkoordinasi terkait kerja sama penempatan.`);
  return digits ? `https://wa.me/${digits}?text=${text}` : '';
}

async function quickUpdatePartnerStatus(tableType, id, newStatus) {
  const isTsk = tableType === 'tsk';
  const list = isTsk ? partnerState.tskList : partnerState.p3miList;
  const target = list.find(x => x.id === id);
  if (!target || target.status_kerjasama === newStatus) return;

  const prevStatus = target.status_kerjasama;
  target.status_kerjasama = newStatus;

  const tableName = isTsk ? 'mitra_tsk' : 'mitra_p3mi';
  const { error } = await sbClient
    .from(tableName)
    .update({ status_kerjasama: newStatus })
    .eq('id', id);

  if (error) {
    target.status_kerjasama = prevStatus;
    showToast('Gagal mengubah status: ' + error.message, 'error');
    renderAdminPortal();
    return;
  }

  const orgName = isTsk ? target.nama_tsk : target.nama_p3mi;
  showToast(`Status ${orgName} diubah menjadi ${newStatus}.`, 'success');
  await fetchPartnersData();
  renderAdminPortal();
}

async function exportPartnersToCsv() {
  const isTsk = partnerState.activeTab === 'tsk';
  showToast('Menyiapkan file CSV...', 'info');

  const tableName = isTsk ? 'mitra_tsk' : 'mitra_p3mi';
  const q = partnerState.searchQuery.trim();

  // Export maksimal 2.000 baris sesuai filter aktif agar browser tidak hang
  let query = sbClient
    .from(tableName)
    .select('*')
    .order('created_at', { ascending: false })
    .range(0, 1999);

  if (partnerState.statusFilter !== 'Semua') {
    query = query.eq('status_kerjasama', partnerState.statusFilter);
  }
  if (partnerState.bidangFilter !== 'Semua') {
    query = query.ilike('bidang_ssw', `%${partnerState.bidangFilter}%`);
  }
  if (q) {
    const safeQ = q.replace(/,/g, ' ');
    if (isTsk) {
      query = query.or(`nama_tsk.ilike.%${safeQ}%,no_registrasi.ilike.%${safeQ}%,prefektur.ilike.%${safeQ}%,bidang_ssw.ilike.%${safeQ}%,bahasa_pic.ilike.%${safeQ}%`);
    } else {
      query = query.or(`nama_p3mi.ilike.%${safeQ}%,no_sip3mi.ilike.%${safeQ}%,bidang_ssw.ilike.%${safeQ}%`);
    }
  }

  const { data: rows, error } = await query;
  if (error || !rows || !rows.length) {
    showToast(`Tidak ada data ${isTsk ? 'TSK' : 'P3MI'} untuk di-export.`, 'error');
    return;
  }

  const headers = isTsk
    ? ['No', 'Nama TSK', 'No Registrasi', 'Prefektur', 'Bidang SSW', 'PIC', 'Bahasa PIC', 'No HP / WA', 'Email', 'Status Kerja Sama', 'Masa Berlaku MoU']
    : ['No', 'Nama P3MI', 'No SIP3MI', 'Status Izin', 'Cabang Bali', 'Bidang SSW', 'PIC', 'No HP / WA', 'Email', 'Status Kerja Sama', 'No PKS', 'Kuota Aktif'];

  const csvLines = [headers.join(',')];

  rows.forEach((item, idx) => {
    const cols = isTsk
      ? [
          idx + 1,
          item.nama_tsk || '-',
          item.no_registrasi || '-',
          item.prefektur || '-',
          item.bidang_ssw || '-',
          item.nama_pic || '-',
          item.bahasa_pic || '-',
          item.no_hp_wa || '-',
          item.email || '-',
          item.status_kerjasama || '-',
          item.masa_berlaku_mou || '-'
        ]
      : [
          idx + 1,
          item.nama_p3mi || '-',
          item.no_sip3mi || '-',
          item.status_izin || '-',
          item.alamat_cabang_bali || '-',
          item.bidang_ssw || '-',
          item.nama_pic || '-',
          item.no_hp_wa || '-',
          item.email || '-',
          item.status_kerjasama || '-',
          item.no_pks || '-',
          item.kuota_aktif || '-'
        ];

    csvLines.push(cols.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','));
  });

  const blob = new Blob(['\uFEFF' + csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Data_Mitra_${isTsk ? 'TSK_Jepang' : 'P3MI_Indonesia'}_${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
  showToast(`Berhasil mengunduh ${rows.length} baris ke CSV.`, 'success');
}

function renderPartnersPage() {
  const isTsk = partnerState.activeTab === 'tsk';
  const currentRows = isTsk ? partnerState.tskList : partnerState.p3miList;

  const selected = partnerState.selectedId
    ? currentRows.find(x => x.id === partnerState.selectedId)
    : null;

  return `
    <header class="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-xl bg-white p-1 flex items-center justify-center shrink-0">
            <img src="${LOGO_URL}" alt="Logo LPK Bali Costa" class="w-full h-full object-contain" />
          </div>
          <div>
            <h1 class="text-base sm:text-lg font-bold tracking-tight">MITRA TSK &amp; P3MI - LPK BALI COSTA</h1>
            <p class="text-xs text-slate-300">Database Touroku Shien Kikan (Jepang) &amp; P3MI (Indonesia)</p>
          </div>
        </div>
        <div class="flex items-center gap-2">
          ${adminPortalState.role === 'admin' ? `
            <button type="button" onclick="setAdminView('menu')" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold border border-slate-700 cursor-pointer">
              <i data-lucide="layout-grid" class="w-3.5 h-3.5"></i>
              Menu
            </button>
            <button type="button" onclick="openApplicantsPage()" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 cursor-pointer">
              <i data-lucide="users" class="w-3.5 h-3.5 text-emerald-400"></i>
              Pendaftar
            </button>
          ` : `
            <span class="px-3 py-2 rounded-xl bg-slate-800 text-amber-300 text-xs font-semibold border border-slate-700">
              Mode Sensei
            </span>
          `}
          <button type="button" onclick="openInterviewPage()" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 cursor-pointer">
            <i data-lucide="user-check" class="w-3.5 h-3.5 text-amber-400"></i>
            Kandidat Interview
          </button>
          <button type="button" onclick="portalLogout()" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 cursor-pointer">
            <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
            Keluar
          </button>
        </div>
      </div>
    </header>

    <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 space-y-4">
      ${selected
        ? (isTsk ? renderTskDetail(selected) : renderP3miDetail(selected))
        : renderPartnersTableView(isTsk, currentRows)
      }
    </main>
  `;
}

function renderPartnersTableView(isTsk, pageItems) {
  const totalPages = Math.max(1, Math.ceil(partnerState.totalCount / partnerState.pageSize));
  const startIdx = (partnerState.currentPage - 1) * partnerState.pageSize;

  return `
    <!-- TAB PEMISAH & TOMBOL TAMBAH / IMPORT / EXPORT -->
    <div class="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
          <button type="button" onclick="switchPartnerTab('tsk')" class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${isTsk ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}">
            <i data-lucide="building-2" class="w-4 h-4 ${isTsk ? 'text-amber-400' : ''}"></i>
            List TSK Jepang (${partnerState.tskTotalBadge.toLocaleString('id-ID')})
          </button>
          <button type="button" onclick="switchPartnerTab('p3mi')" class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${!isTsk ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}">
            <i data-lucide="briefcase" class="w-4 h-4 ${!isTsk ? 'text-emerald-400' : ''}"></i>
            List P3MI Indonesia (${partnerState.p3miTotalBadge.toLocaleString('id-ID')})
          </button>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button type="button" onclick="refreshPartnersView()" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer">
            <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
            Refresh
          </button>
          ${isTsk ? `
            <button type="button" onclick="openImportTskModal()" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold shadow-xs cursor-pointer">
              <i data-lucide="upload" class="w-3.5 h-3.5"></i>
              Import Excel TSK
            </button>
          ` : ''}
          <button type="button" onclick="exportPartnersToCsv()" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-xs cursor-pointer">
            <i data-lucide="file-spreadsheet" class="w-3.5 h-3.5"></i>
            Export CSV
          </button>
          <button type="button" onclick="${isTsk ? 'openTskModal()' : 'openP3miModal()'}" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer">
            <i data-lucide="plus" class="w-4 h-4"></i>
            ${isTsk ? 'Tambah TSK Baru' : 'Tambah P3MI Baru'}
          </button>
        </div>
      </div>

      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-slate-100">
        <p class="text-xs text-slate-500">
          Menampilkan <strong class="text-slate-800">${partnerState.totalCount === 0 ? 0 : startIdx + 1}–${Math.min(startIdx + partnerState.pageSize, partnerState.totalCount)}</strong>
          dari <strong class="text-slate-800">${partnerState.totalCount.toLocaleString('id-ID')}</strong> ${isTsk ? 'TSK Jepang' : 'P3MI Indonesia'}
          &bull; Kerja Sama Aktif: <strong class="text-emerald-700">${partnerState.activeCount.toLocaleString('id-ID')} Mitra</strong>
        </p>

        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
          <input
            type="text"
            id="partner-search-input"
            value="${escapeHtml(partnerState.searchQuery)}"
            oninput="handlePartnerSearch(this.value)"
            placeholder="${isTsk ? 'Cari nama TSK, prefektur, bahasa, PIC...' : 'Cari nama P3MI, SIP3MI, bidang, PIC...'}"
            class="w-full sm:w-64 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
          />

          <select onchange="handlePartnerBidangFilter(this.value)" class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700">
            <option value="Semua" ${partnerState.bidangFilter === 'Semua' ? 'selected' : ''}>Semua Bidang SSW</option>
            ${PARTNER_BIDANG_OPTIONS.map(b => `
              <option value="${escapeHtml(b)}" ${partnerState.bidangFilter === b ? 'selected' : ''}>${escapeHtml(b)}</option>
            `).join('')}
          </select>

          <select onchange="handlePartnerStatusFilter(this.value)" class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700">
            <option value="Semua" ${partnerState.statusFilter === 'Semua' ? 'selected' : ''}>Semua Status Kerja Sama</option>
            <option value="Aktif" ${partnerState.statusFilter === 'Aktif' ? 'selected' : ''}>Aktif (${isTsk ? 'MoU' : 'PKS'})</option>
            <option value="Compatible" ${partnerState.statusFilter === 'Compatible' ? 'selected' : ''}>Compatible</option>
            <option value="Penjajakan" ${partnerState.statusFilter === 'Penjajakan' ? 'selected' : ''}>Penjajakan</option>
            <option value="Berakhir" ${partnerState.statusFilter === 'Berakhir' ? 'selected' : ''}>Berakhir</option>
          </select>
        </div>
      </div>
    </div>

    <!-- TABEL LIST FULL-WIDTH (50 BARIS PER HALAMAN = 0 LAG) -->
    <div class="bg-white rounded-2xl border border-slate-300 shadow-sm overflow-hidden">
      <div class="overflow-x-auto max-h-[68vh]">
        <table class="w-full border-collapse text-left text-xs whitespace-nowrap">
          <thead class="bg-slate-800 text-white sticky top-0 z-10 select-none">
            <tr>
              <th class="border border-slate-700 px-2.5 py-2.5 text-center font-bold w-12">No</th>
              <th class="border border-slate-700 px-3 py-2.5 font-bold">${isTsk ? 'Nama TSK Jepang' : 'Nama Perusahaan (P3MI)'}</th>
              <th class="border border-slate-700 px-3 py-2.5 font-bold">${isTsk ? 'No. Registrasi' : 'No. SIP3MI & Izin'}</th>
              <th class="border border-slate-700 px-3 py-2.5 font-bold">${isTsk ? 'Prefektur / Area' : 'Cabang Bali / Pusat'}</th>
              <th class="border border-slate-700 px-3 py-2.5 font-bold">${isTsk ? 'Bidang / Bahasa Layanan' : 'Bidang SSW'}</th>
              <th class="border border-slate-700 px-3 py-2.5 font-bold">PIC &amp; Kontak</th>
              <th class="border border-slate-700 px-3 py-2.5 font-bold">${isTsk ? 'Masa MoU' : 'No. PKS / Kuota'}</th>
              <th class="border border-slate-700 px-2.5 py-2.5 text-center font-bold bg-slate-900">Status</th>
              <th class="border border-slate-700 px-2.5 py-2.5 text-center font-bold">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200">
            ${pageItems.length === 0 ? `
              <tr>
                <td colspan="9" class="px-4 py-12 text-center text-slate-500">
                  Belum ada data ${isTsk ? 'TSK (Touroku Shien Kikan)' : 'P3MI'} yang sesuai dengan filter.
                </td>
              </tr>
            ` : pageItems.map((item, idx) => {
              const rowNumber = startIdx + idx + 1;
              const title = isTsk ? item.nama_tsk : item.nama_p3mi;
              const regText = isTsk ? (item.no_registrasi || '-') : (item.no_sip3mi || '-');
              const subReg = isTsk ? (item.program || '-') : (item.status_izin || '-');
              const areaText = isTsk
                ? (item.prefektur || '-')
                : (item.alamat_cabang_bali || item.alamat_pusat || '-');
              const infoCol = isTsk
                ? (item.bidang_ssw || item.bahasa_pic || '-')
                : (item.bidang_ssw || '-');
              const legalMeta = isTsk
                ? (item.masa_berlaku_mou || '-')
                : ([item.no_pks, item.kuota_aktif].filter(Boolean).join(' • ') || '-');

              const waUrl = formatPartnerWa(item.no_hp_wa, title);
              const webUrl = formatPartnerWebsite(item.website);

              const stVal = item.status_kerjasama || 'Penjajakan';
              const stStyle = stVal === 'Aktif'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : stVal === 'Compatible'
                  ? 'bg-sky-50 border-sky-300 text-sky-800'
                  : stVal === 'Berakhir'
                    ? 'bg-red-50 border-red-300 text-red-800'
                    : 'bg-amber-50 border-amber-300 text-amber-800';

              return `
                <tr onclick="selectPartnerItem('${item.id}')" class="${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'} hover:bg-amber-50/80 transition-colors cursor-pointer">
                  <td class="border border-slate-200 px-2.5 py-2 text-center font-semibold text-slate-500">${rowNumber}</td>

                  <td class="border border-slate-200 px-3 py-2 font-bold text-slate-900">
                    <div class="max-w-[260px] truncate" title="${escapeHtml(title)}">${escapeHtml(title)}</div>
                    <div class="text-[11px] font-normal text-slate-500 max-w-[260px] truncate">${escapeHtml(item.email || item.alamat || '-')}</div>
                  </td>

                  <td class="border border-slate-200 px-3 py-2">
                    <div class="font-semibold text-slate-800">${escapeHtml(regText)}</div>
                    <div class="text-[11px] text-slate-500">${escapeHtml(subReg)}</div>
                  </td>

                  <td class="border border-slate-200 px-3 py-2 font-semibold text-slate-700 max-w-[190px] truncate" title="${escapeHtml(areaText)}">
                    ${escapeHtml(areaText)}
                  </td>

                  <td class="border border-slate-200 px-3 py-2 text-slate-800 max-w-[210px] truncate" title="${escapeHtml(infoCol)}">
                    ${escapeHtml(infoCol)}
                  </td>

                  <td class="border border-slate-200 px-3 py-2">
                    <div class="font-bold text-slate-900">${escapeHtml(item.nama_pic || '-')}</div>
                    <div class="text-[11px] text-slate-500">${escapeHtml(item.no_hp_wa || '-')}</div>
                  </td>

                  <td class="border border-slate-200 px-3 py-2 text-slate-700 max-w-[180px] truncate" title="${escapeHtml(legalMeta)}">
                    ${escapeHtml(legalMeta)}
                  </td>

                  <td onclick="event.stopPropagation()" class="border border-slate-200 px-2 py-1.5 text-center bg-slate-50/50">
                    <select
                      onchange="quickUpdatePartnerStatus('${isTsk ? 'tsk' : 'p3mi'}', '${item.id}', this.value)"
                      class="px-2 py-1 text-xs font-bold border rounded-lg cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-500 ${stStyle}"
                    >
                      <option value="Penjajakan" ${stVal === 'Penjajakan' ? 'selected' : ''}>Penjajakan</option>
                      <option value="Compatible" ${stVal === 'Compatible' ? 'selected' : ''}>Compatible</option>
                      <option value="Aktif" ${stVal === 'Aktif' ? 'selected' : ''}>Aktif</option>
                      <option value="Berakhir" ${stVal === 'Berakhir' ? 'selected' : ''}>Berakhir</option>
                    </select>
                  </td>

                  <td onclick="event.stopPropagation()" class="border border-slate-200 px-2.5 py-1.5 text-center">
                    <div class="inline-flex items-center gap-1">
                      ${waUrl ? `
                        <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="p-1.5 rounded-lg bg-green-600 hover:bg-green-700 text-white" title="Chat WA PIC">
                          <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
                        </a>
                      ` : ''}
                      ${webUrl ? `
                        <a href="${escapeHtml(webUrl)}" target="_blank" rel="noopener noreferrer" class="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-800 text-sky-300" title="Buka Website">
                          <i data-lucide="globe" class="w-3.5 h-3.5"></i>
                        </a>
                      ` : ''}
                      <button type="button" onclick="${isTsk ? `openTskModal('${item.id}')` : `openP3miModal('${item.id}')`}" class="p-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white cursor-pointer" title="Edit Data">
                        <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
                      </button>
                      <button type="button" onclick="${isTsk ? `handleDeleteTsk('${item.id}', '${escapeHtml(title).replace(/'/g, "\\'")}')` : `handleDeleteP3mi('${item.id}', '${escapeHtml(title).replace(/'/g, "\\'")}')`}" class="p-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white cursor-pointer" title="Hapus Data">
                        <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>

      ${totalPages > 1 ? `
        <div class="bg-slate-50 border-t border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span class="text-slate-600 font-semibold">
            Halaman <strong class="text-slate-900">${partnerState.currentPage}</strong> dari <strong class="text-slate-900">${totalPages.toLocaleString('id-ID')}</strong>
          </span>
          <div class="flex items-center gap-1.5">
            <button type="button" onclick="changePartnerPage(1)" ${partnerState.currentPage === 1 ? 'disabled' : ''} class="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold disabled:opacity-40 cursor-pointer">Awal</button>
            <button type="button" onclick="changePartnerPage(${partnerState.currentPage - 1})" ${partnerState.currentPage === 1 ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold disabled:opacity-40 cursor-pointer">&laquo; Sebelumnya</button>
            <button type="button" onclick="changePartnerPage(${partnerState.currentPage + 1})" ${partnerState.currentPage === totalPages ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold disabled:opacity-40 cursor-pointer">Selanjutnya &raquo;</button>
            <button type="button" onclick="changePartnerPage(${totalPages})" ${partnerState.currentPage === totalPages ? 'disabled' : ''} class="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold disabled:opacity-40 cursor-pointer">Akhir</button>
          </div>
        </div>
      ` : ''}
    </div>
  `;
}

// =========================================================
// IMPORT MASSAL MITRA TSK (EXCEL 3MB+ / CHUNKED 500 BARIS)
// =========================================================
function openImportTskModal() {
  const modal = document.getElementById('modal-container');
  modal.classList.remove('hidden');
  modal.classList.add('flex');

  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden my-auto">
      <div class="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <i data-lucide="building-2" class="w-5 h-5 text-amber-400"></i>
          <h3 class="text-base font-bold">Import Database Mitra TSK (Excel / CSV)</h3>
        </div>
        <button type="button" onclick="closeModal()" class="text-slate-400 hover:text-white cursor-pointer"><i data-lucide="x" class="w-5 h-5"></i></button>
      </div>

      <form onsubmit="handleImportTskExcel(event)" class="p-6 space-y-4 text-xs">
        <div class="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-950 space-y-1.5">
          <p class="font-bold">Optimasi File Besar (3 MB / Ribuan Baris):</p>
          <ul class="list-disc pl-4 space-y-1">
            <li>Mendukung header Jepang (<code>登録番号</code>, <code>氏名又は名称</code>, <code>都道府県</code>, <code>所在地</code>, <code>電話番号</code>) maupun header Indonesia/Inggris (<code>NO_REGISTRASI</code>, <code>NAMA_TSK</code>, <code>PREFEKTUR</code>, <code>ALAMAT</code>, <code>NO_HP_WA</code>, <code>EMAIL</code>, <code>WEBSITE</code>, <code>BIDANG_SSW</code>).</li>
            <li>Otomatis <strong>melewati (skip)</strong> data TSK yang sudah ada di database agar tidak duplikat.</li>
            <li>Dikirim per <strong>500 baris</strong> ke tabel <code>mitra_tsk</code> dengan progress bar.</li>
          </ul>
        </div>

        <div>
          <label class="block font-bold text-slate-700 mb-1.5">Pilih File Excel Mitra TSK (.xlsx / .xls / .csv) *</label>
          <input type="file" id="import-tsk-file" accept=".xlsx,.xls,.csv" required class="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-sky-700 file:text-white file:font-bold cursor-pointer" />
        </div>

        <div id="tsk-import-progress-box" class="hidden p-3.5 rounded-xl bg-slate-900 text-white space-y-1.5">
          <div class="flex justify-between text-[11px] font-bold">
            <span id="tsk-progress-label">Membaca file Excel...</span>
            <span id="tsk-progress-pct" class="text-amber-400">0%</span>
          </div>
          <div class="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
            <div id="tsk-progress-bar" class="bg-emerald-500 h-2 transition-all duration-200" style="width: 0%"></div>
          </div>
        </div>

        <div class="pt-3 border-t border-slate-100 flex justify-end gap-2">
          <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold cursor-pointer">Batal</button>
          <button type="submit" id="btn-import-tsk" class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer">Mulai Import</button>
        </div>
      </form>
    </div>
  `;
  refreshIconsSafe();
}

async function handleImportTskExcel(e) {
  e.preventDefault();
  const file = document.getElementById('import-tsk-file')?.files?.[0];
  if (!file) return;

  const btn = document.getElementById('btn-import-tsk');
  const progressBox = document.getElementById('tsk-import-progress-box');
  const progressLabel = document.getElementById('tsk-progress-label');
  const progressPct = document.getElementById('tsk-progress-pct');
  const progressBar = document.getElementById('tsk-progress-bar');

  if (btn) btn.disabled = true;
  if (progressBox) progressBox.classList.remove('hidden');

  try {
    await new Promise(r => setTimeout(r, 50));

    if (progressLabel) progressLabel.textContent = 'Mengecek data TSK yang sudah ada...';
    const existingRegSet = new Set();
    const existingNameSet = new Set();
    let from = 0;
    while (true) {
      const { data, error } = await sbClient
        .from('mitra_tsk')
        .select('no_registrasi, nama_tsk')
        .range(from, from + 999);
      if (error) throw new Error(error.message);
      if (!data || data.length === 0) break;
      data.forEach(r => {
        if (r.no_registrasi) existingRegSet.add(String(r.no_registrasi).trim().toLowerCase());
        if (r.nama_tsk) existingNameSet.add(String(r.nama_tsk).trim().toLowerCase());
      });
      if (data.length < 1000) break;
      from += 1000;
    }

    if (progressLabel) progressLabel.textContent = 'Membaca file Excel (mohon tunggu)...';
    await new Promise(r => setTimeout(r, 30));

    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array', dense: true });
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    const rawRows = XLSX.utils.sheet_to_json(firstSheet, { defval: '' });

    if (!rawRows.length) throw new Error('File Excel kosong.');

    const newRecords = [];
    let skippedCount = 0;

    rawRows.forEach((row) => {
      const norm = {};
      Object.keys(row).forEach(k => {
        norm[k.trim().toUpperCase().replace(/\s+/g, '_')] = row[k];
      });

      const namaTsk = String(
        norm.NAMA_TSK || norm.NAMA || norm.COMPANY || norm.ORGANIZATION ||
        norm['氏名又は名称'] || norm['名称'] || ''
      ).trim();
      if (!namaTsk) return;

      const noReg = String(
        norm.NO_REGISTRASI || norm.NOMOR_REGISTRASI || norm.REG_NO ||
        norm['登録番号'] || ''
      ).trim();

      const regKey = noReg.toLowerCase();
      const nameKey = namaTsk.toLowerCase();

      if ((regKey && existingRegSet.has(regKey)) || existingNameSet.has(nameKey)) {
        skippedCount++;
        return;
      }

      if (regKey) existingRegSet.add(regKey);
      existingNameSet.add(nameKey);

      newRecords.push({
        nama_tsk: namaTsk,
        no_registrasi: noReg,
        prefektur: String(norm.PREFEKTUR || norm.PREFECTURE || norm['都道府県'] || '').trim(),
        alamat: String(norm.ALAMAT || norm.ADDRESS || norm['住所'] || norm['所在地'] || '').trim(),
        bidang_ssw: String(norm.BIDANG_SSW || norm.BIDANG || norm.SSW || norm['特定産業分野'] || '').trim(),
        program: String(norm.PROGRAM || 'Tokutei Ginou (SSW)').trim(),
        nama_pic: String(norm.NAMA_PIC || norm.PIC || norm.CONTACT_PERSON || '').trim(),
        bahasa_pic: String(norm.BAHASA_PIC || norm.BAHASA || 'Bahasa Jepang').trim(),
        no_hp_wa: String(norm.NO_HP_WA || norm.NO_TELP || norm.PHONE || norm.TEL || norm['電話番号'] || '').trim(),
        id_line: String(norm.ID_LINE || norm.LINE || '').trim(),
        email: String(norm.EMAIL || norm.MAIL || '').trim(),
        website: String(norm.WEBSITE || norm.WEB || norm.URL || norm['ホームページ'] || '').trim(),
        status_kerjasama: String(norm.STATUS_KERJASAMA || norm.STATUS || 'Penjajakan').trim(),
        masa_berlaku_mou: String(norm.MASA_BERLAKU_MOU || '').trim(),
        skema_fee: String(norm.SKEMA_FEE || '').trim(),
        syarat_kandidat: String(norm.SYARAT_KANDIDAT || '').trim()
      });
    });

    if (!newRecords.length) {
      closeModal();
      showToast(`Tidak ada data baru (semua ${skippedCount} baris sudah ada di database).`, 'info');
      return;
    }

    const CHUNK_SIZE = 500;
    const total = newRecords.length;

    for (let i = 0; i < total; i += CHUNK_SIZE) {
      const chunk = newRecords.slice(i, i + CHUNK_SIZE);
      const { error } = await sbClient.from('mitra_tsk').insert(chunk);
      if (error) throw new Error(`Gagal di baris ${i + 1}: ${error.message}`);

      const done = Math.min(i + CHUNK_SIZE, total);
      const pct = Math.round((done / total) * 100);
      if (progressLabel) progressLabel.textContent = `Menyimpan ${done.toLocaleString('id-ID')} / ${total.toLocaleString('id-ID')} TSK baru...`;
      if (progressPct) progressPct.textContent = `${pct}%`;
      if (progressBar) progressBar.style.width = `${pct}%`;
    }

    partnerState.currentPage = 1;
    await fetchPartnersData();
    closeModal();
    renderAdminPortal();
    showToast(`Berhasil import ${total.toLocaleString('id-ID')} Mitra TSK baru (${skippedCount} duplikat dilewati)!`, 'success');
  } catch (err) {
    showToast('Gagal import TSK: ' + err.message, 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

// =========================================================
// DETAIL & MODAL TSK (JEPANG)
// =========================================================
function renderTskDetail(t) {
  const waUrl = formatPartnerWa(t.no_hp_wa, t.nama_tsk);
  const webUrl = formatPartnerWebsite(t.website);

  return `
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <button type="button" onclick="backToPartnersList()" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-bold shadow-xs cursor-pointer">
          <i data-lucide="arrow-left" class="w-4 h-4"></i>
          Kembali ke List TSK Jepang
        </button>

        <div class="flex flex-wrap items-center gap-2">
          ${waUrl ? `
            <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs font-bold shadow-xs">
              <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
              WA PIC
            </a>
          ` : ''}
          ${webUrl ? `
            <a href="${escapeHtml(webUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold shadow-xs">
              <i data-lucide="globe" class="w-3.5 h-3.5 text-sky-400"></i>
              Website
            </a>
          ` : ''}
          <button type="button" onclick="openTskModal('${t.id}')" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs cursor-pointer">
            <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
            Edit
          </button>
          <button type="button" onclick="handleDeleteTsk('${t.id}', '${escapeHtml(t.nama_tsk).replace(/'/g, "\\'")}')" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs cursor-pointer">
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            Hapus
          </button>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="flex items-center gap-2">
              <span class="px-2 py-0.5 rounded-md bg-sky-100 text-sky-900 text-[10px] font-extrabold uppercase">TSK JEPANG</span>
              <span class="text-xs font-semibold text-slate-500">No. Reg: <strong class="text-slate-800">${escapeHtml(t.no_registrasi || '-')}</strong></span>
            </div>
            <h2 class="text-xl font-extrabold text-slate-900 mt-1">${escapeHtml(t.nama_tsk)}</h2>
            <p class="text-xs text-slate-600 mt-0.5">${escapeHtml(t.prefektur || 'Prefektur belum diisi')} &bull; ${escapeHtml(t.program || '-')}</p>
          </div>

          <div class="flex items-center gap-2">
            <span class="text-xs font-bold text-slate-500">Status:</span>
            <select onchange="quickUpdatePartnerStatus('tsk', '${t.id}', this.value)" class="px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 cursor-pointer">
              <option value="Penjajakan" ${t.status_kerjasama === 'Penjajakan' ? 'selected' : ''}>Penjajakan</option>
              <option value="Compatible" ${t.status_kerjasama === 'Compatible' ? 'selected' : ''}>Compatible</option>
              <option value="Aktif" ${t.status_kerjasama === 'Aktif' ? 'selected' : ''}>Aktif (MoU)</option>
              <option value="Berakhir" ${t.status_kerjasama === 'Berakhir' ? 'selected' : ''}>Berakhir</option>
            </select>
          </div>
        </div>
      </div>

      ${renderCategoryCard({
        badgeNum: '1',
        title: 'Legalitas & Bidang SSW',
        accentClass: 'bg-sky-50/90',
        badgeClass: 'bg-sky-700 text-white',
        rows: [
          { label: 'Nama TSK', value: escapeHtml(t.nama_tsk) },
          { label: 'No. Registrasi / Hukum (登録支援機関番号)', value: escapeHtml(t.no_registrasi || '-') },
          { label: 'Prefektur / Area Penempatan', value: escapeHtml(t.prefektur || '-') },
          { label: 'Program', value: escapeHtml(t.program || '-') },
          { label: 'Bidang SSW yang Ditangani', value: escapeHtml(t.bidang_ssw || '-'), fullWidth: true },
          { label: 'Alamat Lengkap di Jepang', value: escapeHtml(t.alamat || '-'), fullWidth: true }
        ]
      })}

      ${renderCategoryCard({
        badgeNum: '2',
        title: 'PIC & Kontak Komunikasi',
        accentClass: 'bg-indigo-50/90',
        badgeClass: 'bg-indigo-700 text-white',
        rows: [
          { label: 'Nama PIC (Tanto-sha)', value: escapeHtml(t.nama_pic || '-') },
          { label: 'Bahasa Komunikasi PIC', value: escapeHtml(t.bahasa_pic || '-') },
          { label: 'No. HP / WhatsApp', value: escapeHtml(t.no_hp_wa || '-') },
          { label: 'ID LINE / WeChat', value: escapeHtml(t.id_line || '-') },
          { label: 'Email Resmi', value: escapeHtml(t.email || '-') },
          { label: 'Website', value: webUrl ? `<a href="${escapeHtml(webUrl)}" target="_blank" class="text-sky-700 underline">${escapeHtml(t.website)}</a>` : '-' }
        ]
      })}

      ${renderCategoryCard({
        badgeNum: '3',
        title: 'Status Kerja Sama, Fee & Syarat Kandidat',
        accentClass: 'bg-amber-50/90',
        badgeClass: 'bg-amber-700 text-white',
        rows: [
          { label: 'Status Kerja Sama', value: escapeHtml(t.status_kerjasama) },
          { label: 'Masa Berlaku MoU', value: escapeHtml(t.masa_berlaku_mou || '-') },
          { label: 'Skema Fee / Support TSK', value: escapeHtml(t.skema_fee || '-'), fullWidth: true },
          { label: 'Syarat Khusus Kandidat (Usia, JLPT/JFT, Tato, dll)', value: escapeHtml(t.syarat_kandidat || '-'), fullWidth: true }
        ]
      })}
    </div>
  `;
}

function openTskModal(id = null) {
  const t = id ? partnerState.tskList.find(x => x.id === id) : null;
  const modal = document.getElementById('modal-container');
  modal.classList.remove('hidden');
  modal.classList.add('flex');

  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden my-auto">
      <div class="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
        <h3 class="text-base font-bold">${t ? 'Edit Data TSK Jepang' : 'Tambah TSK Jepang Baru'}</h3>
        <button type="button" onclick="closeModal()" class="text-slate-400 hover:text-white cursor-pointer"><i data-lucide="x" class="w-5 h-5"></i></button>
      </div>
      <form onsubmit="handleSaveTsk(event, '${id || ''}')" class="p-6 space-y-4 max-h-[82vh] overflow-y-auto text-xs">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Nama TSK *</label>
            <input type="text" id="tsk-nama" required value="${escapeHtml(t?.nama_tsk || '')}" placeholder="Contoh: NIHON SUPPORT CO., LTD." class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl uppercase" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">No. Registrasi / No. Hukum</label>
            <input type="text" id="tsk-reg" value="${escapeHtml(t?.no_registrasi || '')}" placeholder="Contoh: 21登-001234" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Prefektur / Area Penempatan</label>
            <input type="text" id="tsk-pref" value="${escapeHtml(t?.prefektur || '')}" placeholder="Contoh: OSAKA / AICHI" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl uppercase" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Program</label>
            <input type="text" id="tsk-program" value="${escapeHtml(t?.program || 'Tokutei Ginou (SSW)')}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div class="sm:col-span-2">
            <label class="block font-semibold text-slate-600 mb-1">Bidang SSW</label>
            <input type="text" id="tsk-bidang" value="${escapeHtml(t?.bidang_ssw || '')}" placeholder="Contoh: Caregiver (Kaigo), Pertanian, Pengolahan Makanan" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div class="sm:col-span-2">
            <label class="block font-semibold text-slate-600 mb-1">Alamat Lengkap di Jepang</label>
            <input type="text" id="tsk-alamat" value="${escapeHtml(t?.alamat || '')}" placeholder="Alamat kantor TSK di Jepang" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>

          <div>
            <label class="block font-semibold text-slate-600 mb-1">Nama PIC</label>
            <input type="text" id="tsk-pic" value="${escapeHtml(t?.nama_pic || '')}" placeholder="Nama penanggung jawab" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Bahasa Komunikasi PIC</label>
            <select id="tsk-bahasa" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
              <option value="Bahasa Jepang" ${t?.bahasa_pic === 'Bahasa Jepang' ? 'selected' : ''}>Bahasa Jepang</option>
              <option value="Bahasa Indonesia & Jepang" ${t?.bahasa_pic === 'Bahasa Indonesia & Jepang' ? 'selected' : ''}>Bahasa Indonesia &amp; Jepang</option>
              <option value="Bahasa Inggris & Jepang" ${t?.bahasa_pic === 'Bahasa Inggris & Jepang' ? 'selected' : ''}>Bahasa Inggris &amp; Jepang</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Kontak No. HP / WhatsApp</label>
            <input type="text" id="tsk-hp" value="${escapeHtml(t?.no_hp_wa || '')}" placeholder="+81... / 08..." class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">ID LINE / WeChat</label>
            <input type="text" id="tsk-line" value="${escapeHtml(t?.id_line || '')}" placeholder="ID LINE PIC" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Email</label>
            <input type="email" id="tsk-email" value="${escapeHtml(t?.email || '')}" placeholder="info@tsk.co.jp" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Website</label>
            <input type="text" id="tsk-web" value="${escapeHtml(t?.website || '')}" placeholder="https://..." class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>

          <div>
            <label class="block font-semibold text-slate-600 mb-1">Status Kerja Sama</label>
            <select id="tsk-status" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
              <option value="Penjajakan" ${(t?.status_kerjasama || 'Penjajakan') === 'Penjajakan' ? 'selected' : ''}>Penjajakan</option>
              <option value="Compatible" ${t?.status_kerjasama === 'Compatible' ? 'selected' : ''}>Compatible</option>
              <option value="Aktif" ${t?.status_kerjasama === 'Aktif' ? 'selected' : ''}>Aktif (MoU)</option>
              <option value="Berakhir" ${t?.status_kerjasama === 'Berakhir' ? 'selected' : ''}>Berakhir</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Masa Berlaku MoU</label>
            <input type="text" id="tsk-mou" value="${escapeHtml(t?.masa_berlaku_mou || '')}" placeholder="Contoh: s/d Desember 2027" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div class="sm:col-span-2">
            <label class="block font-semibold text-slate-600 mb-1">Skema Fee / Support TSK</label>
            <input type="text" id="tsk-fee" value="${escapeHtml(t?.skema_fee || '')}" placeholder="Contoh: Tiket pesawat ditanggung perusahaan, management fee ¥..." class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div class="sm:col-span-2">
            <label class="block font-semibold text-slate-600 mb-1">Syarat Khusus Kandidat</label>
            <textarea id="tsk-syarat" rows="2" placeholder="Contoh: Minimal N4/JFT-A2, usia max 32 th, tidak bertato..." class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">${escapeHtml(t?.syarat_kandidat || '')}</textarea>
          </div>
        </div>

        <div class="pt-3 border-t border-slate-100 flex justify-end gap-2">
          <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold cursor-pointer">Batal</button>
          <button type="submit" id="btn-save-tsk" class="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold cursor-pointer">Simpan Data TSK</button>
        </div>
      </form>
    </div>
  `;
  refreshIconsSafe();
}

async function handleSaveTsk(e, id) {
  e.preventDefault();
  const btn = document.getElementById('btn-save-tsk');
  if (btn) btn.disabled = true;

  try {
    const payload = {
      nama_tsk: document.getElementById('tsk-nama').value.trim().toUpperCase(),
      no_registrasi: document.getElementById('tsk-reg').value.trim(),
      prefektur: document.getElementById('tsk-pref').value.trim().toUpperCase(),
      program: document.getElementById('tsk-program').value.trim(),
      bidang_ssw: document.getElementById('tsk-bidang').value.trim(),
      alamat: document.getElementById('tsk-alamat').value.trim(),
      nama_pic: document.getElementById('tsk-pic').value.trim(),
      bahasa_pic: document.getElementById('tsk-bahasa').value,
      no_hp_wa: document.getElementById('tsk-hp').value.trim(),
      id_line: document.getElementById('tsk-line').value.trim(),
      email: document.getElementById('tsk-email').value.trim(),
      website: document.getElementById('tsk-web').value.trim(),
      status_kerjasama: document.getElementById('tsk-status').value,
      masa_berlaku_mou: document.getElementById('tsk-mou').value.trim(),
      skema_fee: document.getElementById('tsk-fee').value.trim(),
      syarat_kandidat: document.getElementById('tsk-syarat').value.trim()
    };

    const res = id
      ? await sbClient.from('mitra_tsk').update(payload).eq('id', id)
      : await sbClient.from('mitra_tsk').insert(payload).select().single();

    if (res.error) throw new Error(res.error.message);

    await fetchPartnersData();
    closeModal();
    renderAdminPortal();
    showToast('Data TSK berhasil disimpan!', 'success');
  } catch (err) {
    showToast('Gagal menyimpan TSK: ' + err.message, 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function handleDeleteTsk(id, nama) {
  if (!confirm(`Hapus data TSK "${nama}"?`)) return;
  try {
    const { error } = await sbClient.from('mitra_tsk').delete().eq('id', id);
    if (error) throw new Error(error.message);
    if (partnerState.selectedId === id) partnerState.selectedId = null;
    await fetchPartnersData();
    renderAdminPortal();
    showToast(`TSK ${nama} berhasil dihapus.`, 'success');
  } catch (err) {
    showToast('Gagal menghapus TSK: ' + err.message, 'error');
  }
}

// =========================================================
// DETAIL & MODAL P3MI (INDONESIA)
// =========================================================
function renderP3miDetail(p) {
  const waUrl = formatPartnerWa(p.no_hp_wa, p.nama_p3mi);
  const webUrl = formatPartnerWebsite(p.website);

  return `
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <button type="button" onclick="backToPartnersList()" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-bold shadow-xs cursor-pointer">
          <i data-lucide="arrow-left" class="w-4 h-4"></i>
          Kembali ke List P3MI Indonesia
        </button>

        <div class="flex flex-wrap items-center gap-2">
          ${waUrl ? `
            <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs font-bold shadow-xs">
              <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
              WA PIC
            </a>
          ` : ''}
          ${webUrl ? `
            <a href="${escapeHtml(webUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold shadow-xs">
              <i data-lucide="globe" class="w-3.5 h-3.5 text-sky-400"></i>
              Website
            </a>
          ` : ''}
          <button type="button" onclick="openP3miModal('${p.id}')" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs cursor-pointer">
            <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
            Edit
          </button>
          <button type="button" onclick="handleDeleteP3mi('${p.id}', '${escapeHtml(p.nama_p3mi).replace(/'/g, "\\'")}')" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs cursor-pointer">
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            Hapus
          </button>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="flex items-center gap-2">
              <span class="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 text-[10px] font-extrabold uppercase">P3MI INDONESIA</span>
              <span class="text-xs font-semibold text-slate-500">SIP3MI: <strong class="text-slate-800">${escapeHtml(p.no_sip3mi || '-')}</strong></span>
            </div>
            <h2 class="text-xl font-extrabold text-slate-900 mt-1">${escapeHtml(p.nama_p3mi)}</h2>
            <p class="text-xs text-slate-600 mt-0.5">Izin: <strong>${escapeHtml(p.status_izin || '-')}</strong> &bull; ${escapeHtml(p.program || '-')}</p>
          </div>

          <div class="flex items-center gap-2">
            <span class="text-xs font-bold text-slate-500">Status:</span>
            <select onchange="quickUpdatePartnerStatus('p3mi', '${p.id}', this.value)" class="px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 cursor-pointer">
              <option value="Penjajakan" ${p.status_kerjasama === 'Penjajakan' ? 'selected' : ''}>Penjajakan</option>
              <option value="Compatible" ${p.status_kerjasama === 'Compatible' ? 'selected' : ''}>Compatible</option>
              <option value="Aktif" ${p.status_kerjasama === 'Aktif' ? 'selected' : ''}>Aktif (PKS Resmi)</option>
              <option value="Berakhir" ${p.status_kerjasama === 'Berakhir' ? 'selected' : ''}>Berakhir</option>
            </select>
          </div>
        </div>
      </div>

      ${renderCategoryCard({
        badgeNum: '1',
        title: 'Legalitas Kemnaker & Bidang SSW',
        accentClass: 'bg-emerald-50/90',
        badgeClass: 'bg-emerald-700 text-white',
        rows: [
          { label: 'Nama Perusahaan (P3MI)', value: escapeHtml(p.nama_p3mi) },
          { label: 'No. SIP3MI / No. Hukum', value: escapeHtml(p.no_sip3mi || '-') },
          { label: 'Status Izin Kemnaker / SISKOP2MI', value: escapeHtml(p.status_izin || '-') },
          { label: 'Program', value: escapeHtml(p.program || '-') },
          { label: 'Bidang SSW yang Disediakan', value: escapeHtml(p.bidang_ssw || '-'), fullWidth: true },
          { label: 'Alamat Kantor Pusat', value: escapeHtml(p.alamat_pusat || '-'), fullWidth: true },
          { label: 'Alamat Kantor Cabang Bali', value: escapeHtml(p.alamat_cabang_bali || '-'), fullWidth: true }
        ]
      })}

      ${renderCategoryCard({
        badgeNum: '2',
        title: 'PIC Operasional & Kontak',
        accentClass: 'bg-indigo-50/90',
        badgeClass: 'bg-indigo-700 text-white',
        rows: [
          { label: 'Nama PIC / Staf Proses', value: escapeHtml(p.nama_pic || '-') },
          { label: 'Kontak No. HP / WhatsApp', value: escapeHtml(p.no_hp_wa || '-') },
          { label: 'Email Resmi', value: escapeHtml(p.email || '-') },
          { label: 'Website', value: webUrl ? `<a href="${escapeHtml(webUrl)}" target="_blank" class="text-sky-700 underline">${escapeHtml(p.website)}</a>` : '-' }
        ]
      })}

      ${renderCategoryCard({
        badgeNum: '3',
        title: 'Perjanjian Kerja Sama (PKS), Biaya & Kuota',
        accentClass: 'bg-amber-50/90',
        badgeClass: 'bg-amber-700 text-white',
        rows: [
          { label: 'Status Kerja Sama', value: escapeHtml(p.status_kerjasama) },
          { label: 'No. PKS & Masa Berlaku', value: escapeHtml([p.no_pks, p.masa_berlaku_pks].filter(Boolean).join(' • ') || '-') },
          { label: 'Skema Pembiayaan / Dana Talangan & Fee LPK', value: escapeHtml(p.skema_biaya || '-'), fullWidth: true },
          { label: 'Info Job Order / Kuota Aktif', value: escapeHtml(p.kuota_aktif || '-'), fullWidth: true }
        ]
      })}
    </div>
  `;
}

function openP3miModal(id = null) {
  const p = id ? partnerState.p3miList.find(x => x.id === id) : null;
  const modal = document.getElementById('modal-container');
  modal.classList.remove('hidden');
  modal.classList.add('flex');

  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden my-auto">
      <div class="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
        <h3 class="text-base font-bold">${p ? 'Edit Data P3MI Indonesia' : 'Tambah P3MI Indonesia Baru'}</h3>
        <button type="button" onclick="closeModal()" class="text-slate-400 hover:text-white cursor-pointer"><i data-lucide="x" class="w-5 h-5"></i></button>
      </div>
      <form onsubmit="handleSaveP3mi(event, '${id || ''}')" class="p-6 space-y-4 max-h-[82vh] overflow-y-auto text-xs">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Nama P3MI *</label>
            <input type="text" id="p3mi-nama" required value="${escapeHtml(p?.nama_p3mi || '')}" placeholder="Contoh: PT. BALI DUTA MANDIRI" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl uppercase" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">No. SIP3MI / No. Hukum</label>
            <input type="text" id="p3mi-sip" value="${escapeHtml(p?.no_sip3mi || '')}" placeholder="Nomor SIP3MI Kemnaker" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Status Izin Kemnaker</label>
            <select id="p3mi-izin" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
              <option value="Aktif / Terverifikasi" ${(p?.status_izin || 'Aktif / Terverifikasi') === 'Aktif / Terverifikasi' ? 'selected' : ''}>Aktif / Terverifikasi</option>
              <option value="Perlu Verifikasi Ulang" ${p?.status_izin === 'Perlu Verifikasi Ulang' ? 'selected' : ''}>Perlu Verifikasi Ulang</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Program</label>
            <input type="text" id="p3mi-program" value="${escapeHtml(p?.program || 'Tokutei Ginou (SSW)')}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div class="sm:col-span-2">
            <label class="block font-semibold text-slate-600 mb-1">Bidang SSW</label>
            <input type="text" id="p3mi-bidang" value="${escapeHtml(p?.bidang_ssw || '')}" placeholder="Contoh: Perawat Lansia / Caregiver, Pertanian" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div class="sm:col-span-2">
            <label class="block font-semibold text-slate-600 mb-1">Alamat Kantor Pusat</label>
            <input type="text" id="p3mi-pusat" value="${escapeHtml(p?.alamat_pusat || '')}" placeholder="Alamat kantor pusat P3MI" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div class="sm:col-span-2">
            <label class="block font-semibold text-slate-600 mb-1">Alamat Kantor Cabang Bali</label>
            <input type="text" id="p3mi-cabang" value="${escapeHtml(p?.alamat_cabang_bali || '')}" placeholder="Contoh: Denpasar / Badung (kosongkan jika belum ada)" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>

          <div>
            <label class="block font-semibold text-slate-600 mb-1">Nama PIC / Staf Proses</label>
            <input type="text" id="p3mi-pic" value="${escapeHtml(p?.nama_pic || '')}" placeholder="Nama PIC operasional" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Kontak No. HP / WhatsApp</label>
            <input type="text" id="p3mi-hp" value="${escapeHtml(p?.no_hp_wa || '')}" placeholder="08xxxxxxxxxx" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Email</label>
            <input type="email" id="p3mi-email" value="${escapeHtml(p?.email || '')}" placeholder="admin@p3mi.co.id" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Website</label>
            <input type="text" id="p3mi-web" value="${escapeHtml(p?.website || '')}" placeholder="https://..." class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>

          <div>
            <label class="block font-semibold text-slate-600 mb-1">Status Kerja Sama</label>
            <select id="p3mi-status" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
              <option value="Penjajakan" ${(p?.status_kerjasama || 'Penjajakan') === 'Penjajakan' ? 'selected' : ''}>Penjajakan</option>
              <option value="Compatible" ${p?.status_kerjasama === 'Compatible' ? 'selected' : ''}>Compatible</option>
              <option value="Aktif" ${p?.status_kerjasama === 'Aktif' ? 'selected' : ''}>Aktif (PKS Resmi)</option>
              <option value="Berakhir" ${p?.status_kerjasama === 'Berakhir' ? 'selected' : ''}>Berakhir</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">No. PKS</label>
            <input type="text" id="p3mi-pks" value="${escapeHtml(p?.no_pks || '')}" placeholder="Nomor Perjanjian Kerja Sama" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Masa Berlaku PKS</label>
            <input type="text" id="p3mi-berlaku" value="${escapeHtml(p?.masa_berlaku_pks || '')}" placeholder="Contoh: s/d Oktober 2028" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Kuota / Job Order Aktif</label>
            <input type="text" id="p3mi-kuota" value="${escapeHtml(p?.kuota_aktif || '')}" placeholder="Contoh: 10 Caregiver (Interview bulan depan)" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div class="sm:col-span-2">
            <label class="block font-semibold text-slate-600 mb-1">Skema Pembiayaan / Dana Talangan &amp; Fee LPK</label>
            <textarea id="p3mi-biaya" rows="2" placeholder="Catatan rincian biaya penempatan, skema dana talangan, dan pembagian fee..." class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">${escapeHtml(p?.skema_biaya || '')}</textarea>
          </div>
        </div>

        <div class="pt-3 border-t border-slate-100 flex justify-end gap-2">
          <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold cursor-pointer">Batal</button>
          <button type="submit" id="btn-save-p3mi" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer">Simpan Data P3MI</button>
        </div>
      </form>
    </div>
  `;
  refreshIconsSafe();
}

async function handleSaveP3mi(e, id) {
  e.preventDefault();
  const btn = document.getElementById('btn-save-p3mi');
  if (btn) btn.disabled = true;

  try {
    const payload = {
      nama_p3mi: document.getElementById('p3mi-nama').value.trim().toUpperCase(),
      no_sip3mi: document.getElementById('p3mi-sip').value.trim(),
      status_izin: document.getElementById('p3mi-izin').value,
      program: document.getElementById('p3mi-program').value.trim(),
      bidang_ssw: document.getElementById('p3mi-bidang').value.trim(),
      alamat_pusat: document.getElementById('p3mi-pusat').value.trim(),
      alamat_cabang_bali: document.getElementById('p3mi-cabang').value.trim(),
      nama_pic: document.getElementById('p3mi-pic').value.trim(),
      no_hp_wa: document.getElementById('p3mi-hp').value.trim(),
      email: document.getElementById('p3mi-email').value.trim(),
      website: document.getElementById('p3mi-web').value.trim(),
      status_kerjasama: document.getElementById('p3mi-status').value,
      no_pks: document.getElementById('p3mi-pks').value.trim(),
      masa_berlaku_pks: document.getElementById('p3mi-berlaku').value.trim(),
      kuota_aktif: document.getElementById('p3mi-kuota').value.trim(),
      skema_biaya: document.getElementById('p3mi-biaya').value.trim()
    };

    const res = id
      ? await sbClient.from('mitra_p3mi').update(payload).eq('id', id)
      : await sbClient.from('mitra_p3mi').insert(payload).select().single();

    if (res.error) throw new Error(res.error.message);

    await fetchPartnersData();
    closeModal();
    renderAdminPortal();
    showToast('Data P3MI berhasil disimpan!', 'success');
  } catch (err) {
    showToast('Gagal menyimpan P3MI: ' + err.message, 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function handleDeleteP3mi(id, nama) {
  if (!confirm(`Hapus data P3MI "${nama}"?`)) return;
  try {
    const { error } = await sbClient.from('mitra_p3mi').delete().eq('id', id);
    if (error) throw new Error(error.message);
    if (partnerState.selectedId === id) partnerState.selectedId = null;
    await fetchPartnersData();
    renderAdminPortal();
    showToast(`P3MI ${nama} berhasil dihapus.`, 'success');
  } catch (err) {
    showToast('Gagal menghapus P3MI: ' + err.message, 'error');
  }
}
