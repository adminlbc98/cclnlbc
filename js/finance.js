const GSHEET_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbwBFLe0S6Yfj675DGKXlf8fjf5seg_cRJSfwPnuUPY_SY41A-TFxr-_zFHzawqFywU/exec';
// js/finance.js
async function syncCellToGoogleSheet(tanggal, kategori) {
  if (!GSHEET_WEBHOOK_URL || GSHEET_WEBHOOK_URL.includes('PASTE_URL')) return;

  const totalNominal = financeState.records
    .filter(r => r.tanggal === tanggal && r.kategori === kategori)
    .reduce((sum, r) => sum + Number(r.nominal || 0), 0);

  try {
    await fetch(GSHEET_WEBHOOK_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ tanggal, kategori, totalNominal })
    });
  } catch (err) {
    console.warn('Sync Google Sheets gagal:', err);
  }
}

const FINANCE_CATEGORIES = {
  Pemasukan: [
    'Pembayaran / Cicilan Siswa (Sales)',
    'Pengembalian / Pemasukan Lain (Other Income)',
    'Pemasukan Lainnya'
  ],
  Pengeluaran: [
    'Gaji Staf & Pengajar (Salary Allowance)',
    'Kompensasi Direktur (Officer Compensation)',
    'MCU, BPJSTK, Visa, Tiket & Ujian',
    'Sewa Gedung / Tempat (Rent)',
    'Listrik, Air & Utilitas (Utility Bills)',
    'Pajak & Retribusi (Taxes & Public Dues)',
    'Perlengkapan Kantor (Office Supplies)',
    'Asuransi (Insurance Fee)',
    'Fee Konsultan (Consultant Fee)',
    'Perjalanan & Transportasi (Travel Expenses)',
    'Konsumsi & Bahan Habis Pakai (Supplies)',
    'Perbaikan & Maintenance (Repair Costs)',
    'Komunikasi & Internet (Communication)',
    'Iklan & Promosi (Advertising)',
    'Pengeluaran Lainnya'
  ]
};

const financeState = {
  records: [],
  subTab: 'transaksi', // 'transaksi' | 'rekap'
  filterBulan: new Date().toISOString().slice(0, 7), // YYYY-MM, atau 'ALL'
  filterTipe: 'Semua',
  searchQuery: ''
};

function formatRupiahFinance(num) {
  return 'Rp ' + (Number(num) || 0).toLocaleString('id-ID');
}

