function renderLoginView() {
  return `
    <div class="flex-1 flex items-center justify-center p-4" style="background: linear-gradient(145deg, #2C211B 0%, #141210 100%);">
      <div class="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-[#3E3028] overflow-hidden login-animate">
        <div class="px-6 py-8 text-center relative overflow-hidden" style="background-color: #1C1917;">
          <div class="relative inline-flex items-center justify-center mb-3">
            <span class="absolute inset-0 rounded-2xl bg-[#B91C1C] logo-ring"></span>
            <div class="relative w-16 h-16 rounded-2xl bg-white p-1.5 shadow-lg flex items-center justify-center logo-animate">
              <img src="${LOGO_URL}" alt="Logo LPK Bali Costa" class="w-full h-full object-contain" />
            </div>
          </div>
          <h1 class="text-2xl font-extrabold text-white tracking-tight">LPK BALI COSTA</h1>
          <p class="text-stone-300 text-xs mt-1">Portal Siswa — Tagihan, Cicilan &amp; Absensi</p>
        </div>

        <div class="p-6 sm:p-8 space-y-5 bg-[#FAF8F5]">
          <form onsubmit="handleStudentLogin(event)" class="space-y-4">
            <div class="stagger-1">
              <label class="block text-xs font-bold text-[#57534E] uppercase tracking-wider mb-1.5">ID Siswa</label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8C8279]">
                  <i data-lucide="id-card" class="w-4 h-4"></i>
                </div>
                <input type="text" id="student-id-input" required placeholder="Masukkan ID Siswa (contoh: E5-123456)" class="w-full pl-10 pr-4 py-2.5 bg-white border border-[#E6E0D8] rounded-xl text-sm text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#B91C1C] transition-all uppercase" />
              </div>
            </div>

            <div class="stagger-2">
              <label class="block text-xs font-bold text-[#57534E] uppercase tracking-wider mb-1.5">PIN (6 Digit Angka)</label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8C8279]">
                  <i data-lucide="key-round" class="w-4 h-4"></i>
                </div>
                <input type="password" id="student-pin-input" required inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="6 digit angka (cth: 123456)" class="w-full pl-10 pr-4 py-2.5 bg-white border border-[#E6E0D8] rounded-xl text-sm text-[#1C1917] tracking-widest focus:outline-none focus:ring-2 focus:ring-[#B91C1C] transition-all" />
              </div>
            </div>

            <div class="stagger-3 space-y-3 pt-1">
              <button type="submit" id="btn-student-login" class="w-full py-2.5 px-4 bg-[#B91C1C] hover:bg-[#991B1B] disabled:opacity-60 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 text-sm cursor-pointer">
                <span>Masuk</span>
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </button>

              <div class="text-center">
                <button type="button" onclick="openSetPinModal()" class="text-xs font-semibold text-[#6F4E37] hover:text-[#1C1917] underline underline-offset-2 cursor-pointer">
                  Belum punya PIN atau mau ganti PIN 6 digit?
                </button>
              </div>
            </div>
          </form>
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
  }
  lucide.createIcons();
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

  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<span class="btn-spinner"></span><span>Memverifikasi...</span>';
  }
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
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = '<span>Masuk</span><i data-lucide="arrow-right" class="w-4 h-4"></i>';
      lucide.createIcons();
    }
  }
}

function openSetPinModal(prefillId = '') {
  const modal = document.getElementById('modal-container');
  modal.classList.remove('hidden');
  modal.classList.add('flex');

  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl border border-[#E6E0D8] w-full max-w-md overflow-hidden my-auto">
      <div class="bg-[#1C1917] text-white px-6 py-4 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <i data-lucide="key-round" class="w-5 h-5 text-amber-400"></i>
          <h3 class="text-base font-bold">Buat / Ganti PIN 6 Digit</h3>
        </div>
        <button type="button" data-close-modal="true" onclick="closeModal(event)" class="text-stone-400 hover:text-white transition-colors cursor-pointer">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <form onsubmit="handleSaveStudentPin(event)" class="p-6 space-y-4 text-sm">
        <div>
          <label class="block text-xs font-semibold text-[#57534E] mb-1">ID Siswa *</label>
          <input type="text" id="pin-modal-id" required value="${prefillId}" placeholder="cth: E5-123456" class="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E6E0D8] rounded-xl text-xs uppercase" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#57534E] mb-1">PIN Lama (kosongkan jika baru pertama kali / habis direset)</label>
          <input type="password" id="pin-modal-old" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="6 digit angka" class="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E6E0D8] rounded-xl text-xs tracking-widest" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#57534E] mb-1">PIN Baru (Wajib 6 Digit Angka) *</label>
          <input type="password" id="pin-modal-new" required inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="6 digit angka" class="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E6E0D8] rounded-xl text-xs tracking-widest" />
        </div>
        <div class="pt-3 border-t border-[#E6E0D8] flex justify-end gap-2">
          <button type="button" data-close-modal="true" onclick="closeModal(event)" class="px-4 py-2 rounded-xl border border-[#E6E0D8] text-[#57534E] hover:bg-[#F3EFEA] text-xs font-semibold cursor-pointer">Tutup</button>
          <button type="submit" id="btn-save-pin" class="px-4 py-2 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold cursor-pointer">Simpan PIN</button>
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

async function logout() {
  state.role = null;
  state.currentStudentId = null;
  state.editingPaymentRows = {};
  render();
  showToast('Anda telah keluar.', 'info');
}

(function init() {
  render();
})();

window.closeModal = function closeModal(event) {
  if (event && typeof event.preventDefault === 'function') {
    event.preventDefault();
  }
  if (event && typeof event.stopPropagation === 'function') {
    event.stopPropagation();
  }
  const modal = document.getElementById('modal-container');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    modal.innerHTML = '';
  }
  if (typeof refreshIconsSafe === 'function') {
    refreshIconsSafe();
  } else if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
};

document.addEventListener('click', function (event) {
  const modal = document.getElementById('modal-container');
  if (!modal || modal.classList.contains('hidden')) return;
  if (event.target.closest('[data-close-modal="true"], button[onclick*="closeModal"]')) {
    window.closeModal(event);
  }
});
