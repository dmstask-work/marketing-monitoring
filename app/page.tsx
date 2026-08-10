"use client";

import { useCallback, useMemo, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  UserCheck,
  TrendingUp,
  Users,
  HeartPulse,
  Calendar,
  BarChart3,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { KpiCard } from "@/components/kpi-card";
import { VisitorsTrendChart, SourceBarChart, NewOldDonut, FollowerLineChart } from "@/components/charts";
import { UploadDropzone } from "@/components/upload-dropzone";
import { generateSampleData } from "@/lib/sample-data";
import { parseCsvFiles } from "@/lib/csv";
import { computeKpis, formatNumber, formatPercent, formatSigned, mergeData, monthlyVisitors, sourceBreakdown, channelBreakdown } from "@/lib/metrics";
import type { DashboardData } from "@/lib/types";

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData>(() => generateSampleData());
  const [loading, setLoading] = useState(false);
  const [csvErrors, setCsvErrors] = useState<string[]>([]);

  const merged = useMemo(() => mergeData(data), [data]);
  const kpis = useMemo(() => computeKpis(data, merged), [data, merged]);
  const monthly = useMemo(() => monthlyVisitors(merged), [merged]);
  const sources = useMemo(() => sourceBreakdown(merged), [merged]);
  const channels = useMemo(() => channelBreakdown(data), [data]);

  const handleFiles = useCallback(async (crm: File | null, smirs: File | null) => {
    if (!crm && !smirs) {
      setData(generateSampleData());
      setCsvErrors([]);
      return;
    }
    setLoading(true);
    setCsvErrors([]);
    try {
      const result = await parseCsvFiles(crm, smirs);
      if (result.errors.length) setCsvErrors(result.errors);
      // Merge uploaded data with sample followers/mou/events
      setData({
        ...result.data,
        followers: data.followers,
        mou: data.mou,
        events: data.events,
      });
    } catch {
      setCsvErrors(["Gagal memproses file CSV."]);
    } finally {
      setLoading(false);
    }
  }, [data.followers, data.mou, data.events]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <HeartPulse className="size-5 text-primary" />
            <h1 className="text-base font-semibold">Dashboard Marketing RS UNIMUS</h1>
          </div>
          <Badge variant="outline" className="text-xs">
            {new Date().toLocaleDateString("id-ID", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </Badge>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 p-4">
        {/* Upload */}
        <UploadDropzone onFiles={handleFiles} />

        {loading && (
          <div className="flex items-center justify-center py-8 text-sm text-muted-foreground">
            Memproses data...
          </div>
        )}

        {csvErrors.length > 0 && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
            {csvErrors.map((e, i) => <div key={i}>{e}</div>)}
          </div>
        )}

        {!loading && (
          <>
            {/* KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <KpiCard
                title="Total Pengunjung"
                value={formatNumber(kpis.totalVisitors)}
                description="12 bulan terakhir"
                icon={Users}
                trend={{ value: `${kpis.newVisitors} baru / ${kpis.oldVisitors} lama`, positive: kpis.newRate > 50 }}
              />
              <KpiCard
                title="Pengunjung Baru"
                value={formatPercent(kpis.newRate)}
                description="dari total pengunjung"
                icon={Activity}
                trend={{ value: `${formatNumber(kpis.newVisitors)} orang`, positive: true }}
              />
              <KpiCard
                title="Lead by Source"
                value={formatNumber(data.crm.length)}
                description="total lead CRM"
                icon={BarChart3}
              />
              <KpiCard
                title="CRM Match Rate"
                value={formatPercent(kpis.matchRate)}
                description={`${formatNumber(kpis.matchedCount)} pasien teridentifikasi`}
                icon={UserCheck}
                trend={{ value: `${kpis.matchedCount} matched`, positive: kpis.matchRate > 40 }}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <KpiCard
                title="MOU Visitors"
                value={formatNumber(kpis.totalMouVisitors)}
                description="total dari kerjasama MOU"
                icon={TrendingUp}
              />
              <KpiCard
                title="Event Leads"
                value={formatNumber(kpis.totalEventLeads)}
                description="lead dari event"
                icon={Calendar}
                trend={{ value: `${formatNumber(kpis.totalEventVisitors)} jadi pasien`, positive: true }}
              />
              <KpiCard
                title="Follower Net"
                value={formatSigned(kpis.followerNet)}
                description="Instagram + TikTok"
                icon={ArrowUpRight}
                trend={{ value: `IG: ${formatSigned(kpis.followerNetIg)} · TT: ${formatSigned(kpis.followerNetTt)}`, positive: kpis.followerNet >= 0 }}
              />
              <KpiCard
                title="Total Event Visitors"
                value={formatNumber(kpis.totalEventVisitors)}
                description="konversi dari event"
                icon={Users}
              />
            </div>

            {/* Tabs: Charts & Tables */}
            <Tabs defaultValue="overview">
              <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="sources">Source & Channel</TabsTrigger>
                <TabsTrigger value="followers">Followers</TabsTrigger>
                <TabsTrigger value="mou">MOU & Event</TabsTrigger>
              </TabsList>

              {/* Overview */}
              <TabsContent value="overview" className="space-y-4">
                <div className="grid gap-4 lg:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Trend Pengunjung</CardTitle>
                      <CardDescription>Per bulan (SMIRS Rawat Jalan)</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <VisitorsTrendChart data={monthly} />
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle>Baru vs Lama</CardTitle>
                      <CardDescription>Rasio pengunjung</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <NewOldDonut
                        data={[
                          { name: "Baru", value: kpis.newVisitors },
                          { name: "Lama", value: kpis.oldVisitors },
                        ]}
                      />
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Sources */}
              <TabsContent value="sources" className="space-y-4">
                <div className="grid gap-4 lg:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Pengunjung by Source</CardTitle>
                      <CardDescription>Crosscheck CRM vs SMIRS</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <SourceBarChart data={sources} />
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle>Channel Breakdown</CardTitle>
                      <CardDescription>Detail channel CRM</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Channel</TableHead>
                            <TableHead className="text-right">Lead</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {channels.map((c) => (
                            <TableRow key={c.channel}>
                              <TableCell>{c.channel}</TableCell>
                              <TableCell className="text-right tabular-nums">{formatNumber(c.count)}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Followers */}
              <TabsContent value="followers" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Pertumbuhan Followers</CardTitle>
                    <CardDescription>Instagram & TikTok - 12 bulan</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <FollowerLineChart data={data.followers} />
                  </CardContent>
                </Card>
              </TabsContent>

              {/* MOU & Event */}
              <TabsContent value="mou" className="space-y-4">
                <div className="grid gap-4 lg:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Kerjasama MOU</CardTitle>
                      <CardDescription>Partner & jumlah pengunjung</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Nama</TableHead>
                            <TableHead>Partner</TableHead>
                            <TableHead className="text-right">Visitors</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {data.mou.map((m) => (
                            <TableRow key={m.id}>
                              <TableCell className="max-w-[180px] truncate" title={m.name}>{m.name}</TableCell>
                              <TableCell>{m.partner}</TableCell>
                              <TableCell className="text-right tabular-nums">{formatNumber(m.visitors)}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle>Event</CardTitle>
                      <CardDescription>Lead & konversi</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Event</TableHead>
                            <TableHead className="text-right">Leads</TableHead>
                            <TableHead className="text-right">Visitors</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {data.events.map((e) => (
                            <TableRow key={e.id}>
                              <TableCell className="max-w-[180px] truncate" title={e.name}>{e.name}</TableCell>
                              <TableCell className="text-right tabular-nums">{formatNumber(e.leads)}</TableCell>
                              <TableCell className="text-right tabular-nums">{formatNumber(e.visitors)}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </>
        )}
      </main>
    </div>
  );
}