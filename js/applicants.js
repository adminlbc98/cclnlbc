// =========================================================
// MODUL PENDAFTAR SISWA BARU (EXCEL LIST, FILTER, CSV & PRINT A4)
// =========================================================

function buildWaMessageByTemplate(a, templateKey = 'followup') {
  const nama = a.nama_lengkap || 'Calon Siswa';
  const program = a.bidang_tg ? `${a.program_diminati} (${a.bidang_tg})` : (a.program_diminati || 'Program LPK Bali Costa');
  const shift = a.shift_kelas || '-';

  const templates = {
    followup:
`Halo *${nama}*,
Kami dari *Admin LPK BALI COSTA* telah menerima formulir pendaftaran online Anda untuk program *${program}* (Shift ${shift}).

Apakah Anda ada waktu untuk kami konfirmasi jadwal tahapan seleksi selanjutnya? Terima kasih.`,

    tes_iq:
`Halo *${nama}*,
Selamat! Berkas pendaftaran Anda di *LPK BALI COSTA* (${program}) telah kami verifikasi.

Silakan kerjakan *TES IQ & PSIKOTES SELEKSI ONLINE* terlebih dahulu melalui link berikut (menggunakan Nomor WA ini):
${window.location.origin}/psikotes.html

Setelah selesai mengerjakan tes online, kami jadwalkan *WAWANCARA AWAL* pada:
- Hari / Tanggal : [Isi Hari & Tanggal]
- Pukul : [Isi Jam, misal: 09.00 WITA]
- Lokasi : Kantor LPK BALI COSTA
- Pakaian : Kemeja rapi, celana kain/rok hitam, bersepatu.

Konfirmasi jika sudah mengerjakan tes online ya. Terima kasih!`,

    mcu:
`Halo *${nama}*,
Menindaklanjuti hasil seleksi Anda di *LPK BALI COSTA* (${program}), tahap selanjutnya adalah pelaksanaan *MEDICAL CHECK-UP (MCU)*.

Jadwal MCU:
- Hari / Tanggal : [Isi Hari & Tanggal]
- Pukul : [Isi Jam, misal: 08.00 WITA]
- Klinik / RS : [Isi Nama Klinik]

*Persiapan Wajib:*
1. Puasa makan 8–10 jam sebelum tes (hanya boleh minum air putih).
2. Istirahat cukup malam sebelumnya & hindari begadang.
3. Membawa KTP asli.

Mohon konfirmasi jika sudah siap sesuai jadwal tersebut. Terima kasih!`,

    lolos_kelas:
`Halo *${nama}*,
Selamat! Anda dinyatakan *LOLOS SELEKSI* di *LPK BALI COSTA* untuk program *${program}*.

Informasi Masuk Kelas Pertama:
- Shift Kelas : *${shift}*
- Tanggal Mulai : [Isi Tanggal Masuk]
- Perlengkapan : Buku catatan, alat tulis, dan pakaian rapi sopan.

Sampai jumpa di kelas dan semangat menuju Jepang! 🇯🇵`
  };

  return templates[templateKey] || templates.followup;
}

