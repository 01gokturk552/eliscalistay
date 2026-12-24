"use client";

import { usePathname } from "next/navigation";

export default function GlobalBackground() {
  const pathname = usePathname() || "/";
  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <div className="site-bg-layer" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=1600&q=80"
        alt=""
        className="site-bg-img"
      />
      <div className="site-bg-overlay" />
    </div>
  );
}
