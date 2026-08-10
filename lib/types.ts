export type Source =
  | "WhatsApp"
  | "Instagram"
  | "TikTok"
  | "Website"
  | "Organic"
  | "MOU"
  | "Event";

export interface CrmCustomer {
  id: string;
  name: string;
  phone: string;
  email: string;
  properties: string;
  createdAt: string; // ISO
  source: Source;
  channelName: string;
}

export interface SmirsPatient {
  noRm: string;
  nama: string;
  tglRegistrasi: string; // ISO
  tglLahir: string;
  umur: number;
  provinsi: string;
  kewarganegaraan: string;
  negara: string;
  noRegistrasi: string;
  alamat: string;
  kota: string;
  pengunjung: "BARU" | "LAMA";
  instalasi: string;
  caraBayar: string;
  prosedurMasuk: string;
  caraMasuk: string;
  rujukan: string;
  dokterReservasi: string;
  dokterRegistrasi: string;
  dpjp: string;
}

export interface FollowerMonth {
  month: string; // "2026-01"
  label: string; // "Jan"
  instagram: number;
  tiktok: number;
}

export interface MouRecord {
  id: string;
  name: string;
  partner: string;
  startDate: string;
  endDate: string;
  visitors: number;
}

export interface EventRecord {
  id: string;
  name: string;
  date: string;
  leads: number;
  visitors: number;
}

export interface MergedPatient {
  smirs: SmirsPatient;
  crm?: CrmCustomer;
  source: Source;
  matched: boolean;
}

export interface DashboardData {
  crm: CrmCustomer[];
  smirs: SmirsPatient[];
  followers: FollowerMonth[];
  mou: MouRecord[];
  events: EventRecord[];
}