function formatWaLink(rawPhone, applicantOrName = '', templateKey = 'followup') {
  let digits = String(rawPhone || '').replace(/\D/g, '');
  if (digits.startsWith('0')) {
    digits = '62' + digits.slice(1);
  } else if (digits.startsWith('8')) {
    digits = '62' + digits;
  }
  if (!digits) return '#';

  const message = typeof applicantOrName === 'object' && applicantOrName !== null
    ? buildWaMessageByTemplate(applicantOrName, templateKey)
    : `Halo ${applicantOrName}, kami dari Admin LPK Bali Costa menindaklanjuti formulir pendaftaran online Anda.`;

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

function sendApplicantWaTemplate(applicantId, templateKey) {
  if (!templateKey) return;
  const a = adminPortalState.applicants.find(x => x.id === applicantId);
  if (!a) return;

  const url = formatWaLink(a.no_hp_wa, a, templateKey);
  if (url === '#') {
    showToast('Nomor WhatsApp pendaftar tidak valid.', 'error');
    return;
  }
  window.open(url, '_blank', 'noopener,noreferrer');
}

function openPsikotesResultModal(applicantId) {
  const a = adminPortalState.applicants.find(x => x.id === applicantId);
  if (!a) return;

  const detail = a.psikotes_detail;
  if (!detail) {
    showToast('Pendaftar ini belum mengerjakan tes psikotes online.', 'info');
    return;
  }

  const recBadge = detail.recommendation === 'Recommended'
    ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
    : detail.recommendation === 'Still Recommended'
      ? 'bg-amber-100 text-amber-900 border-amber-300'
      : 'bg-red-100 text-red-900 border-red-300';

  const interest = detail.interest_breakdown || {};
  const logs = Array.isArray(detail.answer_logs) ? detail.answer_logs : [];

  const modal = document.getElementById('modal-container');
  modal.classList.remove('hidden');
  modal.classList.add('flex');

  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl overflow-hidden my-auto">
      <div class="bg-slate-900 text-white px-6 py-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span class="text-[10px] font-bold uppercase tracking-wider text-amber-400">Laporan Hasil Psikotes &amp; IQ (Rahasia Admin)</span>
          <h3 class="text-base font-extrabold">${escapeHtml(a.nama_lengkap)} &bull; ${escapeHtml(a.bidang_tg || a.program_diminati || '-')}</h3>
        </div>
      <div class="flex items-center gap-2">
          <button type="button" onclick="resetApplicantPsikotes('${a.id}')" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold cursor-pointer" title="Reset hasil tes agar peserta bisa tes ulang">
            <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
            Izinkan Tes Ulang
          </button>
          <button type="button" onclick="printPsikotesReportA4('${a.id}')" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold cursor-pointer">
            <i data-lucide="printer" class="w-3.5 h-3.5"></i>
            Print Laporan A4
          </button>
          <button type="button" onclick="closeModal()" class="text-slate-400 hover:text-white p-1 cursor-pointer">
            <i data-lucide="x" class="w-5 h-5"></i>
          </button>
        </div>
      </div>

      <div class="p-6 space-y-5 max-h-[82vh] overflow-y-auto text-xs">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center">
            <p class="text-[11px] font-bold uppercase text-slate-500">Skor IQ (Skala IST)</p>
            <p class="text-3xl font-extrabold text-slate-900 mt-1">${escapeHtml(detail.iq_score)}</p>
            <p class="text-xs font-bold text-indigo-700 mt-0.5">${escapeHtml(detail.iq_category || '-')}</p>
          </div>

          <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center flex flex-col items-center justify-center">
            <p class="text-[11px] font-bold uppercase text-slate-500 mb-1.5">Rekomendasi Akhir</p>
            <span class="px-3.5 py-1.5 rounded-full border text-sm font-extrabold ${recBadge}">
              ${escapeHtml(detail.recommendation || '-')}
            </span>
          </div>

          <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <p class="text-[11px] font-bold uppercase text-slate-500">Info Pengerjaan</p>
            <p><span class="text-slate-500">Tanggal:</span> <strong>${escapeHtml(formatTanggalIndonesia(detail.tanggal_tes))}</strong></p>
            <p><span class="text-slate-500">Durasi:</span> <strong>${escapeHtml(detail.durasi_menit || '-')} Menit</strong></p>
            <p><span class="text-slate-500">Terjawab:</span> <strong>${escapeHtml(detail.total_dijawab || '-')} Soal</strong></p>
          </div>
        </div>

        <div class="rounded-xl border border-slate-200 overflow-hidden">
          <div class="bg-slate-800 text-white px-4 py-2.5 font-extrabold uppercase tracking-wider">
            Psikogram 4 Aspek Penilaian
          </div>
          <div class="divide-y divide-slate-200">
            <div class="px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p class="font-extrabold text-slate-900">A. INTELLECTUAL (Logika, Analogi &amp; Pemecahan Masalah)</p>
                <p class="text-slate-500">Jawaban benar: ${escapeHtml(detail.correct_a || '-')}</p>
              </div>
              <span class="px-3 py-1 rounded-lg bg-sky-100 text-sky-900 font-extrabold">${escapeHtml(detail.aspect_a || '-')}</span>
            </div>

            <div class="px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p class="font-extrabold text-slate-900">B. SPECIAL ABILITY (Ketelitian Visual, Kanji Kembar &amp; Daya Tangkap)</p>
                <p class="text-slate-500">Jawaban benar: ${escapeHtml(detail.correct_b || '-')}</p>
              </div>
              <span class="px-3 py-1 rounded-lg bg-indigo-100 text-indigo-900 font-extrabold">${escapeHtml(detail.aspect_b || '-')}</span>
            </div>

            <div class="px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p class="font-extrabold text-slate-900">C. PERSONALITY (Stabilitas Emosi, Ketekunan &amp; Etos Kerja Jepang)</p>
                <p class="text-slate-500">Skor sikap kerja: ${escapeHtml(detail.score_c || '-')}</p>
              </div>
              <span class="px-3 py-1 rounded-lg bg-amber-100 text-amber-900 font-extrabold">${escapeHtml(detail.aspect_c || '-')}</span>
            </div>

            <div class="px-4 py-3 space-y-2">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <p class="font-extrabold text-slate-900">D. JOB INTEREST (Pemetaan Minat Bidang Kerja Jepang)</p>
                <span class="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-900 font-extrabold">Dominan: ${escapeHtml(detail.top_interest || '-')}</span>
              </div>
              <div class="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
                <div class="p-2 rounded-lg bg-slate-50 border border-slate-200 text-center">
                  <div class="text-[10px] text-slate-500 font-bold">Outdoor (Pertanian)</div>
                  <div class="font-extrabold text-slate-900">${interest.Outdoor || 0} / 10</div>
                </div>
                <div class="p-2 rounded-lg bg-slate-50 border border-slate-200 text-center">
                  <div class="text-[10px] text-slate-500 font-bold">Medical (Caregiver)</div>
                  <div class="font-extrabold text-slate-900">${interest.Medical || 0} / 10</div>
                </div>
                <div class="p-2 rounded-lg bg-slate-50 border border-slate-200 text-center">
                  <div class="text-[10px] text-slate-500 font-bold">Mechanical</div>
                  <div class="font-extrabold text-slate-900">${interest.Mechanical || 0} / 10</div>
                </div>
                <div class="p-2 rounded-lg bg-slate-50 border border-slate-200 text-center">
                  <div class="text-[10px] text-slate-500 font-bold">Practical</div>
                  <div class="font-extrabold text-slate-900">${interest.Practical || 0} / 10</div>
                </div>
                <div class="p-2 rounded-lg bg-slate-50 border border-slate-200 text-center">
                  <div class="text-[10px] text-slate-500 font-bold">Social Service</div>
                  <div class="font-extrabold text-slate-900">${interest['Social Service'] || 0} / 10</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="p-4 rounded-xl bg-amber-50/60 border border-amber-200 space-y-1">
          <p class="font-extrabold text-slate-900 uppercase">Deskripsi Evaluasi Psikologis:</p>
          <p class="text-slate-800 leading-relaxed">${escapeHtml(detail.summary_text || '-')}</p>
        </div>

        ${logs.length > 0 ? `
          <details class="rounded-xl border border-slate-200 overflow-hidden">
            <summary class="px-4 py-3 bg-slate-100 font-extrabold text-slate-800 cursor-pointer select-none">
              Lihat Rincian Jawaban Per Nomor Soal (${logs.length} Soal)
            </summary>
            <div class="max-h-72 overflow-y-auto">
              <table class="w-full text-left border-collapse text-[11px]">
                <thead class="bg-slate-800 text-white sticky top-0">
                  <tr>
                    <th class="px-2.5 py-2">No</th>
                    <th class="px-2.5 py-2">Aspek</th>
                    <th class="px-2.5 py-2">Pertanyaan</th>
                    <th class="px-2.5 py-2">Jawaban Peserta</th>
                    <th class="px-2.5 py-2">Kunci / Skor</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-200">
                  ${logs.map(item => `
                    <tr class="${item.is_correct === false ? 'bg-red-50/70' : ''}">
                      <td class="px-2.5 py-1.5 font-bold">${item.no}</td>
                      <td class="px-2.5 py-1.5 font-bold">${escapeHtml(item.part)}</td>
                      <td class="px-2.5 py-1.5 max-w-xs truncate" title="${escapeHtml(item.question)}">${escapeHtml(item.question)}</td>
                      <td class="px-2.5 py-1.5 font-semibold">${escapeHtml(item.chosen_answer)}</td>
                      <td class="px-2.5 py-1.5 font-bold ${item.is_correct === true ? 'text-emerald-700' : item.is_correct === false ? 'text-red-700' : 'text-slate-700'}">
                        ${escapeHtml(item.correct_answer)}
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </details>
        ` : ''}
      </div>
    </div>
  `;
  refreshIconsSafe();
}

function printPsikotesReportA4(applicantId) {
  const a = adminPortalState.applicants.find(x => x.id === applicantId);
  const d = a?.psikotes_detail;
  if (!a || !d) return;

  const usia = extractApplicantAge(a.tempat_tgl_lahir);
  const interest = d.interest_breakdown || {};
  const win = window.open('', '_blank', 'width=900,height=1150');
  if (!win) {
    showToast('Pop-up diblokir browser. Izinkan pop-up untuk mencetak laporan.', 'error');
    return;
  }

  win.document.write(`
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8" />
      <title>Hasil Psikotes - ${escapeHtml(a.nama_lengkap)}</title>
      <style>
        @page { size: A4 portrait; margin: 12mm 14mm; }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: Arial, Helvetica, sans-serif; font-size: 9.5pt; line-height: 1.35; color: #111; }
        .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #111; padding-bottom: 8px; margin-bottom: 10px; }
        .header-left { display: flex; align-items: center; gap: 10px; }
        .header-left img { width: 44px; height: 44px; object-fit: contain; }
        .title { font-size: 13pt; font-weight: bold; }
        .confidential { border: 1.5px solid #b91c1c; color: #b91c1c; font-weight: bold; padding: 3px 8px; font-size: 8.5pt; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
        td, th { border: 1px solid #555; padding: 5px 7px; text-align: left; vertical-align: top; }
        th { background: #f1f5f9; font-weight: bold; }
        .sec { font-weight: bold; text-transform: uppercase; background: #e2e8f0; padding: 4px 7px; border: 1px solid #555; border-bottom: none; font-size: 9pt; }
        .rec-box { border: 2px solid #111; padding: 8px 12px; font-size: 10.5pt; font-weight: bold; margin-top: 8px; display: flex; justify-content: space-between; }
        @media print { .no-print { display: none !important; } }
      </style>
    </head>
    <body>
      <div class="no-print" style="padding:8px; background:#f3f4f6; text-align:right; margin-bottom:10px;">
        <button onclick="window.print()" style="padding:6px 14px; font-weight:bold; cursor:pointer;">Cetak Laporan A4</button>
      </div>
      <div class="header">
        <div class="header-left">
          <img src="${LOGO_URL}" alt="Logo" />
          <div>
            <div class="title">LAPORAN HASIL TES IQ &amp; PSIKOTES SELEKSI</div>
            <div style="font-size:8.5pt; color:#444;">LPK BALI COSTA &bull; Screening Kandidat Tokutei Ginou / CPMI</div>
          </div>
        </div>
        <div class="confidential">RAHASIA / CONFIDENTIAL</div>
      </div>

      <table>
        <tr>
          <td style="width:20%;"><strong>Nama Peserta</strong></td>
          <td style="width:30%;">${escapeHtml(a.nama_lengkap)}</td>
          <td style="width:20%;"><strong>Tanggal Tes</strong></td>
          <td style="width:30%;">${escapeHtml(formatTanggalIndonesia(d.tanggal_tes))}</td>
        </tr>
        <tr>
          <td><strong>Usia / Gender</strong></td>
          <td>${escapeHtml(usia)} / ${escapeHtml(a.jenis_kelamin || '-')}</td>
          <td><strong>Pendidikan</strong></td>
          <td>${escapeHtml(a.pendidikan_terakhir || '-')}</td>
        </tr>
        <tr>
          <td><strong>Program / Bidang</strong></td>
          <td>${escapeHtml(a.bidang_tg || a.program_diminati || '-')}</td>
          <td><strong>Durasi / Terjawab</strong></td>
          <td>${escapeHtml(d.durasi_menit || '-')} Menit (${escapeHtml(d.total_dijawab || '-')})</td>
        </tr>
      </table>

      <div class="sec">Psikogram 4 Aspek Penilaian</div>
      <table>
        <tr>
          <th style="width:35%;">Aspek Psikologis</th>
          <th style="width:40%;">Keterangan</th>
          <th style="width:25%;">Skor / Tingkat</th>
        </tr>
        <tr>
          <td><strong>A. Intellectual</strong></td>
          <td>Daya pikir logis, analogi verbal, dan pemecahan masalah (${escapeHtml(d.correct_a || '-')})</td>
          <td><strong>${escapeHtml(d.aspect_a || '-')}</strong></td>
        </tr>
        <tr>
          <td><strong>B. Special Ability</strong></td>
          <td>Ketelitian visual, pembedaan huruf Kanji/Katakana, dan kecepatan kerja (${escapeHtml(d.correct_b || '-')})</td>
          <td><strong>${escapeHtml(d.aspect_b || '-')}</strong></td>
        </tr>
        <tr>
          <td><strong>C. Personality</strong></td>
          <td>Stabilitas emosi, ketekunan, tanggung jawab, dan etos kerja Jepang (${escapeHtml(d.score_c || '-')})</td>
          <td><strong>${escapeHtml(d.aspect_c || '-')}</strong></td>
        </tr>
        <tr>
          <td><strong>D. Job Interest</strong></td>
          <td>Outdoor: ${interest.Outdoor || 0}/10, Medical: ${interest.Medical || 0}/10, Mechanical: ${interest.Mechanical || 0}/10, Practical: ${interest.Practical || 0}/10, Social: ${interest['Social Service'] || 0}/10</td>
          <td><strong>Dominan: ${escapeHtml(d.top_interest || '-')}</strong></td>
        </tr>
      </table>

      <div class="sec">Deskripsi Evaluasi</div>
      <div style="border:1px solid #555; padding:8px; margin-bottom:10px; text-align:justify;">
        ${escapeHtml(d.summary_text || '-')}
      </div>

      <div class="rec-box">
        <span>SKOR IQ (SKALA IST): ${escapeHtml(d.iq_score)} &mdash; ${escapeHtml(d.iq_category || '')}</span>
        <span>REKOMENDASI: ${escapeHtml(d.recommendation || '-').toUpperCase()}</span>
      </div>

      <div style="margin-top:24px; text-align:right; font-size:9pt;">
        <div>Denpasar, ${escapeHtml(formatTanggalIndonesia(d.tanggal_tes))}</div>
        <div style="margin-bottom:44px;">Tim Seleksi &amp; Administrasi LPK BALI COSTA</div>
        <div>( .................................................... )</div>
      </div>
    </body>
    </html>
  `);
  win.document.close();
}

// Quick-Update Nilai Tes IQ & Status MCU langsung ke Supabase
async function quickUpdateApplicantSelection(applicantId, field, rawValue, rerenderAfter = false) {
  const value = String(rawValue ?? '').trim();
  const target = adminPortalState.applicants.find(x => x.id === applicantId);
  if (!target) return;

  if ((target[field] || '') === value) return;

  const prevValue = target[field] || '';
  target[field] = value;

  const { error } = await sbClient
    .from('pendaftar')
    .update({ [field]: value })
    .eq('id', applicantId);

  if (error) {
    target[field] = prevValue;
    showToast('Gagal menyimpan penilaian: ' + error.message, 'error');
    if (rerenderAfter) renderAdminPortal();
    return;
  }

  const label = field === 'hasil_tes_iq' ? 'Hasil Tes IQ' : 'Status MCU';
  showToast(`${label} ${target.nama_lengkap} tersimpan (${value || 'Kosong'}).`, 'success');
  if (rerenderAfter) renderAdminPortal();
}

async function resetApplicantPsikotes(applicantId) {
  const a = adminPortalState.applicants.find(x => x.id === applicantId);
  if (!a) return;

  const yakin = confirm(
    `Izinkan "${a.nama_lengkap}" (${a.no_hp_wa}) untuk mengikuti Tes IQ & Psikotes ulang?\n\n` +
    `Hasil tes sebelumnya (${a.hasil_tes_iq || 'Belum ada'}) akan di-reset agar nomor HP ini bisa masuk ke halaman tes lagi.`
  );
  if (!yakin) return;

  try {
    const { error } = await sbClient
      .from('pendaftar')
      .update({
        psikotes_detail: null,
        hasil_tes_iq: ''
      })
      .eq('id', applicantId);

    if (error) throw new Error(error.message);

    await fetchApplicants();
    closeModal();
    renderAdminPortal();
    showToast(`Akses tes ulang untuk ${a.nama_lengkap} berhasil dibuka!`, 'success');
  } catch (err) {
    showToast('Gagal mereset tes psikotes: ' + err.message, 'error');
  }
}
// Hitung usia dari string tempat_tgl_lahir
function extractApplicantAge(ttlStr) {
  if (!ttlStr) return '-';
  const str = String(ttlStr).trim();
  const bulanMap = {
    januari: 0, jan: 0, februari: 1, feb: 1, maret: 2, mar: 2,
    april: 3, apr: 3, mei: 4, juni: 5, jun: 5, juli: 6, jul: 6,
    agustus: 7, agu: 7, agt: 7, september: 8, sep: 8, oktober: 9, okt: 9,
    november: 10, nov: 10, desember: 11, des: 11
  };

  let dob = null;
  const isoMatch = /(\d{4})[-/](\d{1,2})[-/](\d{1,2})/.exec(str);
  const dmyMatch = /(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/.exec(str);
  const textMonthMatch = /(\d{1,2})\s+([a-zA-Z]+)\s+(\d{4})/.exec(str);

  if (isoMatch) {
    dob = new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
  } else if (dmyMatch) {
    dob = new Date(Number(dmyMatch[3]), Number(dmyMatch[2]) - 1, Number(dmyMatch[1]));
  } else if (textMonthMatch) {
    const mIdx = bulanMap[textMonthMatch[2].toLowerCase()];
    if (mIdx !== undefined) {
      dob = new Date(Number(textMonthMatch[3]), mIdx, Number(textMonthMatch[1]));
    }
  }

  if (!dob || Number.isNaN(dob.getTime())) return '-';
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
  return age >= 0 && age < 100 ? `${age} Th` : '-';
}

function getFilteredApplicants() {
  const q = adminPortalState.applicantSearch.toLowerCase();
  return adminPortalState.applicants.filter(a => {
    const matchStatus = adminPortalState.applicantStatusFilter === 'Semua' || a.status_pendaftaran === adminPortalState.applicantStatusFilter;
    const matchBidang = adminPortalState.applicantBidangFilter === 'Semua' || (a.bidang_tg || '') === adminPortalState.applicantBidangFilter;
    const matchShift = adminPortalState.applicantShiftFilter === 'Semua' || (a.shift_kelas || '') === adminPortalState.applicantShiftFilter;
    const matchProgram = adminPortalState.applicantProgramFilter === 'Semua' || (a.program_diminati || '') === adminPortalState.applicantProgramFilter;
    const matchGender = adminPortalState.applicantGenderFilter === 'Semua' || (a.jenis_kelamin || '') === adminPortalState.applicantGenderFilter;

    const matchQuery = !q ||
      (a.nama_lengkap || '').toLowerCase().includes(q) ||
      (a.no_hp_wa || '').toLowerCase().includes(q) ||
      (a.bidang_tg || '').toLowerCase().includes(q) ||
      (a.pendidikan_terakhir || '').toLowerCase().includes(q) ||
      (a.alamat_saat_ini || '').toLowerCase().includes(q);

    return matchStatus && matchBidang && matchShift && matchProgram && matchGender && matchQuery;
  });
}

function exportApplicantsToCsv() {
  const rows = getFilteredApplicants();
  if (!rows.length) {
    showToast('Tidak ada data pendaftar untuk di-export.', 'error');
    return;
  }

  const headers = [
    'No',
    'Nama',
    'Usia',
    'Pendidikan Terakhir',
    'Shift Kelas',
    'Bidang Diminati',
    'Status TES IQ',
    'MCU',
    'Status Pendaftaran',
    'No HP / WA'
  ];

  const csvLines = [headers.join(',')];
  rows.forEach((a, idx) => {
    const pendidikan = [a.pendidikan_terakhir, a.jurusan].filter(Boolean).join(' - ') || '-';
    const bidang = a.bidang_tg || a.program_diminati || '-';
    const cols = [
      idx + 1,
      a.nama_lengkap || '-',
      extractApplicantAge(a.tempat_tgl_lahir),
      pendidikan,
      a.shift_kelas || '-',
      bidang,
      a.hasil_tes_iq || '-',
      a.status_mcu || '-',
      a.status_pendaftaran || 'Baru',
      a.no_hp_wa || '-'
    ].map(v => `"${String(v ?? '').replace(/"/g, '""')}"`);
    csvLines.push(cols.join(','));
  });

  const blob = new Blob(['\uFEFF' + csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Data_Pendaftar_LPK_Bali_Costa_${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
  showToast('File Excel (.CSV) pendaftar berhasil diunduh.', 'success');
}

function printApplicantFormA4(applicantId) {
  const a = adminPortalState.applicants.find(x => x.id === applicantId);
  if (!a) return;

  const usia = extractApplicantAge(a.tempat_tgl_lahir);
  const tbBb = (a.tinggi_badan || a.berat_badan)
    ? `${a.tinggi_badan || '-'} cm / ${a.berat_badan || '-'} kg`
    : '-';
  const kegiatan = a.detail_kegiatan
    ? `${a.status_kegiatan || '-'} (${a.detail_kegiatan})`
    : (a.status_kegiatan || '-');
  const pengalaman = a.detail_pengalaman_jepang
    ? `${a.pengalaman_jepang || '-'} (${a.detail_pengalaman_jepang})`
    : (a.pengalaman_jepang || '-');

  const printWin = window.open('', '_blank', 'width=900,height=1150');
  if (!printWin) {
    showToast('Pop-up diblokir browser. Izinkan pop-up untuk mencetak form A4.', 'error');
    return;
  }

  printWin.document.write(`
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8" />
      <title>Form Pendaftaran - ${escapeHtml(a.nama_lengkap)}</title>
      <style>
        @page { size: A4 portrait; margin: 10mm 12mm; }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
          font-family: Arial, Helvetica, sans-serif;
          font-size: 9.5pt;
          line-height: 1.3;
          color: #111;
          background: #fff;
        }
        .header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1.8px solid #111;
          padding-bottom: 6px;
          margin-bottom: 8px;
        }
        .header-left { display: flex; align-items: center; gap: 10px; }
        .header-left img { width: 42px; height: 42px; object-fit: contain; }
        .title { font-size: 13pt; font-weight: bold; letter-spacing: 0.3px; }
        .subtitle { font-size: 8.5pt; color: #333; }
        .meta-box {
          text-align: right;
          font-size: 8pt;
          border: 1px solid #444;
          padding: 4px 7px;
        }
        .top-grid {
          display: flex;
          gap: 10px;
          margin-bottom: 7px;
        }
        .photo-box {
          width: 82px;
          height: 104px;
          border: 1px solid #333;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 7.5pt;
          color: #555;
          flex-shrink: 0;
          overflow: hidden;
        }
        .photo-box img { width: 100%; height: 100%; object-fit: cover; }
        .section-title {
          font-size: 9pt;
          font-weight: bold;
          text-transform: uppercase;
          border-top: 1.2px solid #111;
          border-bottom: 1px solid #111;
          padding: 2.5px 4px;
          margin-top: 6px;
          margin-bottom: 4px;
          background: #f5f5f5;
        }
        table { width: 100%; border-collapse: collapse; margin-bottom: 4px; }
        td, th {
          border: 1px solid #666;
          padding: 3.5px 6px;
          vertical-align: top;
          text-align: left;
        }
        .lbl { width: 22%; font-weight: bold; color: #222; }
        .val { width: 28%; }
        .admin-notes td { height: 22px; }
        .sign-grid {
          display: flex;
          justify-content: space-between;
          margin-top: 10px;
          font-size: 8.5pt;
          text-align: center;
        }
        .sign-box { width: 30%; }
        .sign-space { height: 42px; }
        @media print {
          .no-print { display: none !important; }
        }
      </style>
    </head>
    <body>
      <div class="no-print" style="padding:8px; background:#f3f4f6; border-bottom:1px solid #ccc; text-align:right; margin-bottom:8px;">
        <button onclick="window.print()" style="padding:6px 14px; font-weight:bold; cursor:pointer;">Cetak Sekarang (A4)</button>
      </div>

      <div class="header">
        <div class="header-left">
          <img src="${LOGO_URL}" alt="Logo" />
          <div>
            <div class="title">FORMULIR PENDAFTARAN SISWA</div>
            <div class="subtitle">LPK BALI COSTA &bull; Arsip Administrasi (1 Lembar A4)</div>
          </div>
        </div>
        <div class="meta-box">
          <div><strong>Tgl Masuk:</strong> ${escapeHtml(formatTanggalIndonesia(a.created_at))}</div>
          <div><strong>Status:</strong> ${escapeHtml(a.status_pendaftaran || 'Baru')}</div>
        </div>
      </div>

      <div class="section-title">1. Biodata Diri &amp; Fisik Dasar</div>
      <div class="top-grid">
        <div class="photo-box">
          ${a.foto_wajah_url ? `<img src="${escapeHtml(a.foto_wajah_url)}" alt="Foto" />` : '<span>Foto 3x4</span>'}
        </div>
        <table style="margin-bottom:0;">
          <tr>
            <td class="lbl">Nama Lengkap</td>
            <td class="val"><strong>${escapeHtml(a.nama_lengkap)}</strong></td>
            <td class="lbl">Jenis Kelamin</td>
            <td class="val">${escapeHtml(a.jenis_kelamin || '-')}</td>
          </tr>
          <tr>
            <td class="lbl">Tempat, Tgl Lahir</td>
            <td class="val">${escapeHtml(a.tempat_tgl_lahir || '-')} (${usia})</td>
            <td class="lbl">Status Nikah</td>
            <td class="val">${escapeHtml(a.status_pernikahan || '-')}</td>
          </tr>
          <tr>
            <td class="lbl">No. HP / WA</td>
            <td class="val">${escapeHtml(a.no_hp_wa || '-')}</td>
            <td class="lbl">TB / BB</td>
            <td class="val">${escapeHtml(tbBb)}</td>
          </tr>
          <tr>
            <td class="lbl">Email</td>
            <td class="val">${escapeHtml(a.email || '-')}</td>
            <td class="lbl">Tato / Tindik</td>
            <td class="val">${escapeHtml(a.punya_tato || 'Tidak')}</td>
          </tr>
          <tr>
            <td class="lbl">Kegiatan Saat Ini</td>
            <td colspan="3">${escapeHtml(kegiatan)}</td>
          </tr>
          <tr>
            <td class="lbl">Alamat Lengkap</td>
            <td colspan="3">${escapeHtml(a.alamat_saat_ini || '-')}</td>
          </tr>
        </table>
      </div>

      <div class="section-title">2. Riwayat Pendidikan</div>
      <table>
        <tr>
          <td class="lbl">Pendidikan Terakhir</td>
          <td class="val">${escapeHtml(a.pendidikan_terakhir || '-')}</td>
          <td class="lbl">Nama Sekolah</td>
          <td class="val">${escapeHtml(a.nama_sekolah || '-')}</td>
        </tr>
        <tr>
          <td class="lbl">Jurusan</td>
          <td class="val">${escapeHtml(a.jurusan || '-')}</td>
          <td class="lbl">Tahun Kelulusan</td>
          <td class="val">${escapeHtml(a.tahun_kelulusan || '-')}</td>
        </tr>
      </table>

      <div class="section-title">3. Kontak Keluarga / Wali</div>
      <table>
        <tr>
          <th style="width:14%;">Kontak</th>
          <th style="width:24%;">Nama Lengkap</th>
          <th style="width:12%;">Hubungan</th>
          <th style="width:16%;">Pekerjaan</th>
          <th style="width:14%;">No. HP</th>
          <th style="width:20%;">Alamat</th>
        </tr>
        <tr>
          <td><strong>Keluarga 1</strong></td>
          <td>${escapeHtml(a.keluarga1_nama || '-')}</td>
          <td>${escapeHtml(a.keluarga1_hubungan || '-')}</td>
          <td>${escapeHtml(a.keluarga1_pekerjaan || '-')}</td>
          <td>${escapeHtml(a.keluarga1_no_hp || '-')}</td>
          <td>${escapeHtml(a.keluarga1_alamat || '-')}</td>
        </tr>
        <tr>
          <td><strong>Keluarga 2</strong></td>
          <td>${escapeHtml(a.keluarga2_nama || '-')}</td>
          <td>${escapeHtml(a.keluarga2_hubungan || '-')}</td>
          <td>${escapeHtml(a.keluarga2_pekerjaan || '-')}</td>
          <td>${escapeHtml(a.keluarga2_no_hp || '-')}</td>
          <td>${escapeHtml(a.keluarga2_alamat || '-')}</td>
        </tr>
      </table>

      <div class="section-title">4. Rencana Program Yang Diminati</div>
      <table>
        <tr>
          <td class="lbl">Program Diminati</td>
          <td class="val"><strong>${escapeHtml(a.program_diminati || '-')}</strong></td>
          <td class="lbl">Shift Kelas</td>
          <td class="val"><strong>${escapeHtml(a.shift_kelas || '-')}</strong></td>
        </tr>
        <tr>
          <td class="lbl">Bidang TG / SSW</td>
          <td class="val">${escapeHtml(a.bidang_tg || '-')}</td>
          <td class="lbl">Bulan Bergabung</td>
          <td class="val">${escapeHtml(a.bulan_bergabung || '-')}</td>
        </tr>
        <tr>
          <td class="lbl">Pengalaman Jepang</td>
          <td colspan="3">${escapeHtml(pengalaman)}</td>
        </tr>
        <tr>
          <td class="lbl">Alasan Bergabung</td>
          <td colspan="3">${escapeHtml(a.alasan_bergabung || '-')}</td>
        </tr>
      </table>

      <div class="section-title">5. Verifikasi &amp; Seleksi Internal Admin</div>
      <table class="admin-notes">
        <tr>
          <td class="lbl">Hasil TES IQ</td>
          <td class="val"><strong>${escapeHtml(a.hasil_tes_iq || '')}</strong></td>
          <td class="lbl">Hasil MCU</td>
          <td class="val"><strong>${escapeHtml(a.status_mcu || '')}</strong></td>
        </tr>
        <tr>
          <td class="lbl">Catatan Wawancara</td>
          <td colspan="3"></td>
        </tr>
      </table>

      <div class="sign-grid">
        <div class="sign-box">
          <div>Calon Siswa,</div>
          <div class="sign-space"></div>
          <div>( ${escapeHtml(a.nama_lengkap)} )</div>
        </div>
        <div class="sign-box">
          <div>Orang Tua / Wali,</div>
          <div class="sign-space"></div>
          <div>( ........................................ )</div>
        </div>
        <div class="sign-box">
          <div>Admin / Verifikator LPK,</div>
          <div class="sign-space"></div>
          <div>( ........................................ )</div>
        </div>
      </div>

      <script>
        window.onload = function() {
          setTimeout(function() { window.print(); }, 250);
        };
      <\/script>
    </body>
    </html>
  `);
  printWin.document.close();
}

function renderApplicantsPage() {
  const filtered = getFilteredApplicants();
  const selected = adminPortalState.selectedApplicantId
    ? adminPortalState.applicants.find(a => a.id === adminPortalState.selectedApplicantId)
    : null;

  return `
    <header class="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-xl bg-white p-1 flex items-center justify-center shrink-0">
            <img src="${LOGO_URL}" alt="Logo LPK Bali Costa" class="w-full h-full object-contain" />
          </div>
          <div>
            <h1 class="text-base sm:text-lg font-bold tracking-tight">PENDAFTAR SISWA BARU - LPK BALI COSTA</h1>
            <p class="text-xs text-slate-300">Kelola Data Pendaftar, Quick-Input Tes IQ/MCU, Export Excel &amp; Print A4</p>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" onclick="setAdminView('menu')" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold border border-slate-700 cursor-pointer">
            <i data-lucide="layout-grid" class="w-3.5 h-3.5"></i>
            Menu
          </button>
          <button type="button" onclick="setAdminView('billing')" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 cursor-pointer">
            <i data-lucide="wallet" class="w-3.5 h-3.5 text-emerald-400"></i>
            Penagihan
          </button>
          <button type="button" onclick="portalLogout()" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 cursor-pointer">
            <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
            Keluar
          </button>
        </div>
      </div>
    </header>

    <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6">
      ${selected ? renderApplicantDetail(selected) : renderApplicantExcelTableView(filtered)}
    </main>
  `;
}

function renderApplicantExcelTableView(filtered) {
  const baruCount = adminPortalState.applicants.filter(a => a.status_pendaftaran === 'Baru').length;

  return `
    <div class="space-y-4">
      <div class="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-sm sm:text-base font-extrabold text-slate-900">
              Daftar Pendaftar Siswa Baru (${filtered.length} dari ${adminPortalState.applicants.length} Data)
            </h2>
            <p class="text-xs text-slate-500">
              Status Baru: <strong class="text-sky-700">${baruCount} Pendaftar</strong> &bull; Kolom <strong>Tes IQ</strong> &amp; <strong>MCU</strong> bisa langsung diisi di tabel dan otomatis tersimpan.
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button type="button" onclick="refreshApplicantsView()" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer">
              <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
              Refresh
            </button>
            <button type="button" onclick="exportApplicantsToCsv()" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-xs cursor-pointer">
              <i data-lucide="file-spreadsheet" class="w-3.5 h-3.5"></i>
              Export Excel (.CSV)
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 pt-1">
          <input type="text" id="app-search-input" value="${escapeHtml(adminPortalState.applicantSearch)}" oninput="handleApplicantSearch(this.value)" placeholder="Cari nama, WA, sekolah..." class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white" />

          <select onchange="handleApplicantFilter('bidang', this.value)" class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700">
            <option value="Semua" ${adminPortalState.applicantBidangFilter === 'Semua' ? 'selected' : ''}>Semua Bidang</option>
            <option value="Perawat Lansia / Caregiver" ${adminPortalState.applicantBidangFilter === 'Perawat Lansia / Caregiver' ? 'selected' : ''}>Perawat Lansia / Caregiver</option>
            <option value="Pertanian / Agriculture" ${adminPortalState.applicantBidangFilter === 'Pertanian / Agriculture' ? 'selected' : ''}>Pertanian / Agriculture</option>
            <option value="" ${adminPortalState.applicantBidangFilter === '' ? 'selected' : ''}>Tanpa Bidang / Kursus</option>
          </select>

          <select onchange="handleApplicantFilter('shift', this.value)" class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700">
            <option value="Semua" ${adminPortalState.applicantShiftFilter === 'Semua' ? 'selected' : ''}>Semua Shift Kelas</option>
            <option value="Pagi" ${adminPortalState.applicantShiftFilter === 'Pagi' ? 'selected' : ''}>Shift Pagi</option>
            <option value="Siang" ${adminPortalState.applicantShiftFilter === 'Siang' ? 'selected' : ''}>Shift Siang</option>
            <option value="Malam" ${adminPortalState.applicantShiftFilter === 'Malam' ? 'selected' : ''}>Shift Malam</option>
          </select>

          <select onchange="handleApplicantFilter('program', this.value)" class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700">
            <option value="Semua" ${adminPortalState.applicantProgramFilter === 'Semua' ? 'selected' : ''}>Semua Program</option>
            <option value="Bekerja Ke Jepang (TG/SSW)" ${adminPortalState.applicantProgramFilter === 'Bekerja Ke Jepang (TG/SSW)' ? 'selected' : ''}>Bekerja Ke Jepang (TG/SSW)</option>
            <option value="Kursus" ${adminPortalState.applicantProgramFilter === 'Kursus' ? 'selected' : ''}>Kursus</option>
          </select>

          <select onchange="handleApplicantFilter('gender', this.value)" class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700">
            <option value="Semua" ${adminPortalState.applicantGenderFilter === 'Semua' ? 'selected' : ''}>Semua Gender</option>
            <option value="Pria" ${adminPortalState.applicantGenderFilter === 'Pria' ? 'selected' : ''}>Pria</option>
            <option value="Wanita" ${adminPortalState.applicantGenderFilter === 'Wanita' ? 'selected' : ''}>Wanita</option>
          </select>

          <select onchange="handleApplicantFilter('status', this.value)" class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700">
            <option value="Semua" ${adminPortalState.applicantStatusFilter === 'Semua' ? 'selected' : ''}>Semua Status (${adminPortalState.applicants.length})</option>
            <option value="Baru" ${adminPortalState.applicantStatusFilter === 'Baru' ? 'selected' : ''}>Baru</option>
            <option value="Dihubungi" ${adminPortalState.applicantStatusFilter === 'Dihubungi' ? 'selected' : ''}>Dihubungi</option>
            <option value="Lolos" ${adminPortalState.applicantStatusFilter === 'Lolos' ? 'selected' : ''}>Lolos</option>
            <option value="Batal" ${adminPortalState.applicantStatusFilter === 'Batal' ? 'selected' : ''}>Batal</option>
          </select>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-slate-300 shadow-sm overflow-hidden">
        <div class="overflow-x-auto max-h-[68vh]">
          <table class="w-full border-collapse text-left text-xs whitespace-nowrap">
            <thead class="bg-slate-800 text-white sticky top-0 z-10 select-none">
              <tr>
                <th class="border border-slate-700 px-2.5 py-2.5 text-center font-bold w-10">No</th>
                <th class="border border-slate-700 px-2.5 py-2.5 text-center font-bold w-12">Foto</th>
                <th class="border border-slate-700 px-3 py-2.5 font-bold">Nama Lengkap</th>
                <th class="border border-slate-700 px-2.5 py-2.5 text-center font-bold">L/P</th>
                <th class="border border-slate-700 px-2.5 py-2.5 text-center font-bold">Usia</th>
                <th class="border border-slate-700 px-3 py-2.5 font-bold">Pendidikan Terakhir</th>
                <th class="border border-slate-700 px-2.5 py-2.5 text-center font-bold">Shift</th>
                <th class="border border-slate-700 px-3 py-2.5 font-bold">Bidang Diminati</th>
                <th class="border border-slate-700 px-2.5 py-2.5 text-center font-bold bg-slate-900">Tes IQ</th>
                <th class="border border-slate-700 px-2.5 py-2.5 text-center font-bold bg-slate-900">MCU</th>
                <th class="border border-slate-700 px-2.5 py-2.5 text-center font-bold">Status</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200">
              ${filtered.length === 0 ? `
                <tr>
                  <td colspan="11" class="px-4 py-12 text-center text-slate-500">
                    Belum ada data pendaftar yang sesuai dengan filter.
                  </td>
                </tr>
              ` : filtered.map((a, idx) => {
                const usia = extractApplicantAge(a.tempat_tgl_lahir);
                const badgeStyle = a.status_pendaftaran === 'Lolos'
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                  : a.status_pendaftaran === 'Dihubungi'
                    ? 'bg-amber-100 text-amber-800 border-amber-200'
                    : a.status_pendaftaran === 'Batal'
                      ? 'bg-red-100 text-red-800 border-red-200'
                      : 'bg-sky-100 text-sky-800 border-sky-200';

                const mcuVal = a.status_mcu || '';
                const mcuStyle = mcuVal === 'Fit / Lolos'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : mcuVal === 'Unfit / Gugur'
                    ? 'bg-red-50 border-red-300 text-red-800'
                    : mcuVal === 'Pending / Ulang'
                      ? 'bg-amber-50 border-amber-300 text-amber-800'
                      : 'bg-white border-slate-300 text-slate-700';

                return `
                  <tr onclick="selectApplicant('${a.id}')" class="${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'} hover:bg-amber-50/80 transition-colors cursor-pointer">
                    <td class="border border-slate-200 px-2.5 py-2 text-center font-semibold text-slate-500">${idx + 1}</td>
                    <td class="border border-slate-200 px-2 py-1.5 text-center">
                      ${a.foto_wajah_url ? `
                        <img src="${escapeHtml(a.foto_wajah_url)}" alt="" class="w-8 h-9 rounded-md object-cover mx-auto border border-slate-300" />
                      ` : `
                        <div class="w-8 h-9 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto text-slate-400">
                          <i data-lucide="user" class="w-3.5 h-3.5"></i>
                        </div>
                      `}
                    </td>
                    <td class="border border-slate-200 px-3 py-2 font-bold text-slate-900">
                      <div>${escapeHtml(a.nama_lengkap)}</div>
                      <div class="text-[11px] font-normal text-slate-500">${escapeHtml(a.no_hp_wa || '-')}</div>
                    </td>
                    <td class="border border-slate-200 px-2.5 py-2 text-center font-semibold">${a.jenis_kelamin === 'Wanita' ? 'P' : 'L'}</td>
                    <td class="border border-slate-200 px-2.5 py-2 text-center font-bold text-slate-800">${usia}</td>
                    <td class="border border-slate-200 px-3 py-2 text-slate-700">${escapeHtml(a.pendidikan_terakhir || '-')}${a.jurusan ? ` (${escapeHtml(a.jurusan)})` : ''}</td>
                    <td class="border border-slate-200 px-2.5 py-2 text-center font-bold text-indigo-800">${escapeHtml(a.shift_kelas || '-')}</td>
                    <td class="border border-slate-200 px-3 py-2 font-semibold text-slate-800">${escapeHtml(a.bidang_tg || a.program_diminati || '-')}</td>

                    <td onclick="event.stopPropagation()" class="border border-slate-200 px-2 py-1.5 text-center bg-slate-50/50">
                      <div class="inline-flex items-center gap-1.5">
                        <input
                          type="text"
                          value="${escapeHtml(a.hasil_tes_iq || '')}"
                          placeholder="Skor / Ket..."
                          onblur="quickUpdateApplicantSelection('${a.id}', 'hasil_tes_iq', this.value, false)"
                          onkeydown="if(event.key==='Enter'){ this.blur(); }"
                          class="w-28 px-2 py-1 text-center text-xs font-bold bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                        />
                        ${a.psikotes_detail ? `
                          <button type="button" onclick="openPsikotesResultModal('${a.id}')" class="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold shadow-xs cursor-pointer" title="Lihat Laporan Lengkap Psikotes">
                            Lihat Hasil
                          </button>
                        ` : ''}
                      </div>
                    </td>

                    <td onclick="event.stopPropagation()" class="border border-slate-200 px-2 py-1.5 text-center bg-slate-50/50">
                      <select
                        onchange="quickUpdateApplicantSelection('${a.id}', 'status_mcu', this.value, true)"
                        class="px-2 py-1 text-xs font-bold border rounded-lg cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-500 ${mcuStyle}"
                      >
                        <option value="" ${mcuVal === '' ? 'selected' : ''}>- Belum -</option>
                        <option value="Fit / Lolos" ${mcuVal === 'Fit / Lolos' ? 'selected' : ''}>Fit / Lolos</option>
                        <option value="Pending / Ulang" ${mcuVal === 'Pending / Ulang' ? 'selected' : ''}>Pending / Ulang</option>
                        <option value="Unfit / Gugur" ${mcuVal === 'Unfit / Gugur' ? 'selected' : ''}>Unfit / Gugur</option>
                      </select>
                    </td>

                    <td class="border border-slate-200 px-2.5 py-2 text-center">
                      <span class="px-2 py-0.5 rounded-full border text-[11px] font-bold ${badgeStyle}">
                        ${escapeHtml(a.status_pendaftaran || 'Baru')}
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

function backToApplicantsList() {
  adminPortalState.selectedApplicantId = null;
  renderAdminPortal();
}

function renderCategoryCard({ badgeNum, title, accentClass, badgeClass, rows, extraHtml = '' }) {
  return `
    <section class="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
      <div class="px-4 py-3 border-b border-slate-200 flex items-center justify-between ${accentClass}">
        <div class="flex items-center gap-2.5">
          <span class="w-6 h-6 rounded-lg font-extrabold text-xs flex items-center justify-center ${badgeClass}">${badgeNum}</span>
          <h3 class="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-900">${title}</h3>
        </div>
      </div>
      <div class="p-4 space-y-3">
        <dl class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          ${rows.map(r => `
            <div class="p-3 rounded-xl bg-slate-50 border border-slate-200/80 ${r.fullWidth ? 'sm:col-span-2' : ''}">
              <dt class="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">${r.label}</dt>
              <dd class="font-semibold text-slate-900 break-words">${r.value || '<span class="text-slate-400 font-normal">-</span>'}</dd>
            </div>
          `).join('')}
        </dl>
        ${extraHtml}
      </div>
    </section>
  `;
}

function renderApplicantDetail(a) {
  const kegiatanText = a.detail_kegiatan
    ? `${escapeHtml(a.status_kegiatan)} &mdash; <span class="text-slate-700 font-bold">${escapeHtml(a.detail_kegiatan)}</span>`
    : escapeHtml(a.status_kegiatan);

  const pengalamanText = a.detail_pengalaman_jepang
    ? `${escapeHtml(a.pengalaman_jepang)} &mdash; <span class="text-slate-700 font-bold">${escapeHtml(a.detail_pengalaman_jepang)}</span>`
    : escapeHtml(a.pengalaman_jepang);

  const tbBbText = (a.tinggi_badan || a.berat_badan)
    ? `${a.tinggi_badan || '-'} cm / ${a.berat_badan || '-'} kg`
    : '-';

  const tatoBadge = a.punya_tato && a.punya_tato !== 'Tidak'
    ? `<span class="px-2 py-0.5 rounded-md bg-red-100 text-red-800 font-bold">${escapeHtml(a.punya_tato)}</span>`
    : `<span class="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-bold">${escapeHtml(a.punya_tato || 'Tidak')}</span>`;

  const waUrl = formatWaLink(a.no_hp_wa, a, 'followup');
  const mcuVal = a.status_mcu || '';

  const keluargaExtraHtml = `
    <div class="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
      <div class="p-3.5 rounded-xl bg-amber-50/40 border border-amber-200/80 space-y-1.5 text-xs">
        <div class="flex items-center justify-between border-b border-amber-200/60 pb-1.5 mb-1">
          <span class="font-extrabold text-slate-900">Kontak Keluarga 1</span>
          <span class="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 font-bold text-[11px]">${escapeHtml(a.keluarga1_hubungan || '-')}</span>
        </div>
        <p><span class="text-slate-500 font-medium">Nama:</span> <span class="font-bold text-slate-900">${escapeHtml(a.keluarga1_nama || '-')}</span></p>
        <p><span class="text-slate-500 font-medium">Pekerjaan:</span> <span class="font-semibold text-slate-800">${escapeHtml(a.keluarga1_pekerjaan || '-')}</span></p>
        <p><span class="text-slate-500 font-medium">No HP:</span> <span class="font-semibold text-slate-800">${escapeHtml(a.keluarga1_no_hp || '-')}</span></p>
        <p><span class="text-slate-500 font-medium">Tgl Lahir:</span> <span class="font-semibold text-slate-800">${escapeHtml(a.keluarga1_tgl_lahir || '-')}</span></p>
        <p><span class="text-slate-500 font-medium">Alamat:</span> <span class="font-semibold text-slate-800">${escapeHtml(a.keluarga1_alamat || '-')}</span></p>
      </div>

      <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
        <div class="flex items-center justify-between border-b border-slate-200 pb-1.5 mb-1">
          <span class="font-extrabold text-slate-900">Kontak Keluarga 2</span>
          <span class="px-2 py-0.5 rounded-md bg-slate-200 text-slate-800 font-bold text-[11px]">${escapeHtml(a.keluarga2_hubungan || 'Opsional')}</span>
        </div>
        <p><span class="text-slate-500 font-medium">Nama:</span> <span class="font-bold text-slate-900">${escapeHtml(a.keluarga2_nama || '-')}</span></p>
        <p><span class="text-slate-500 font-medium">Pekerjaan:</span> <span class="font-semibold text-slate-800">${escapeHtml(a.keluarga2_pekerjaan || '-')}</span></p>
        <p><span class="text-slate-500 font-medium">No HP:</span> <span class="font-semibold text-slate-800">${escapeHtml(a.keluarga2_no_hp || '-')}</span></p>
        <p><span class="text-slate-500 font-medium">Tgl Lahir:</span> <span class="font-semibold text-slate-800">${escapeHtml(a.keluarga2_tgl_lahir || '-')}</span></p>
        <p><span class="text-slate-500 font-medium">Alamat:</span> <span class="font-semibold text-slate-800">${escapeHtml(a.keluarga2_alamat || '-')}</span></p>
      </div>
    </div>
  `;

  return `
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <button type="button" onclick="backToApplicantsList()" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-bold shadow-xs cursor-pointer">
          <i data-lucide="arrow-left" class="w-4 h-4"></i>
          Kembali ke List Pendaftar
        </button>

       <div class="flex flex-wrap items-center gap-2">
          ${a.psikotes_detail ? `
            <button type="button" onclick="openPsikotesResultModal('${a.id}')" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs cursor-pointer">
              <i data-lucide="file-check-2" class="w-4 h-4"></i>
              Lihat Hasil Psikotes Lengkap
            </button>
            <button type="button" onclick="resetApplicantPsikotes('${a.id}')" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs cursor-pointer">
              <i data-lucide="rotate-ccw" class="w-4 h-4"></i>
              Izinkan Tes Ulang
            </button>
          ` : ''}
          <button type="button" onclick="printApplicantFormA4('${a.id}')" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs cursor-pointer">
            <i data-lucide="printer" class="w-4 h-4 text-amber-400"></i>
            Print PDF Form (1 Lembar A4)
          </button>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div class="flex flex-col sm:flex-row items-start gap-4">
          <div class="shrink-0">
            ${a.foto_wajah_url ? `
              <button type="button" onclick="openPhotoPreviewModal('${escapeHtml(a.foto_wajah_url)}', '${escapeHtml(a.nama_lengkap).replace(/'/g, "\\'")}')" class="group relative block w-24 h-28 rounded-2xl overflow-hidden border-2 border-slate-200 hover:border-amber-500 shadow-xs cursor-pointer" title="Klik untuk perbesar foto">
                <img src="${escapeHtml(a.foto_wajah_url)}" alt="Foto ${escapeHtml(a.nama_lengkap)}" class="w-full h-full object-cover" />
                <span class="absolute inset-x-0 bottom-0 bg-slate-900/75 text-white text-[10px] font-semibold py-0.5 text-center opacity-0 group-hover:opacity-100 transition-opacity">Perbesar</span>
              </button>
            ` : `
              <div class="w-24 h-28 rounded-2xl bg-slate-100 border border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 p-2 text-center">
                <i data-lucide="user-x" class="w-6 h-6 mb-1"></i>
                <span class="text-[10px] font-medium">Tanpa Foto</span>
              </div>
            `}
          </div>

          <div class="flex-1 min-w-0 space-y-2">
            <div>
              <p class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Tanggal Masuk Form: ${formatTanggalIndonesia(a.created_at)}</p>
              <h2 class="text-xl font-extrabold text-slate-900 mt-0.5">${escapeHtml(a.nama_lengkap)}</h2>
              <p class="text-xs text-slate-600 mt-1">
                WA: <span class="font-bold text-slate-900">${escapeHtml(a.no_hp_wa)}</span> &bull; Email: <span class="font-semibold text-slate-800">${escapeHtml(a.email)}</span>
              </p>
            </div>

            <div class="flex flex-wrap items-center gap-2 pt-1">
              <select onchange="updateApplicantStatus('${a.id}', this.value)" class="px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800">
                <option value="Baru" ${a.status_pendaftaran === 'Baru' ? 'selected' : ''}>Status: Baru</option>
                <option value="Dihubungi" ${a.status_pendaftaran === 'Dihubungi' ? 'selected' : ''}>Status: Dihubungi</option>
                <option value="Lolos" ${a.status_pendaftaran === 'Lolos' ? 'selected' : ''}>Status: Lolos</option>
                <option value="Batal" ${a.status_pendaftaran === 'Batal' ? 'selected' : ''}>Status: Batal</option>
              </select>

              <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs font-bold shadow-xs transition-colors">
                <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
                Chat WA
              </a>

              <select onchange="sendApplicantWaTemplate('${a.id}', this.value); this.value='';" class="px-3 py-2 bg-green-50 hover:bg-green-100 border border-green-300 text-green-900 rounded-xl text-xs font-bold cursor-pointer">
                <option value="">+ Kirim Undangan WA...</option>
                <option value="followup">1. Follow-Up Formulir Masuk</option>
                <option value="tes_iq">2. Undangan Tes IQ &amp; Wawancara</option>
                <option value="mcu">3. Pengantar Medical Check-Up (MCU)</option>
                <option value="lolos_kelas">4. Info Lolos &amp; Jadwal Masuk Kelas</option>
              </select>

              <button type="button" onclick="openEditApplicantModal('${a.id}')" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer">
                <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
                Edit Data
              </button>

              <button type="button" onclick="openPromoteApplicantModal('${a.id}')" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer">
                <i data-lucide="user-check" class="w-3.5 h-3.5"></i>
                Jadikan Akun Siswa
              </button>

              <button type="button" onclick="handleDeleteApplicant('${a.id}', '${escapeHtml(a.nama_lengkap).replace(/'/g, "\\'")}')" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                Hapus Form
              </button>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-slate-100">
              <div class="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                <span class="text-[11px] font-extrabold uppercase text-slate-600 shrink-0">Hasil Tes IQ:</span>
                <input
                  type="text"
                  value="${escapeHtml(a.hasil_tes_iq || '')}"
                  placeholder="cth: 112 / Lolos"
                  onblur="quickUpdateApplicantSelection('${a.id}', 'hasil_tes_iq', this.value, false)"
                  onkeydown="if(event.key==='Enter'){ this.blur(); }"
                  class="w-full px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div class="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                <span class="text-[11px] font-extrabold uppercase text-slate-600 shrink-0">Status MCU:</span>
                <select
                  onchange="quickUpdateApplicantSelection('${a.id}', 'status_mcu', this.value, true)"
                  class="w-full px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-900 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="" ${mcuVal === '' ? 'selected' : ''}>- Belum MCU -</option>
                  <option value="Fit / Lolos" ${mcuVal === 'Fit / Lolos' ? 'selected' : ''}>Fit / Lolos</option>
                  <option value="Pending / Ulang" ${mcuVal === 'Pending / Ulang' ? 'selected' : ''}>Pending / Ulang</option>
                  <option value="Unfit / Gugur" ${mcuVal === 'Unfit / Gugur' ? 'selected' : ''}>Unfit / Gugur</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      ${renderCategoryCard({
        badgeNum: '1',
        title: 'Biodata Diri & Fisik Dasar',
        accentClass: 'bg-sky-50/90',
        badgeClass: 'bg-sky-700 text-white',
        rows: [
          { label: 'Nama Lengkap', value: escapeHtml(a.nama_lengkap) },
          { label: 'Tempat, Tanggal Lahir', value: escapeHtml(a.tempat_tgl_lahir || '-') },
          { label: 'No HP / WhatsApp', value: escapeHtml(a.no_hp_wa) },
          { label: 'Email', value: escapeHtml(a.email) },
          { label: 'Jenis Kelamin', value: escapeHtml(a.jenis_kelamin) },
          { label: 'Status Pernikahan', value: escapeHtml(a.status_pernikahan) },
          { label: 'Tinggi / Berat Badan', value: escapeHtml(tbBbText) },
          { label: 'Status Tato / Tindik', value: tatoBadge },
          { label: 'Status Kegiatan Lainnya', value: kegiatanText, fullWidth: true },
          { label: 'Alamat Lengkap Saat Ini', value: escapeHtml(a.alamat_saat_ini), fullWidth: true }
        ]
      })}

      ${renderCategoryCard({
        badgeNum: '2',
        title: 'Status Pendidikan',
        accentClass: 'bg-indigo-50/90',
        badgeClass: 'bg-indigo-700 text-white',
        rows: [
          { label: 'Pendidikan Terakhir', value: escapeHtml(a.pendidikan_terakhir) },
          { label: 'Jurusan', value: escapeHtml(a.jurusan || '-') },
          { label: 'Nama Sekolah', value: escapeHtml(a.nama_sekolah) },
          { label: 'Tahun Kelulusan', value: escapeHtml(a.tahun_kelulusan) }
        ]
      })}

      ${renderCategoryCard({
        badgeNum: '3',
        title: 'Kontak Keluarga',
        accentClass: 'bg-amber-50/90',
        badgeClass: 'bg-amber-700 text-white',
        rows: [],
        extraHtml: keluargaExtraHtml
      })}

      ${renderCategoryCard({
        badgeNum: '4',
        title: 'Rencana Program Yang Diminati',
        accentClass: 'bg-emerald-50/90',
        badgeClass: 'bg-emerald-700 text-white',
        rows: [
          { label: 'Shift Kelas Yang Diminati', value: escapeHtml(a.shift_kelas) },
          { label: 'Bidang Tokutei Ginou Yang Diminati', value: escapeHtml(a.bidang_tg || '-') },
          { label: 'Pengalaman Belajar Bahasa Jepang', value: pengalamanText },
          { label: 'Bulan Bergabung', value: escapeHtml(a.bulan_bergabung) },
          { label: 'Program Yang Diminati', value: escapeHtml(a.program_diminati), fullWidth: true },
          { label: 'Alasan Bergabung', value: escapeHtml(a.alasan_bergabung), fullWidth: true }
        ]
      })}
    </div>
  `;
}

function openEditApplicantModal(applicantId) {
  const a = adminPortalState.applicants.find(x => x.id === applicantId);
  if (!a) return;

  const modal = document.getElementById('modal-container');
  modal.classList.remove('hidden');
  modal.classList.add('flex');

  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden my-auto">
      <div class="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <i data-lucide="pencil" class="w-5 h-5 text-amber-400"></i>
          <h3 class="text-base font-bold">Edit Formulir Pendaftar (${escapeHtml(a.nama_lengkap)})</h3>
        </div>
        <button type="button" onclick="closeModal()" class="text-slate-400 hover:text-white"><i data-lucide="x" class="w-5 h-5"></i></button>
      </div>

      <form onsubmit="handleSaveApplicantEdit(event, '${a.id}')" class="p-6 space-y-5 max-h-[82vh] overflow-y-auto text-xs">
        <div class="space-y-2.5">
          <p class="font-extrabold uppercase tracking-wider text-sky-800 border-b border-sky-100 pb-1">1. Biodata Diri &amp; Fisik Dasar</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Nama Lengkap *</label>
              <input type="text" id="edt-app-nama" required value="${escapeHtml(a.nama_lengkap)}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl uppercase" />
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Tempat, Tanggal Lahir *</label>
              <input type="text" id="edt-app-ttl" required value="${escapeHtml(a.tempat_tgl_lahir || '')}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl uppercase" />
            </div>
            <div class="sm:col-span-2">
              <label class="block font-semibold text-slate-600 mb-1">Alamat Lengkap Saat Ini *</label>
              <input type="text" id="edt-app-alamat" required value="${escapeHtml(a.alamat_saat_ini)}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">No HP / WhatsApp *</label>
              <input type="text" id="edt-app-hp" required value="${escapeHtml(a.no_hp_wa)}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Email *</label>
              <input type="email" id="edt-app-email" required value="${escapeHtml(a.email)}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Jenis Kelamin *</label>
              <select id="edt-app-jk" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
                <option value="Pria" ${a.jenis_kelamin === 'Pria' ? 'selected' : ''}>Pria</option>
                <option value="Wanita" ${a.jenis_kelamin === 'Wanita' ? 'selected' : ''}>Wanita</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Status Pernikahan *</label>
              <select id="edt-app-nikah" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
                <option value="Lajang" ${a.status_pernikahan === 'Lajang' ? 'selected' : ''}>Lajang</option>
                <option value="Menikah" ${a.status_pernikahan === 'Menikah' ? 'selected' : ''}>Menikah</option>
              </select>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="block font-semibold text-slate-600 mb-1">Tinggi Badan (cm)</label>
                <input type="number" id="edt-app-tb" value="${escapeHtml(a.tinggi_badan || '')}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
              </div>
              <div>
                <label class="block font-semibold text-slate-600 mb-1">Berat Badan (kg)</label>
                <input type="number" id="edt-app-bb" value="${escapeHtml(a.berat_badan || '')}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
              </div>
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Memiliki Tato / Tindik?</label>
              <select id="edt-app-tato" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
                <option value="Tidak" ${(a.punya_tato || 'Tidak') === 'Tidak' ? 'selected' : ''}>Tidak Ada</option>
                <option value="Ada (Tertutup Pakaian)" ${a.punya_tato === 'Ada (Tertutup Pakaian)' ? 'selected' : ''}>Ada (Tertutup Pakaian)</option>
                <option value="Ada (Terlihat)" ${a.punya_tato === 'Ada (Terlihat)' ? 'selected' : ''}>Ada (Terlihat)</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Status Kegiatan Lainnya *</label>
              <select id="edt-app-kegiatan" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
                <option value="Tidak Bekerja" ${a.status_kegiatan === 'Tidak Bekerja' ? 'selected' : ''}>Tidak Bekerja</option>
                <option value="Bekerja" ${a.status_kegiatan === 'Bekerja' ? 'selected' : ''}>Bekerja</option>
                <option value="Kuliah" ${a.status_kegiatan === 'Kuliah' ? 'selected' : ''}>Kuliah</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Detail Kegiatan</label>
              <input type="text" id="edt-app-kegiatan-detail" value="${escapeHtml(a.detail_kegiatan || '')}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
            </div>
          </div>
        </div>

        <div class="space-y-2.5">
          <p class="font-extrabold uppercase tracking-wider text-indigo-800 border-b border-indigo-100 pb-1">2. Status Pendidikan</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Pendidikan Terakhir *</label>
              <input type="text" id="edt-app-pendidikan" required value="${escapeHtml(a.pendidikan_terakhir)}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Jurusan</label>
              <input type="text" id="edt-app-jurusan" value="${escapeHtml(a.jurusan || '')}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Nama Sekolah *</label>
              <input type="text" id="edt-app-sekolah" required value="${escapeHtml(a.nama_sekolah)}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Tahun Kelulusan *</label>
              <input type="text" id="edt-app-lulus" required value="${escapeHtml(a.tahun_kelulusan)}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
            </div>
          </div>
        </div>

        <div class="space-y-2.5">
          <p class="font-extrabold uppercase tracking-wider text-amber-800 border-b border-amber-100 pb-1">3. Kontak Keluarga</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Kontak 1 - Nama *</label>
              <input type="text" id="edt-app-k1-nama" required value="${escapeHtml(a.keluarga1_nama)}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Kontak 1 - Hubungan *</label>
              <select id="edt-app-k1-hub" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
                <option value="Ayah" ${a.keluarga1_hubungan === 'Ayah' ? 'selected' : ''}>Ayah</option>
                <option value="Ibu" ${a.keluarga1_hubungan === 'Ibu' ? 'selected' : ''}>Ibu</option>
                <option value="Saudara" ${a.keluarga1_hubungan === 'Saudara' ? 'selected' : ''}>Saudara</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Kontak 1 - Pekerjaan *</label>
              <input type="text" id="edt-app-k1-kerja" required value="${escapeHtml(a.keluarga1_pekerjaan)}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Kontak 1 - No HP *</label>
              <input type="text" id="edt-app-k1-hp" required value="${escapeHtml(a.keluarga1_no_hp)}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Kontak 1 - Tgl Lahir</label>
              <input type="text" id="edt-app-k1-tgl" value="${escapeHtml(a.keluarga1_tgl_lahir || '')}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Kontak 1 - Alamat *</label>
              <input type="text" id="edt-app-k1-alamat" required value="${escapeHtml(a.keluarga1_alamat)}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
            </div>

            <div>
              <label class="block font-semibold text-slate-600 mb-1">Kontak 2 - Nama</label>
              <input type="text" id="edt-app-k2-nama" value="${escapeHtml(a.keluarga2_nama || '')}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Kontak 2 - Hubungan</label>
              <select id="edt-app-k2-hub" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
                <option value="" ${!a.keluarga2_hubungan ? 'selected' : ''}>- Pilih -</option>
                <option value="Ayah" ${a.keluarga2_hubungan === 'Ayah' ? 'selected' : ''}>Ayah</option>
                <option value="Ibu" ${a.keluarga2_hubungan === 'Ibu' ? 'selected' : ''}>Ibu</option>
                <option value="Saudara" ${a.keluarga2_hubungan === 'Saudara' ? 'selected' : ''}>Saudara</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Kontak 2 - Pekerjaan</label>
              <input type="text" id="edt-app-k2-kerja" value="${escapeHtml(a.keluarga2_pekerjaan || '')}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Kontak 2 - No HP</label>
              <input type="text" id="edt-app-k2-hp" value="${escapeHtml(a.keluarga2_no_hp || '')}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Kontak 2 - Tgl Lahir</label>
              <input type="text" id="edt-app-k2-tgl" value="${escapeHtml(a.keluarga2_tgl_lahir || '')}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Kontak 2 - Alamat</label>
              <input type="text" id="edt-app-k2-alamat" value="${escapeHtml(a.keluarga2_alamat || '')}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
            </div>
          </div>
        </div>

        <div class="space-y-2.5">
          <p class="font-extrabold uppercase tracking-wider text-emerald-800 border-b border-emerald-100 pb-1">4. Rencana Program &amp; Hasil Seleksi</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Program Diminati *</label>
              <select id="edt-app-program" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
                <option value="Bekerja Ke Jepang (TG/SSW)" ${a.program_diminati === 'Bekerja Ke Jepang (TG/SSW)' ? 'selected' : ''}>Bekerja Ke Jepang (TG/SSW)</option>
                <option value="Kursus" ${a.program_diminati === 'Kursus' ? 'selected' : ''}>Kursus</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Bidang TG (Wajib jika TG/SSW)</label>
              <select id="edt-app-bidang" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
                <option value="" ${!a.bidang_tg ? 'selected' : ''}>- Tidak Ada / Kursus -</option>
                <option value="Perawat Lansia / Caregiver" ${a.bidang_tg === 'Perawat Lansia / Caregiver' ? 'selected' : ''}>Perawat Lansia / Caregiver</option>
                <option value="Pertanian / Agriculture" ${a.bidang_tg === 'Pertanian / Agriculture' ? 'selected' : ''}>Pertanian / Agriculture</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Shift Kelas *</label>
              <select id="edt-app-shift" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
                <option value="Pagi" ${a.shift_kelas === 'Pagi' ? 'selected' : ''}>Pagi</option>
                <option value="Siang" ${a.shift_kelas === 'Siang' ? 'selected' : ''}>Siang</option>
                <option value="Malam" ${a.shift_kelas === 'Malam' ? 'selected' : ''}>Malam</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Bulan Bergabung (dd mm yyyy) *</label>
              <input type="text" id="edt-app-bulan" required value="${escapeHtml(a.bulan_bergabung)}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl uppercase" />
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Pengalaman Jepang *</label>
              <select id="edt-app-pengalaman" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
                <option value="Tidak Pernah" ${a.pengalaman_jepang === 'Tidak Pernah' ? 'selected' : ''}>Tidak Pernah</option>
                <option value="Pernah" ${a.pengalaman_jepang === 'Pernah' ? 'selected' : ''}>Pernah</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Detail Pengalaman Jepang</label>
              <input type="text" id="edt-app-pengalaman-detail" value="${escapeHtml(a.detail_pengalaman_jepang || '')}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Hasil TES IQ</label>
              <input type="text" id="edt-app-tes-iq" value="${escapeHtml(a.hasil_tes_iq || '')}" placeholder="cth: 112 / Lolos" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Status MCU</label>
              <select id="edt-app-mcu" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
                <option value="" ${!(a.status_mcu || '') ? 'selected' : ''}>- Belum MCU -</option>
                <option value="Fit / Lolos" ${a.status_mcu === 'Fit / Lolos' ? 'selected' : ''}>Fit / Lolos</option>
                <option value="Pending / Ulang" ${a.status_mcu === 'Pending / Ulang' ? 'selected' : ''}>Pending / Ulang</option>
                <option value="Unfit / Gugur" ${a.status_mcu === 'Unfit / Gugur' ? 'selected' : ''}>Unfit / Gugur</option>
              </select>
            </div>
            <div class="sm:col-span-2">
              <label class="block font-semibold text-slate-600 mb-1">Alasan Bergabung *</label>
              <textarea id="edt-app-alasan" rows="2" required class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">${escapeHtml(a.alasan_bergabung)}</textarea>
            </div>
          </div>
        </div>

        <div class="pt-3 border-t border-slate-100 flex justify-end gap-2">
          <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold">Batal</button>
          <button type="submit" id="btn-save-app-edit" class="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold">Simpan Perubahan</button>
        </div>
      </form>
    </div>
  `;
  refreshIconsSafe();
}

async function handleSaveApplicantEdit(e, applicantId) {
  e.preventDefault();
  const btn = document.getElementById('btn-save-app-edit');
  if (btn) btn.disabled = true;

  try {
    const payload = {
      nama_lengkap: document.getElementById('edt-app-nama').value.trim().toUpperCase(),
      tempat_tgl_lahir: document.getElementById('edt-app-ttl').value.trim().toUpperCase(),
      alamat_saat_ini: document.getElementById('edt-app-alamat').value.trim().toUpperCase(),
      no_hp_wa: document.getElementById('edt-app-hp').value.trim(),
      email: document.getElementById('edt-app-email').value.trim(),
      jenis_kelamin: document.getElementById('edt-app-jk').value,
      status_pernikahan: document.getElementById('edt-app-nikah').value,
      tinggi_badan: Number(document.getElementById('edt-app-tb').value) || null,
      berat_badan: Number(document.getElementById('edt-app-bb').value) || null,
      punya_tato: document.getElementById('edt-app-tato').value,
      status_kegiatan: document.getElementById('edt-app-kegiatan').value,
      detail_kegiatan: document.getElementById('edt-app-kegiatan-detail').value.trim(),

      pendidikan_terakhir: document.getElementById('edt-app-pendidikan').value.trim().toUpperCase(),
      jurusan: document.getElementById('edt-app-jurusan').value.trim().toUpperCase(),
      nama_sekolah: document.getElementById('edt-app-sekolah').value.trim().toUpperCase(),
      tahun_kelulusan: document.getElementById('edt-app-lulus').value.trim(),

      keluarga1_nama: document.getElementById('edt-app-k1-nama').value.trim().toUpperCase(),
      keluarga1_hubungan: document.getElementById('edt-app-k1-hub').value,
      keluarga1_pekerjaan: document.getElementById('edt-app-k1-kerja').value.trim().toUpperCase(),
      keluarga1_no_hp: document.getElementById('edt-app-k1-hp').value.trim(),
      keluarga1_tgl_lahir: document.getElementById('edt-app-k1-tgl').value.trim().toUpperCase(),
      keluarga1_alamat: document.getElementById('edt-app-k1-alamat').value.trim().toUpperCase(),

      keluarga2_nama: document.getElementById('edt-app-k2-nama').value.trim().toUpperCase(),
      keluarga2_hubungan: document.getElementById('edt-app-k2-hub').value,
      keluarga2_pekerjaan: document.getElementById('edt-app-k2-kerja').value.trim().toUpperCase(),
      keluarga2_no_hp: document.getElementById('edt-app-k2-hp').value.trim(),
      keluarga2_tgl_lahir: document.getElementById('edt-app-k2-tgl').value.trim().toUpperCase(),
      keluarga2_alamat: document.getElementById('edt-app-k2-alamat').value.trim().toUpperCase(),

      shift_kelas: document.getElementById('edt-app-shift').value,
      bidang_tg: document.getElementById('edt-app-bidang').value,
      pengalaman_jepang: document.getElementById('edt-app-pengalaman').value,
      detail_pengalaman_jepang: document.getElementById('edt-app-pengalaman-detail').value.trim(),
      bulan_bergabung: document.getElementById('edt-app-bulan').value.trim().toUpperCase(),
      program_diminati: document.getElementById('edt-app-program').value,
      hasil_tes_iq: document.getElementById('edt-app-tes-iq').value.trim(),
      status_mcu: document.getElementById('edt-app-mcu').value,
      alasan_bergabung: document.getElementById('edt-app-alasan').value.trim()
    };

    const { error } = await sbClient
      .from('pendaftar')
      .update(payload)
      .eq('id', applicantId);

    if (error) throw new Error(error.message);

    await fetchApplicants();
    closeModal();
    renderAdminPortal();
    showToast('Data pendaftar berhasil diperbarui!', 'success');
  } catch (err) {
    showToast('Gagal menyimpan perubahan: ' + err.message, 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function handleDeleteApplicant(applicantId, namaLengkap) {
  const yakin = confirm(`Hapus form pendaftaran atas nama "${namaLengkap}"? Data yang dihapus tidak bisa dikembalikan.`);
  if (!yakin) return;

  try {
    const target = adminPortalState.applicants.find(x => x.id === applicantId);
    if (target?.foto_wajah_url && target.foto_wajah_url.includes('/foto-pendaftar/')) {
      const fileName = target.foto_wajah_url.split('/foto-pendaftar/')[1]?.split('?')[0];
      if (fileName) {
        await sbClient.storage.from('foto-pendaftar').remove([decodeURIComponent(fileName)]).catch(() => {});
      }
    }

    const { error } = await sbClient
      .from('pendaftar')
      .delete()
      .eq('id', applicantId);

    if (error) throw new Error(error.message);

    if (adminPortalState.selectedApplicantId === applicantId) {
      adminPortalState.selectedApplicantId = null;
    }
    await fetchApplicants();
    renderAdminPortal();
    showToast(`Form pendaftaran ${namaLengkap} berhasil dihapus.`, 'success');
  } catch (err) {
    showToast('Gagal menghapus form: ' + err.message, 'error');
  }
}

function openPromoteApplicantModal(applicantId) {
  const a = adminPortalState.applicants.find(x => x.id === applicantId);
  if (!a) return;

  const modal = document.getElementById('modal-container');
  modal.classList.remove('hidden');
  modal.classList.add('flex');

  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden my-auto">
      <div class="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
        <div>
          <span class="text-[10px] font-bold uppercase tracking-wider text-amber-400">Promosi ke Master Database Siswa</span>
          <h3 class="text-base font-bold">Jadikan Akun Siswa (${escapeHtml(a.nama_lengkap)})</h3>
        </div>
        <button type="button" onclick="closeModal()" class="text-slate-400 hover:text-white cursor-pointer"><i data-lucide="x" class="w-5 h-5"></i></button>
      </div>
      <form onsubmit="handlePromoteApplicant(event, '${a.id}')" class="p-6 space-y-3 text-xs">
        <div class="p-3 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 flex items-center gap-2.5">
          <i data-lucide="info" class="w-4 h-4 text-sky-600 shrink-0"></i>
          <span>Biodata lengkap, foto wajah, kontak WA, dan data orang tua otomatis disalin ke Master Data Siswa.</span>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-600 mb-1">ID Siswa Unik *</label>
            <input type="text" id="prm-id" required placeholder="cth: E5-111300" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl uppercase" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Status Tahapan Awal *</label>
            <select id="prm-status-siswa" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800">
              <option value="Masih Belajar" selected>Masih Belajar</option>
              <option value="Nunggu Interview">Nunggu Interview</option>
              <option value="Proses COE / Visa">Proses COE / Visa</option>
              <option value="Kerja di Jepang">Kerja di Jepang</option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Batch / Shift *</label>
            <input type="text" id="prm-batch" required value="${escapeHtml(a.bulan_bergabung || a.shift_kelas || '')}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl uppercase" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Penempatan Jepang</label>
            <input type="text" id="prm-penempatan" placeholder="Kosongkan jika masih belajar" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl uppercase" />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Bidang (Otomatis di Kwitansi)</label>
            <input type="text" id="prm-bidang" value="${escapeHtml(a.bidang_tg || '')}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Program *</label>
            <input type="text" id="prm-program" required value="${escapeHtml(a.program_diminati || 'Dana Talangan TG')}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Hutang LPK (Rp) *</label>
            <input type="number" id="prm-hutang" required min="0" value="15000000" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Batas Mulai Pembayaran *</label>
            <input type="text" id="prm-batas" required value="Setelah Gaji Pertama di Jepang" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
          </div>
        </div>

        <div class="pt-3 border-t border-slate-100 flex justify-end gap-2">
          <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold cursor-pointer">Batal</button>
          <button type="submit" id="btn-prm-submit" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer">Buat Akun Siswa</button>
        </div>
      </form>
    </div>
  `;
  refreshIconsSafe();
}

async function handlePromoteApplicant(e, applicantId) {
  e.preventDefault();
  const a = adminPortalState.applicants.find(x => x.id === applicantId);
  if (!a) return;
  const btn = document.getElementById('btn-prm-submit');
  if (btn) btn.disabled = true;

  try {
    const idVal = document.getElementById('prm-id').value.trim().toUpperCase();
    const statusSiswaVal = document.getElementById('prm-status-siswa').value || 'Masih Belajar';
    const batchVal = document.getElementById('prm-batch').value.trim().toUpperCase();
    const penempatanRaw = document.getElementById('prm-penempatan').value.trim().toUpperCase();
    const penempatanVal = penempatanRaw || 'BELUM PENEMPATAN';
    const bidangVal = document.getElementById('prm-bidang').value.trim();
    const programVal = document.getElementById('prm-program').value.trim();
    const hutangVal = Math.max(0, Number(document.getElementById('prm-hutang').value) || 0);
    const batasVal = document.getElementById('prm-batas').value.trim();

    const pendidikanLengkap = [a.pendidikan_terakhir, a.jurusan, a.nama_sekolah]
      .filter(Boolean)
      .join(' - ');

    const ortuNama = [a.keluarga1_nama, a.keluarga1_hubungan ? `(${a.keluarga1_hubungan})` : '']
      .filter(Boolean)
      .join(' ');

    const catatanAwal = [
      a.shift_kelas ? `Shift ${a.shift_kelas}` : '',
      a.hasil_tes_iq ? `Tes IQ: ${a.hasil_tes_iq}` : '',
      a.status_mcu ? `MCU: ${a.status_mcu}` : ''
    ].filter(Boolean).join(' | ');

    const { error: errSiswa } = await sbClient.from('siswa').insert({
      id: idVal,
      nama: a.nama_lengkap,
      status_siswa: statusSiswaVal,
      no_hp_wa: a.no_hp_wa || '',
      tempat_tgl_lahir: a.tempat_tgl_lahir || '',
      jenis_kelamin: a.jenis_kelamin === 'Wanita' ? 'Perempuan' : 'Laki-laki',
      alamat: a.alamat_saat_ini || '',
      pendidikan_terakhir: pendidikanLengkap,
      nama_ortu: ortuNama,
      no_hp_ortu: a.keluarga1_no_hp || '',
      sertifikat_bahasa: a.pengalaman_jepang === 'Pernah' ? (a.detail_pengalaman_jepang || 'Pernah Belajar') : '',
      foto_url: a.foto_wajah_url || '',
      catatan_siswa: catatanAwal,
      batch: batchVal,
      penempatan: penempatanVal,
      bidang: bidangVal,
      program: programVal,
      batas_mulai: batasVal,
      hutang_lpk: hutangVal,
      kelas_tambahan: 0
    });
    if (errSiswa) throw new Error(errSiswa.message);

    const defaultCicilan = [2000000, 2000000, 2500000, 2500000, 3000000, 3000000].map((nom, i) => ({
      siswa_id: idVal,
      urutan: i + 1,
      label: `CICILAN ${i + 1}`,
      tanggal_bayar: null,
      metode_bayar: 'Cash',
      nominal_tagihan: nom,
      terbayar: 0
    }));

    const { error: errCicilan } = await sbClient.from('cicilan').insert(defaultCicilan);
    if (errCicilan) throw new Error(errCicilan.message);

    await sbClient.from('pendaftar').update({ status_pendaftaran: 'Lolos' }).eq('id', applicantId);
    await Promise.all([fetchAllStudents(), fetchApplicants()]);

    state.adminStageFilter = 'Semua';
    state.adminSelectedStudentId = idVal;
    closeModal();
    renderAdminPortal();
    showToast(`${a.nama_lengkap} (${idVal}) masuk ke Master Data Siswa dengan status "${statusSiswaVal}"!`, 'success');
  } catch (err) {
    showToast('Gagal membuat akun siswa: ' + err.message, 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function fetchApplicants() {
  const { data, error } = await sbClient
    .from('pendaftar')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  adminPortalState.applicants = data || [];
}

async function refreshApplicantsView() {
  try {
    await fetchApplicants();
    renderAdminPortal();
    showToast('Data pendaftar diperbarui.', 'info');
  } catch (err) {
    showToast('Gagal memuat ulang pendaftar: ' + err.message, 'error');
  }
}

async function updateApplicantStatus(applicantId, newStatus) {
  const { error } = await sbClient
    .from('pendaftar')
    .update({ status_pendaftaran: newStatus })
    .eq('id', applicantId);
  if (error) {
    showToast('Gagal update status: ' + error.message, 'error');
    return;
  }
  await fetchApplicants();
  renderAdminPortal();
  showToast(`Status diubah menjadi ${newStatus}`, 'success');
}

async function openApplicantsPage() {
  try {
    await fetchApplicants();
  } catch (err) {
    showToast('Gagal memuat data pendaftar: ' + err.message, 'error');
  }
  adminPortalState.selectedApplicantId = null;
  setAdminView('applicants');
}

function selectApplicant(id) {
  adminPortalState.selectedApplicantId = id;
  renderAdminPortal();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function handleApplicantSearch(val) {
  adminPortalState.applicantSearch = val;
  renderAdminPortal();
  const el = document.getElementById('app-search-input');
  if (el) {
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }
}

function handleApplicantFilter(type, val) {
  if (type === 'status') adminPortalState.applicantStatusFilter = val;
  if (type === 'bidang') adminPortalState.applicantBidangFilter = val;
  if (type === 'shift') adminPortalState.applicantShiftFilter = val;
  if (type === 'program') adminPortalState.applicantProgramFilter = val;
  if (type === 'gender') adminPortalState.applicantGenderFilter = val;
  renderAdminPortal();
}
