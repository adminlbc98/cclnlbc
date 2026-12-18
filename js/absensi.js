// Koordinat LPK Bali Costa (ganti dengan titik persis dari Google Maps)
const LPK_LOCATION = {
  lat: -8.6725,     // Contoh latitude Kerobokan Kelod
  lng: 115.1728,    // Contoh longitude Kerobokan Kelod
  maxRadiusMeter: 100 // Siswa wajib dalam radius 100 meter
};

function hitungJarakMeter(lat1, lon1, lat2, lon2) {
  const R = 6371e3; // Radius bumi dalam meter
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function submitAbsenMandiri(siswaId, namaSiswa, inputToken) {
  const token = String(inputToken || '').trim().toUpperCase();
  if (!token) return showToast('Masukkan kode / scan QR absensi dulu.', 'error');

  // 1. Cek token di Supabase
  const { data: sesi, error: sesiErr } = await sbClient
    .from('absensi_sesi')
    .select('*')
    .eq('kode_token', token)
    .eq('aktif', true)
    .maybeSingle();

  if (sesiErr || !sesi) {
    return showToast('Kode absen tidak valid atau sesi sudah ditutup.', 'error');
  }

  // 2. Minta izin lokasi GPS HP siswa
  if (!navigator.geolocation) {
    return showToast('Browser HP tidak mendukung GPS.', 'error');
  }

  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const jarak = Math.round(
        hitungJarakMeter(
          pos.coords.latitude,
          pos.coords.longitude,
          LPK_LOCATION.lat,
          LPK_LOCATION.lng
        )
      );

      if (jarak > LPK_LOCATION.maxRadiusMeter) {
        return showToast(
          `Kamu berada ${jarak}m dari LPK. Wajib di dalam radius ${LPK_LOCATION.maxRadiusMeter}m untuk absen!`,
          'error'
        );
      }

      // 3. Simpan ke tabel absensi_siswa
      const { error: insErr } = await sbClient.from('absensi_siswa').insert({
        sesi_id: sesi.id,
        siswa_id: siswaId,
        nama_siswa: namaSiswa,
        tanggal: sesi.tanggal,
        shift: sesi.shift,
        status: 'Hadir',
        jarak_meter: jarak
      });

      if (insErr) {
        if (insErr.code === '23505') {
          return showToast('Kamu sudah absen untuk shift ini hari ini.', 'info');
        }
        return showToast('Gagal absen: ' + insErr.message, 'error');
      }

      showToast(`Absen berhasil! (Jarak: ${jarak}m dari LPK)`, 'success');
    },
    () => {
      showToast('Izin lokasi (GPS) ditolak. Aktifkan GPS untuk absen.', 'error');
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}
