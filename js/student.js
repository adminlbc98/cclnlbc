// =========================================================
// KONFIGURASI LOKASI GPS LPK BALI COSTA (GEOFENCING ABSENSI)
// Ganti lat & lng dengan titik persis gedung LPK di Google Maps
// =========================================================
const LPK_LOCATION = {
  lat: -8.739894763296832,        // Contoh latitude Tuban
  lng: 115.18062379557288,       // Contoh longitude Tuban
  maxRadiusMeter: 100  // Radius maksimal absen (meter)
};

function hitungJarakMeter(lat1, lon1, lat2, lon2) {
  const R = 6371e3; // Radius bumi dalam meter
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const dPhi = ((lat2 - lat1) * Math.PI) / 180;
  const dLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dPhi / 2) * Math.sin(dPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLambda / 2) * Math.sin(dLambda / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function submitAbsenMandiri(event, siswaId, namaSiswa) {
  if (event) event.preventDefault();
  const inputEl = document.getElementById('student-absen-token');
  const btn = document.getElementById('btn-submit-absen');
  const statusBox = document.getElementById('student-absen-feedback');
  const token = String(inputEl?.value || '').trim().toUpperCase();

  const setFeedback = (msg, type = 'info') => {
    if (!statusBox) return;
    statusBox.classList.remove('hidden');
    statusBox.className = `mt-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold border ${
      type === 'success'
        ? 'bg-[#ECFDF5] border-emerald-200 text-[#065F46]'
        : type === 'error'
          ? 'bg-[#FEF2F2] border-red-200 text-[#B91C1C]'
          : 'bg-[#F4EFEA] border-[#D1C7BB] text-[#6F4E37]'
    }`;
    statusBox.textContent = msg;
  };

  if (!token) {
    setFeedback('Masukkan kode sesi absensi dari sensei / QR Code dulu.', 'error');
    return;
  }

  if (btn) btn.disabled = true;
  setFeedback('Memverifikasi kode sesi absensi...', 'info');

  try {
    // 1. Cek token aktif di Supabase
    const { data: sesi, error: sesiErr } = await sbClient
      .from('absensi_sesi')
      .select('*')
      .eq('kode_token', token)
      .eq('aktif', true)
      .maybeSingle();

    if (sesiErr || !sesi) {
      setFeedback('Kode absen tidak valid atau sesi sudah ditutup.', 'error');
      if (btn) btn.disabled = false;
      return;
    }

    // 2. Cek GPS HP siswa
    if (!navigator.geolocation) {
      setFeedback('Browser HP kamu tidak mendukung GPS.', 'error');
      if (btn) btn.disabled = false;
      return;
    }

    setFeedback('Mengecek lokasi GPS HP kamu...', 'info');

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const jarak = Math.round(
            hitungJarakMeter(
              pos.coords.latitude,
              pos.coords.longitude,
              LPK_LOCATION.lat,
              LPK_LOCATION.lng
            )
          );

          if (jarak > LPK_LOCATION.maxRadiusMeter) {
            setFeedback(
              `Kamu berada ${jarak}m dari LPK. Wajib di dalam radius ${LPK_LOCATION.maxRadiusMeter}m untuk absen!`,
              'error'
            );
            return;
          }

          // 3. Simpan ke tabel absensi_siswa
          const { error: insErr } = await sbClient.from('absensi_siswa').insert({
            sesi_id: sesi.id,
            siswa_id: String(siswaId),
            nama_siswa: namaSiswa,
            tanggal: sesi.tanggal,
            shift: sesi.shift,
            status: 'Hadir',
            jarak_meter: jarak
          });

          if (insErr) {
            if (insErr.code === '23505') {
              setFeedback(`Kamu sudah tercatat Hadir untuk shift ${sesi.shift} hari ini.`, 'info');
            } else {
              setFeedback('Gagal menyimpan absen: ' + insErr.message, 'error');
            }
            return;
          }

          if (inputEl) inputEl.value = '';
          setFeedback(`Absen berhasil! Tercatat Hadir shift ${sesi.shift} (Jarak: ${jarak}m dari LPK).`, 'success');
          if (typeof showToast === 'function') {
            showToast(`Absen berhasil! (Jarak: ${jarak}m dari LPK)`, 'success');
          }
        } finally {
          if (btn) btn.disabled = false;
        }
      },
      () => {
        setFeedback('Izin lokasi (GPS) ditolak. Aktifkan GPS di browser HP untuk absen.', 'error');
        if (btn) btn.disabled = false;
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  } catch (err) {
    setFeedback('Terjadi kesalahan: ' + err.message, 'error');
    if (btn) btn.disabled = false;
  }
}

