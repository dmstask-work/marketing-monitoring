import type {
  CrmCustomer,
  DashboardData,
  EventRecord,
  FollowerMonth,
  MouRecord,
  SmirsPatient,
  Source,
} from "./types";

// Deterministic PRNG so demo data is stable across reloads
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST_NAMES = [
  "Budi", "Siti", "Agus", "Dewi", "Rudi", "Sri", "Joko", "Rina", "Andi",
  "Fitri", "Bambang", "Yuni", "Hendra", "Lina", "Dedi", "Maya", "Eko",
  "Nurul", "Wawan", "Ratna", "Ahmad", "Putri", "Doni", "Sari", "Fajar",
  "Intan", "Rizky", "Wulan", "Bayu", "Citra", "Arif", "Dian", "Galih",
  "Hesti", "Iwan", "Kartika", "Lukman", "Mega", "Nanda", "Oki",
];

const LAST_NAMES = [
  "Santoso", "Wijaya", "Saputra", "Hidayat", "Nugroho", "Pratama",
  "Ramadhan", "Susanto", "Kurniawan", "Setiawan", "Lestari", "Utami",
  "Handayani", "Wulandari", "Puspita", "Anggraini", "Firmansyah",
  "Maulana", "Rahmawati", "Yulianto", "Hartono", "Gunawan", "Halim",
  "Iskandar", "Junaedi", "Kusuma", "Mulyadi", "Ningsih", "Purnomo",
];

const KOTA = [
  "Semarang", "Demak", "Kendal", "Ungaran", "Salatiga", "Kudus",
  "Pati", "Rembang", "Blora", "Grobogan", "Pekalongan", "Tegal",
];

const PROVINSI = ["Jawa Tengah", "Jawa Timur", "DI Yogyakarta", "Jawa Barat"];

const INSTALASI = ["Rawat Jalan", "IGD", "Rawat Inap"];

const CARA_BAYAR = ["BPJS", "Umum", "Asuransi", "Perusahaan"];

const CARA_MASUK = ["Datang Sendiri", "Rujukan", "Ambulans"];

const RUJUKAN = ["Puskesmas", "Klinik", "RS Lain", "Tidak Ada"];

const DOKTER = [
  "dr. Andika Sp.PD", "dr. Ratih Sp.A", "dr. Bayu Sp.OG",
  "dr. Sari Sp.M", "dr. Hendra Sp.B", "dr. Maya Sp.JP",
  "dr. Rizky Sp.THT", "dr. Citra Sp.KK", "dr. Galih Sp.U",
];

const CHANNELS: Record<Exclude<Source, "MOU" | "Event">, string[]> = {
  WhatsApp: ["WhatsApp - Registrasi", "WhatsApp - CS", "WhatsApp - Marketing"],
  Instagram: ["Instagram DM", "Instagram Story", "Instagram Post"],
  TikTok: ["TikTok DM", "TikTok Comment"],
  Website: ["Website Form", "Website Chat", "Website Booking"],
  Organic: ["Walk-in", "Telepon", "Rekomendasi"],
};

const SOURCES: Source[] = [
  "WhatsApp", "Instagram", "TikTok", "Website", "Organic",
];

function pad(n: number) {
  return n.toString().padStart(2, "0");
}

function isoDate(y: number, m: number, d: number) {
  return `${y}-${pad(m)}-${pad(d)}`;
}

function randomPhone(rnd: () => number) {
  const prefix = ["0812", "0813", "0821", "0857", "0896", "0878"];
  const p = prefix[Math.floor(rnd() * prefix.length)];
  let rest = "";
  for (let i = 0; i < 8; i++) rest += Math.floor(rnd() * 10);
  return `${p}${rest}`;
}

function normalizePhone(phone: string) {
  return phone.replace(/\D/g, "").replace(/^0/, "62");
}

