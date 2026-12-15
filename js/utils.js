const BULAN_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember'
];

function formatTanggalIndonesia(dateStr) {
  if (!dateStr) return '-';
  // Ambil bagian YYYY-MM-DD sebelum 'T' jika formatnya ISO timestamp
  const clean = String(dateStr).split('T')[0].trim();
  const parts = clean.split('-');
  if (parts.length === 3) {
    const year = parts[0];
    const monthIdx = Number(parts[1]) - 1;
    const day = String(Number(parts[2]) || parts[2]).padStart(2, '0');
    if (monthIdx >= 0 && monthIdx < 12) {
      return `${day} ${BULAN_ID[monthIdx]} ${year}`;
    }
  }
  const dt = new Date(dateStr);
  if (!Number.isNaN(dt.getTime())) {
    const day = String(dt.getDate()).padStart(2, '0');
    const monthName = BULAN_ID[dt.getMonth()];
    const year = dt.getFullYear();
    return `${day} ${monthName} ${year}`;
  }
  return clean;
}

function formatRupiah(num) {
  const n = Number(num) || 0;
  return 'Rp ' + n.toLocaleString('id-ID');
}

function getPaymentRowKey(studentId, idx) {
  return `${studentId}::${idx}`;
}

function calculateStudentSummary(student) {
  const totalHutang = (Number(student.hutangLPK) || 0) + (Number(student.kelasTambahan) || 0);
  const totalTerbayar = (student.cicilan || []).reduce((sum, c) => sum + (Number(c.terbayar) || 0), 0);
  const sisaCicilan = Math.max(0, totalHutang - totalTerbayar);
  const persentase = totalHutang > 0 ? Math.min(100, Math.round((totalTerbayar / totalHutang) * 100)) : 0;

  return {
    totalHutang,
    totalTerbayar,
    sisaCicilan,
    persentase
  };
}

function calculateAllStudentsSummary(students) {
  let totalTagihanSemua = 0;
  let totalSudahDibayar = 0;
  let jumlahCicilanTerbayar = 0;
  let totalSlotCicilan = 0;

  (students || []).forEach(s => {
    const sum = calculateStudentSummary(s);
    totalTagihanSemua += sum.totalHutang;
    totalSudahDibayar += sum.totalTerbayar;

    (s.cicilan || []).forEach(c => {
      totalSlotCicilan += 1;
      if ((Number(c.terbayar) || 0) > 0) {
        jumlahCicilanTerbayar += 1;
      }
    });
  });

  const totalSisaSemua = Math.max(0, totalTagihanSemua - totalSudahDibayar);

  return {
    totalTagihanSemua,
    totalSudahDibayar,
    totalSisaSemua,
    jumlahCicilanTerbayar,
    totalSlotCicilan
  };
}

function mapStudentFromDB(row) {
  const rawCicilan = Array.isArray(row.cicilan) ? [...row.cicilan] : [];
  rawCicilan.sort((a, b) => (Number(a.urutan) || 0) - (Number(b.urutan) || 0));

  const cicilan = rawCicilan.map((c, index) => {
    const urutan = Number(c.urutan) || (index + 1);
    return {
      id: c.id,
      no: urutan,
      nominal: Number(c.nominal_tagihan) || 0,
      terbayar: Number(c.terbayar) || 0,
      tanggal: c.tanggal_bayar || '',
      metodeBayar: c.metode_bayar === 'Transfer' ? 'Transfer' : 'Cash',
      editableNominal: urutan > 6
    };
  });

  const totalHutang = (Number(row.hutang_lpk) || 0) + (Number(row.kelas_tambahan) || 0);
  const totalTerbayar = cicilan.reduce((sum, c) => sum + (Number(c.terbayar) || 0), 0);
  const autoLunas = totalHutang === 0 || (totalHutang > 0 && totalTerbayar >= totalHutang);

  return {
    id: row.id,
    nama: row.nama,
    batch: row.batch,
    penempatan: row.penempatan,
    bidang: row.bidang || '',
    program: row.program,
    batasMulai: row.batas_mulai,
    hutangLPK: Number(row.hutang_lpk) || 0,
    kelasTambahan: Number(row.kelas_tambahan) || 0,
    statusSiswa: row.status_siswa === 'Selesai / Lunas' ? 'Kerja di Jepang' : (row.status_siswa || 'Kerja di Jepang'),
    statusCicilan: row.status_cicilan || (autoLunas ? 'Lunas' : 'Belum Lunas'),
    noHpWa: row.no_hp_wa || '',
    tempatTglLahir: row.tempat_tgl_lahir || '',
    jenisKelamin: row.jenis_kelamin || '',
    alamat: row.alamat || '',
    pendidikanTerakhir: row.pendidikan_terakhir || '',
    namaOrtu: row.nama_ortu || '',
    noHpOrtu: row.no_hp_ortu || '',
    sertifikatBahasa: row.sertifikat_bahasa || '',
    fotoUrl: row.foto_url || '',
    catatanSiswa: row.catatan_siswa || '',
    cicilan
  };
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

async function downloadReceiptAsPng(elementId = 'receipt-print-area', filename = 'kwitansi-lpk-bali-costa.png') {
  const target = document.getElementById(elementId);
  if (!target) {
    showToast('Area kwitansi tidak ditemukan.', 'error');
    return;
  }

  if (typeof window.html2canvas === 'function') {
    try {
      const canvas = await window.html2canvas(target, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff'
      });
      const link = document.createElement('a');
      link.download = filename;
      link.href = canvas.toDataURL('image/png');
      link.click();
      showToast('Kwitansi PNG berhasil diunduh.', 'success');
      return;
    } catch (err) {
      showToast('Gagal render PNG: ' + err.message, 'error');
      return;
    }
  }

  showToast('Library PNG belum termuat. Gunakan Cetak / Save PDF atau periksa koneksi.', 'error');
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');

  const colors = {
    success: 'bg-emerald-600 text-white border-emerald-700',
    error: 'bg-red-600 text-white border-red-700',
    info: 'bg-slate-800 text-white border-slate-900'
  };

  const icons = {
    success: 'check-circle-2',
    error: 'alert-circle',
    info: 'info'
  };

  toast.className = `flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-lg text-xs sm:text-sm font-medium transition-all duration-300 ${colors[type] || colors.info}`;
  toast.innerHTML = `
    <i data-lucide="${icons[type] || icons.info}" class="w-4 h-4 shrink-0"></i>
    <span>${message}</span>
  `;

  container.appendChild(toast);
  lucide.createIcons();

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}