function renderStudentDashboard(student) {
  const summary = calculateStudentSummary(student);
  const safeNama = String(student.nama || '').replace(/'/g, "\\'");
  cekAutoAbsenDariQR(student);
  return `
    <header class="bg-[#1C1917] text-white border-b border-[#332E29] sticky top-0 z-30">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-xl bg-white p-1 flex items-center justify-center shrink-0">
            <img src="${LOGO_URL}" alt="Logo LPK Bali Costa" class="w-full h-full object-contain" />
          </div>
          <div>
            <h1 class="text-base sm:text-lg font-bold tracking-tight">LPK BALI COSTA</h1>
            <p class="text-xs text-stone-300">Portal Informasi Tagihan, Cicilan &amp; Absensi Siswa</p>
          </div>
        </div>
        <button type="button" onclick="logout()" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2C211B] hover:bg-[#3E3028] text-stone-100 text-xs font-medium border border-[#4A433C] transition-colors cursor-pointer">
          <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
          Keluar
        </button>
      </div>
    </header>

    <main class="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
      <section class="bento-card p-5 sm:p-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E6E0D8]">
          <div>
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F4EFEA] text-[#6F4E37] border border-[#E6E0D8] mb-2">
              <i data-lucide="badge-check" class="w-3.5 h-3.5"></i>
              ID: ${student.id}
            </span>
            <h2 class="text-xl sm:text-2xl font-bold text-[#1C1917]">${student.nama}</h2>
            <p class="text-xs sm:text-sm text-[#57534E] mt-0.5">
              ${student.batch} &bull; Penempatan <span class="font-semibold text-[#1C1917]">${student.penempatan}</span>
              ${student.bidang ? ` &bull; Bidang <span class="font-semibold text-[#1C1917]">${student.bidang}</span>` : ''}
            </p>
          </div>
          <div class="bg-[#FAF8F5] border border-[#E6E0D8] rounded-xl px-4 py-3 text-left sm:text-right">
            <p class="text-[11px] uppercase tracking-wider font-semibold text-[#8C8279]">Program &amp; Batas Mulai</p>
            <p class="text-sm font-bold text-[#1C1917] mt-0.5">${student.program}</p>
            <p class="text-xs text-[#6F4E37] font-semibold mt-0.5">${student.batasMulai}</p>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-5">
          <div class="p-4 rounded-xl bg-[#FAF8F5] border border-[#E6E0D8]">
            <p class="text-xs font-medium text-[#57534E]">Hutang ke LPK</p>
            <p class="text-lg font-bold text-[#1C1917] tabular-nums mt-1">${formatRupiah(student.hutangLPK)}</p>
          </div>
          <div class="p-4 rounded-xl bg-[#FAF8F5] border border-[#E6E0D8]">
            <p class="text-xs font-medium text-[#57534E]">Kelas Tambahan</p>
            <p class="text-lg font-bold text-[#1C1917] tabular-nums mt-1">${formatRupiah(student.kelasTambahan)}</p>
          </div>
          <div class="p-4 rounded-xl bg-[#ECFDF5] border border-emerald-200/80">
            <p class="text-xs font-medium text-[#065F46]">Total Sudah Dibayar</p>
            <p class="text-lg font-bold text-[#065F46] tabular-nums mt-1">${formatRupiah(summary.totalTerbayar)}</p>
          </div>
          <div class="p-4 rounded-xl bg-[#FEF2F2] border border-red-200/80">
            <p class="text-xs font-medium text-[#B91C1C]">Sisa Cicilan</p>
            <p class="text-lg font-bold text-[#B91C1C] tabular-nums mt-1">${formatRupiah(summary.sisaCicilan)}</p>
          </div>
        </div>

        <div class="mt-5 pt-4 border-t border-[#E6E0D8]">
          <div class="flex items-center justify-between text-xs font-semibold mb-1.5">
            <span class="text-[#57534E]">Progres Pelunasan Cicilan</span>
            <span class="text-[#B91C1C] tabular-nums">${summary.persentase}% (${formatRupiah(summary.totalTerbayar)} / ${formatRupiah(summary.totalHutang)})</span>
          </div>
          <div class="w-full h-2.5 bg-[#F3EFEA] rounded-full overflow-hidden">
            <div class="h-full bg-[#B91C1C] rounded-full transition-all duration-500" style="width: ${summary.persentase}%"></div>
          </div>
        </div>
      </section>

      <!-- KARTU ABSENSI MANDIRI (KODE / QR + VALIDASI GPS) -->
      <section class="bento-card p-5 sm:p-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div class="flex items-start gap-3">
            <div class="w-10 h-10 rounded-xl bg-[#FEF2F2] text-[#B91C1C] flex items-center justify-center shrink-0">
              <i data-lucide="qr-code" class="w-5 h-5"></i>
            </div>
            <div>
              <h3 class="text-base font-bold text-[#1C1917]">Absensi Hari Ini (Check-In Kelas)</h3>
              <p class="text-xs text-[#57534E] mt-0.5">Masukkan kode sesi dari Sensei/QR Code saat sudah berada di area LPK Bali Costa (GPS wajib aktif).</p>
            </div>
          </div>

          <form onsubmit="submitAbsenMandiri(event, '${student.id}', '${safeNama}')" class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto shrink-0">
            <input
              type="text"
              id="student-absen-token"
              maxlength="10"
              placeholder="Cth: BC4821"
              class="w-full sm:w-36 px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E6E0D8] rounded-xl text-sm font-bold uppercase tracking-widest text-center text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#B91C1C]"
            />
            <button
              type="submit"
              id="btn-submit-absen"
              class="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <i data-lucide="map-pin" class="w-4 h-4"></i>
              Check-In Sekarang
            </button>
          </form>
        </div>
        <div id="student-absen-feedback" class="hidden"></div>
      </section>

      <section class="bento-card overflow-hidden">
        <div class="px-5 sm:px-6 py-4 border-b border-[#E6E0D8] flex items-center justify-between">
          <div>
            <h3 class="text-base font-bold text-[#1C1917]">Rincian Jadwal &amp; Status Cicilan</h3>
            <p class="text-xs text-[#57534E]">Data diperbarui langsung oleh Admin LPK Bali Costa</p>
          </div>
          <i data-lucide="file-spreadsheet" class="w-5 h-5 text-[#8C8279]"></i>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-[#F3EFEA] text-[#57534E] text-xs uppercase tracking-wider border-b border-[#E6E0D8]">
                <th class="py-3.5 px-4 sm:px-6 font-semibold">Cicilan</th>
                <th class="py-3.5 px-4 sm:px-6 font-semibold">Nominal Tagihan</th>
                <th class="py-3.5 px-4 sm:px-6 font-semibold">Tanggal Bayar</th>
                <th class="py-3.5 px-4 sm:px-6 font-semibold">Terbayar</th>
                <th class="py-3.5 px-4 sm:px-6 font-semibold">Status</th>
                <th class="py-3.5 px-4 sm:px-6 font-semibold text-right">Kwitansi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#E6E0D8] text-xs sm:text-sm">
              ${student.cicilan.map((item, idx) => {
                const nominal = Number(item.nominal) || 0;
                const terbayar = Number(item.terbayar) || 0;
                const hasPayment = terbayar > 0 || !!item.tanggal;
                let statusBadge = '';

                if (terbayar >= nominal && nominal > 0) {
                  statusBadge = `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#065F46] border border-emerald-200"><i data-lucide="check-circle-2" class="w-3.5 h-3.5"></i>Lunas</span>`;
                } else if (terbayar > 0) {
                  statusBadge = `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#F4EFEA] text-[#6F4E37] border border-[#D1C7BB]"><i data-lucide="clock" class="w-3.5 h-3.5"></i>Cicil Sebagian</span>`;
                } else {
                  statusBadge = `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FAF8F5] text-[#57534E] border border-[#E6E0D8]"><i data-lucide="minus-circle" class="w-3.5 h-3.5"></i>Belum Bayar</span>`;
                }

                return `
                  <tr class="hover:bg-[#FAF8F5] transition-colors">
                    <td class="py-3.5 px-4 sm:px-6 font-semibold text-[#1C1917] whitespace-nowrap">Cicilan ${item.no}</td>
                    <td class="py-3.5 px-4 sm:px-6 text-[#57534E] tabular-nums whitespace-nowrap">${formatRupiah(nominal)}</td>
                    <td class="py-3.5 px-4 sm:px-6 text-[#57534E] whitespace-nowrap">${item.tanggal ? formatTanggalIndonesia(item.tanggal) : '<span class="text-[#8C8279]">-</span>'}</td>
                    <td class="py-3.5 px-4 sm:px-6 font-semibold tabular-nums ${terbayar > 0 ? 'text-[#065F46]' : 'text-[#8C8279]'} whitespace-nowrap">${formatRupiah(terbayar)}</td>
                    <td class="py-3.5 px-4 sm:px-6 whitespace-nowrap">${statusBadge}</td>
                    <td class="py-3.5 px-4 sm:px-6 text-right whitespace-nowrap">
                      ${hasPayment ? `
                        <button type="button" onclick="openStudentReceiptModal(${idx})" class="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#1C1917] hover:bg-[#2C211B] text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer">
                          <i data-lucide="file-text" class="w-3.5 h-3.5 text-amber-400"></i>
                          Lihat Kwitansi
                        </button>
                      ` : `<span class="text-xs text-[#8C8279]">-</span>`}
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  `;
}

