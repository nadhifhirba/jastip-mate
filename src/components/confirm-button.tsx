"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";

export function ConfirmButton({
  onConfirm,
  label,
  children,
  confirmText = "Yakin?",
  className = "",
}: {
  onConfirm: () => void;
  label: string;
  children: ReactNode;
  confirmText?: string;
  className?: string;
}) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const timer = setTimeout(() => setArmed(false), 3500);
    return () => clearTimeout(timer);
  }, [armed]);

  return (
    <button
      type="button"
      className={`destroy ${armed ? "destroy--armed" : ""} ${className}`}
      aria-label={armed ? `${label}. Tekan lagi untuk menghapus` : label}
      onClick={() => {
        if (armed) {
          setArmed(false);
          onConfirm();
        } else {
          setArmed(true);
        }
      }}
    >
      {armed ? confirmText : children}
    </button>
  );
}
