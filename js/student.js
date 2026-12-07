function renderStudentDashboard(student) {
  const summary = calculateStudentSummary(student);

  return `
    <header class="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-xl bg-white p-1 flex items-center justify-center shrink-0">
            <img src="${LOGO_URL}" alt="Logo LPK Bali Costa" class="w-full h-full object-contain" />
          </div>
          <div>
            <h1 class="text-base sm:text-lg font-bold tracking-tight">LPK BALI COSTA</h1>
            <p class="text-xs text-slate-300">Portal Informasi Tagihan &amp; Cicilan Siswa</p>
          </div>
        </div>
        <button type="button" onclick="logout()" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors">
          <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
          Keluar
        </button>
      </div>
    </header>

    <main class="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
      <section class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 mb-2">
              <i data-lucide="badge-check" class="w-3.5 h-3.5"></i>
              ID: ${student.id}
            </span>
            <h2 class="text-xl sm:text-2xl font-bold text-slate-900">${student.nama}</h2>
            <p class="text-xs sm:text-sm text-slate-500 mt-0.5">
              ${student.batch} &bull; Penempatan <span class="font-semibold text-slate-700">${student.penempatan}</span>
              ${student.bidang ? ` &bull; Bidang <span class="font-semibold text-slate-700">${student.bidang}</span>` : ''}
            </p>
          </div>
          <div class="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-left sm:text-right">
            <p class="text-[11px] uppercase tracking-wider font-semibold text-slate-400">Program &amp; Batas Mulai</p>
            <p class="text-sm font-bold text-slate-800 mt-0.5">${student.program}</p>
            <p class="text-xs text-amber-700 font-medium mt-0.5">${student.batasMulai}</p>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-5">
          <div class="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <p class="text-xs font-medium text-slate-500">Hutang ke LPK</p>
            <p class="text-lg font-bold text-slate-900 mt-1">${formatRupiah(student.hutangLPK)}</p>
          </div>
          <div class="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <p class="text-xs font-medium text-slate-500">Kelas Tambahan</p>
            <p class="text-lg font-bold text-slate-900 mt-1">${formatRupiah(student.kelasTambahan)}</p>
          </div>
          <div class="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
            <p class="text-xs font-medium text-emerald-700">Total Sudah Dibayar</p>
            <p class="text-lg font-bold text-emerald-700 mt-1">${formatRupiah(summary.totalTerbayar)}</p>
          </div>
          <div class="p-4 rounded-xl bg-amber-50/70 border border-amber-200/80">
            <p class="text-xs font-medium text-amber-800">Sisa Cicilan</p>
            <p class="text-lg font-bold text-amber-700 mt-1">${formatRupiah(summary.sisaCicilan)}</p>
          </div>
        </div>

        <div class="mt-5 pt-4 border-t border-slate-100">
          <div class="flex items-center justify-between text-xs font-semibold mb-1.5">
            <span class="text-slate-600">Progres Pelunasan Cicilan</span>
            <span class="text-amber-700">${summary.persentase}% (${formatRupiah(summary.totalTerbayar)} / ${formatRupiah(summary.totalHutang)})</span>
          </div>
          <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div class="h-full bg-gradient-to-r from-amber-500 to-emerald-500 rounded-full transition-all duration-500" style="width: ${summary.persentase}%"></div>
          </div>
        </div>
      </section>

      <section class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="px-5 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 class="text-base font-bold text-slate-900">Rincian Jadwal &amp; Status Cicilan</h3>
            <p class="text-xs text-slate-500">Data diperbarui langsung oleh Admin LPK Bali Costa</p>
          </div>
          <i data-lucide="file-spreadsheet" class="w-5 h-5 text-slate-400"></i>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
                <th class="py-3.5 px-4 sm:px-6 font-semibold">Cicilan</th>
                <th class="py-3.5 px-4 sm:px-6 font-semibold">Nominal Tagihan</th>
                <th class="py-3.5 px-4 sm:px-6 font-semibold">Tanggal Bayar</th>
                <th class="py-3.5 px-4 sm:px-6 font-semibold">Terbayar</th>
                <th class="py-3.5 px-4 sm:px-6 font-semibold">Status</th>
                <th class="py-3.5 px-4 sm:px-6 font-semibold text-right">Kwitansi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-xs sm:text-sm">
              ${student.cicilan.map((item, idx) => {
                const nominal = Number(item.nominal) || 0;
                const terbayar = Number(item.terbayar) || 0;
                const hasPayment = terbayar > 0 || !!item.tanggal;
                let statusBadge = '';

                if (terbayar >= nominal && nominal > 0) {
                  statusBadge = `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"><i data-lucide="check-circle-2" class="w-3.5 h-3.5"></i>Lunas</span>`;
                } else if (terbayar > 0) {
                  statusBadge = `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200"><i data-lucide="clock" class="w-3.5 h-3.5"></i>Cicil Sebagian</span>`;
                } else {
                  statusBadge = `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200"><i data-lucide="minus-circle" class="w-3.5 h-3.5"></i>Belum Bayar</span>`;
                }

                return `
                  <tr class="hover:bg-slate-50/70 transition-colors">
                    <td class="py-3.5 px-4 sm:px-6 font-semibold text-slate-800 whitespace-nowrap">Cicilan ${item.no}</td>
                    <td class="py-3.5 px-4 sm:px-6 text-slate-700 whitespace-nowrap">${formatRupiah(nominal)}</td>
                    <td class="py-3.5 px-4 sm:px-6 text-slate-600 whitespace-nowrap">${item.tanggal || '<span class="text-slate-400">-</span>'}</td>
                    <td class="py-3.5 px-4 sm:px-6 font-semibold ${terbayar > 0 ? 'text-emerald-700' : 'text-slate-500'} whitespace-nowrap">${formatRupiah(terbayar)}</td>
                    <td class="py-3.5 px-4 sm:px-6 whitespace-nowrap">${statusBadge}</td>
                    <td class="py-3.5 px-4 sm:px-6 text-right whitespace-nowrap">
                      ${hasPayment ? `
                        <button type="button" onclick="openStudentReceiptModal(${idx})" class="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-colors">
                          <i data-lucide="file-text" class="w-3.5 h-3.5 text-amber-400"></i>
                          Lihat Kwitansi
                        </button>
                      ` : `<span class="text-xs text-slate-400">-</span>`}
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
  const defaultNo = `KW/${new Date().getFullYear()}/${student.id}/C${item.no}`;
  const defaultBidang = student.bidang || '';
  const defaultMetode = 'Cash';
  const defaultKet = `Pembayaran Cicilan ${item.no} - ${student.program}`;

  const modal = document.getElementById('modal-container');
  modal.classList.remove('hidden');
  modal.classList.add('flex');

  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
      <div class="bg-slate-900 text-white px-6 py-4 flex items-center justify-between no-print">
        <div class="flex items-center gap-2.5">
          <i data-lucide="file-text" class="w-5 h-5 text-amber-400"></i>
          <h3 class="text-base font-bold">Kwitansi Pembayaran (Setengah A4)</h3>
        </div>
        <button type="button" onclick="closeModal()" class="text-slate-400 hover:text-white transition-colors">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <div class="p-5 overflow-y-auto space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs no-print">
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Metode Pembayaran</label>
            <select id="stu-rcp-metode" onchange="refreshStudentReceiptPreview(${idx})" class="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg font-medium">
              <option value="Cash" selected>Cash</option>
              <option value="Transfer">Transfer</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Bidang</label>
            <input type="text" id="stu-rcp-bidang" value="${defaultBidang}" placeholder="-" oninput="refreshStudentReceiptPreview(${idx})" class="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg" />
          </div>
        </div>

        <div id="student-receipt-preview-wrapper">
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

      <div class="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5 no-print">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-semibold">Tutup</button>
        <button type="button" onclick="window.print()" class="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shadow-sm">
          <i data-lucide="printer" class="w-4 h-4"></i>
          Cetak / Save PDF
        </button>
      </div>
    </div>
  `;
  lucide.createIcons();
}

function refreshStudentReceiptPreview(idx) {
  const student = state.students.find(s => s.id === state.currentStudentId);
  if (!student || !student.cicilan[idx]) return;

  const wrapper = document.getElementById('student-receipt-preview-wrapper');
  if (!wrapper) return;

  const item = student.cicilan[idx];
  wrapper.innerHTML = buildReceiptHtml({
    student,
    item,
    noKwitansi: `KW/${new Date().getFullYear()}/${student.id}/C${item.no}`,
    bidang: document.getElementById('stu-rcp-bidang')?.value || '',
    metode: document.getElementById('stu-rcp-metode')?.value || 'Cash',
    keterangan: `Pembayaran Cicilan ${item.no} - ${student.program}`
  });
}
