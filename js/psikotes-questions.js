// =========================================================
// BANK SOAL PSIKOTES & IQ LPK BALI COSTA (80 SOAL + SHUFFLE)
// =========================================================

const RAW_PSIKOTES_QUESTIONS = [
  // =========================================================
  // BAGIAN A: INTELEKTUAL & PENALARAN LOGIS (25 SOAL)
  // =========================================================
  { id: 'A1', part: 'A', title: 'Deret Angka', q: 'Lanjutkan pola deret: 2, 4, 8, 16, 32, ...', opts: ['64', '48', '54', '60'], ans: 0 },
  { id: 'A2', part: 'A', title: 'Deret Angka', q: 'Lanjutkan pola deret: 5, 10, 8, 13, 11, 16, ...', opts: ['14', '19', '21', '15'], ans: 0 },
  { id: 'A3', part: 'A', title: 'Deret Angka', q: 'Lanjutkan pola deret: 3, 6, 12, 24, 48, ...', opts: ['96', '72', '84', '60'], ans: 0 },
  { id: 'A4', part: 'A', title: 'Deret Angka', q: 'Lanjutkan pola deret: 100, 95, 85, 70, 50, ...', opts: ['25', '30', '20', '35'], ans: 0 },
  { id: 'A5', part: 'A', title: 'Deret Angka', q: 'Lanjutkan pola deret: 1, 1, 2, 3, 5, 8, 13, ...', opts: ['21', '18', '20', '19'], ans: 0 },
  { id: 'A6', part: 'A', title: 'Deret Angka', q: 'Lanjutkan pola deret: 4, 9, 16, 25, 36, ...', opts: ['49', '45', '42', '64'], ans: 0 },
  { id: 'A7', part: 'A', title: 'Deret Huruf', q: 'Lanjutkan pola huruf: A, C, F, J, O, ...', opts: ['U', 'S', 'T', 'V'], ans: 0 },
  { id: 'A8', part: 'A', title: 'Deret Huruf', q: 'Lanjutkan pola huruf: Z, X, V, T, R, ...', opts: ['P', 'Q', 'O', 'N'], ans: 0 },
  { id: 'A9', part: 'A', title: 'Analogi Verbal', q: 'DOKTER : RUMAH SAKIT = GURU : ...', opts: ['Sekolah', 'Buku', 'Murid', 'Papan Tulis'], ans: 0 },
  { id: 'A10', part: 'A', title: 'Analogi Verbal', q: 'LAPAR : MAKAN = LELAH : ...', opts: ['Istirahat', 'Bekerja', 'Berlari', 'Minum'], ans: 0 },
  { id: 'A11', part: 'A', title: 'Analogi Verbal', q: 'KAYU : MEJA = TEPUNG : ...', opts: ['Roti', 'Padi', 'Gula', 'Dapur'], ans: 0 },
  { id: 'A12', part: 'A', title: 'Analogi Verbal', q: 'MATA : MELIHAT = TELINGA : ...', opts: ['Mendengar', 'Berbicara', 'Meraba', 'Mencium'], ans: 0 },
  { id: 'A13', part: 'A', title: 'Analogi Verbal', q: 'PANAS : DINGIN = TERANG : ...', opts: ['Gelap', 'Siang', 'Lampu', 'Cahaya'], ans: 0 },
  { id: 'A14', part: 'A', title: 'Penalaran Logis', q: 'Semua peserta magang Jepang wajib mengikuti pelatihan bahasa. Budi adalah peserta magang Jepang. Kesimpulannya:', opts: ['Budi wajib mengikuti pelatihan bahasa', 'Budi sudah fasih berbahasa Jepang', 'Budi tidak perlu ikut pelatihan', 'Sebagian peserta bukan Budi'], ans: 0 },
  { id: 'A15', part: 'A', title: 'Penalaran Logis', q: 'Jika hujan turun, maka halaman menjadi basah. Pagi ini halaman kering. Kesimpulannya:', opts: ['Pagi ini tidak turun hujan', 'Pagi ini hujan gerimis', 'Halaman baru saja dipel', 'Tidak dapat disimpulkan'], ans: 0 },
  { id: 'A16', part: 'A', title: 'Penalaran Logis', q: 'Semua perawat lansia harus sabar. Sebagian warga Bali adalah perawat lansia. Kesimpulannya:', opts: ['Sebagian warga Bali harus sabar', 'Semua warga Bali adalah perawat', 'Semua orang sabar tinggal di Bali', 'Tidak ada warga Bali yang sabar'], ans: 0 },
  { id: 'A17', part: 'A', title: 'Logika Perbandingan', q: 'Sinta lebih tinggi dari Ayu. Dewi lebih tinggi dari Sinta. Siapakah yang paling pendek?', opts: ['Ayu', 'Sinta', 'Dewi', 'Sama tinggi'], ans: 0 },
  { id: 'A18', part: 'A', title: 'Logika Urutan', q: 'Dalam antrean, Made berdiri di depan Ketut. Nyoman berdiri di belakang Ketut. Siapakah yang berada di urutan paling depan?', opts: ['Made', 'Ketut', 'Nyoman', 'Made dan Ketut'], ans: 0 },
  { id: 'A19', part: 'A', title: 'Pemecahan Masalah', q: '4 pekerja menyelesaikan panen 1 kebun dalam 6 hari. Jika pekerja ditambah menjadi 8 orang dengan kecepatan sama, berapa hari selesai?', opts: ['3 hari', '12 hari', '4 hari', '2 hari'], ans: 0 },
  { id: 'A20', part: 'A', title: 'Hitungan Praktis', q: '1 kotak obat berisi 24 tablet. Jika lansia meminum 3 tablet per hari, cukup untuk berapa hari 1 kotak obat tersebut?', opts: ['8 hari', '6 hari', '7 hari', '9 hari'], ans: 0 },
  { id: 'A21', part: 'A', title: 'Analisis Waktu Kerja', q: 'Shift kerja dimulai pukul 08:30 dan berakhir pukul 17:30 dengan istirahat 1 jam. Berapa jam waktu kerja efektifnya?', opts: ['8 jam', '9 jam', '7,5 jam', '8,5 jam'], ans: 0 },
  { id: 'A22', part: 'A', title: 'Aritmatika Dasar', q: 'Harga 3 kg apel adalah Rp45.000. Berapa harga 7 kg apel yang sama?', opts: ['Rp105.000', 'Rp90.000', 'Rp115.000', 'Rp135.000'], ans: 0 },
  { id: 'A23', part: 'A', title: 'Logika Arah & Spasial', q: 'Anda menghadap ke Utara, lalu berputar 90 derajat ke kanan, kemudian berputar 180 derajat ke belakang. Ke arah mana Anda menghadap sekarang?', opts: ['Barat', 'Timur', 'Selatan', 'Utara'], ans: 0 },
  { id: 'A24', part: 'A', title: 'Logika Kelompok Kata', q: 'Manakah kata yang TIDAK termasuk dalam kelompoknya?', opts: ['Meja', 'Apel', 'Jeruk', 'Mangga'], ans: 0 },
  { id: 'A25', part: 'A', title: 'Logika Kelompok Kata', q: 'Manakah kata yang TIDAK termasuk dalam kelompoknya?', opts: ['Obeng', 'Gergaji', 'Palu', 'Bantal'], ans: 0 },

  // =========================================================
  // BAGIAN B: KEMAMPUAN KHUSUS, KETELITIAN & KANJI MIRIP (25 SOAL)
  // =========================================================
  { id: 'B1', part: 'B', title: 'Ketelitian Kanji Jepang (Cari yang Berbeda)', q: 'Perhatikan 4 huruf Kanji berikut. Manakah yang BERBEDA dari yang lain?', opts: ['持 (Membawa)', '待 (Menunggu)', '待 (Menunggu)', '待 (Menunggu)'], ans: 0 },
  { id: 'B2', part: 'B', title: 'Ketelitian Kanji Jepang (Cari yang Berbeda)', q: 'Perhatikan 4 huruf Kanji berikut. Manakah yang BERBEDA dari yang lain?', opts: ['未 (Belum)', '末 (Akhir)', '末 (Akhir)', '末 (Akhir)'], ans: 0 },
  { id: 'B3', part: 'B', title: 'Ketelitian Kanji Jepang (Cari yang Berbeda)', q: 'Perhatikan 4 huruf Kanji berikut. Manakah yang BERBEDA dari yang lain?', opts: ['右 (Kanan)', '石 (Batu)', '石 (Batu)', '石 (Batu)'], ans: 0 },
  { id: 'B4', part: 'B', title: 'Ketelitian Kanji Jepang (Cari yang Berbeda)', q: 'Perhatikan 4 huruf Kanji berikut. Manakah yang BERBEDA dari yang lain?', opts: ['千 (Seribu)', '干 (Kering)', '干 (Kering)', '干 (Kering)'], ans: 0 },
  { id: 'B5', part: 'B', title: 'Ketelitian Kanji Jepang (Cari yang Berbeda)', q: 'Perhatikan 4 huruf Kanji berikut. Manakah yang BERBEDA dari yang lain?', opts: ['牛 (Sapi)', '午 (Siang)', '午 (Siang)', '午 (Siang)'], ans: 0 },
  { id: 'B6', part: 'B', title: 'Ketelitian Katakana Jepang (Cari yang Berbeda)', q: 'Perhatikan goresan Katakana berikut. Manakah yang BERBEDA?', opts: ['ン (N)', 'ソ (So)', 'ソ (So)', 'ソ (So)'], ans: 0 },
  { id: 'B7', part: 'B', title: 'Ketelitian Katakana Jepang (Cari yang Berbeda)', q: 'Perhatikan goresan Katakana berikut. Manakah yang BERBEDA?', opts: ['ツ (Tsu)', 'シ (Shi)', 'シ (Shi)', 'シ (Shi)'], ans: 0 },
  { id: 'B8', part: 'B', title: 'Ketelitian Pasangan Kanji', q: 'Manakah pasangan huruf Kanji di bawah ini yang SAMA PERSIS?', opts: ['休  |  休', '体  |  休', '人  |  入', '大  |  太'], ans: 0 },
  { id: 'B9', part: 'B', title: 'Ketelitian Pasangan Kanji', q: 'Manakah pasangan huruf Kanji di bawah ini yang SAMA PERSIS?', opts: ['間  |  間', '問  |  間', '聞  |  間', '開  |  閉'], ans: 0 },
  { id: 'B10', part: 'B', title: 'Ketelitian Pasangan Kanji', q: 'Manakah pasangan huruf Kanji di bawah ini yang SAMA PERSIS?', opts: ['買  |  買', '員  |  買', '貝  |  見', '目  |  日'], ans: 0 },
  { id: 'B11', part: 'B', title: 'Ketelitian Kode Produk', q: 'Manakah pasangan kode di bawah ini yang SAMA PERSIS?', opts: ['BC-2026X-09  |  BC-2026X-09', 'JP-88492-TG  |  JP-88429-TG', 'KS-77104-B1  |  KS-77104-81', 'AG-55091-LN  |  AG-55097-LN'], ans: 0 },
  { id: 'B12', part: 'B', title: 'Ketelitian Kode Paspor/ID', q: 'Manakah pasangan nomor seri berikut yang SAMA PERSIS?', opts: ['E5-110928-ID  |  E5-110928-ID', 'E5-110928-ID  |  E5-110982-ID', 'B8-004120-JP  |  B8-00412O-JP', 'K9-332199-TG  |  K9-332169-TG'], ans: 0 },
  { id: 'B13', part: 'B', title: 'Ketelitian Nama & Nomor', q: 'Bandingkan: "TANAKA HIROSHI - 09044812" dengan "TANAKA HIROSI - 09044812". Status keduanya:', opts: ['Berbeda pada penulisan nama', 'Sama persis', 'Berbeda pada nomor', 'Berbeda keduanya'], ans: 0 },
  { id: 'B14', part: 'B', title: 'Ketelitian Alamat Jepang', q: 'Bandingkan: "OSAKA-FU, SAKAI-SHI 2-14-8" dengan "OSAKA-FU, SAKAI-SHI 2-14-8". Status keduanya:', opts: ['Sama persis', 'Berbeda pada nama kota', 'Berbeda pada nomor blok', 'Berbeda pada prefektur'], ans: 0 },
  { id: 'B15', part: 'B', title: 'Ketelitian Angka', q: 'Berapa kali angka "7" muncul dalam deretan berikut: 71827497037718297 ?', opts: ['6 kali', '5 kali', '7 kali', '4 kali'], ans: 0 },
  { id: 'B16', part: 'B', title: 'Ketelitian Huruf Acak', q: 'Berapa kali huruf "b" kecil muncul dalam deretan: d b p q b d b p b q d b ?', opts: ['5 kali', '4 kali', '6 kali', '3 kali'], ans: 0 },
  { id: 'B17', part: 'B', title: 'Ketelitian Simbol', q: 'Manakah kelompok simbol yang BERBEDA dari yang lain?', opts: ['# @ % $ &', '# @ $ % &', '# @ $ % &', '# @ $ % &'], ans: 0 },
  { id: 'B18', part: 'B', title: 'Konsentrasi & Hitung Cepat', q: 'Hitung cepat: (15 × 4) + (36 ÷ 6) - 11 = ...', opts: ['55', '65', '53', '57'], ans: 0 },
  { id: 'B19', part: 'B', title: 'Konsentrasi & Hitung Cepat', q: 'Hitung cepat: (120 ÷ 4) + (8 × 5) - 15 = ...', opts: ['55', '60', '50', '45'], ans: 0 },
  { id: 'B20', part: 'B', title: 'Pemahaman Instruksi (SOP)', q: 'Aturan SOP: "Jika suhu ruangan di atas 28°C, nyalakan AC ke 24°C dan tutup jendela. Jika di bawah 28°C, buka ventilasi." Saat ini suhu 30°C. Tindakan yang benar:', opts: ['Nyalakan AC 24°C dan tutup jendela', 'Buka ventilasi saja', 'Nyalakan AC 28°C dan buka jendela', 'Tutup jendela tanpa menyalakan AC'], ans: 0 },
  { id: 'B21', part: 'B', title: 'Pemahaman Instruksi (SOP Obat)', q: 'Label obat lansia tertulis: "Diminum 30 menit SESUDAH makan pagi dan makan malam." Jika lansia makan pagi pukul 07:15, kapan obat diberikan?', opts: ['Pukul 07:45', 'Pukul 06:45', 'Pukul 07:15', 'Pukul 08:45'], ans: 0 },
  { id: 'B22', part: 'B', title: 'Sistematika Kerja', q: 'Anda mendapat 3 tugas bersamaan: (1) Laporan harian sebelum jam 17:00, (2) Menyiapkan makan siang lansia jam 12:00, (3) Merapikan gudang. Urutan prioritas paling tepat:', opts: ['2 - 1 - 3', '3 - 1 - 2', '1 - 2 - 3', '3 - 2 - 1'], ans: 0 },
  { id: 'B23', part: 'B', title: 'Daya Tangkap Takaran', q: '1 kg pupuk dicampur 10 liter air. Jika memakai 2,5 kg pupuk, berapa liter air dibutuhkan?', opts: ['25 liter', '20 liter', '15 liter', '30 liter'], ans: 0 },
  { id: 'B24', part: 'B', title: 'Daya Ingat Kode Singkat', q: 'Perhatikan urutan kode berikut: [ K - 9 - M - 4 - X ]. Jika dibalik dari belakang ke depan, urutannya menjadi:', opts: ['X - 4 - M - 9 - K', 'X - 9 - M - 4 - K', 'K - 4 - M - 9 - X', '4 - X - M - 9 - K'], ans: 0 },
  { id: 'B25', part: 'B', title: 'Ketelitian Jadwal Shift', q: 'Jadwal piket: Senin=Ayu, Selasa=Budi, Rabu=Citra, Kamis=Dedi, Jumat=Eka. Jika Budi tukar jadwal dengan Kamis, siapa yang piket hari Selasa?', opts: ['Dedi', 'Budi', 'Citra', 'Ayu'], ans: 0 },

  // =========================================================
  // BAGIAN C: KEPRIBADIAN & ETOS KERJA JEPANG (20 SOAL)
  // =========================================================
  { id: 'C1', part: 'C', title: 'Tanggung Jawab & Kejujuran (Hou-Ren-So)', q: 'Saat bekerja, Anda tidak sengaja menjatuhkan peralatan kerja hingga retak, dan tidak ada atasan yang melihat. Apa yang Anda lakukan?', opts: ['Segera melapor ke atasan dan meminta maaf secara jujur', 'Menyimpannya kembali agar tidak dimarahi', 'Menunggu sampai ada rekan lain yang menemukannya', 'Menyalahkan kondisi alat yang memang sudah tua'], scores: [4, 1, 2, 1] },
  { id: 'C2', part: 'C', title: 'Stabilitas Emosi & Tekanan Kerja', q: 'Atasan Jepang menegur Anda dengan nada keras karena pekerjaan kurang rapi. Bagaimana respons Anda?', opts: ['Tetap tenang, mendengarkan dengan baik, lalu segera memperbaikinya', 'Merasa tersinggung dan bekerja dengan malas setelahnya', 'Membalas dengan alasan bahwa pekerjaan memang sulit', 'Menangis dan meminta pindah bagian hari itu juga'], scores: [4, 1, 2, 1] },
  { id: 'C3', part: 'C', title: 'Ketekunan & Daya Tahan (Endurance)', q: 'Pekerjaan di Jepang menuntut aktivitas fisik berulang dengan standar tinggi setiap hari. Sikap Anda:', opts: ['Menjaga ritme kerja konsisten dan fokus hingga target selesai', 'Bekerja cepat di awal saja lalu melambat di akhir', 'Sering mengeluh kepada teman sesama pekerja', 'Hanya bekerja rajin jika diawasi atasan'], scores: [4, 2, 1, 1] },
  { id: 'C4', part: 'C', title: 'Kerja Sama Tim (Affiliation)', q: 'Rekan kerja Anda tampak kewalahan menyelesaikan tugasnya padahal tugas Anda sudah selesai lebih awal. Sikap Anda:', opts: ['Menawarkan bantuan agar target tim tercapai bersama', 'Langsung duduk santai karena bukan tanggung jawab saya', 'Membiarkannya agar terlihat saya lebih hebat', 'Pulang lebih dulu tanpa bertanya'], scores: [4, 2, 1, 1] },
  { id: 'C5', part: 'C', title: 'Kepatuhan Aturan & Waktu', q: 'Jika jam masuk kerja dimulai pukul 08:00 pagi, kapan waktu ideal Anda tiba di lokasi kerja?', opts: ['10–15 menit sebelum jam 08:00 untuk persiapan', 'Tepat jam 08:00 pas saat bel berbunyi', 'Terlambat 5 menit karena jalan macet', 'Tergantung suasana hati'], scores: [4, 3, 1, 1] },
  { id: 'C6', part: 'C', title: 'Inisiatif & Adaptasi', q: 'Anda belum memahami istilah bahasa Jepang pada instruksi kerja baru. Langkah terbaik Anda:', opts: ['Mencatat dan langsung bertanya kepada senpai/atasan sebelum mengerjakan', 'Menebak-nebak sendiri supaya tidak dianggap bodoh', 'Menunda pekerjaan sampai besok', 'Diam saja dan menunggu ditegur'], scores: [4, 1, 2, 1] },
  { id: 'C7', part: 'C', title: 'Motivasi & Pencapaian', q: 'Tujuan utama Anda mengikuti program kerja ke Jepang di LPK Bali Costa adalah:', opts: ['Meningkatkan skill, disiplin kerja, dan membangun masa depan keluarga', 'Sekadar ikut-ikutan teman supaya terlihat keren', 'Ingin jalan-jalan gratis ke luar negeri', 'Belum punya tujuan jelas'], scores: [4, 2, 1, 1] },
  { id: 'C8', part: 'C', title: 'Kemandirian & Kematangan', q: 'Saat tinggal di asrama Jepang jauh dari keluarga, Anda merasa rindu rumah (homesick). Apa yang Anda lakukan?', opts: ['Menghubungi keluarga saat jam istirahat dan tetap fokus bekerja profesional', 'Meminta pulang ke Indonesia sebelum kontrak selesai', 'Sering melamun saat jam kerja berlangsung', 'Tidak mau bergaul dengan penghuni asrama lain'], scores: [4, 1, 2, 1] },
  { id: 'C9', part: 'C', title: 'Kepatuhan SOP Keselamatan', q: 'Alat pelindung diri (sarung tangan/sepatu safety) terasa agak panas saat dipakai bekerja. Sikap Anda:', opts: ['Tetap memakainya sesuai aturan keselamatan kerja tanpa kecuali', 'Melepasnya diam-diam saat atasan pergi', 'Memakainya hanya saat ada pemeriksaan', 'Mengeluh dan menolak bekerja'], scores: [4, 1, 2, 1] },
  { id: 'C10', part: 'C', title: 'Komunikasi & Laporan (Houkoku)', q: 'Tugas yang diberikan atasan sudah selesai 100% sebelum jam pulang. Apa langkah selanjutnya?', opts: ['Melapor kepada atasan bahwa tugas selesai dan menanyakan tugas berikutnya', 'Langsung bermain HP sambil menunggu jam pulang', 'Bersembunyi di ruang istirahat', 'Pulang lebih awal tanpa izin'], scores: [4, 1, 1, 1] },
  { id: 'C11', part: 'C', title: 'Kontrol Emosi', q: 'Terjadi kesalahpahaman kecil dengan rekan kerja satu tim akibat perbedaan bahasa. Sikap Anda:', opts: ['Mengajak bicara baik-baik dengan tenang untuk meluruskan maksud', 'Memarahi rekan tersebut di depan umum', 'Mendiamkannya selama berminggu-minggu', 'Mengadukan hal sepele untuk menjatuhkannya'], scores: [4, 1, 2, 1] },
  { id: 'C12', part: 'C', title: 'Kegigihan Belajar (Persistency)', q: 'Menghafal kosakata dan huruf Kanji Jepang terasa sulit di bulan-bulan pertama pelatihan di LPK. Sikap Anda:', opts: ['Membuat jadwal belajar tambahan mandiri setiap hari sampai hafal', 'Menyerah dan jarang masuk kelas', 'Menyalahkan pengajar karena materinya sulit', 'Hanya belajar saat akan ujian saja'], scores: [4, 1, 1, 2] },
  { id: 'C13', part: 'C', title: 'Kebersihan & Kerapian (5S)', q: 'Setelah selesai menggunakan meja kerja atau peralatan, kebiasaan Anda adalah:', opts: ['Membersihkan dan mengembalikan alat ke tempat semula sesuai label', 'Meninggalkannya karena ada petugas kebersihan', 'Membereskannya besok pagi saja', 'Menumpuknya di sudut ruangan'], scores: [4, 1, 2, 1] },
  { id: 'C14', part: 'C', title: 'Konsistensi Kejujuran (Cek 1)', q: 'Apakah Anda pernah merasa kesal ketika rencana Anda terganggu oleh perubahan mendadak?', opts: ['Pernah, namun saya berusaha menyesuaikan diri dengan tenang', 'Tidak pernah sama sekali seumur hidup saya merasa kesal', 'Sering marah-marah dan merusak barang', 'Langsung membatalkan semua pekerjaan'], scores: [4, 2, 1, 1] },
  { id: 'C15', part: 'C', title: 'Empati & Kepedulian', q: 'Jika bekerja di bidang pelayanan/perawatan lansia, bagaimana sikap Anda menghadapi lansia yang sulit makan?', opts: ['Membujuk dengan sabar, lembut, dan mencari tahu penyebabnya', 'Memaksanya makan dengan nada tinggi agar cepat selesai', 'Membiarkannya kelaparan agar tidak repot', 'Melaporkan bahwa lansia tersebut nakal'], scores: [4, 1, 1, 2] },
  { id: 'C16', part: 'C', title: 'Manajemen Keuangan Pribadi', q: 'Ketika menerima gaji pertama di Jepang nanti, bagaimana rencana pengelolaan keuangan Anda?', opts: ['Menyisihkan tabungan, kewajiban cicilan/keluarga, dan biaya hidup hemat', 'Menghabiskan seluruh gaji untuk belanja barang bermerek', 'Meminjam uang lagi untuk gaya hidup', 'Tidak pernah mencatat pengeluaran'], scores: [4, 1, 1, 2] },
  { id: 'C17', part: 'C', title: 'Adaptasi Budaya Jepang', q: 'Di Jepang, membuang sampah harus dipilah ketat (bakar, plastik, botol, kaleng) sesuai jadwal hari. Sikap Anda:', opts: ['Mempelajari aturan pemilahan dan mematuhinya setiap hari', 'Mencampur semua sampah dalam satu kantong agar praktis', 'Membuang sampah sembarangan di malam hari', 'Menganggap aturan tersebut tidak penting'], scores: [4, 1, 1, 1] },
  { id: 'C18', part: 'C', title: 'Kesediaan Lembur & Shift', q: 'Pada musim panen atau jadwal padat, perusahaan meminta lembur sesuai aturan ketenagakerjaan Jepang. Respons Anda:', opts: ['Bersedia membantu tim selama kondisi fisik sehat dan sesuai aturan', 'Selalu menolak dengan berbagai alasan', 'Mau lembur tapi bekerja sangat lambat', 'Meminta bayaran di luar kesepakatan kontrak'], scores: [4, 1, 2, 1] },
  { id: 'C19', part: 'C', title: 'Konsistensi Sikap Kerja (Cek 2)', q: 'Jika Anda melakukan kesalahan kecil dalam pencatatan data, apa yang paling tepat dilakukan?', opts: ['Segera melapor dan memperbaiki data sesuai prosedur koreksi', 'Menghapusnya diam-diam tanpa memberi tahu siapa pun', 'Membiarkannya karena menganggap tidak akan ketahuan', 'Menyalahkan sistem komputer'], scores: [4, 1, 1, 1] },
  { id: 'C20', part: 'C', title: 'Komitmen Kontrak Kerja', q: 'Kontrak kerja Tokutei Ginou umumnya berdurasi hingga 3–5 tahun. Kesiapan mental Anda:', opts: ['Siap berkomitmen penuh menyelesaikan kontrak dengan prestasi baik', 'Coba-coba dulu 3 bulan, kalau capek pulang', 'Tergantung ajakan teman satu daerah', 'Belum memikirkan jangka panjang'], scores: [4, 1, 1, 2] },

  // =========================================================
  // BAGIAN D: PEMETAAN MINAT BIDANG KERJA (10 SOAL)
  // =========================================================
  { id: 'D1', part: 'D', title: 'Minat Aktivitas Harian', q: 'Aktivitas kerja mana yang paling membuat Anda nyaman dan bersemangat?', opts: ['Merawat, membantu, dan berinteraksi dengan lansia (Medical/Caregiver)', 'Bekerja di alam terbuka, merawat tanaman, dan panen (Outdoor/Pertanian)', 'Merakit, memperbaiki mesin, atau alat teknis (Mechanical/Practical)', 'Melayani tamu, menyiapkan hidangan, dan hospitality (Social Service)'], interestMap: ['Medical', 'Outdoor', 'Mechanical', 'Social Service'] },
  { id: 'D2', part: 'D', title: 'Lingkungan Kerja Favorit', q: 'Lingkungan kerja seperti apa yang paling Anda sukai?', opts: ['Panti lansia / fasilitas kesehatan yang bersih dan teratur', 'Lahan pertanian, greenhouse, atau perkebunan', 'Pabrik manufaktur, bengkel, atau proyek konstruksi', 'Restoran, hotel, atau dapur profesional'], interestMap: ['Medical', 'Outdoor', 'Practical', 'Social Service'] },
  { id: 'D3', part: 'D', title: 'Kelebihan Diri Utama', q: 'Orang terdekat biasanya memuji Anda karena sifat apa?', opts: ['Sabar, empati tinggi, dan telaten mengurus orang lain', 'Kuat fisik, tahan cuaca, dan senang bercocok tanam', 'Teliti dengan alat teknik dan hitungan ukuran', 'Ramah, cekatan melayani, dan komunikatif'], interestMap: ['Medical', 'Outdoor', 'Mechanical', 'Social Service'] },
  { id: 'D4', part: 'D', title: 'Tantangan Kerja yang Siap Dihadapi', q: 'Tantangan kerja mana yang paling siap Anda jalani di Jepang?', opts: ['Mendampingi lansia makan, mandi, dan menjaga kesehatannya dengan sabar', 'Bekerja di ladang/greenhouse mengikuti musim tanam dan panen', 'Mengoperasikan mesin produksi atau pekerjaan konstruksi fisik', 'Bekerja cepat di jam sibuk restoran/perhotelan'], interestMap: ['Medical', 'Outdoor', 'Practical', 'Social Service'] },
  { id: 'D5', part: 'D', title: 'Kepuasan Kerja', q: 'Anda merasa paling puas setelah bekerja apabila:', opts: ['Melihat orang yang Anda rawat tersenyum sehat dan nyaman', 'Melihat tanaman tumbuh subur dan hasil panen melimpah', 'Berhasil menyelesaikan rakitan/perbaikan teknis dengan presisi', 'Melihat pelanggan puas dengan pelayanan dan hidangan'], interestMap: ['Medical', 'Outdoor', 'Mechanical', 'Social Service'] },
  { id: 'D6', part: 'D', title: 'Keterampilan Praktis Favorit', q: 'Jika mengikuti pelatihan keterampilan selama 1 bulan, mana yang paling Anda pilih?', opts: ['Teknik pertolongan pertama, komunikasi lansia, dan kesehatan', 'Teknik budidaya sayuran/buah, pemupukan, dan panen modern', 'Teknik pengoperasian mesin pabrik dan kelistrikan dasar', 'Teknik tata boga, penyajian makanan, dan layanan perhotelan'], interestMap: ['Medical', 'Outdoor', 'Mechanical', 'Social Service'] },
  { id: 'D7', part: 'D', title: 'Preferensi Interaksi Sosial', q: 'Seberapa banyak interaksi dengan orang lain yang Anda inginkan saat bekerja?', opts: ['Sangat sering mendampingi dan mengobrol hangat dengan orang yang dirawat', 'Lebih banyak fokus merawat tanaman/hasil bumi bersama tim kecil', 'Fokus pada mesin, alat kerja, atau bangunan sesuai gambar kerja', 'Aktif menyambut dan melayani banyak pelanggan setiap hari'], interestMap: ['Medical', 'Outdoor', 'Practical', 'Social Service'] },
  { id: 'D8', part: 'D', title: 'Ketahanan Kondisi Kerja', q: 'Kondisi kerja mana yang paling tidak menjadi masalah bagi Anda?', opts: ['Jadwal shift pagi/malam di dalam ruangan ber-AC untuk menjaga lansia', 'Terkena sinar matahari pagi atau udara sejuk di lahan pertanian', 'Suara mesin pabrik atau pekerjaan fisik konstruksi di lapangan', 'Berdiri lama melayani tamu dan menyiapkan pesanan di dapur'], interestMap: ['Medical', 'Outdoor', 'Mechanical', 'Social Service'] },
  { id: 'D9', part: 'D', title: 'Peran dalam Keluarga/Lingkungan', q: 'Di rumah atau lingkungan sekitar, Anda paling sering diandalkan untuk:', opts: ['Merawat anggota keluarga yang sakit atau menemani orang tua', 'Mengurus kebun, tanaman hias, atau hewan peliharaan', 'Memperbaiki perabot, motor, atau instalasi listrik rumah', 'Membantu memasak dan menjamu tamu saat ada acara'], interestMap: ['Medical', 'Outdoor', 'Practical', 'Social Service'] },
  { id: 'D10', part: 'D', title: 'Rencana Karier Jangka Panjang', q: 'Setelah pulang dari Jepang nanti, pengalaman bidang apa yang ingin Anda kembangkan?', opts: ['Layanan kesehatan / perawatan profesional (Caregiver)', 'Agribisnis, pertanian modern, atau perkebunan mandiri', 'Bengkel teknik, manufaktur, atau kontraktor bangunan', 'Usaha kuliner, restoran, atau perhotelan'], interestMap: ['Medical', 'Outdoor', 'Mechanical', 'Social Service'] }
];

// Pengacak urutan pilihan jawaban (Fisher-Yates Shuffle) setiap sesi tes dimulai
function buildShuffledPsikotesSession() {
  return RAW_PSIKOTES_QUESTIONS.map(q => {
    const indexedOpts = q.opts.map((text, originalIdx) => ({ text, originalIdx }));
    for (let i = indexedOpts.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indexedOpts[i], indexedOpts[j]] = [indexedOpts[j], indexedOpts[i]];
    }

    const shuffledOpts = indexedOpts.map(item => item.text);
    const newAns = q.ans !== undefined
      ? indexedOpts.findIndex(item => item.originalIdx === q.ans)
      : undefined;
    const newScores = q.scores
      ? indexedOpts.map(item => q.scores[item.originalIdx])
      : undefined;
    const newInterestMap = q.interestMap
      ? indexedOpts.map(item => q.interestMap[item.originalIdx])
      : undefined;

    return {
      ...q,
      opts: shuffledOpts,
      ans: newAns,
      scores: newScores,
      interestMap: newInterestMap
    };
  });
}
