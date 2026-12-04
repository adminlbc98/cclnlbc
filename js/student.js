function renderStudentDashboard(student) {
  const summary = calculateStudentSummary(student);

  return `
    <header class="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div class="flex items-start sm:items-center gap-3">
          <div class="w-11 h-11 rounded-xl bg-white p-1 flex items-center justify-center shrink-0">
            <img src="${LOGO_URL}" alt="Logo LPK Bali Costa" class="w-full h-full object-contain" />
          </div>
          <div>
            <h1 class="text-base sm:text-lg font-bold tracking-tight">LPK BALI COSTA</h1>
            <p class="text-xs text-slate-300">Jl. Raya Kerobokan No 888A, Kuta Utara, Badung, Bali &bull; Telp: 0877 7711 8812</p>
          </div>
        </div>
        <button type="button" onclick="logout()" class="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors">
          <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
          Keluar
        </button>
      </div>
    </header>

    <main class="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <section class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div class="flex items-center gap-3.5">
            <div class="w-12 h-12 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 font-bold text-lg">
              ${(student.nama || 'S').charAt(0)}
            </div>
            <div>
              <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 mb-1">
                <i data-lucide="id-card" class="w-3 h-3"></i>
                ${student.id}
              </span>
              <h2 class="text-lg sm:text-xl font-bold text-slate-900">${student.nama}</h2>
            </div>
          </div>
          <div class="text-left sm:text-right">
            <span class="text-xs text-slate-500 block">Status Akun</span>
            <span class="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 mt-0.5">
              <i data-lucide="shield-check" class="w-3.5 h-3.5"></i>
              Siswa Terdaftar (Read-Only)
            </span>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-5">
          <div class="flex items-start gap-2.5">
            <i data-lucide="calendar" class="w-4 h-4 text-amber-600 mt-0.5 shrink-0"></i>
            <div>
              <p class="text-xs text-slate-500">Batch / Keberangkatan</p>
              <p class="text-sm font-semibold text-slate-800">${student.batch}</p>
            </div>
          </div>
          <div class="flex items-start gap-2.5">
            <i data-lucide="map-pin" class="w-4 h-4 text-amber-600 mt-0.5 shrink-0"></i>
            <div>
              <p class="text-xs text-slate-500">Lokasi Penempatan</p>
              <p class="text-sm font-semibold text-slate-800">${student.penempatan}</p>
            </div>
          </div>
          <div class="flex items-start gap-2.5">
            <i data-lucide="briefcase" class="w-4 h-4 text-amber-600 mt-0.5 shrink-0"></i>
            <div>
              <p class="text-xs text-slate-500">Program</p>
              <p class="text-sm font-semibold text-slate-800">${student.program}</p>
            </div>
          </div>
          <div class="flex items-start gap-2.5">
            <i data-lucide="clock" class="w-4 h-4 text-amber-600 mt-0.5 shrink-0"></i>
            <div>
              <p class="text-xs text-slate-500">Batas Mulai Pembayaran</p>
              <p class="text-sm font-semibold text-slate-800">${student.batasMulai}</p>
            </div>
          </div>
        </div>
      </section>

      <section class="space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
            <div class="flex items-center justify-between text-slate-500 mb-2">
              <span class="text-xs font-medium">Total Hutang ke LPK</span>
              <i data-lucide="wallet" class="w-4 h-4 text-slate-400"></i>
            </div>
            <p class="text-lg sm:text-xl font-bold text-slate-900">${formatRupiah(student.hutangLPK)}</p>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
            <div class="flex items-center justify-between text-slate-500 mb-2">
              <span class="text-xs font-medium">Kelas Tambahan</span>
              <i data-lucide="plus-circle" class="w-4 h-4 text-slate-400"></i>
            </div>
            <p class="text-lg sm:text-xl font-bold text-slate-900">${formatRupiah(student.kelasTambahan)}</p>
          </div>

          <div class="bg-emerald-50/70 rounded-2xl border border-emerald-200 p-4 sm:p-5 shadow-sm">
            <div class="flex items-center justify-between text-emerald-700 mb-2">
              <span class="text-xs font-semibold">Total Terbayar</span>
              <i data-lucide="check-circle" class="w-4 h-4 text-emerald-600"></i>
            </div>
            <p class="text-lg sm:text-xl font-bold text-emerald-700">${formatRupiah(summary.totalTerbayar)}</p>
          </div>

          <div class="bg-amber-50/70 rounded-2xl border border-amber-200 p-4 sm:p-5 shadow-sm">
            <div class="flex items-center justify-between text-amber-800 mb-2">
              <span class="text-xs font-semibold">Sisa Cicilan</span>
              <i data-lucide="clock" class="w-4 h-4 text-amber-600"></i>
            </div>
            <p class="text-lg sm:text-xl font-bold text-amber-700">${formatRupiah(summary.sisaCicilan)}</p>
          </div>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
          <div class="flex items-center justify-between text-xs font-semibold mb-2">
            <span class="text-slate-600">Progres Pelunasan Tagihan</span>
            <span class="text-emerald-600">${summary.persentase}% Lunas</span>
          </div>
          <div class="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
            <div class="h-full bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-full transition-all duration-500" style="width: ${summary.persentase}%"></div>
          </div>
        </div>
      </section>

      <section class="bg-slate-900 text-white rounded-2xl p-5 sm:p-6 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="flex items-start gap-3.5">
          <div class="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-400 shrink-0">
            <i data-lucide="landmark" class="w-5 h-5"></i>
          </div>
          <div>
            <p class="text-xs text-slate-300 uppercase tracking-wider font-semibold">Informasi Rekening Transfer</p>
            <p class="text-sm font-medium text-slate-200 mt-1">Atas Nama: <span class="font-bold text-white">BALI COSTA INDONESIA</span></p>
            <p class="text-base sm:text-lg font-bold text-amber-400 mt-0.5 tracking-wide">Bank Mandiri: 1750001574077</p>
          </div>
        </div>
        <button type="button" onclick="copyToClipboard('1750001574077')" class="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-xl shadow transition-colors shrink-0">
          <i data-lucide="copy" class="w-4 h-4"></i>
          Salin No. Rekening
        </button>
      </section>

      <section class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 class="text-base font-bold text-slate-900 flex items-center gap-2">
            <i data-lucide="receipt" class="w-4 h-4 text-amber-600"></i>
            Rincian Angsuran &amp; Mutasi Pembayaran
          </h3>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
                <th class="py-3.5 px-5 font-semibold">Angsuran</th>
                <th class="py-3.5 px-5 font-semibold">Tanggal Bayar</th>
                <th class="py-3.5 px-5 font-semibold">Nominal Tagihan</th>
                <th class="py-3.5 px-5 font-semibold">Terbayar</th>
                <th class="py-3.5 px-5 font-semibold text-center">Status</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-sm">
              ${student.cicilan.map(item => {
                const isLunas = Number(item.terbayar) >= Number(item.nominal) && Number(item.nominal) > 0;
                const isPartial = Number(item.terbayar) > 0 && Number(item.terbayar) < Number(item.nominal);
                return `
                  <tr class="hover:bg-slate-50/80 transition-colors">
                    <td class="py-3.5 px-5 font-semibold text-slate-800">Cicilan ${item.no}</td>
                    <td class="py-3.5 px-5 text-slate-600">${formatTanggalIndonesia(item.tanggal)}</td>
                    <td class="py-3.5 px-5 font-medium text-slate-800">${formatRupiah(item.nominal)}</td>
                    <td class="py-3.5 px-5 font-semibold ${isLunas ? 'text-emerald-600' : 'text-slate-700'}">${formatRupiah(item.terbayar)}</td>
                    <td class="py-3.5 px-5 text-center">
                      ${isLunas ? `
                        <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <i data-lucide="check-circle" class="w-3.5 h-3.5"></i> Lunas
                        </span>
                      ` : isPartial ? `
                        <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                          <i data-lucide="clock" class="w-3.5 h-3.5"></i> Sebagian
                        </span>
                      ` : `
                        <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                          <i data-lucide="clock" class="w-3.5 h-3.5"></i> Belum Bayar
                        </span>
                      `}
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </section>

      <section class="bg-amber-50 border border-amber-200 rounded-2xl p-4 sm:p-5 text-amber-900">
        <h4 class="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 mb-2 text-amber-800">
          <i data-lucide="alert-triangle" class="w-4 h-4 text-amber-600"></i>
          Perhatian / Catatan Penting
        </h4>
        <ul class="text-xs sm:text-sm space-y-1 text-amber-800">
          <li>* Pembayaran bisa dimulai setelah menerima gaji ke 2</li>
          <li>* Pembayaran minimal adalah Rp 2.000.000 perbulannya atau mengikuti sesuai nominal pada tabel</li>
        </ul>
      </section>
    </main>
  `;
}
