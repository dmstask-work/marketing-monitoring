import type {
  CrmCustomer,
  DashboardData,
  MergedPatient,
  Source,
} from "./types";

function normalizeName(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function mergeData(data: DashboardData): MergedPatient[] {
  // SMIRS has no phone column, so match CRM -> SMIRS by normalized name.
  const crmByName = new Map<string, CrmCustomer>();
  for (const c of data.crm) {
    const key = normalizeName(c.name);
    if (key && !crmByName.has(key)) crmByName.set(key, c);
  }

  return data.smirs.map((s) => {
    const key = normalizeName(s.nama);
    const crm = key ? crmByName.get(key) : undefined;
    return {
      smirs: s,
      crm,
      source: crm?.source ?? "Organic",
      matched: !!crm,
    };
  });
}

export interface Kpis {
  totalVisitors: number;
  newVisitors: number;
  oldVisitors: number;
  newRate: number;
  matchedCount: number;
  matchRate: number;
  leadsBySource: Record<Source, number>;
  visitorsBySource: Record<Source, number>;
  totalMouVisitors: number;
  totalEventLeads: number;
  totalEventVisitors: number;
  followerNet: number;
  followerNetIg: number;
  followerNetTt: number;
}

export function computeKpis(
  data: DashboardData,
  merged: MergedPatient[]
): Kpis {
  const totalVisitors = merged.length;
  const newVisitors = merged.filter(
    (m) => m.smirs.pengunjung === "BARU"
  ).length;
  const oldVisitors = totalVisitors - newVisitors;
  const newRate = totalVisitors ? (newVisitors / totalVisitors) * 100 : 0;

  const matchedCount = merged.filter((m) => m.matched).length;
  const matchRate = totalVisitors ? (matchedCount / totalVisitors) * 100 : 0;

  const leadsBySource: Record<Source, number> = {
    WhatsApp: 0,
    Instagram: 0,
    TikTok: 0,
    Website: 0,
    Organic: 0,
    MOU: 0,
    Event: 0,
  };
  for (const c of data.crm) leadsBySource[c.source]++;

  const visitorsBySource: Record<Source, number> = {
    WhatsApp: 0,
    Instagram: 0,
    TikTok: 0,
    Website: 0,
    Organic: 0,
    MOU: 0,
    Event: 0,
  };
  for (const m of merged) visitorsBySource[m.source]++;

  const totalMouVisitors = data.mou.reduce((a, m) => a + m.visitors, 0);
  const totalEventLeads = data.events.reduce((a, e) => a + e.leads, 0);
  const totalEventVisitors = data.events.reduce((a, e) => a + e.visitors, 0);

  const followers = data.followers;
  const last = followers[followers.length - 1];
  const first = followers[0];
  const followerNetIg = last ? last.instagram - (first?.instagram ?? 0) : 0;
  const followerNetTt = last ? last.tiktok - (first?.tiktok ?? 0) : 0;
  const followerNet = followerNetIg + followerNetTt;

  return {
    totalVisitors,
    newVisitors,
    oldVisitors,
    newRate,
    matchedCount,
    matchRate,
    leadsBySource,
    visitorsBySource,
    totalMouVisitors,
    totalEventLeads,
    totalEventVisitors,
    followerNet,
    followerNetIg,
    followerNetTt,
  };
}

export function monthlyVisitors(merged: MergedPatient[]) {
  const map = new Map<string, number>();
  for (const m of merged) {
    const month = m.smirs.tglRegistrasi.slice(0, 7);
    map.set(month, (map.get(month) ?? 0) + 1);
  }
  return [...map.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([month, count]) => ({ month, count }));
}

export function sourceBreakdown(merged: MergedPatient[]) {
  const map = new Map<Source, number>();
  for (const m of merged) {
    map.set(m.source, (map.get(m.source) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([source, count]) => ({ source, count }))
    .sort((a, b) => b.count - a.count);
}

export function channelBreakdown(data: DashboardData) {
  const map = new Map<string, number>();
  for (const c of data.crm) {
    const key = c.channelName || c.source;
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([channel, count]) => ({ channel, count }))
    .sort((a, b) => b.count - a.count);
}

export function formatNumber(n: number) {
  return new Intl.NumberFormat("id-ID").format(n);
}

export function formatPercent(n: number) {
  return `${n.toFixed(1)}%`;
}

export function formatSigned(n: number) {
  return n > 0 ? `+${formatNumber(n)}` : formatNumber(n);
}