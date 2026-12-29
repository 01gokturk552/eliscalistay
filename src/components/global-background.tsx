"use client";

import { usePathname } from "next/navigation";

const BACKGROUND_IMAGE_URL = "/elis-bg.jpg";

export default function GlobalBackground() {
  const pathname = usePathname() || "/";
  const isAdmin = pathname.startsWith("/admin");

  return (
    <div
      className={`site-bg-layer${isAdmin ? " is-admin" : ""}`}
      aria-hidden="true"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={BACKGROUND_IMAGE_URL}
        alt=""
        decoding="async"
        loading="eager"
        className="site-bg-img is-active"
      />
      <div className="site-bg-overlay" />
    </div>
  );
}
