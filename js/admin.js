function triggerAdminRender() {
  if (typeof render === 'function') {
    render();
  }
  if (typeof adminPortalState !== 'undefined' && adminPortalState.loggedIn && adminPortalState.view === 'billing' && typeof renderAdminPortal === 'function') {
    renderAdminPortal();
  }
}

function selectAdminStudent(studentId) {
  state.adminSelectedStudentId = studentId;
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

function renderAdminDashboard() {
  const allSummary = calculateAllStudentsSummary(state.students);
  const q = (state.adminSearchQuery || '').toLowerCase();

  const filteredStudents = state.students.filter(s =>
    String(s.nama || '').toLowerCase().includes(q) ||
    String(s.id || '').toLowerCase().includes(q)
  );

  const selectedStudent =
    state.students.find(s => s.id === state.adminSelectedStudentId) ||
    filteredStudents[0] ||
    null;

  const summary = selectedStudent ? calculateStudentSummary(selectedStudent) : null;

  return `
    <header class="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-xl bg-white p-1 flex items-center justify-center shrink-0">
            <img src="${LOGO_URL}" alt="Logo LPK Bali Costa" class="w-full h-full object-contain" />
          </div>
          <div>
            <h1 class="text-base sm:text-lg font-bold tracking-tight">ADMIN PANEL - LPK BALI COSTA</h1>
            <p class="text-xs text-slate-300">Manajemen Akun Siswa &amp; Mutasi Pembayaran</p>
          </div>
        </div>
        <button type="button" onclick="logout()" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors">
          <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
          Keluar
        </button>
      </div>
    </header>

    <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
      <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-emerald-50/80 rounded-2xl border border-emerald-200 p-4 sm:p-5 shadow-sm">
          <div class="flex items-center justify-between text-emerald-700 mb-2">
            <span class="text-xs font-bold uppercase tracking-wider">Total Cicilan Dibayar</span>
            <i data-lucide="badge-check" class="w-4 h-4 text-emerald-600"></i>
          </div>
          <p class="text-lg sm:text-xl font-extrabold text-emerald-700">${formatRupiah(allSummary.totalSudahDibayar)}</p>
          <p class="text-[11px] text-emerald-700/80 mt-1">${allSummary.jumlahCicilanTerbayar} transaksi cicilan tercatat</p>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
          <div class="flex items-center justify-between text-slate-500 mb-2">
            <span class="text-xs font-semibold uppercase tracking-wider">Total Tagihan Siswa</span>
            <i data-lucide="wallet" class="w-4 h-4 text-slate-400"></i>
          </div>
          <p class="text-lg sm:text-xl font-bold text-slate-900">${formatRupiah(allSummary.totalTagihanSemua)}</p>
          <p class="text-[11px] text-slate-400 mt-1">Akumulasi ${state.students.length} siswa terdaftar</p>
        </div>

        <div class="bg-amber-50/70 rounded-2xl border border-amber-200 p-4 sm:p-5 shadow-sm">
          <div class="flex items-center justify-between text-amber-800 mb-2">
            <span class="text-xs font-semibold uppercase tracking-wider">Total Sisa Cicilan</span>
            <i data-lucide="clock" class="w-4 h-4 text-amber-600"></i>
          </div>
          <p class="text-lg sm:text-xl font-bold text-amber-700">${formatRupiah(allSummary.totalSisaSemua)}</p>
          <p class="text-[11px] text-amber-700/80 mt-1">Sisa piutang seluruh siswa</p>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
          <div class="flex items-center justify-between text-slate-500 mb-2">
            <span class="text-xs font-semibold uppercase tracking-wider">Cicilan Terbayar</span>
            <i data-lucide="receipt" class="w-4 h-4 text-amber-600"></i>
          </div>
          <p class="text-lg sm:text-xl font-bold text-slate-900">${allSummary.jumlahCicilanTerbayar} Item</p>
          <p class="text-[11px] text-slate-400 mt-1">Dari total ${allSummary.totalSlotCicilan} slot angsuran</p>
        </div>
      </section>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-4 space-y-4">
          <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
            <div class="flex items-center justify-between">
              <h2 class="text-sm font-bold text-slate-900">Daftar Siswa (${state.students.length})</h2>
              <button type="button" onclick="openAddStudentModal()" class="inline-flex items-center gap-1 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors">
                <i data-lucide="plus" class="w-3.5 h-3.5"></i>
                Tambah Siswa
              </button>
            </div>

            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <i data-lucide="search" class="w-4 h-4"></i>
              </div>
              <input type="text" id="admin-search-input" value="${state.adminSearchQuery || ''}" oninput="handleAdminSearch(this.value)" placeholder="Cari Nama atau ID Siswa..." class="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white" />
            </div>

            <div class="divide-y divide-slate-100 max-h-[480px] overflow-y-auto pr-1">
              ${filteredStudents.length === 0 ? `
                <p class="text-xs text-slate-500 text-center py-6">Tidak ada siswa ditemukan.</p>
              ` : filteredStudents.map(s => {
                const isSelected = selectedStudent && s.id === selectedStudent.id;
                const sSum = calculateStudentSummary(s);
                return `
                  <button type="button" onclick="selectAdminStudent('${s.id}')" class="w-full text-left p-3 rounded-xl transition-colors flex items-center justify-between gap-2 my-1 cursor-pointer ${isSelected ? 'bg-slate-900 text-white' : 'hover:bg-slate-50 text-slate-800'}">
                    <div class="min-w-0">
                      <p class="text-xs font-bold truncate">${s.nama}</p>
                      <p class="text-[11px] ${isSelected ? 'text-amber-400' : 'text-slate-500'}">${s.id} &bull; ${s.penempatan}</p>
                    </div>
                    <span class="text-[11px] font-semibold px-2 py-0.5 rounded-md shrink-0 ${isSelected ? 'bg-slate-800 text-emerald-400' : 'bg-emerald-50 text-emerald-700'}">
                      ${sSum.persentase}%
                    </span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        </div>

        <div class="lg:col-span-8">
          ${selectedStudent ? `
            <div class="space-y-5">
              <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <div class="flex flex-wrap items-center gap-2 mb-1">
                      <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                        ${selectedStudent.id}
                      </span>
                      <button type="button" onclick="openEditStudentModal('${selectedStudent.id}')" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-xs font-semibold transition-colors">
                        <i data-lucide="user-cog" class="w-3.5 h-3.5"></i>
                        Edit Profil &amp; Bidang
                      </button>
                      <button type="button" onclick="handleResetStudentPin('${selectedStudent.id}', '${String(selectedStudent.nama || '').replace(/'/g, "\\'")}')" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 text-xs font-semibold transition-colors">
                        <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
                        Reset PIN Siswa
                      </button>
                    </div>
                    <h2 class="text-lg font-bold text-slate-900">${selectedStudent.nama}</h2>
                    <p class="text-xs text-slate-500">
                      ${selectedStudent.batch} &bull; ${selectedStudent.penempatan}
                      ${selectedStudent.bidang ? ` &bull; <span class="font-semibold text-slate-700">${selectedStudent.bidang}</span>` : ''}
                      &bull; ${selectedStudent.program}
                    </p>
                  </div>
                  <div class="text-left sm:text-right shrink-0">
                    <p class="text-xs text-slate-500">Sisa Cicilan</p>
                    <p class="text-lg font-bold text-amber-600">${formatRupiah(summary.sisaCicilan)}</p>
                  </div>
                </div>

                <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 text-xs">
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
                    <span class="text-amber-700 block">Progres</span>
                    <span class="font-bold text-amber-700 text-sm">${summary.persentase}%</span>
                  </div>
                </div>
              </div>

              <form onsubmit="handleSavePayments(event, '${selectedStudent.id}')" class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div class="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <h3 class="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <i data-lucide="edit-3" class="w-4 h-4 text-amber-600"></i>
                    Update Pembayaran Cicilan (1 - ${selectedStudent.cicilan.length})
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
                      ${selectedStudent.cicilan.map((item, idx) => {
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
                                  <button type="button" onclick="removeUnsavedCicilanRow('${selectedStudent.id}', ${idx})" title="Hapus baris cicilan tambahan" class="text-slate-400 hover:text-red-600 transition-colors">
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
                                  <button type="button" onclick="doneEditPaymentRow('${selectedStudent.id}', ${idx})" title="Terapkan ke tampilan Rp" class="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-colors">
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
                                  <button type="button" onclick="startEditPaymentRow('${selectedStudent.id}', ${idx})" class="inline-flex items-center gap-1 px-2 py-1 bg-slate-100 hover:bg-amber-50 text-slate-600 hover:text-amber-700 border border-slate-200 hover:border-amber-200 rounded-lg text-[11px] font-semibold transition-colors">
                                    <i data-lucide="pencil" class="w-3 h-3"></i>
                                    Edit
                                  </button>
                                </div>
                              `}
                            </td>
                            <td class="py-3 px-4 text-right whitespace-nowrap">
                              <button type="button" onclick="openReceiptModal('${selectedStudent.id}', ${idx})" class="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-colors">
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
                  <button type="button" onclick="addCicilanRow('${selectedStudent.id}')" class="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-amber-50 text-slate-800 hover:text-amber-700 border border-slate-300 hover:border-amber-300 text-xs font-semibold rounded-xl transition-colors">
                    <i data-lucide="plus-circle" class="w-4 h-4 text-amber-600"></i>
                    Tambah Cicilan (Ke-${selectedStudent.cicilan.length + 1})
                  </button>

                  <button type="submit" id="btn-save-payments" class="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-sm transition-colors">
                    <i data-lucide="save" class="w-4 h-4"></i>
                    Simpan Perubahan Pembayaran
                  </button>
                </div>
              </form>
            </div>
          ` : `
            <div class="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500 text-sm">
              Belum ada data siswa. Klik <strong>Tambah Siswa</strong> untuk membuat akun siswa baru.
            </div>
          `}
        </div>
      </div>
    </main>
  `;
}
  const allSummary = calculateAllStudentsSummary(state.students);

  const filteredStudents = state.students.filter(s => {
    const q = state.adminSearchQuery.toLowerCase();
    return s.nama.toLowerCase().includes(q) || s.id.toLowerCase().includes(q);
  });

  const selectedStudent = state.students.find(s => s.id === state.adminSelectedStudentId) || filteredStudents[0] || null;
  if (selectedStudent && state.adminSelectedStudentId !== selectedStudent.id) {
    state.adminSelectedStudentId = selectedStudent.id;
  }

  const summary = selectedStudent ? calculateStudentSummary(selectedStudent) : null;

  return `
    <header class="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-xl bg-white p-1 flex items-center justify-center shrink-0">
            <img src="${LOGO_URL}" alt="Logo LPK Bali Costa" class="w-full h-full object-contain" />
          </div>
          <div>
            <h1 class="text-base sm:text-lg font-bold tracking-tight">ADMIN PANEL - LPK BALI COSTA</h1>
            <p class="text-xs text-slate-300">Manajemen Akun Siswa &amp; Mutasi Pembayaran</p>
          </div>
        </div>
        <button type="button" onclick="logout()" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors">
          <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
          Keluar
        </button>
      </div>
    </header>

    <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
      <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-emerald-50/80 rounded-2xl border border-emerald-200 p-4 sm:p-5 shadow-sm">
          <div class="flex items-center justify-between text-emerald-700 mb-2">
            <span class="text-xs font-bold uppercase tracking-wider">Total Cicilan Dibayar</span>
            <i data-lucide="badge-check" class="w-4 h-4 text-emerald-600"></i>
          </div>
          <p class="text-lg sm:text-xl font-extrabold text-emerald-700">${formatRupiah(allSummary.totalSudahDibayar)}</p>
          <p class="text-[11px] text-emerald-700/80 mt-1">${allSummary.jumlahCicilanTerbayar} transaksi cicilan tercatat</p>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
          <div class="flex items-center justify-between text-slate-500 mb-2">
            <span class="text-xs font-semibold uppercase tracking-wider">Total Tagihan Siswa</span>
            <i data-lucide="wallet" class="w-4 h-4 text-slate-400"></i>
          </div>
          <p class="text-lg sm:text-xl font-bold text-slate-900">${formatRupiah(allSummary.totalTagihanSemua)}</p>
          <p class="text-[11px] text-slate-400 mt-1">Akumulasi ${state.students.length} siswa terdaftar</p>
        </div>

        <div class="bg-amber-50/70 rounded-2xl border border-amber-200 p-4 sm:p-5 shadow-sm">
          <div class="flex items-center justify-between text-amber-800 mb-2">
            <span class="text-xs font-semibold uppercase tracking-wider">Total Sisa Cicilan</span>
            <i data-lucide="clock" class="w-4 h-4 text-amber-600"></i>
          </div>
          <p class="text-lg sm:text-xl font-bold text-amber-700">${formatRupiah(allSummary.totalSisaSemua)}</p>
          <p class="text-[11px] text-amber-700/80 mt-1">Sisa piutang seluruh siswa</p>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
          <div class="flex items-center justify-between text-slate-500 mb-2">
            <span class="text-xs font-semibold uppercase tracking-wider">Cicilan Terbayar</span>
            <i data-lucide="receipt" class="w-4 h-4 text-amber-600"></i>
          </div>
          <p class="text-lg sm:text-xl font-bold text-slate-900">${allSummary.jumlahCicilanTerbayar} Item</p>
          <p class="text-[11px] text-slate-400 mt-1">Dari total ${allSummary.totalSlotCicilan} slot angsuran</p>
        </div>
      </section>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-4 space-y-4">
          <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
            <div class="flex items-center justify-between">
              <h2 class="text-sm font-bold text-slate-900">Daftar Siswa (${state.students.length})</h2>
              <button type="button" onclick="openAddStudentModal()" class="inline-flex items-center gap-1 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors">
                <i data-lucide="plus" class="w-3.5 h-3.5"></i>
                Tambah Siswa
              </button>
            </div>

            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <i data-lucide="search" class="w-4 h-4"></i>
              </div>
              <input type="text" id="admin-search-input" value="${state.adminSearchQuery}" oninput="handleAdminSearch(this.value)" placeholder="Cari Nama atau ID Siswa..." class="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white" />
            </div>

            <div class="divide-y divide-slate-100 max-h-[480px] overflow-y-auto pr-1">
              ${filteredStudents.length === 0 ? `
                <p class="text-xs text-slate-500 text-center py-6">Tidak ada siswa ditemukan.</p>
              ` : filteredStudents.map(s => {
                const isSelected = selectedStudent && s.id === selectedStudent.id;
                const sSum = calculateStudentSummary(s);
                return `
                  <button type="button" onclick="selectAdminStudent('${s.id}')" class="w-full text-left p-3 rounded-xl transition-colors flex items-center justify-between gap-2 my-1 ${isSelected ? 'bg-slate-900 text-white' : 'hover:bg-slate-50 text-slate-800'}">
                    <div class="min-w-0">
                      <p class="text-xs font-bold truncate">${s.nama}</p>
                      <p class="text-[11px] ${isSelected ? 'text-amber-400' : 'text-slate-500'}">${s.id} &bull; ${s.penempatan}</p>
                    </div>
                    <span class="text-[11px] font-semibold px-2 py-0.5 rounded-md shrink-0 ${isSelected ? 'bg-slate-800 text-emerald-400' : 'bg-emerald-50 text-emerald-700'}">
                      ${sSum.persentase}%
                    </span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        </div>

        <div class="lg:col-span-8">
          ${selectedStudent ? `
            <div class="space-y-5">
              <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <div class="flex flex-wrap items-center gap-2 mb-1">
                      <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                        ${selectedStudent.id}
                      </span>
                      <button type="button" onclick="openEditStudentModal('${selectedStudent.id}')" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-xs font-semibold transition-colors">
                        <i data-lucide="user-cog" class="w-3.5 h-3.5"></i>
                        Edit Profil &amp; Bidang
                      </button>
                      <button type="button" onclick="handleResetStudentPin('${selectedStudent.id}', '${selectedStudent.nama.replace(/'/g, "\\'")}')" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 text-xs font-semibold transition-colors">
                        <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
                        Reset PIN Siswa
                      </button>
                    </div>
                    <h2 class="text-lg font-bold text-slate-900">${selectedStudent.nama}</h2>
                    <p class="text-xs text-slate-500">
                      ${selectedStudent.batch} &bull; ${selectedStudent.penempatan}
                      ${selectedStudent.bidang ? ` &bull; <span class="font-semibold text-slate-700">${selectedStudent.bidang}</span>` : ''}
                      &bull; ${selectedStudent.program}
                    </p>
                  </div>
                  <div class="text-left sm:text-right shrink-0">
                    <p class="text-xs text-slate-500">Sisa Cicilan</p>
                    <p class="text-lg font-bold text-amber-600">${formatRupiah(summary.sisaCicilan)}</p>
                  </div>
                </div>

                <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 text-xs">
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
                    <span class="text-amber-700 block">Progres</span>
                    <span class="font-bold text-amber-700 text-sm">${summary.persentase}%</span>
                  </div>
                </div>
              </div>

              <form onsubmit="handleSavePayments(event, '${selectedStudent.id}')" class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div class="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <h3 class="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <i data-lucide="edit-3" class="w-4 h-4 text-amber-600"></i>
                    Update Pembayaran Cicilan (1 - ${selectedStudent.cicilan.length})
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
                      ${selectedStudent.cicilan.map((item, idx) => {
                        const rowKey = getPaymentRowKey(selectedStudent.id, idx);
                        const isEditing = !!state.editingPaymentRows[rowKey];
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
                                  <button type="button" onclick="removeUnsavedCicilanRow('${selectedStudent.id}', ${idx})" title="Hapus baris cicilan tambahan" class="text-slate-400 hover:text-red-600 transition-colors">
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
                                  <button type="button" onclick="doneEditPaymentRow('${selectedStudent.id}', ${idx})" title="Terapkan ke tampilan Rp" class="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-colors">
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
                                  <button type="button" onclick="startEditPaymentRow('${selectedStudent.id}', ${idx})" class="inline-flex items-center gap-1 px-2 py-1 bg-slate-100 hover:bg-amber-50 text-slate-600 hover:text-amber-700 border border-slate-200 hover:border-amber-200 rounded-lg text-[11px] font-semibold transition-colors">
                                    <i data-lucide="pencil" class="w-3 h-3"></i>
                                    Edit
                                  </button>
                                </div>
                              `}
                            </td>
                            <td class="py-3 px-4 text-right whitespace-nowrap">
                              <button type="button" onclick="openReceiptModal('${selectedStudent.id}', ${idx})" class="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-colors">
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
                  <button type="button" onclick="addCicilanRow('${selectedStudent.id}')" class="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-amber-50 text-slate-800 hover:text-amber-700 border border-slate-300 hover:border-amber-300 text-xs font-semibold rounded-xl transition-colors">
                    <i data-lucide="plus-circle" class="w-4 h-4 text-amber-600"></i>
                    Tambah Cicilan (Ke-${selectedStudent.cicilan.length + 1})
                  </button>

                  <button type="submit" id="btn-save-payments" class="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-sm transition-colors">
                    <i data-lucide="save" class="w-4 h-4"></i>
                    Simpan Perubahan Pembayaran
                  </button>
                </div>
              </form>
            </div>
          ` : `
            <div class="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500 text-sm">
              Belum ada data siswa. Klik <strong>Tambah Siswa</strong> untuk membuat akun siswa baru.
            </div>
          `}
        </div>
      </div>
    </main>
  `;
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
        <button type="button" onclick="closeModal()" class="text-slate-400 hover:text-white transition-colors">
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
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-semibold">Tutup</button>
        <button type="button" onclick="downloadReceiptAsPng('receipt-print-area', '${pngName}')" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-sm">
          <i data-lucide="image-down" class="w-4 h-4 text-emerald-400"></i>
          Download PNG
        </button>
        <button type="button" onclick="window.print()" class="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shadow-sm">
          <i data-lucide="printer" class="w-4 h-4"></i>
          Cetak / Save PDF
        </button>
      </div>
    </div>
  `;
  lucide.createIcons();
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
          <h3 class="text-base font-bold">Edit Profil &amp; Bidang Siswa (${student.id})</h3>
        </div>
        <button type="button" onclick="closeModal()" class="text-slate-400 hover:text-white transition-colors">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <form onsubmit="handleUpdateStudent(event, '${student.id}')" class="p-6 space-y-4 max-h-[80vh] overflow-y-auto text-sm">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Nama Lengkap *</label>
            <input type="text" id="edit-nama" required value="${student.nama}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs uppercase focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Bidang (Otomatis di Kwitansi)</label>
            <input type="text" id="edit-bidang" value="${student.bidang || ''}" placeholder="cth: Perawat Lansia" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Batch / Keberangkatan *</label>
            <input type="text" id="edit-batch" required value="${student.batch}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs uppercase focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Penempatan *</label>
            <input type="text" id="edit-penempatan" required value="${student.penempatan}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs uppercase focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Program *</label>
            <input type="text" id="edit-program" required value="${student.program}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Batas Mulai Pembayaran *</label>
            <input type="text" id="edit-batas" required value="${student.batasMulai}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Hutang ke LPK (Rp) *</label>
            <input type="number" id="edit-hutang" required min="0" value="${student.hutangLPK}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Kelas Tambahan (Rp)</label>
            <input type="number" id="edit-kelas" required min="0" value="${student.kelasTambahan}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white" />
          </div>
        </div>

        <div class="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
          <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold">Batal</button>
          <button type="submit" id="btn-update-student" class="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white text-xs font-semibold shadow-sm">Simpan Profil</button>
        </div>
      </form>
    </div>
  `;
  lucide.createIcons();
}

