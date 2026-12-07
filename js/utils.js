function formatRupiah(angka) {
  const num = Number(angka) || 0;
  return 'Rp ' + num.toLocaleString('id-ID');
}

function formatTanggalIndonesia(dateStr) {
  if (!dateStr) return '-';
  const bulan = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  const parts = String(dateStr).split('T')[0].split('-');
  if (parts.length !== 3) return dateStr;
  const tahun = parts[0];
  const blnIdx = parseInt(parts[1], 10) - 1;
  const hari = parts[2];
  if (blnIdx < 0 || blnIdx > 11) return dateStr;
  return `${hari} ${bulan[blnIdx]} ${tahun}`;
}

function calculateStudentSummary(student) {
  const totalHutang = (Number(student.hutangLPK) || 0) + (Number(student.kelasTambahan) || 0);
  const totalTerbayar = (student.cicilan || []).reduce((sum, item) => sum + (Number(item.terbayar) || 0), 0);
  const sisaCicilan = Math.max(0, totalHutang - totalTerbayar);
  const persentase = totalHutang > 0 ? Math.min(100, Math.round((totalTerbayar / totalHutang) * 100)) : 0;
  return { totalHutang, totalTerbayar, sisaCicilan, persentase };
}

function calculateAllStudentsSummary(students) {
  let totalTagihanSemua = 0;
  let totalSudahDibayar = 0;
  let totalSisaSemua = 0;
  let jumlahCicilanTerbayar = 0;
  let totalSlotCicilan = 0;

  (students || []).forEach(s => {
    const sum = calculateStudentSummary(s);
    totalTagihanSemua += sum.totalHutang;
    totalSudahDibayar += sum.totalTerbayar;
    totalSisaSemua += sum.sisaCicilan;
    totalSlotCicilan += (s.cicilan || []).length;
    (s.cicilan || []).forEach(c => {
      if (Number(c.terbayar || 0) > 0) {
        jumlahCicilanTerbayar += 1;
      }
    });
  });

  return {
    totalTagihanSemua,
    totalSudahDibayar,
    totalSisaSemua,
    jumlahCicilanTerbayar,
    totalSlotCicilan
  };
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  const bgClass = type === 'success' ? 'bg-emerald-600 text-white' : type === 'error' ? 'bg-red-600 text-white' : 'bg-slate-900 text-white';
  const iconName = type === 'success' ? 'check-circle' : type === 'error' ? 'alert-circle' : 'info';

  toast.className = `pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg text-sm font-medium transition-all duration-300 transform translate-y-2 opacity-0 ${bgClass}`;
  toast.innerHTML = `<i data-lucide="${iconName}" class="w-4 h-4 shrink-0"></i><span>${message}</span>`;

  container.appendChild(toast);
  lucide.createIcons();

  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-2', 'opacity-0');
  });

  setTimeout(() => {
    toast.classList.add('translate-y-2', 'opacity-0');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => {
      showToast('Nomor rekening berhasil disalin!', 'success');
    }).catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand('copy');
    showToast('Nomor rekening berhasil disalin!', 'success');
  } catch (err) {
    showToast('Gagal menyalin nomor rekening.', 'error');
  }
  document.body.removeChild(textarea);
}

function terbilang(angka) {
  const n = Math.floor(Math.abs(Number(angka) || 0));
  if (n === 0) return 'Nol Rupiah';

  const satuan = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas'];

  function toWords(x) {
    if (x < 12) return satuan[x];
    if (x < 20) return toWords(x - 10) + ' Belas';
    if (x < 100) return toWords(Math.floor(x / 10)) + ' Puluh' + (x % 10 ? ' ' + toWords(x % 10) : '');
    if (x < 200) return 'Seratus' + (x % 100 ? ' ' + toWords(x % 100) : '');
    if (x < 1000) return toWords(Math.floor(x / 100)) + ' Ratus' + (x % 100 ? ' ' + toWords(x % 100) : '');
    if (x < 2000) return 'Seribu' + (x % 1000 ? ' ' + toWords(x % 1000) : '');
    if (x < 1000000) return toWords(Math.floor(x / 1000)) + ' Ribu' + (x % 1000 ? ' ' + toWords(x % 1000) : '');
    if (x < 1000000000) return toWords(Math.floor(x / 1000000)) + ' Juta' + (x % 1000000 ? ' ' + toWords(x % 1000000) : '');
    return toWords(Math.floor(x / 1000000000)) + ' Miliar' + (x % 1000000000 ? ' ' + toWords(x % 1000000000) : '');
  }

  return toWords(n).trim() + ' Rupiah';
}
