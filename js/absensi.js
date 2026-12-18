// =========================================================
// MODUL ABSENSI KELAS & QR CODE - LPK BALI COSTA
// (Tema: Japanese Minimalist Warm Bento)
// =========================================================

const absensiState = {
  sesiList: [],
  activeSesi: null,
  records: [],
  selectedTanggal: new Date().toISOString().slice(0, 10),
  selectedShift: 'Pagi'
};

function generateAbsenToken() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = 'BC';
  for (let i = 0; i < 4; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

async function fetchAbsensiData() {
  const [sesiRes, recRes] = await Promise.all([
    sbClient
      .from('absensi_sesi')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20),
    sbClient
      .from('absensi_siswa')
      .select('*')
      .eq('tanggal', absensiState.selectedTanggal)
      .order('jam_masuk', { ascending: false })
  ]);

  if (sesiRes.error) throw new Error(sesiRes.error.message);
  if (recRes.error) throw new Error(recRes.error.message);

  absensiState.sesiList = sesiRes.data || [];
  absensiState.activeSesi = absensiState.sesiList.find(s => s.aktif) || null;
  absensiState.records = recRes.data || [];
}

async function openAbsensiPage() {
  try {
    await fetchAbsensiData();
  } catch (err) {
    showToast('Gagal memuat data absensi: ' + err.message, 'error');
  }
  setAdminView('absensi');
}

