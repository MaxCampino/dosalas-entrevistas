"use client";

import { TextoAbiertoCampo } from "@/lib/exercises/types";

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function TextoAbiertoBlock({
  campos,
  contexto,
  valores,
  onChange,
}: {
  campos: TextoAbiertoCampo[];
  contexto?: { titulo: string; valor: string }[];
  valores: Record<string, string>;
  onChange: (valores: Record<string, string>) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      {contexto && contexto.length > 0 && (
        <div className="rounded-lg bg-dosalas-perla border border-dosalas-gris-1 px-4 py-3">
          {contexto.map((c) => (
            <p key={c.titulo} className="text-sm text-dosalas-gris-4">
              <span className="font-medium text-dosalas-negro">{c.titulo}:</span> {c.valor}
            </p>
          ))}
        </div>
      )}
      {campos.map((campo) => {
        const valor = valores[campo.id] ?? "";
        const palabras = countWords(valor);
        const excedido = campo.maxPalabras !== undefined && palabras > campo.maxPalabras;
        return (
          <div key={campo.id}>
            <label className="block text-sm font-medium text-dosalas-negro mb-1.5">{campo.label}</label>
            <textarea
              value={valor}
              onChange={(e) => onChange({ ...valores, [campo.id]: e.target.value })}
              rows={campo.maxPalabras && campo.maxPalabras <= 40 ? 2 : 4}
              placeholder={campo.placeholder}
              className="w-full rounded-lg border border-dosalas-gris-1 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-dosalas-negro"
            />
            {campo.maxPalabras !== undefined && (
              <p className={`mt-1 text-xs ${excedido ? "text-red-600" : "text-dosalas-gris-2"}`}>
                {palabras} / {campo.maxPalabras} palabras
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
