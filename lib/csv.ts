import Papa from "papaparse";
import type {
  CrmCustomer,
  DashboardData,
  SmirsPatient,
  Source,
} from "./types";
import { normalizePhone } from "./sample-data";

export interface ParseResult {
  data: DashboardData;
  errors: string[];
}

const SOURCE_MAP: Record<string, Source> = {
  whatsapp: "WhatsApp",
  wa: "WhatsApp",
  instagram: "Instagram",
  ig: "Instagram",
  tiktok: "TikTok",
  website: "Website",
  web: "Website",
  organic: "Organic",
  walkin: "Organic",
  mou: "MOU",
  event: "Event",
};

function mapSource(raw: string): Source {
  const key = raw.toLowerCase().replace(/[^a-z]/g, "");
  return SOURCE_MAP[key] ?? "Organic";
}

function parseDate(raw: string): string {
  if (!raw) return "";
  // Try ISO first
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10);
  // Try DD/MM/YYYY or DD-MM-YYYY
  const m = raw.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
  if (m) return `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  return raw;
}

function parseCrm(rows: Record<string, string>[]): CrmCustomer[] {
  return rows.map((r, i) => {
    const name = r["Customer Name"] ?? r["Nama"] ?? r["name"] ?? "";
    const phone = r["Phone Number"] ?? r["Phone"] ?? r["No HP"] ?? "";
    const email = r["Email"] ?? "";
    const properties = r["Customer Properties"] ?? r["Properties"] ?? "";
    const createdAt = parseDate(
      r["Create At"] ?? r["Created At"] ?? r["Tanggal"] ?? ""
    );
    const source = mapSource(r["Source"] ?? "");
    const channelName = r["Channel Name"] ?? r["Channel"] ?? "";

    return {
      id: `CRM-${i + 1}`,
      name,
      phone,
      email,
      properties,
      createdAt,
      source,
      channelName,
    };
  });
}

function parseSmirs(rows: Record<string, string>[]): SmirsPatient[] {
  return rows.map((r, i) => {
    const umur = parseInt(r["UMUR"] ?? "0", 10) || 0;
    return {
      noRm: r["NO. RM"] ?? r["No RM"] ?? `RM-${i + 1}`,
      nama: r["NAMA PASIEN"] ?? r["Nama"] ?? "",
      tglRegistrasi: parseDate(r["TGL REGISTRASI"] ?? r["Tanggal"] ?? ""),
      tglLahir: parseDate(r["TGL LAHIR"] ?? ""),
      umur,
      provinsi: r["PROVINSI"] ?? "",
      kewarganegaraan: r["KEWARGANEGARAAN"] ?? "",
      negara: r["NEGARA"] ?? "",
      noRegistrasi: r["NO REGISTRASI"] ?? "",
      alamat: r["ALAMAT"] ?? "",
      kota: r["KOTA/KABUPATEN"] ?? r["KOTA"] ?? "",
      pengunjung: (r["PENGUNJUNG (BARU/LAMA)"] ?? "BARU").toUpperCase().includes("LAMA")
        ? "LAMA"
        : "BARU",
      instalasi: r["INSTALASI"] ?? "",
      caraBayar: r["CARA BAYAR"] ?? "",
      prosedurMasuk: r["PROSEDUR MASUK"] ?? "",
      caraMasuk: r["CARA MASUK"] ?? "",
      rujukan: r["RUJUKAN"] ?? "",
      dokterReservasi: r["DOKTER RESERVASI"] ?? "",
      dokterRegistrasi: r["DOKTER REGISTRASI"] ?? "",
      dpjp: r["DPJP (DOKTER PENANGGUNGJAWAB PASIEN)"] ?? r["DPJP"] ?? "",
    };
  });
}

export function parseCsvFiles(
  crmFile: File | null,
  smirsFile: File | null
): Promise<ParseResult> {
  return new Promise((resolve) => {
    const errors: string[] = [];
    let crm: CrmCustomer[] = [];
    let smirs: SmirsPatient[] = [];

    const done = () => {
      resolve({
        data: {
          crm,
          smirs,
          followers: [],
          mou: [],
          events: [],
        },
        errors,
      });
    };

    let pending = 0;
    const finish = () => {
      pending--;
      if (pending <= 0) done();
    };

    if (crmFile) {
      pending++;
      Papa.parse<Record<string, string>>(crmFile, {
        header: true,
        skipEmptyLines: true,
        complete: (result) => {
          crm = parseCrm(result.data as Record<string, string>[]);
          if (result.errors.length) {
            errors.push(`CRM CSV: ${result.errors[0].message}`);
          }
          finish();
        },
        error: (err) => {
          errors.push(`CRM CSV: ${err.message}`);
          finish();
        },
      });
    }

    if (smirsFile) {
      pending++;
      Papa.parse<Record<string, string>>(smirsFile, {
        header: true,
        skipEmptyLines: true,
        complete: (result) => {
          smirs = parseSmirs(result.data as Record<string, string>[]);
          if (result.errors.length) {
            errors.push(`SMIRS CSV: ${result.errors[0].message}`);
          }
          finish();
        },
        error: (err) => {
          errors.push(`SMIRS CSV: ${err.message}`);
          finish();
        },
      });
    }

    if (pending === 0) done();
  });
}

export { normalizePhone };