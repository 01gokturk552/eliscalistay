import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
export default function NotFound() { return <><SiteHeader/><main className="section-wrap page-hero"><p className="eyebrow">404 · SAYFA BULUNAMADI</p><h1>Aradığınız sayfa<br/><span>burada değil.</span></h1><p>Adres değişmiş veya kaldırılmış olabilir.</p><Link className="button button-dark" href="/">Ana sayfaya dön ↗</Link></main><SiteFooter/></>; }
