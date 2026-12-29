"use client";

import type { ReactNode } from "react";

export function SignOutButton({
  children,
  redirectUrl = "/giris",
}: {
  children?: ReactNode;
  redirectUrl?: string;
}) {
  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      window.location.href = redirectUrl;
    }
  };

  return (
    <span onClick={handleSignOut} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && handleSignOut()}>
      {children || <button type="button">Çıkış Yap</button>}
    </span>
  );
}