export function generateSampleData(): DashboardData {
  const rnd = mulberry32(20260810);
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  // ---- CRM customers ----
  const crm: CrmCustomer[] = [];
  const crmCount = 240;
  for (let i = 0; i < crmCount; i++) {
    const source = SOURCES[Math.floor(rnd() * SOURCES.length)];
    const channel =
      source === "Organic" || source === "MOU" || source === "Event"
        ? "Organic"
        : CHANNELS[source][Math.floor(rnd() * CHANNELS[source].length)];

    // createdAt within last 12 months
    const monthsAgo = Math.floor(rnd() * 12);
    const day = 1 + Math.floor(rnd() * 28);
    const date = new Date(
      currentYear,
      currentMonth - 1 - monthsAgo,
      day
    );
    const createdAt = date.toISOString().slice(0, 10);

    const name = `${FIRST_NAMES[Math.floor(rnd() * FIRST_NAMES.length)]} ${
      LAST_NAMES[Math.floor(rnd() * LAST_NAMES.length)]
    }`;

    crm.push({
      id: `CRM-${i + 1}`,
      name,
      phone: randomPhone(rnd),
      email: `${name.toLowerCase().replace(/\s+/g, ".")}@gmail.com`,
      properties: "Prospek",
      createdAt,
      source,
      channelName: channel,
    });
  }

  // ---- SMIRS patients ----
  const smirs: SmirsPatient[] = [];
  const smirsCount = 320;
  for (let i = 0; i < smirsCount; i++) {
    const monthsAgo = Math.floor(rnd() * 12);
    const day = 1 + Math.floor(rnd() * 28);
    const date = new Date(
      currentYear,
      currentMonth - 1 - monthsAgo,
      day
    );
    const tglRegistrasi = date.toISOString().slice(0, 10);

    const birthYear = 1950 + Math.floor(rnd() * 60);
    const birthMonth = 1 + Math.floor(rnd() * 12);
    const birthDay = 1 + Math.floor(rnd() * 28);
    const tglLahir = isoDate(birthYear, birthMonth, birthDay);
    const umur = currentYear - birthYear;

    const nama = `${FIRST_NAMES[Math.floor(rnd() * FIRST_NAMES.length)]} ${
      LAST_NAMES[Math.floor(rnd() * LAST_NAMES.length)]
    }`;

    smirs.push({
      noRm: `RM-${10000 + i}`,
      nama,
      tglRegistrasi,
      tglLahir,
      umur,
      provinsi: PROVINSI[Math.floor(rnd() * PROVINSI.length)],
      kewarganegaraan: "WNI",
      negara: "Indonesia",
      noRegistrasi: `REG-${20000 + i}`,
      alamat: `Jl. Contoh No. ${1 + Math.floor(rnd() * 200)}`,
      kota: KOTA[Math.floor(rnd() * KOTA.length)],
      pengunjung: rnd() > 0.45 ? "BARU" : "LAMA",
      instalasi: INSTALASI[Math.floor(rnd() * INSTALASI.length)],
      caraBayar: CARA_BAYAR[Math.floor(rnd() * CARA_BAYAR.length)],
      prosedurMasuk: "Registrasi",
      caraMasuk: CARA_MASUK[Math.floor(rnd() * CARA_MASUK.length)],
      rujukan: RUJUKAN[Math.floor(rnd() * RUJUKAN.length)],
      dokterReservasi: DOKTER[Math.floor(rnd() * DOKTER.length)],
      dokterRegistrasi: DOKTER[Math.floor(rnd() * DOKTER.length)],
      dpjp: DOKTER[Math.floor(rnd() * DOKTER.length)],
    });
  }

  // ---- Followers (12 months) ----
  const followers: FollowerMonth[] = [];
  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
  ];
  let ig = 8200;
  let tt = 5400;
  for (let i = 11; i >= 0; i--) {
    const d = new Date(currentYear, currentMonth - 1 - i, 1);
    const m = d.getMonth();
    const y = d.getFullYear();
    ig += Math.floor(rnd() * 400) - 80;
    tt += Math.floor(rnd() * 350) - 60;
    followers.push({
      month: `${y}-${pad(m + 1)}`,
      label: monthNames[m],
      instagram: ig,
      tiktok: tt,
    });
  }

  // ---- MOU ----
  const mou: MouRecord[] = [
    {
      id: "MOU-1",
      name: "Kerjasama PT Sehat Sejahtera",
      partner: "PT Sehat Sejahtera",
      startDate: "2025-06-01",
      endDate: "2026-05-31",
      visitors: 42,
    },
    {
      id: "MOU-2",
      name: "Kerjasama Universitas Diponegoro",
      partner: "Universitas Diponegoro",
      startDate: "2025-09-01",
      endDate: "2026-08-31",
      visitors: 28,
    },
    {
      id: "MOU-3",
      name: "Kerjasama BPJS Ketenagakerjaan",
      partner: "BPJS Ketenagakerjaan",
      startDate: "2025-01-01",
      endDate: "2026-12-31",
      visitors: 65,
    },
    {
      id: "MOU-4",
      name: "Kerjasama PT Kimia Farma",
      partner: "PT Kimia Farma",
      startDate: "2026-01-01",
      endDate: "2026-12-31",
      visitors: 19,
    },
  ];

  // ---- Events ----
  const events: EventRecord[] = [
    {
      id: "EVT-1",
      name: "Seminar Kesehatan Jantung",
      date: "2026-01-18",
      leads: 34,
      visitors: 22,
    },
    {
      id: "EVT-2",
      name: "Pemeriksaan Kesehatan Gratis",
      date: "2026-02-10",
      leads: 51,
      visitors: 40,
    },
    {
      id: "EVT-3",
      name: "Webinar Parenting",
      date: "2026-03-05",
      leads: 27,
      visitors: 15,
    },
    {
      id: "EVT-4",
      name: "Fun Walk Sehat",
      date: "2026-04-22",
      leads: 63,
      visitors: 48,
    },
    {
      id: "EVT-5",
      name: "Screening Diabetes",
      date: "2026-05-14",
      leads: 45,
      visitors: 33,
    },
  ];

  return { crm, smirs, followers, mou, events };
}

export { normalizePhone };