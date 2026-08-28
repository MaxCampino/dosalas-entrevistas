"use client";

import { useRef, useState } from "react";
import { upload } from "@vercel/blob/client";

export type CvValue = { pathname: string; filename: string } | null;

const MAX_SIZE = 10 * 1024 * 1024;

export function CvUpload({
  value,
  onChange,
}: {
  value: CvValue;
  onChange: (value: CvValue) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError(null);

    if (file.type !== "application/pdf") {
      setError("El archivo debe ser un PDF.");
      return;
    }
    if (file.size > MAX_SIZE) {
      setError("El archivo no puede superar los 10MB.");
      return;
    }

    setUploading(true);
    try {
      const blob = await upload(`cv/${crypto.randomUUID()}.pdf`, file, {
        access: "private",
        handleUploadUrl: "/api/cv/upload",
      });
      onChange({ pathname: blob.pathname, filename: file.name });
    } catch {
      setError("No se pudo subir el archivo. Intenta nuevamente.");
    } finally {
      setUploading(false);
    }
  }

  if (value) {
    return (
      <div className="flex items-center justify-between rounded-lg border border-dosalas-gris-1 bg-white px-4 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <PdfIcon />
          <span className="text-sm text-dosalas-negro truncate">{value.filename}</span>
        </div>
        <button
          type="button"
          onClick={() => onChange(null)}
          className="text-xs text-dosalas-gris-3 hover:underline flex-none ml-3"
        >
          Quitar
        </button>
      </div>
    );
  }

  return (
    <div>
      <label
        className={`flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-10 text-center cursor-pointer transition-colors ${
          uploading
            ? "border-dosalas-gris-1 bg-dosalas-perla cursor-wait"
            : "border-dosalas-gris-1 hover:border-dosalas-gris-3"
        }`}
      >
        <PdfIcon />
        <span className="text-sm text-dosalas-gris-4">
          {uploading ? "Subiendo..." : "Haz clic para adjuntar tu CV en PDF"}
        </span>
        <span className="text-xs text-dosalas-gris-2">Tamaño máximo 10MB</span>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          disabled={uploading}
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </label>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}

function PdfIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6 2h9l5 5v13a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2z"
        stroke="currentColor"
        strokeWidth="1.5"
        className="text-dosalas-gris-2"
      />
      <path d="M15 2v5h5" stroke="currentColor" strokeWidth="1.5" className="text-dosalas-gris-2" />
    </svg>
  );
}
