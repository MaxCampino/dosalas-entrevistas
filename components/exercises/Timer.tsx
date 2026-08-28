"use client";

import { useEffect, useRef, useState } from "react";

export function Timer({
  limitSeconds,
  onExpire,
}: {
  limitSeconds: number;
  onExpire: () => void;
}) {
  const [remaining, setRemaining] = useState(limitSeconds);
  const expiredRef = useRef(false);

  useEffect(() => {
    setRemaining(limitSeconds);
    expiredRef.current = false;
  }, [limitSeconds]);

  useEffect(() => {
    if (remaining <= 0) {
      if (!expiredRef.current) {
        expiredRef.current = true;
        onExpire();
      }
      return;
    }
    const t = setTimeout(() => setRemaining((r) => r - 1), 1000);
    return () => clearTimeout(t);
  }, [remaining, onExpire]);

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const low = remaining <= 30;

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${
        low ? "bg-red-100 text-red-700" : "bg-dosalas-gris-1 text-dosalas-gris-4"
      }`}
    >
      ⏱ {minutes}:{seconds.toString().padStart(2, "0")}
    </div>
  );
}