async function refreshAbsensiView() {
  try {
    await fetchAbsensiData();
    renderAdminPortal();
    showToast('Data absensi diperbarui.', 'info');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function handleBukaSesiAbsen(e) {
  e.preventDefault();
  const shift = document.getElementById('absen-shift-select')?.value || 'Pagi';
  const tanggal = document.getElementById('absen-tanggal-input')?.value || new Date().toISOString().slice(0, 10);
  const kodeToken = generateAbsenToken();

  try {
    // Tutup sesi aktif sebelumnya agar hanya ada 1 kode aktif dalam satu waktu
    await sbClient
      .from('absensi_sesi')
      .update({ aktif: false })
      .eq('aktif', true);

    const { error } = await sbClient.from('absensi_sesi').insert({
      tanggal,
      shift,
      kode_token: kodeToken,
      aktif: true,
      created_by: adminPortalState.userName || adminPortalState.role
    });

    if (error) throw new Error(error.message);

    absensiState.selectedTanggal = tanggal;
    absensiState.selectedShift = shift;
    await fetchAbsensiData();
    renderAdminPortal();
    showToast(`Sesi absen dibuka! Kode: ${kodeToken}`, 'success');
  } catch (err) {
    showToast('Gagal membuka sesi: ' + err.message, 'error');
  }
}

async function handleTutupSesiAbsen(sesiId) {
  if (!confirm('Tutup sesi absensi ini? Siswa tidak bisa check-in lagi dengan kode ini.')) return;
  try {
    const { error } = await sbClient
      .from('absensi_sesi')
      .update({ aktif: false })
      .eq('id', sesiId);
    if (error) throw new Error(error.message);

    await fetchAbsensiData();
    renderAdminPortal();
    showToast('Sesi absensi berhasil ditutup.', 'info');
  } catch (err) {
    showToast('Gagal menutup sesi: ' + err.message, 'error');
  }
}

async function handleAbsensiTanggalFilter(tgl) {
  absensiState.selectedTanggal = tgl;
  try {
    await fetchAbsensiData();
    renderAdminPortal();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function renderAbsensiPage() {
  const active = absensiState.activeSesi;
// Otomatis mengambil domain portal kamu (misal https://username.github.io/nama-repo/index.html)
  const baseUrl = window.location.origin + window.location.pathname.replace(/admin\.html$/i, 'index.html');
   const absenLink = active ? `${baseUrl}?absen=${encodeURIComponent(active.kode_token)}` : '';
  const qrUrl = active
  ? `https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=10&data=${encodeURIComponent(absenLink)}`
  : '';

  return `
    <div class="space-y-6">
      <!-- BENTO GRID ATAS: BUKA SESI + QR CODE -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">

        <!-- KARTU KIRI: KONTROL SESI -->
        <div class="bento-card p-6 lg:col-span-2 flex flex-col justify-between gap-5">
          <div>
            <span class="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider"
                  style="background-color: var(--accent-brown-soft); color: var(--accent-brown);">
              Kontrol Kehadiran Kelas
            </span>
            <h2 class="mt-3 text-xl font-extrabold" style="color: var(--text-primary);">
              Sesi Absensi &amp; QR Code
            </h2>
            <p class="text-xs mt-1 leading-relaxed" style="color: var(--text-secondary);">
              Buka sesi baru untuk menghasilkan kode token dan QR Code harian. Siswa wajib memasukkan kode ini saat sudah berada di area LPK Bali Costa (validasi GPS).
            </p>
          </div>

          <form onsubmit="handleBukaSesiAbsen(event)" class="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end pt-4 border-t" style="border-color: var(--border-bento);">
            <div>
              <label class="block text-[11px] font-bold uppercase tracking-wider mb-1.5" style="color: var(--text-muted);">Tanggal</label>
              <input type="date" id="absen-tanggal-input" value="${escapeHtml(absensiState.selectedTanggal)}" required
                     class="w-full px-3 py-2.5 rounded-xl border text-xs font-semibold"
                     style="background-color: var(--bg-canvas); border-color: var(--border-bento); color: var(--text-primary);" />
            </div>
            <div>
              <label class="block text-[11px] font-bold uppercase tracking-wider mb-1.5" style="color: var(--text-muted);">Shift Kelas</label>
              <select id="absen-shift-select"
                      class="w-full px-3 py-2.5 rounded-xl border text-xs font-semibold"
                      style="background-color: var(--bg-canvas); border-color: var(--border-bento); color: var(--text-primary);">
                <option value="Pagi" ${absensiState.selectedShift === 'Pagi' ? 'selected' : ''}>Shift Pagi</option>
                <option value="Siang" ${absensiState.selectedShift === 'Siang' ? 'selected' : ''}>Shift Siang</option>
                <option value="Sore" ${absensiState.selectedShift === 'Sore' ? 'selected' : ''}>Shift Sore</option>
              </select>
            </div>
            <button type="submit"
                    class="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white cursor-pointer transition-colors"
                    style="background-color: var(--accent-red);"
                    onmouseover="this.style.backgroundColor='var(--accent-red-hover)'"
                    onmouseout="this.style.backgroundColor='var(--accent-red)'">
              <i data-lucide="qr-code" class="w-4 h-4"></i>
              ${active ? 'Buat Kode Baru' : 'Buka Sesi Absen'}
            </button>
          </form>
        </div>

        <!-- KARTU KANAN: TAMPILAN QR CODE AKTIF -->
        <div class="bento-card p-6 flex flex-col items-center justify-center text-center"
             style="${active ? 'background: linear-gradient(145deg, #2C211B 0%, #1C1917 100%); border-color: #3E3028;' : ''}">
          ${active ? `
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-600/20 text-emerald-300 border border-emerald-500/30">
              <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              SESI AKTIF • ${escapeHtml(active.shift.toUpperCase())}
            </span>
            <div class="mt-4 bg-white p-3 rounded-2xl shadow-lg">
              <img src="${qrUrl}" alt="QR Code Absensi" class="w-40 h-40 object-contain" />
            </div>
            <p class="mt-3 text-[11px] uppercase tracking-widest text-stone-400">Kode Token</p>
            <p class="text-2xl font-extrabold tracking-[0.2em] text-white mt-0.5">${escapeHtml(active.kode_token)}</p>
            <button type="button" onclick="handleTutupSesiAbsen('${active.id}')"
                    class="mt-4 w-full py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white cursor-pointer transition-colors">
              Tutup Sesi Absen
            </button>
          ` : `
            <div class="w-12 h-12 rounded-2xl flex items-center justify-center mb-3" style="background-color: var(--bg-card-subtle); color: var(--text-muted);">
              <i data-lucide="qr-code" class="w-6 h-6"></i>
            </div>
            <p class="text-sm font-bold" style="color: var(--text-primary);">Belum Ada Sesi Aktif</p>
            <p class="text-xs mt-1" style="color: var(--text-muted);">Pilih tanggal &amp; shift di samping, lalu klik Buka Sesi Absen.</p>
          `}
        </div>

      </div>

      <!-- TABEL REKAP KEHADIRAN HARI INI -->
      <div class="bento-card overflow-hidden">
        <div class="px-6 py-4 border-b flex flex-wrap items-center justify-between gap-3" style="border-color: var(--border-bento);">
          <div>
            <h3 class="text-base font-bold" style="color: var(--text-primary);">Daftar Hadir Siswa</h3>
            <p class="text-xs mt-0.5" style="color: var(--text-muted);">Total Check-In: <strong>${absensiState.records.length}</strong> siswa</p>
          </div>
          <div class="flex items-center gap-2">
            <input type="date" value="${escapeHtml(absensiState.selectedTanggal)}" onchange="handleAbsensiTanggalFilter(this.value)"
                   class="px-3 py-1.5 rounded-xl border text-xs font-semibold"
                   style="background-color: var(--bg-canvas); border-color: var(--border-bento); color: var(--text-primary);" />
            <button type="button" onclick="refreshAbsensiView()"
                    class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer"
                    style="background-color: var(--bg-canvas); border-color: var(--border-bento); color: var(--text-secondary);">
              <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
              Refresh
            </button>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="uppercase tracking-wider font-semibold" style="background-color: var(--bg-card-subtle); color: var(--text-muted);">
                <th class="px-6 py-3.5">No</th>
                <th class="px-6 py-3.5">Nama Siswa</th>
                <th class="px-6 py-3.5">Shift</th>
                <th class="px-6 py-3.5">Jam Masuk</th>
                <th class="px-6 py-3.5">Jarak GPS</th>
                <th class="px-6 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody class="divide-y" style="border-color: var(--border-bento);">
              ${absensiState.records.length === 0 ? `
                <tr>
                  <td colspan="6" class="px-6 py-10 text-center" style="color: var(--text-muted);">
                    Belum ada siswa yang check-in pada tanggal ${escapeHtml(absensiState.selectedTanggal)}.
                  </td>
                </tr>
              ` : absensiState.records.map((r, idx) => {
                const jam = r.jam_masuk ? new Date(r.jam_masuk).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '-';
                return `
                  <tr>
                    <td class="px-6 py-3.5 font-semibold" style="color: var(--text-muted);">${idx + 1}</td>
                    <td class="px-6 py-3.5 font-bold" style="color: var(--text-primary);">
                      ${escapeHtml(r.nama_siswa)}
                      <div class="text-[11px] font-normal" style="color: var(--text-muted);">ID: ${escapeHtml(r.siswa_id)}</div>
                    </td>
                    <td class="px-6 py-3.5" style="color: var(--text-secondary);">${escapeHtml(r.shift)}</td>
                    <td class="px-6 py-3.5 font-semibold tabular-nums" style="color: var(--text-primary);">${jam} WITA</td>
                    <td class="px-6 py-3.5 tabular-nums" style="color: var(--text-secondary);">${r.jarak_meter != null ? `${r.jarak_meter} m` : '-'}</td>
                    <td class="px-6 py-3.5">
                      <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-semibold" style="background-color: var(--status-paid-bg, #ECFDF5); color: var(--status-paid-text, #065F46);">
                        <span class="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                        ${escapeHtml(r.status)}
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
