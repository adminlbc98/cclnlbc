function renderLoginView() {
  const isStudent = state.loginTab === 'student';
  return `
    <div class="flex-1 flex items-center justify-center p-4 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div class="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200/60 overflow-hidden">
        <div class="bg-slate-900 px-6 py-8 text-center relative overflow-hidden">
          <div class="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full -mr-16 -mt-16 blur-xl"></div>
          <div class="absolute bottom-0 left-0 w-24 h-24 bg-emerald-500/10 rounded-full -ml-12 -mb-12 blur-xl"></div>
          <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white p-1.5 shadow-md mb-3">
            <img src="${LOGO_URL}" alt="Logo LPK Bali Costa" class="w-full h-full object-contain" />
          </div>
          <h1 class="text-2xl font-bold text-white tracking-tight">LPK BALI COSTA</h1>
          <p class="text-slate-300 text-xs mt-1">Sistem Informasi Tagihan &amp; Rincian Cicilan Siswa</p>
        </div>

        <div class="grid grid-cols-2 border-b border-slate-200 bg-slate-50">
          <button type="button" onclick="switchLoginTab('student')" class="py-3.5 text-sm font-semibold flex items-center justify-center gap-2 transition-colors border-b-2 ${isStudent ? 'border-amber-600 text-slate-900 bg-white' : 'border-transparent text-slate-500 hover:text-slate-700'}">
            <i data-lucide="user" class="w-4 h-4"></i>
            Login Siswa
          </button>
          <button type="button" onclick="switchLoginTab('admin')" class="py-3.5 text-sm font-semibold flex items-center justify-center gap-2 transition-colors border-b-2 ${!isStudent ? 'border-amber-600 text-slate-900 bg-white' : 'border-transparent text-slate-500 hover:text-slate-700'}">
            <i data-lucide="shield-check" class="w-4 h-4"></i>
            Login Admin
          </button>
        </div>

        <div class="p-6 sm:p-8">
          ${isStudent ? `
            <form onsubmit="handleStudentLogin(event)" class="space-y-4">
              <div>
                <label class="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">ID Siswa</label>
                <div class="relative">
                  <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <i data-lucide="id-card" class="w-4 h-4"></i>
                  </div>
                  <input type="text" id="student-id-input" required placeholder="Masukkan ID Siswa (contoh: E5-123456)" class="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all uppercase" />
                </div>
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">PIN (6 Digit Angka)</label>
                <div class="relative">
                  <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <i data-lucide="key-round" class="w-4 h-4"></i>
                  </div>
                  <input type="password" id="student-pin-input" required inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="6 digit angka (cth: 123456)" class="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm tracking-widest focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all" />
                </div>
              </div>

              <button type="submit" id="btn-student-login" class="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 text-sm">
                <span>Lihat Tagihan Saya</span>
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </button>

              <div class="pt-1 text-center">
                <button type="button" onclick="openSetPinModal()" class="text-xs font-semibold text-amber-700 hover:text-amber-800 underline underline-offset-2">
                  Belum punya PIN atau mau ganti PIN 6 digit?
                </button>
              </div>
            </form>
          ` : `
            <form onsubmit="handleAdminLogin(event)" class="space-y-4">
              <div>
                <label class="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Email Admin</label>
                <div class="relative">
                  <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <i data-lucide="mail" class="w-4 h-4"></i>
                  </div>
                  <input type="email" id="admin-email-input" required placeholder="admin@contoh.com" class="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all" />
                </div>
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Password Admin</label>
                <div class="relative">
                  <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <i data-lucide="lock" class="w-4 h-4"></i>
                  </div>
                  <input type="password" id="admin-pass-input" required placeholder="Masukkan password admin" class="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all" />
                </div>
              </div>
              <button type="submit" id="btn-admin-login" class="w-full py-2.5 px-4 bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 text-sm">
                <span>Masuk Dashboard Admin</span>
                <i data-lucide="log-in" class="w-4 h-4"></i>
              </button>
            </form>
          `}
        </div>
      </div>
    </div>
  `;
}

function render() {
  const app = document.getElementById('app');
  if (!state.role) {
    app.innerHTML = renderLoginView();
  } else if (state.role === 'student') {
    const student = state.students.find(s => s.id === state.currentStudentId);
    if (!student) {
      state.role = null;
      app.innerHTML = renderLoginView();
    } else {
      app.innerHTML = renderStudentDashboard(student);
    }
  } else if (state.role === 'admin') {
    app.innerHTML = renderAdminDashboard();
  }
  lucide.createIcons();
}

