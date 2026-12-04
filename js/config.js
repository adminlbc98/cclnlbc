const SUPABASE_URL = 'https://ybpqnlfjbmtkckgbmsxs.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlicHFubGZqYm10a2NrZ2Jtc3hzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMzYwMjEsImV4cCI6MjExMTkxMjAyMX0.gQ0UreZBfBvnp7F3B6AfPGoAQveCB1mh9u1CeQ1Z8MM';
const ADMIN_PASSWORD = '1998';
const LOGO_URL = 'logo-lpk.png';

const headers = {
  'apikey': SUPABASE_KEY,
  'Authorization': `Bearer ${SUPABASE_KEY}`,
  'Content-Type': 'application/json',
  'Prefer': 'return=representation'
};

let state = {
  students: [],
  role: null,
  currentStudentId: null,
  adminSelectedStudentId: null,
  adminSearchQuery: '',
  loginTab: 'student',
  editingPaymentRows: {}
};

function getPaymentRowKey(studentId, idx) {
  return `${studentId}__${idx}`;
}

function mapStudentFromDB(row) {
  const cicilanList = (row.cicilan || [])
    .slice()
    .sort((a, b) => Number(a.urutan) - Number(b.urutan))
    .map((c, index) => ({
      id: c.id,
      no: Number(c.urutan) || (index + 1),
      nominal: Number(c.nominal_tagihan || 0),
      terbayar: Number(c.terbayar || 0),
      tanggal: c.tanggal_bayar || '',
      editableNominal: false
    }));

  for (let i = cicilanList.length + 1; i <= 6; i++) {
    cicilanList.push({
      id: null,
      no: i,
      nominal: 0,
      terbayar: 0,
      tanggal: '',
      editableNominal: false
    });
  }

  return {
    id: row.id,
    nama: row.nama || '',
    batch: row.batch || '',
    penempatan: row.penempatan || '',
    program: row.program || '',
    batasMulai: row.batas_mulai || '',
    hutangLPK: Number(row.hutang_lpk || 0),
    kelasTambahan: Number(row.kelas_tambahan || 0),
    cicilan: cicilanList
  };
}

async function fetchAllStudents() {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/siswa?select=*,cicilan(*)&order=created_at.desc`, { headers });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || data.details || `Status ${res.status}`);
  }
  state.students = (data || []).map(mapStudentFromDB);
  if (state.students.length > 0 && !state.students.some(s => s.id === state.adminSelectedStudentId)) {
    state.adminSelectedStudentId = state.students[0].id;
  }
}

async function fetchSingleStudent(studentId) {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/siswa?id=eq.${encodeURIComponent(studentId)}&select=*,cicilan(*)`,
    { headers }
  );
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || data.details || `Status ${res.status}`);
  }
  if (!data || data.length === 0) return null;
  return mapStudentFromDB(data[0]);
}