async function handleUpdateStudent(e, studentId) {
  e.preventDefault();
  const btn = document.getElementById('btn-update-student');
  if (btn) btn.disabled = true;

  try {
    const payload = {
      nama: document.getElementById('edit-nama').value.trim().toUpperCase(),
      bidang: document.getElementById('edit-bidang').value.trim(),
      batch: document.getElementById('edit-batch').value.trim().toUpperCase(),
      penempatan: document.getElementById('edit-penempatan').value.trim().toUpperCase(),
      program: document.getElementById('edit-program').value.trim(),
      batas_mulai: document.getElementById('edit-batas').value.trim(),
      hutang_lpk: Math.max(0, Number(document.getElementById('edit-hutang').value) || 0),
      kelas_tambahan: Math.max(0, Number(document.getElementById('edit-kelas').value) || 0)
    };

    const { error } = await sbClient
      .from('siswa')
      .update(payload)
      .eq('id', studentId);

    if (error) {
      throw new Error(error.message);
    }

    await fetchAllStudents();
    closeModal();
    render();
    showToast('Profil & bidang siswa berhasil diperbarui!', 'success');
  } catch (err) {
    showToast('Gagal memperbarui profil: ' + err.message, 'error');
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
        <div class="flex items-center gap-2.5">
          <i data-lucide="user-plus" class="w-5 h-5 text-amber-400"></i>
          <h3 class="text-base font-bold">Tambah Akun Siswa Baru</h3>
        </div>
        <button type="button" onclick="closeModal()" class="text-slate-400 hover:text-white transition-colors">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <form onsubmit="handleCreateStudent(event)" class="p-6 space-y-4 max-h-[80vh] overflow-y-auto text-sm">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">ID Siswa Unik *</label>
            <input type="text" id="new-id" required placeholder="cth: E5-111299" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs uppercase focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Nama Lengkap *</label>
            <input type="text" id="new-nama" required placeholder="Nama lengkap siswa" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs uppercase focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Batch / Keberangkatan *</label>
            <input type="text" id="new-batch" required placeholder="cth: MIURA COSTA AGUSTUS 2026" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs uppercase focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Penempatan *</label>
            <input type="text" id="new-penempatan" required placeholder="cth: YOKOHAMA" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs uppercase focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Bidang (Otomatis di Kwitansi)</label>
            <input type="text" id="new-bidang" placeholder="cth: Perawat Lansia" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Program *</label>
            <input type="text" id="new-program" required value="Dana Talangan TG" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Batas Mulai Pembayaran *</label>
            <input type="text" id="new-batas" required value="Sebelum 25 November 2025" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Hutang ke LPK (Rp) *</label>
            <input type="number" id="new-hutang" required min="0" value="15000000" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white" />
          </div>
          <div class="sm:col-span-2">
            <label class="block text-xs font-semibold text-slate-600 mb-1">Kelas Tambahan (Rp)</label>
            <input type="number" id="new-kelas" required min="0" value="0" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white" />
          </div>
        </div>

        <div class="pt-2 border-t border-slate-100">
          <p class="text-xs font-bold text-slate-700 mb-2.5">Rincian Nominal Tagihan Cicilan 1 - 6 (Rp)</p>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label class="block text-[11px] text-slate-500 mb-1">Cicilan 1</label>
              <input type="number" id="c-nom-1" min="0" value="2000000" class="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs" />
            </div>
            <div>
              <label class="block text-[11px] text-slate-500 mb-1">Cicilan 2</label>
              <input type="number" id="c-nom-2" min="0" value="2000000" class="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs" />
            </div>
            <div>
              <label class="block text-[11px] text-slate-500 mb-1">Cicilan 3</label>
              <input type="number" id="c-nom-3" min="0" value="2500000" class="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs" />
            </div>
            <div>
              <label class="block text-[11px] text-slate-500 mb-1">Cicilan 4</label>
              <input type="number" id="c-nom-4" min="0" value="2500000" class="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs" />
            </div>
            <div>
              <label class="block text-[11px] text-slate-500 mb-1">Cicilan 5</label>
              <input type="number" id="c-nom-5" min="0" value="3000000" class="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs" />
            </div>
            <div>
              <label class="block text-[11px] text-slate-500 mb-1">Cicilan 6</label>
              <input type="number" id="c-nom-6" min="0" value="3000000" class="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs" />
            </div>
          </div>
          <p class="text-[11px] text-slate-400 mt-2">Jika cicilan siswa melebihi 6 kali, admin bisa menambah cicilan ke-7 dan seterusnya langsung di panel update pembayaran.</p>
        </div>

        <div class="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
          <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold">Batal</button>
          <button type="submit" id="btn-create-student" class="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white text-xs font-semibold shadow-sm">Simpan Akun Siswa</button>
        </div>
      </form>
    </div>
  `;
  lucide.createIcons();
}

function closeModal() {
  const modal = document.getElementById('modal-container');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  modal.innerHTML = '';
}

function handleAdminSearch(val) {
  state.adminSearchQuery = val;
  render();
  const searchEl = document.getElementById('admin-search-input');
  if (searchEl) {
    searchEl.focus();
    searchEl.setSelectionRange(searchEl.value.length, searchEl.value.length);
  }
}

function selectAdminStudent(id) {
  state.adminSelectedStudentId = id;
  state.editingPaymentRows = {};
  render();
}

function syncPaymentDraftFromForm(student) {
  if (!student) return;
  for (let idx = 0; idx < student.cicilan.length; idx++) {
    const tglEl = document.querySelector(`[name="tanggal_${idx}"]`);
    const nomEl = document.querySelector(`[name="terbayar_${idx}"]`);
    const tagihanEl = document.querySelector(`[name="nominal_${idx}"]`);
    const metodeEl = document.querySelector(`[name="metode_${idx}"]`);
    if (tglEl) {
      student.cicilan[idx].tanggal = tglEl.value || '';
    }
    if (nomEl) {
      student.cicilan[idx].terbayar = Math.max(0, Number(nomEl.value) || 0);
    }
    if (tagihanEl) {
      student.cicilan[idx].nominal = Math.max(0, Number(tagihanEl.value) || 0);
    }
    if (metodeEl) {
      student.cicilan[idx].metodeBayar = metodeEl.value === 'Transfer' ? 'Transfer' : 'Cash';
    }
  }
}

function addCicilanRow(studentId) {
  const student = state.students.find(s => s.id === studentId);
  if (!student) return;
  syncPaymentDraftFromForm(student);

  const maxUrutan = student.cicilan.reduce((max, c) => Math.max(max, Number(c.no) || 0), 0);
  const nextNo = maxUrutan + 1;
  const newIdx = student.cicilan.length;

  student.cicilan.push({
    id: null,
    no: nextNo,
    nominal: 2000000,
    terbayar: 0,
    tanggal: '',
    metodeBayar: 'Cash',
    editableNominal: true
  });

  state.editingPaymentRows[getPaymentRowKey(studentId, newIdx)] = true;
  render();
  showToast(`Cicilan ${nextNo} ditambahkan. Silakan isi nominal & simpan.`, 'info');
}

function removeUnsavedCicilanRow(studentId, idx) {
  const student = state.students.find(s => s.id === studentId);
  if (!student) return;
  const target = student.cicilan[idx];
  if (!target || target.id) return;

  syncPaymentDraftFromForm(student);
  student.cicilan.splice(idx, 1);
  student.cicilan.forEach((c, i) => {
    c.no = i + 1;
  });
  state.editingPaymentRows = {};
  render();
}

function startEditPaymentRow(studentId, idx) {
  const student = state.students.find(s => s.id === studentId);
  syncPaymentDraftFromForm(student);
  const rowKey = getPaymentRowKey(studentId, idx);
  state.editingPaymentRows[rowKey] = true;
  render();
  const inputEl = document.getElementById(`input-terbayar-${idx}`);
  if (inputEl) {
    inputEl.focus();
    inputEl.select();
  }
}

function doneEditPaymentRow(studentId, idx) {
  const student = state.students.find(s => s.id === studentId);
  syncPaymentDraftFromForm(student);
  const rowKey = getPaymentRowKey(studentId, idx);
  delete state.editingPaymentRows[rowKey];
  render();
}

async function handleResetStudentPin(studentId, studentName) {
  const yakin = confirm(`Reset PIN 6 digit untuk ${studentName} (${studentId})? Siswa harus membuat PIN baru sebelum bisa login kembali.`);
  if (!yakin) return;

  try {
    const res = await adminResetStudentPin(studentId);
    if (res && res.ok) {
      showToast(res.message || 'PIN siswa berhasil direset.', 'success');
    } else {
      showToast((res && res.message) || 'Gagal mereset PIN siswa.', 'error');
    }
  } catch (err) {
    showToast('Error reset PIN: ' + err.message, 'error');
  }
}

async function handleCreateStudent(e) {
  e.preventDefault();
  const btn = document.getElementById('btn-create-student');
  const idVal = document.getElementById('new-id').value.trim().toUpperCase();
  const namaVal = document.getElementById('new-nama').value.trim().toUpperCase();
  const batchVal = document.getElementById('new-batch').value.trim().toUpperCase();
  const penempatanVal = document.getElementById('new-penempatan').value.trim().toUpperCase();
  const bidangVal = document.getElementById('new-bidang').value.trim();
  const programVal = document.getElementById('new-program').value.trim();
  const batasVal = document.getElementById('new-batas').value.trim();
  const hutangVal = Number(document.getElementById('new-hutang').value) || 0;
  const kelasVal = Number(document.getElementById('new-kelas').value) || 0;

  if (!idVal || !namaVal) return;
  if (btn) btn.disabled = true;

  try {
    const siswaPayload = {
      id: idVal,
      nama: namaVal,
      batch: batchVal,
      penempatan: penempatanVal,
      bidang: bidangVal,
      program: programVal,
      batas_mulai: batasVal,
      hutang_lpk: hutangVal,
      kelas_tambahan: kelasVal
    };

    const { error: errSiswa } = await sbClient
      .from('siswa')
      .insert(siswaPayload);

    if (errSiswa) {
      throw new Error(errSiswa.message);
    }

    const cicilanRows = [];
    for (let i = 1; i <= 6; i++) {
      const nom = Number(document.getElementById(`c-nom-${i}`).value) || 0;
      cicilanRows.push({
        siswa_id: idVal,
        urutan: i,
        label: `CICILAN ${i}`,
        tanggal_bayar: null,
        metode_bayar: 'Cash',
        nominal_tagihan: nom,
        terbayar: 0
      });
    }

    const { error: errCicilan } = await sbClient
      .from('cicilan')
      .insert(cicilanRows);

    if (errCicilan) {
      throw new Error('Siswa tersimpan, tapi cicilan gagal dibuat: ' + errCicilan.message);
    }

    await fetchAllStudents();
    state.adminSelectedStudentId = idVal;
    state.editingPaymentRows = {};
    closeModal();
    render();
    showToast(`Akun siswa ${namaVal} (${idVal}) berhasil dibuat!`, 'success');
  } catch (err) {
    showToast('Gagal menyimpan siswa: ' + err.message, 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function handleSavePayments(e, studentId) {
  e.preventDefault();
  const btn = document.getElementById('btn-save-payments');
  const student = state.students.find(s => s.id === studentId);
  if (!student) return;

  if (btn) btn.disabled = true;
  const form = e.target;

  try {
    for (let idx = 0; idx < student.cicilan.length; idx++) {
      const item = student.cicilan[idx];
      const tglInput = form.querySelector(`[name="tanggal_${idx}"]`);
      const nomInput = form.querySelector(`[name="terbayar_${idx}"]`);
      const tagihanInput = form.querySelector(`[name="nominal_${idx}"]`);
      const metodeInput = form.querySelector(`[name="metode_${idx}"]`);

      const tglVal = tglInput && tglInput.value ? tglInput.value : null;
      const nomVal = nomInput ? Math.max(0, Number(nomInput.value) || 0) : 0;
      const tagihanVal = tagihanInput ? Math.max(0, Number(tagihanInput.value) || 0) : Number(item.nominal || 0);
      const metodeVal = metodeInput && metodeInput.value === 'Transfer' ? 'Transfer' : 'Cash';
      const urutanVal = Number(item.no) || (idx + 1);

      if (item.id) {
        const { error } = await sbClient
          .from('cicilan')
          .update({
            tanggal_bayar: tglVal,
            nominal_tagihan: tagihanVal,
            terbayar: nomVal,
            metode_bayar: metodeVal
          })
          .eq('id', item.id);

        if (error) {
          throw new Error(error.message || `Gagal update Cicilan ${urutanVal}`);
        }
      } else {
        const { error } = await sbClient
          .from('cicilan')
          .insert({
            siswa_id: student.id,
            urutan: urutanVal,
            label: `CICILAN ${urutanVal}`,
            tanggal_bayar: tglVal,
            nominal_tagihan: tagihanVal,
            terbayar: nomVal,
            metode_bayar: metodeVal
          });

        if (error) {
          throw new Error(error.message || `Gagal membuat Cicilan ${urutanVal}`);
        }
      }
    }

    state.editingPaymentRows = {};
    await fetchAllStudents();
    render();
    showToast('Perubahan pembayaran berhasil disimpan!', 'success');
  } catch (err) {
    showToast('Gagal menyimpan pembayaran: ' + err.message, 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}