function switchLoginTab(tab) {
  state.loginTab = tab;
  render();
}

async function handleStudentLogin(e) {
  e.preventDefault();
  const idInput = document.getElementById('student-id-input');
  const pinInput = document.getElementById('student-pin-input');
  const btn = document.getElementById('btn-student-login');

  const idVal = idInput.value.trim().toUpperCase();
  const pinVal = pinInput.value.trim();

  if (!idVal) return;
  if (!/^[0-9]{6}$/.test(pinVal)) {
    showToast('PIN harus terdiri dari tepat 6 digit angka.', 'error');
    return;
  }

  if (btn) btn.disabled = true;
  try {
    const student = await fetchSingleStudent(idVal, pinVal);
    if (student) {
      state.currentStudentId = student.id;
      state.role = 'student';
      const idx = state.students.findIndex(s => s.id === student.id);
      if (idx >= 0) state.students[idx] = student;
      else state.students.push(student);
      render();
      showToast(`Selamat datang, ${student.nama}`, 'success');
    } else {
      showToast('ID Siswa atau PIN salah (atau PIN belum dibuat).', 'error');
    }
  } catch (err) {
    showToast('Gagal memuat data siswa: ' + err.message, 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

function openSetPinModal(prefillId = '') {
  const modal = document.getElementById('modal-container');
  modal.classList.remove('hidden');
  modal.classList.add('flex');

  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden my-auto">
      <div class="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <i data-lucide="key-round" class="w-5 h-5 text-amber-400"></i>
          <h3 class="text-base font-bold">Buat / Ganti PIN 6 Digit</h3>
        </div>
        <button type="button" onclick="closeModal()" class="text-slate-400 hover:text-white">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <form onsubmit="handleSaveStudentPin(event)" class="p-6 space-y-4 text-sm">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">ID Siswa *</label>
          <input type="text" id="pin-modal-id" required value="${prefillId}" placeholder="cth: E5-123456" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs uppercase" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">PIN Lama (kosongkan jika baru pertama kali / habis direset)</label>
          <input type="password" id="pin-modal-old" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="6 digit angka" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs tracking-widest" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">PIN Baru (Wajib 6 Digit Angka) *</label>
          <input type="password" id="pin-modal-new" required inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="6 digit angka" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs tracking-widest" />
        </div>
        <div class="pt-3 border-t border-slate-100 flex justify-end gap-2">
          <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold">Batal</button>
          <button type="submit" id="btn-save-pin" class="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold">Simpan PIN</button>
        </div>
      </form>
    </div>
  `;
  lucide.createIcons();
}

async function handleSaveStudentPin(e) {
  e.preventDefault();
  const idVal = document.getElementById('pin-modal-id').value.trim().toUpperCase();
  const oldVal = document.getElementById('pin-modal-old').value.trim();
  const newVal = document.getElementById('pin-modal-new').value.trim();
  const btn = document.getElementById('btn-save-pin');

  if (!/^[0-9]{6}$/.test(newVal)) {
    showToast('PIN baru harus tepat 6 digit angka.', 'error');
    return;
  }

  if (btn) btn.disabled = true;
  try {
    const res = await setStudentPin(idVal, oldVal, newVal);
    if (res && res.ok) {
      closeModal();
      showToast(res.message || 'PIN berhasil disimpan!', 'success');
      const loginIdEl = document.getElementById('student-id-input');
      if (loginIdEl) loginIdEl.value = idVal;
    } else {
      showToast((res && res.message) || 'Gagal menyimpan PIN.', 'error');
    }
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function handleAdminLogin(e) {
  e.preventDefault();
  const emailInput = document.getElementById('admin-email-input');
  const passInput = document.getElementById('admin-pass-input');
  const btn = document.getElementById('btn-admin-login');

  if (btn) btn.disabled = true;
  try {
    const { error } = await sbClient.auth.signInWithPassword({
      email: emailInput.value.trim(),
      password: passInput.value
    });

    if (error) {
      throw new Error(error.message);
    }

    await fetchAllStudents();
    state.role = 'admin';
    render();
    showToast('Berhasil masuk sebagai Admin', 'success');
  } catch (err) {
    showToast('Login admin gagal: ' + err.message, 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function logout() {
  if (state.role === 'admin') {
    await sbClient.auth.signOut().catch(() => {});
  }
  state.role = null;
  state.currentStudentId = null;
  state.editingPaymentRows = {};
  render();
  showToast('Anda telah keluar.', 'info');
}

(function init() {
  render();
})();
