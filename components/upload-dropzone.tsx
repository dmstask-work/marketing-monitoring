"use client";

import { useRef, useState } from "react";
import { UploadCloud, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface UploadDropzoneProps {
  onFiles: (crm: File | null, smirs: File | null) => void;
}

export function UploadDropzone({ onFiles }: UploadDropzoneProps) {
  const [crmFile, setCrmFile] = useState<File | null>(null);
  const [smirsFile, setSmirsFile] = useState<File | null>(null);
  const crmRef = useRef<HTMLInputElement>(null);
  const smirsRef = useRef<HTMLInputElement>(null);

  const handleCrm = (f: File | null) => {
    setCrmFile(f);
    onFiles(f, smirsFile);
  };
  const handleSmirs = (f: File | null) => {
    setSmirsFile(f);
    onFiles(crmFile, f);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload Data CSV</CardTitle>
        <CardDescription>
          Opsional — gunakan data contoh atau unggah file CSV Anda sendiri.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <div
            className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-4 text-center transition-colors hover:bg-muted/50"
            onClick={() => crmRef.current?.click()}
          >
            <UploadCloud className="size-5 text-muted-foreground" />
            <div className="text-sm font-medium">
              {crmFile ? crmFile.name : "CRM (Qiscus) CSV"}
            </div>
            <div className="text-xs text-muted-foreground">
              Customer Name, Phone, Source, Channel
            </div>
            {crmFile && (
              <Button
                variant="ghost"
                size="sm"
                className="text-destructive"
                onClick={(e) => { e.stopPropagation(); handleCrm(null); }}
              >
                <X className="size-3" /> Hapus
              </Button>
            )}
            <input
              ref={crmRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={(e) => handleCrm(e.target.files?.[0] ?? null)}
            />
          </div>

          <div
            className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-4 text-center transition-colors hover:bg-muted/50"
            onClick={() => smirsRef.current?.click()}
          >
            <UploadCloud className="size-5 text-muted-foreground" />
            <div className="text-sm font-medium">
              {smirsFile ? smirsFile.name : "SMIRS Rawat Jalan CSV"}
            </div>
            <div className="text-xs text-muted-foreground">
              Nama Pasien, Tgl Registrasi, Pengunjung
            </div>
            {smirsFile && (
              <Button
                variant="ghost"
                size="sm"
                className="text-destructive"
                onClick={(e) => { e.stopPropagation(); handleSmirs(null); }}
              >
                <X className="size-3" /> Hapus
              </Button>
            )}
            <input
              ref={smirsRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={(e) => handleSmirs(e.target.files?.[0] ?? null)}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}