function openStudentReceiptModal(idx) {
  const student = state.students.find(s => s.id === state.currentStudentId);
  if (!student || !student.cicilan[idx]) return;

  const item = student.cicilan[idx];
  const noKwitansi = `KW/${new Date().getFullYear()}/${student.id}/C${item.no}`;
  const bidangTersimpan = student.bidang || '-';
  const metodeTersimpan = item.metodeBayar === 'Transfer' ? 'Transfer' : 'Cash';
  const keteranganTersimpan = `Pembayaran Cicilan ${item.no} - ${student.program}`;
  const pngName = `kwitansi-${student.id}-cicilan-${item.no}.png`.toLowerCase();

  const modal = document.getElementById('modal-container');
  modal.classList.remove('hidden');
  modal.classList.add('flex');

  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl border border-[#E6E0D8] w-full max-w-3xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
      <div class="bg-[#1C1917] text-white px-6 py-4 flex items-center justify-between no-print">
        <div class="flex items-center gap-2.5">
          <i data-lucide="file-text" class="w-5 h-5 text-amber-400"></i>
          <h3 class="text-base font-bold">Kwitansi Pembayaran (Setengah A4)</h3>
        </div>
        <button type="button" onclick="closeModal()" class="text-stone-400 hover:text-white transition-colors cursor-pointer">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <div class="p-5 overflow-y-auto space-y-4">
        <div id="student-receipt-preview-wrapper">
          ${buildReceiptHtml({
            student,
            item,
            noKwitansi,
            bidang: bidangTersimpan,
            metode: metodeTersimpan,
            keterangan: keteranganTersimpan
          })}
        </div>
      </div>

      <div class="px-6 py-4 bg-[#FAF8F5] border-t border-[#E6E0D8] flex flex-wrap items-center justify-end gap-2.5 no-print">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-[#E6E0D8] text-[#57534E] hover:bg-[#F3EFEA] text-xs font-semibold cursor-pointer">Tutup</button>
        <button type="button" onclick="downloadReceiptAsPng('receipt-print-area', '${pngName}')" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1C1917] hover:bg-[#2C211B] text-white text-xs font-semibold shadow-sm cursor-pointer">
          <i data-lucide="image-down" class="w-4 h-4 text-emerald-400"></i>
          Download PNG
        </button>
        <button type="button" onclick="window.print()" class="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold shadow-sm cursor-pointer">
          <i data-lucide="printer" class="w-4 h-4"></i>
          Cetak / Save PDF
        </button>
      </div>
    </div>
  `;
  lucide.createIcons();
}
// =========================================================
// AUTO CHECK-IN DARI SCAN QR CODE (?absen=KODE)
// =========================================================
function cekAutoAbsenDariQR(student) {
  const params = new URLSearchParams(window.location.search);
  const tokenDariQR = params.get('absen');
  if (!tokenDariQR || !student) return;

  // Bersihkan parameter ?absen= di URL supaya tidak double-trigger saat refresh
  const cleanUrl = window.location.origin + window.location.pathname;
  window.history.replaceState({}, document.title, cleanUrl);

  // Tunggu sebentar sampai input selesai dirender, lalu isi & otomatis submit
  setTimeout(() => {
    const inputEl = document.getElementById('student-absen-token');
    if (inputEl) {
      inputEl.value = tokenDariQR.toUpperCase();
      submitAbsenMandiri(null, student.id, student.nama);
    }
  }, 400);
}
