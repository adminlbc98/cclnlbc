// =========================================================
// MODUL MITRA TSK (JEPANG) & P3MI (INDONESIA) - LPK BALI COSTA
// =========================================================

const partnerState = {
  activeTab: 'tsk', // 'tsk' | 'p3mi'
  tskList: [],
  p3miList: [],
  searchQuery: '',
  statusFilter: 'Semua',
  selectedId: null
};

async function fetchPartnersData() {
  const [resTsk, resP3mi] = await Promise.all([
    sbClient.from('mitra_tsk').select('*').order('created_at', { ascending: false }),
    sbClient.from('mitra_p3mi').select('*').order('created_at', { ascending: false })
  ]);

  if (resTsk.error) throw new Error('Gagal memuat TSK: ' + resTsk.error.message);
  if (resP3mi.error) throw new Error('Gagal memuat P3MI: ' + resP3mi.error.message);

  partnerState.tskList = resTsk.data || [];
  partnerState.p3miList = resP3mi.data || [];
}

async function openPartnersPage() {
  try {
    await fetchPartnersData();
  } catch (err) {
    showToast(err.message, 'error');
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

function switchPartnerTab(tab) {
  partnerState.activeTab = tab;
  partnerState.selectedId = null;
  partnerState.searchQuery = '';
  partnerState.statusFilter = 'Semua';
  renderAdminPortal();
}

function handlePartnerSearch(val) {
  partnerState.searchQuery = val;
  renderAdminPortal();
  const el = document.getElementById('partner-search-input');
  if (el) {
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }
}

function handlePartnerStatusFilter(val) {
  partnerState.statusFilter = val;
  renderAdminPortal();
}

function selectPartnerItem(id) {
  partnerState.selectedId = id;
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
  }
  const text = encodeURIComponent(`Halo ${orgName}, kami dari LPK Bali Costa ingin berkoordinasi terkait kerja sama penempatan.`);
  return digits ? `https://wa.me/${digits}?text=${text}` : '';
}

function renderPartnersPage() {
  const isTsk = partnerState.activeTab === 'tsk';
  const rawList = isTsk ? partnerState.tskList : partnerState.p3miList;
  const q = partnerState.searchQuery.toLowerCase();

  const filtered = rawList.filter(item => {
    const matchStatus = partnerState.statusFilter === 'Semua' || item.status_kerjasama === partnerState.statusFilter;
    const name = isTsk ? item.nama_tsk : item.nama_p3mi;
    const regNo = isTsk ? item.no_registrasi : item.no_sip3mi;
    const area = isTsk ? `${item.prefektur} ${item.alamat}` : `${item.alamat_pusat} ${item.alamat_cabang_bali}`;
    const matchQuery = !q ||
      (name || '').toLowerCase().includes(q) ||
      (regNo || '').toLowerCase().includes(q) ||
      (item.bidang_ssw || '').toLowerCase().includes(q) ||
      (area || '').toLowerCase().includes(q) ||
      (item.nama_pic || '').toLowerCase().includes(q);
    return matchStatus && matchQuery;
  });

  const selected = filtered.find(x => x.id === partnerState.selectedId) || filtered[0] || null;
  partnerState.selectedId = selected ? selected.id : null;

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

    <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 space-y-5">
      <!-- TAB PEMISAH TSK vs P3MI & TOMBOL TAMBAH -->
      <div class="bg-white rounded-2xl border border-slate-200 shadow-xs p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
          <button type="button" onclick="switchPartnerTab('tsk')" class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${isTsk ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}">
            <i data-lucide="building-2" class="w-4 h-4 ${isTsk ? 'text-amber-400' : ''}"></i>
            List TSK Jepang (${partnerState.tskList.length})
          </button>
          <button type="button" onclick="switchPartnerTab('p3mi')" class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${!isTsk ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}">
            <i data-lucide="briefcase" class="w-4 h-4 ${!isTsk ? 'text-emerald-400' : ''}"></i>
            List P3MI Indonesia (${partnerState.p3miList.length})
          </button>
        </div>

        <button type="button" onclick="${isTsk ? 'openTskModal()' : 'openP3miModal()'}" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer">
          <i data-lucide="plus" class="w-4 h-4"></i>
          ${isTsk ? 'Tambah TSK Baru' : 'Tambah P3MI Baru'}
        </button>
      </div>

      <!-- KONTEN MASTER-DETAIL -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <!-- KOLOM KIRI: LIST -->
        <div class="lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
          <div class="flex items-center justify-between">
            <h2 class="text-sm font-bold text-slate-900">${isTsk ? 'Daftar TSK' : 'Daftar P3MI'} (${filtered.length})</h2>
            <button type="button" onclick="refreshPartnersView()" class="text-xs font-semibold text-amber-700 hover:underline cursor-pointer">Refresh</button>
          </div>

          <input type="text" id="partner-search-input" value="${escapeHtml(partnerState.searchQuery)}" oninput="handlePartnerSearch(this.value)" placeholder="${isTsk ? 'Cari nama TSK, prefektur, bidang...' : 'Cari nama P3MI, SIP3MI, bidang...'}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white" />

          <select onchange="handlePartnerStatusFilter(this.value)" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700">
            <option value="Semua" ${partnerState.statusFilter === 'Semua' ? 'selected' : ''}>Semua Status Kerja Sama</option>
            <option value="Aktif" ${partnerState.statusFilter === 'Aktif' ? 'selected' : ''}>Aktif (MoU / PKS)</option>
            <option value="Penjajakan" ${partnerState.statusFilter === 'Penjajakan' ? 'selected' : ''}>Penjajakan</option>
            <option value="Berakhir" ${partnerState.statusFilter === 'Berakhir' ? 'selected' : ''}>Berakhir</option>
          </select>

          <div class="divide-y divide-slate-100 max-h-[560px] overflow-y-auto pr-1">
            ${filtered.length === 0 ? `
              <p class="text-xs text-slate-500 text-center py-8">Belum ada data ${isTsk ? 'TSK' : 'P3MI'} sesuai filter.</p>
            ` : filtered.map(item => {
              const isSel = selected && selected.id === item.id;
              const title = isTsk ? item.nama_tsk : item.nama_p3mi;
              const sub = isTsk
                ? `${item.prefektur || 'Jepang'} • ${item.bidang_ssw || item.program}`
                : `${item.no_sip3mi || 'SIP3MI -'} • ${item.bidang_ssw || item.program}`;
              const badgeStyle = item.status_kerjasama === 'Aktif'
                ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                : item.status_kerjasama === 'Berakhir'
                  ? 'bg-red-100 text-red-800 border-red-200'
                  : 'bg-amber-100 text-amber-800 border-amber-200';

              return `
                <button type="button" onclick="selectPartnerItem('${item.id}')" class="w-full text-left p-3 rounded-xl my-1 transition-colors border cursor-pointer ${isSel ? 'bg-slate-900 text-white border-slate-900' : 'hover:bg-slate-50 text-slate-800 border-transparent'}">
                  <div class="flex items-center justify-between gap-2">
                    <p class="text-xs font-bold truncate">${escapeHtml(title)}</p>
                    <span class="text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${badgeStyle}">${escapeHtml(item.status_kerjasama)}</span>
                  </div>
                  <p class="text-[11px] ${isSel ? 'text-amber-300' : 'text-slate-500'} mt-1 truncate">${escapeHtml(sub)}</p>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- KOLOM KANAN: DETAIL -->
        <div class="lg:col-span-8">
          ${selected ? (isTsk ? renderTskDetail(selected) : renderP3miDetail(selected)) : `
            <div class="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500 text-sm space-y-3">
              <p>Belum ada data ${isTsk ? 'TSK (Touroku Shien Kikan)' : 'P3MI'} yang dipilih.</p>
              <button type="button" onclick="${isTsk ? 'openTskModal()' : 'openP3miModal()'}" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer">
                <i data-lucide="plus" class="w-3.5 h-3.5 text-amber-400"></i>
                Tambah ${isTsk ? 'TSK' : 'P3MI'} Pertama
              </button>
            </div>
          `}
        </div>
      </div>
    </main>
  `;
}

// =========================================================
// DETAIL & MODAL TSK (JEPANG)
// =========================================================
function renderTskDetail(t) {
  const waUrl = formatPartnerWa(t.no_hp_wa, t.nama_tsk);
  const webUrl = formatPartnerWebsite(t.website);

  return `
    <div class="space-y-4">
      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div>
            <div class="flex items-center gap-2">
              <span class="px-2 py-0.5 rounded-md bg-sky-100 text-sky-900 text-[10px] font-extrabold uppercase">TSK JEPANG</span>
              <span class="text-xs font-semibold text-slate-500">No. Reg: <strong class="text-slate-800">${escapeHtml(t.no_registrasi || '-')}</strong></span>
            </div>
            <h2 class="text-xl font-extrabold text-slate-900 mt-1">${escapeHtml(t.nama_tsk)}</h2>
            <p class="text-xs text-slate-600 mt-0.5">${escapeHtml(t.prefektur || 'Prefektur belum diisi')} &bull; ${escapeHtml(t.program || '-')}</p>
          </div>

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
      </div>

      ${renderCategoryCard({
        badgeNum: '1',
        title: 'Legalitas & Bidang SSW',
        accentClass: 'bg-sky-50/90',
        badgeClass: 'bg-sky-700 text-white',
        rows: [
          { label: 'Nama TSK', value: escapeHtml(t.nama_tsk) },
          { label: 'No. Registrasi / Hukum (登録支援機関番号)', value: escapeHtml(t.no_registrasi || '-') },
          { label: 'Prefektur / Area Kerja', value: escapeHtml(t.prefektur || '-') },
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
    if (!id && res.data?.id) partnerState.selectedId = res.data.id;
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
      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div>
            <div class="flex items-center gap-2">
              <span class="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 text-[10px] font-extrabold uppercase">P3MI INDONESIA</span>
              <span class="text-xs font-semibold text-slate-500">SIP3MI: <strong class="text-slate-800">${escapeHtml(p.no_sip3mi || '-')}</strong></span>
            </div>
            <h2 class="text-xl font-extrabold text-slate-900 mt-1">${escapeHtml(p.nama_p3mi)}</h2>
            <p class="text-xs text-slate-600 mt-0.5">Izin: <strong>${escapeHtml(p.status_izin || '-')}</strong> &bull; ${escapeHtml(p.program || '-')}</p>
          </div>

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
    if (!id && res.data?.id) partnerState.selectedId = res.data.id;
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