async function fetchFinanceRecords() {
  const { data, error } = await sbClient
    .from('keuangan_lpk')
    .select('*')
    .order('tanggal', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  financeState.records = data || [];
}

function getFilteredFinanceRecords() {
  const q = financeState.searchQuery.toLowerCase();
  return financeState.records.filter(item => {
    const matchBulan = financeState.filterBulan === 'ALL' || (item.tanggal || '').startsWith(financeState.filterBulan);
    const matchTipe = financeState.filterTipe === 'Semua' || item.tipe === financeState.filterTipe;
    const matchQuery = !q ||
      (item.kategori || '').toLowerCase().includes(q) ||
      (item.keterangan || '').toLowerCase().includes(q) ||
      (item.metode_bayar || '').toLowerCase().includes(q);
    return matchBulan && matchTipe && matchQuery;
  });
}

function renderFinancePage() {
  const filtered = getFilteredFinanceRecords();

  // Hitung total berdasarkan filter bulan (tanpa filter tipe/search agar kartu ringkasan tetap akurat untuk periode tsb)
  const periodRecords = financeState.records.filter(item =>
    financeState.filterBulan === 'ALL' || (item.tanggal || '').startsWith(financeState.filterBulan)
  );

  const totalMasuk = periodRecords
    .filter(r => r.tipe === 'Pemasukan')
    .reduce((sum, r) => sum + Number(r.nominal || 0), 0);

  const totalKeluar = periodRecords
    .filter(r => r.tipe === 'Pengeluaran')
    .reduce((sum, r) => sum + Number(r.nominal || 0), 0);

  const saldoBersih = totalMasuk - totalKeluar;

  return `
    <header class="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 no-print">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-xl bg-white p-1 flex items-center justify-center shrink-0">
            <img src="${LOGO_URL}" alt="Logo LPK Bali Costa" class="w-full h-full object-contain" />
          </div>
          <div>
            <h1 class="text-base sm:text-lg font-bold tracking-tight">KEUANGAN &amp; KAS - LPK BALI COSTA</h1>
            <p class="text-xs text-slate-300">Pencatatan Pemasukan, Pengeluaran &amp; Laba Rugi</p>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" onclick="setAdminView('menu')" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold border border-slate-700 cursor-pointer">
            <i data-lucide="layout-grid" class="w-3.5 h-3.5"></i>
            Menu
          </button>
          <button type="button" onclick="setAdminView('billing')" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 cursor-pointer">
            <i data-lucide="wallet" class="w-3.5 h-3.5 text-amber-400"></i>
            Penagihan
          </button>
          <button type="button" onclick="openApplicantsPage()" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 cursor-pointer">
            <i data-lucide="users" class="w-3.5 h-3.5 text-emerald-400"></i>
            Pendaftar
          </button>
          <button type="button" onclick="portalLogout()" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 cursor-pointer">
            <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
            Keluar
          </button>
        </div>
      </div>
    </header>

    <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
      <!-- Bar Kontrol Atas & Tombol Input -->
      <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="flex flex-wrap items-center gap-3">
          <div>
            <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">Periode Bulan</label>
            <div class="flex items-center gap-2">
              <input type="month" value="${financeState.filterBulan === 'ALL' ? '' : financeState.filterBulan}" onchange="setFinanceMonthFilter(this.value)" class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800" />
              <button type="button" onclick="setFinanceMonthFilter('ALL')" class="px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${financeState.filterBulan === 'ALL' ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}">
                Semua Bulan
              </button>
            </div>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button type="button" onclick="exportFinanceCSV()" class="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors cursor-pointer">
            <i data-lucide="download" class="w-4 h-4"></i>
            Export CSV
          </button>
          <button type="button" onclick="openFinanceModal('Pemasukan')" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer">
            <i data-lucide="plus-circle" class="w-4 h-4"></i>
            Input Pemasukan
          </button>
          <button type="button" onclick="openFinanceModal('Pengeluaran')" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer">
            <i data-lucide="minus-circle" class="w-4 h-4"></i>
            Input Pengeluaran
          </button>
        </div>
      </div>

      <!-- 3 Kartu Ringkasan -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Total Pemasukan</span>
            <span class="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <i data-lucide="trending-up" class="w-4 h-4"></i>
            </span>
          </div>
          <p class="text-2xl font-extrabold text-emerald-700 mt-2">${formatRupiahFinance(totalMasuk)}</p>
          <p class="text-[11px] text-slate-400 mt-1">${periodRecords.filter(r => r.tipe === 'Pemasukan').length} transaksi masuk</p>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Total Pengeluaran</span>
            <span class="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <i data-lucide="trending-down" class="w-4 h-4"></i>
            </span>
          </div>
          <p class="text-2xl font-extrabold text-rose-700 mt-2">${formatRupiahFinance(totalKeluar)}</p>
          <p class="text-[11px] text-slate-400 mt-1">${periodRecords.filter(r => r.tipe === 'Pengeluaran').length} transaksi keluar</p>
        </div>

        <div class="bg-slate-900 text-white rounded-2xl border border-slate-800 p-5 shadow-xs">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold uppercase tracking-wider text-slate-300">Selisih / Surplus Kas</span>
            <span class="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <i data-lucide="scale" class="w-4 h-4"></i>
            </span>
          </div>
          <p class="text-2xl font-extrabold ${saldoBersih >= 0 ? 'text-amber-400' : 'text-rose-400'} mt-2">${formatRupiahFinance(saldoBersih)}</p>
          <p class="text-[11px] text-slate-400 mt-1">Pemasukan dikurangi pengeluaran</p>
        </div>
      </div>

      <!-- Sub-Tab Navigasi -->
      <div class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div class="border-b border-slate-200 px-4 sm:px-6 pt-3 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
          <div class="flex gap-2">
            <button type="button" onclick="setFinanceSubTab('transaksi')" class="px-4 py-2.5 text-xs font-bold rounded-t-xl border-b-2 transition-colors cursor-pointer ${financeState.subTab === 'transaksi' ? 'border-amber-600 text-slate-900 bg-white' : 'border-transparent text-slate-500 hover:text-slate-800'}">
              Daftar Transaksi (${filtered.length})
            </button>
            <button type="button" onclick="setFinanceSubTab('rekap')" class="px-4 py-2.5 text-xs font-bold rounded-t-xl border-b-2 transition-colors cursor-pointer ${financeState.subTab === 'rekap' ? 'border-amber-600 text-slate-900 bg-white' : 'border-transparent text-slate-500 hover:text-slate-800'}">
              Rekap per Kategori (P&amp;L)
            </button>
          </div>
        </div>

        ${financeState.subTab === 'transaksi' ? renderFinanceTable(filtered) : renderFinanceCategorySummary(periodRecords)}
      </div>
    </main>
  `;
}

function renderFinanceTable(rows) {
  return `
    <div class="p-4 sm:p-6 space-y-4">
      <div class="flex flex-col sm:flex-row gap-3">
        <input type="text" id="fin-search-input" value="${escapeHtml(financeState.searchQuery)}" oninput="handleFinanceSearch(this.value)" placeholder="Cari kategori, keterangan, metode..." class="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white" />
        <select onchange="handleFinanceTipeFilter(this.value)" class="px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700">
          <option value="Semua" ${financeState.filterTipe === 'Semua' ? 'selected' : ''}>Semua Tipe</option>
          <option value="Pemasukan" ${financeState.filterTipe === 'Pemasukan' ? 'selected' : ''}>Pemasukan Saja</option>
          <option value="Pengeluaran" ${financeState.filterTipe === 'Pengeluaran' ? 'selected' : ''}>Pengeluaran Saja</option>
        </select>
      </div>

      <div class="overflow-x-auto border border-slate-200 rounded-xl">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="bg-slate-100 text-slate-600 uppercase text-[11px] font-extrabold border-b border-slate-200">
              <th class="py-3 px-4">Tanggal</th>
              <th class="py-3 px-4">Tipe</th>
              <th class="py-3 px-4">Kategori</th>
              <th class="py-3 px-4">Keterangan</th>
              <th class="py-3 px-4">Metode</th>
              <th class="py-3 px-4 text-right">Nominal</th>
              <th class="py-3 px-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${rows.length === 0 ? `
              <tr>
                <td colspan="7" class="py-8 text-center text-slate-500">Belum ada catatan transaksi untuk filter ini.</td>
              </tr>
            ` : rows.map(r => {
              const isMasuk = r.tipe === 'Pemasukan';
              return `
                <tr class="hover:bg-slate-50/80">
                  <td class="py-3 px-4 font-semibold text-slate-700 whitespace-nowrap">${escapeHtml(r.tanggal)}</td>
                  <td class="py-3 px-4 whitespace-nowrap">
                    <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${isMasuk ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}">
                      ${escapeHtml(r.tipe)}
                    </span>
                  </td>
                  <td class="py-3 px-4 font-bold text-slate-900">${escapeHtml(r.kategori)}</td>
                  <td class="py-3 px-4 text-slate-600 max-w-xs truncate" title="${escapeHtml(r.keterangan || '')}">${escapeHtml(r.keterangan || '-')}</td>
                  <td class="py-3 px-4 text-slate-600 whitespace-nowrap">${escapeHtml(r.metode_bayar || '-')}</td>
                  <td class="py-3 px-4 text-right font-extrabold whitespace-nowrap ${isMasuk ? 'text-emerald-700' : 'text-rose-700'}">
                    ${isMasuk ? '+' : '-'} ${formatRupiahFinance(r.nominal)}
                  </td>
                  <td class="py-3 px-4 text-center whitespace-nowrap">
                    <div class="inline-flex items-center gap-1.5">
                      <button type="button" onclick="openFinanceModal('${r.tipe}', '${r.id}')" class="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 cursor-pointer" title="Edit">
                        <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
                      </button>
                      <button type="button" onclick="deleteFinanceRecord('${r.id}')" class="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer" title="Hapus">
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
    </div>
  `;
}

function renderFinanceCategorySummary(periodRecords) {
  const groupByCat = (tipe) => {
    const map = {};
    periodRecords.filter(r => r.tipe === tipe).forEach(r => {
      map[r.kategori] = (map[r.kategori] || 0) + Number(r.nominal || 0);
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  };

  const masukList = groupByCat('Pemasukan');
  const keluarList = groupByCat('Pengeluaran');

  return `
    <div class="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
      <div class="border border-emerald-200 rounded-xl overflow-hidden">
        <div class="bg-emerald-50 px-4 py-3 border-b border-emerald-200 font-extrabold text-emerald-900 uppercase tracking-wider">
          Rincian Pemasukan per Pos
        </div>
        <div class="divide-y divide-slate-100">
          ${masukList.length === 0 ? `<p class="p-4 text-slate-500">Belum ada data pemasukan.</p>` : masukList.map(([kat, tot]) => `
            <div class="px-4 py-3 flex items-center justify-between gap-2">
              <span class="font-semibold text-slate-800">${escapeHtml(kat)}</span>
              <span class="font-extrabold text-emerald-700 whitespace-nowrap">${formatRupiahFinance(tot)}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="border border-rose-200 rounded-xl overflow-hidden">
        <div class="bg-rose-50 px-4 py-3 border-b border-rose-200 font-extrabold text-rose-900 uppercase tracking-wider">
          Rincian Pengeluaran per Pos (SG&amp;A)
        </div>
        <div class="divide-y divide-slate-100">
          ${keluarList.length === 0 ? `<p class="p-4 text-slate-500">Belum ada data pengeluaran.</p>` : keluarList.map(([kat, tot]) => `
            <div class="px-4 py-3 flex items-center justify-between gap-2">
              <span class="font-semibold text-slate-800">${escapeHtml(kat)}</span>
              <span class="font-extrabold text-rose-700 whitespace-nowrap">${formatRupiahFinance(tot)}</span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function openFinanceModal(defaultTipe = 'Pemasukan', editId = null) {
  const existing = editId
    ? financeState.records.find(r => String(r.id) === String(editId))
    : null;
  const tipe = existing ? existing.tipe : defaultTipe;
  const todayStr = new Date().toISOString().slice(0, 10);

  let modal = document.getElementById('finance-modal-wrapper');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'finance-modal-wrapper';
    document.body.appendChild(modal);
  }

  modal.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,0.65);display:flex;align-items:center;justify-content:center;padding:16px;overflow-y:auto;';

  const categories = FINANCE_CATEGORIES[tipe] || [];

  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden my-auto">
      <div class="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <i data-lucide="${tipe === 'Pemasukan' ? 'plus-circle' : 'minus-circle'}" class="w-5 h-5 ${tipe === 'Pemasukan' ? 'text-emerald-400' : 'text-rose-400'}"></i>
          <h3 class="text-base font-bold">${existing ? 'Edit' : 'Input'} ${tipe}</h3>
        </div>
        <button type="button" onclick="closeFinanceModal()" class="text-slate-400 hover:text-white cursor-pointer"><i data-lucide="x" class="w-5 h-5"></i></button>
      </div>

      <form onsubmit="saveFinanceRecord(event, '${editId || ''}')" class="p-6 space-y-4 text-xs">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Tipe Transaksi *</label>
            <select id="fin-tipe" onchange="updateFinanceCategoryOptions(this.value)" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold">
              <option value="Pemasukan" ${tipe === 'Pemasukan' ? 'selected' : ''}>Pemasukan</option>
              <option value="Pengeluaran" ${tipe === 'Pengeluaran' ? 'selected' : ''}>Pengeluaran</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Tanggal *</label>
            <input type="date" id="fin-tanggal" required value="${existing ? existing.tanggal : todayStr}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold" />
          </div>
        </div>

        <div>
          <label class="block font-semibold text-slate-600 mb-1">Kategori / Pos Akun *</label>
          <select id="fin-kategori" required class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold">
            ${categories.map(c => `<option value="${escapeHtml(c)}" ${existing && existing.kategori === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
          </select>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Nominal (Rp) *</label>
            <input type="number" id="fin-nominal" required min="1" placeholder="cth: 2500000" value="${existing ? existing.nominal : ''}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Metode Pembayaran *</label>
            <select id="fin-metode" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
              <option value="Transfer" ${existing && existing.metode_bayar === 'Transfer' ? 'selected' : ''}>Transfer Bank</option>
              <option value="Cash" ${existing && existing.metode_bayar === 'Cash' ? 'selected' : ''}>Cash / Tunai</option>
              <option value="QRIS" ${existing && existing.metode_bayar === 'QRIS' ? 'selected' : ''}>QRIS</option>
            </select>
          </div>
        </div>

        <div>
          <label class="block font-semibold text-slate-600 mb-1">Keterangan / Detail</label>
          <textarea id="fin-keterangan" rows="2" placeholder="cth: Gaji Sensei bulan ini / Bayar listrik kantor / Cicilan siswa..." class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">${escapeHtml(existing ? (existing.keterangan || '') : '')}</textarea>
        </div>

        <div class="pt-3 border-t border-slate-100 flex justify-end gap-2">
          <button type="button" onclick="closeFinanceModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold cursor-pointer">Batal</button>
          <button type="submit" id="btn-save-fin" class="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold cursor-pointer">Simpan Transaksi</button>
        </div>
      </form>
    </div>
  `;
  if (typeof refreshIconsSafe === 'function') refreshIconsSafe();
}

function closeFinanceModal() {
  const modal = document.getElementById('finance-modal-wrapper');
  if (modal) modal.remove();
}

async function saveFinanceRecord(e, editId) {
  e.preventDefault();
  const btn = document.getElementById('btn-save-fin');
  if (btn) btn.disabled = true;

  try {
    const payload = {
      tipe: document.getElementById('fin-tipe').value,
      tanggal: document.getElementById('fin-tanggal').value,
      kategori: document.getElementById('fin-kategori').value,
      nominal: Math.max(0, Number(document.getElementById('fin-nominal').value) || 0),
      metode_bayar: document.getElementById('fin-metode').value,
      keterangan: document.getElementById('fin-keterangan').value.trim()
    };

    if (editId) {
      const { error } = await sbClient.from('keuangan_lpk').update(payload).eq('id', editId);
      if (error) throw new Error(error.message);
    } else {
      const { error } = await sbClient.from('keuangan_lpk').insert(payload);
      if (error) throw new Error(error.message);
    }
    // Ambil data lama SEBELUM fetchFinanceRecords() menimpa state
    const prevRecord = editId ? financeState.records.find(r => String(r.id) === String(editId)) : null;

    await fetchFinanceRecords();
    await syncCellToGoogleSheet(payload.tanggal, payload.kategori);

    // Jika saat edit tanggal atau kategorinya berubah, update juga sel yang lama
    if (prevRecord && (prevRecord.tanggal !== payload.tanggal || prevRecord.kategori !== payload.kategori)) {
      await syncCellToGoogleSheet(prevRecord.tanggal, prevRecord.kategori);
    }
    closeFinanceModal();
    renderAdminPortal();
    showToast('Transaksi keuangan berhasil disimpan!', 'success');
  } catch (err) {
    showToast('Gagal menyimpan transaksi: ' + err.message, 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function deleteFinanceRecord(id) {
  if (!confirm('Hapus catatan transaksi keuangan ini?')) return;
  const target = financeState.records.find(r => String(r.id) === String(id));
  try {
    const { error } = await sbClient.from('keuangan_lpk').delete().eq('id', id);
    if (error) throw new Error(error.message);
    await fetchFinanceRecords();
    if (target) {
      await syncCellToGoogleSheet(target.tanggal, target.kategori);
    }
    renderAdminPortal();
    showToast('Transaksi berhasil dihapus & disinkronkan ke Google Sheets.', 'success');
  } catch (err) {
    showToast('Gagal menghapus: ' + err.message, 'error');
  }
}

function setFinanceMonthFilter(val) {
  financeState.filterBulan = val || 'ALL';
  renderAdminPortal();
}

function setFinanceSubTab(tab) {
  financeState.subTab = tab;
  renderAdminPortal();
}

function handleFinanceSearch(val) {
  financeState.searchQuery = val;
  renderAdminPortal();
  const el = document.getElementById('fin-search-input');
  if (el) {
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }
}

function handleFinanceTipeFilter(val) {
  financeState.filterTipe = val;
  renderAdminPortal();
}

function exportFinanceCSV() {
  const rows = getFilteredFinanceRecords();
  if (!rows.length) {
    showToast('Tidak ada data untuk di-export.', 'info');
    return;
  }
  const headers = ['Tanggal', 'Tipe', 'Kategori', 'Nominal', 'Metode', 'Keterangan'];
  const csvLines = [
    headers.join(','),
    ...rows.map(r => [
      r.tanggal,
      r.tipe,
      `"${(r.kategori || '').replace(/"/g, '""')}"`,
      r.nominal,
      r.metode_bayar,
      `"${(r.keterangan || '').replace(/"/g, '""')}"`
    ].join(','))
  ];
  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Keuangan_LPK_Bali_Costa_${financeState.filterBulan}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
// Helper otomatis mencatat/update pembayaran cicilan siswa ke Keuangan & Google Sheets
async function syncStudentPaymentToFinance({
  paymentId,       // ID unik cicilan dari tabel pembayaran siswa (supaya kalau di-edit/hapus tidak ganda)
  namaSiswa,       // Nama lengkap siswa
  tanggal,         // Format YYYY-MM-DD
  nominal,         // Angka rupiah (misal: 2500000)
  metodeBayar,     // 'Transfer' / 'Cash' / 'QRIS'
  catatan = ''     // Keterangan tambahan (misal: 'Cicilan ke-2')
}) {
  const refTag = paymentId ? `[REF-CICILAN:${paymentId}]` : '';
  const keterangan = `${refTag} Cicilan Siswa: ${namaSiswa}${catatan ? ' - ' + catatan : ''}`.trim();
  const kategori = 'Pembayaran / Cicilan Siswa (Sales)';

  try {
    // Cek apakah cicilan dengan paymentId ini sudah pernah masuk ke keuangan_lpk
    let existing = null;
    if (paymentId) {
      const { data } = await sbClient
        .from('keuangan_lpk')
        .select('*')
        .ilike('keterangan', `%${refTag}%`)
        .maybeSingle();
      existing = data;
    }

    const payload = {
      tipe: 'Pemasukan',
      tanggal,
      kategori,
      nominal: Math.max(0, Number(nominal) || 0),
      metode_bayar: metodeBayar || 'Transfer',
      keterangan
    };

    if (existing) {
      const { error } = await sbClient.from('keuangan_lpk').update(payload).eq('id', existing.id);
      if (error) throw error;
    } else {
      const { error } = await sbClient.from('keuangan_lpk').insert(payload);
      if (error) throw error;
    }

    await fetchFinanceRecords();
    await syncCellToGoogleSheet(tanggal, kategori);

    // Jika tanggal cicilan berubah saat di-edit, update juga sel tanggal lamanya di Google Sheets
    if (existing && existing.tanggal !== tanggal) {
      await syncCellToGoogleSheet(existing.tanggal, kategori);
    }
  } catch (err) {
    console.warn('Auto-sync cicilan ke keuangan gagal:', err);
  }
}

// Helper jika pembayaran cicilan dihapus dari menu Penagihan
async function removeStudentPaymentFromFinance(paymentId) {
  if (!paymentId) return;
  const refTag = `[REF-CICILAN:${paymentId}]`;
  try {
    const { data: existing } = await sbClient
      .from('keuangan_lpk')
      .select('*')
      .ilike('keterangan', `%${refTag}%`)
      .maybeSingle();

    if (existing) {
      await sbClient.from('keuangan_lpk').delete().eq('id', existing.id);
      await fetchFinanceRecords();
      await syncCellToGoogleSheet(existing.tanggal, existing.kategori);
    }
  } catch (err) {
    console.warn('Auto-delete cicilan dari keuangan gagal:', err);
  }
}
// Helper otomatis mencatat/update pembayaran cicilan siswa ke Keuangan & Google Sheets
async function syncStudentPaymentToFinance({
  paymentId,
  namaSiswa,
  tanggal,
  nominal,
  metodeBayar,
  catatan = ''
}) {
  const refTag = paymentId ? `[REF-CICILAN:${paymentId}]` : '';
  const keterangan = `${refTag} Cicilan Siswa: ${namaSiswa}${catatan ? ' - ' + catatan : ''}`.trim();
  const kategori = 'Pembayaran / Cicilan Siswa (Sales)';
  const tglFix = tanggal || new Date().toISOString().slice(0, 10);

  try {
    let existing = null;
    if (paymentId) {
      const { data } = await sbClient
        .from('keuangan_lpk')
        .select('*')
        .ilike('keterangan', `%${refTag}%`)
        .maybeSingle();
      existing = data;
    }

    const payload = {
      tipe: 'Pemasukan',
      tanggal: tglFix,
      kategori,
      nominal: Math.max(0, Number(nominal) || 0),
      metode_bayar: metodeBayar || 'Cash',
      keterangan
    };

    if (existing) {
      const { error } = await sbClient.from('keuangan_lpk').update(payload).eq('id', existing.id);
      if (error) throw error;
    } else {
      const { error } = await sbClient.from('keuangan_lpk').insert(payload);
      if (error) throw error;
    }

    await fetchFinanceRecords();
    await syncCellToGoogleSheet(tglFix, kategori);

    if (existing && existing.tanggal !== tglFix) {
      await syncCellToGoogleSheet(existing.tanggal, kategori);
    }
  } catch (err) {
    console.warn('Auto-sync cicilan ke keuangan gagal:', err);
  }
}

// Helper jika pembayaran cicilan dihapus atau di-nol-kan
async function removeStudentPaymentFromFinance(paymentId) {
  if (!paymentId) return;
  const refTag = `[REF-CICILAN:${paymentId}]`;
  try {
    const { data: existing } = await sbClient
      .from('keuangan_lpk')
      .select('*')
      .ilike('keterangan', `%${refTag}%`)
      .maybeSingle();

    if (existing) {
      await sbClient.from('keuangan_lpk').delete().eq('id', existing.id);
      await fetchFinanceRecords();
      await syncCellToGoogleSheet(existing.tanggal, existing.kategori);
    }
  } catch (err) {
    console.warn('Auto-delete cicilan dari keuangan gagal:', err);
  }
}
