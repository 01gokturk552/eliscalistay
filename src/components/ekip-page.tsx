"use client";

import Image from "next/image";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { usePublicSiteData } from "@/components/use-public-site";
import { getPresidentFullName, parseCommissionPresidents } from "@/lib/commission-presidents";
import type { PublicPerson } from "@/lib/content-types";

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.slice(0, 1).toLocaleUpperCase("tr-TR"))
    .join("");
}

function OrgPersonBox({
  label,
  person,
  variant = "default",
}: {
  label: string;
  person: PublicPerson | null;
  variant?: "top" | "mid" | "default";
}) {
  return (
    <article className={`org-node org-node-${variant}`}>
      <span className="org-node-role">{person?.title || label}</span>
      <div className="org-photo">
        {person?.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={person.imageUrl} alt={person.name} />
        ) : (
          <span className="org-initials">
            {person?.name ? getInitials(person.name) : "—"}
          </span>
        )}
      </div>
      <h3 className="org-node-name">
        {person?.name || "Yakında Açıklanacak"}
      </h3>
    </article>
  );
}

export default function EkipPage() {
  const { site } = usePublicSiteData();

  const usedIds = new Set<string>();
  const take = (matcher: RegExp): PublicPerson | null => {
    const found = site.team.find((p) => !usedIds.has(p.id) && matcher.test(p.title));
    if (found) usedIds.add(found.id);
    return found ?? null;
  };

  // Top Tier: GK (Left) — ELİS Logo — GK (Right)
  const gkLeft = take(/\bgk\b|genel koordinatör/i);
  const gkRight = take(/\bgk\b|genel koordinatör/i);

  // Second Tier: Genel Sekreter — Orga Başkanı — Genel Sekreter
  const gsLeft = take(/genel sekreter|\bgs\b/i);
  const orgaPresident = take(/orga\s*başkan|organizasyon\s*başkan/i);
  const gsRight = take(/genel sekreter|\bgs\b/i);

  // Any remaining team members not placed in Tier 1 or Tier 2
  const otherMembers = site.team.filter((p) => !usedIds.has(p.id));

  // Separate Akademi Presidents (placed directly above Akademik Kadro)
  // from other department/team leaders (placed under Ekip Başkanlarımız)
  const akademiMatcher = /akademi|akademik/i;
  const akademiPresidents = otherMembers.filter((p) => akademiMatcher.test(p.title));
  const departmentLeaders = otherMembers.filter((p) => !akademiMatcher.test(p.title));

  // Bottom Tier: Commissions & their 1–3 presidents
  const commissionsWithData = site.commissions.map((commission) => ({
    ...commission,
    presidentList: parseCommissionPresidents(
      commission.presidents,
      commission.presidentName,
    ),
  }));

  return (
    <>
      <SiteHeader />
      <main>
        <div className="app-container org-page-container">
          <header className="page-header" style={{ textAlign: "center", maxWidth: 680, margin: "0 auto 40px" }}>
            <span className="eyebrow">Ekibimiz</span>
            <h1>Organizasyon Şeması</h1>
            <p className="page-lead">
              ELİS ULUSAL FORUM yönetim kademeleri ve akademik komisyon başkanları.
              Ekibimize katılmak için{" "}
              <Link href="/basvuru/ekip" style={{ color: "var(--ink)", textDecoration: "underline", textUnderlineOffset: 3 }}>
                ekip başvuru sayfasını
              </Link>{" "}
              ziyaret edebilirsiniz.
            </p>
          </header>

          {/* HIERARCHICAL MONOCHROME ORGANIZATION CHART */}
          <section className="org-chart" aria-label="ELİS Ulusal Forum Organizasyon Şeması">
            {/* EN ÜST KADEME: GK — ELİS LOGO — GK */}
            <div className="org-tier org-tier-top">
              <OrgPersonBox label="GK" person={gkLeft} variant="top" />
              <div className="org-tier-top-connector" aria-hidden="true" />
              <div className="org-logo-hub">
                <Image
                  src="/elis-ulusal-forum-logo.png"
                  alt="ELİS ULUSAL FORUM"
                  width={120}
                  height={120}
                  priority
                />
              </div>
              <div className="org-tier-top-connector" aria-hidden="true" />
              <OrgPersonBox label="GK" person={gkRight} variant="top" />
            </div>

            <div className="org-stem" aria-hidden="true" />

            {/* İKİNCİ KADEME: Genel Sekreter — Orga Başkanı — Genel Sekreter */}
            <div className="org-tier-bar-wrap">
              <div className="org-horizontal-bar org-bar-mid" aria-hidden="true" />
              <div className="org-tier org-tier-mid">
                <div className="org-branch">
                  <div className="org-branch-stem" aria-hidden="true" />
                  <OrgPersonBox label="Genel Sekreter" person={gsLeft} variant="mid" />
                </div>
                <div className="org-branch">
                  <div className="org-branch-stem" aria-hidden="true" />
                  <OrgPersonBox label="Orga Başkanı" person={orgaPresident} variant="mid" />
                </div>
                <div className="org-branch">
                  <div className="org-branch-stem" aria-hidden="true" />
                  <OrgPersonBox label="Genel Sekreter" person={gsRight} variant="mid" />
                </div>
              </div>
            </div>

            <div className="org-stem" aria-hidden="true" />

            {/* ÜÇÜNCÜ KADEME (MERKEZ / ANA BÖLÜM): Ekip Başkanlarımız */}
            <div className="org-tier org-tier-header org-tier-primary">
              <div className="org-section-banner org-section-banner-primary">
                <span>Yönetim &amp; Departman Liderleri</span>
                <h2>Ekip Başkanlarımız</h2>
              </div>
            </div>

            {departmentLeaders.length > 0 && (
              <>
                <div className="org-stem" aria-hidden="true" />
                <div className="org-tier-bar-wrap">
                  <div className="org-horizontal-bar org-bar-leaders" aria-hidden="true" />
                  <div className="org-leaders-grid">
                    {departmentLeaders.map((person) => (
                      <div key={person.id} className="org-leader-col">
                        <div className="org-branch-stem" aria-hidden="true" />
                        <OrgPersonBox
                          label={person.title}
                          person={person}
                          variant="default"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div className="org-stem org-stem-lg" aria-hidden="true" />

            {/* ALT KADEME: Akademi Başkanları → Akademik Kadro */}
            <div className="org-akademi-group" aria-label="Akademi Başkanları ve Akademik Kadro">
              <div className="org-tier org-tier-header org-tier-akademi">
                <div className="org-section-banner org-section-banner-akademi">
                  <span>Akademik Yönetim</span>
                  <h2>Akademi Başkanları</h2>
                </div>
              </div>

              <div className="org-stem" aria-hidden="true" />

              {akademiPresidents.length > 0 ? (
                <div className="org-tier-bar-wrap">
                  {akademiPresidents.length > 1 && (
                    <div className="org-horizontal-bar org-bar-akademi" aria-hidden="true" />
                  )}
                  <div className={`org-akademi-leaders-grid count-${Math.min(akademiPresidents.length, 3)}`}>
                    {akademiPresidents.map((person) => (
                      <div key={person.id} className="org-leader-col">
                        {akademiPresidents.length > 1 && (
                          <div className="org-branch-stem" aria-hidden="true" />
                        )}
                        <OrgPersonBox
                          label={person.title}
                          person={person}
                          variant="mid"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="org-akademi-leaders-grid count-1">
                  <div className="org-leader-col">
                    <OrgPersonBox label="Akademi Başkanı" person={null} variant="mid" />
                  </div>
                </div>
              )}

              <div className="org-stem" aria-hidden="true" />

              {/* Akademik Kadro (Akademi Başkanlarına doğrudan bağlı) */}
              <div className="org-tier org-tier-header org-tier-secondary">
                <div className="org-section-banner org-section-banner-secondary">
                  <span>Komisyon Başkanları</span>
                  <h2>Akademik Kadro</h2>
                </div>
              </div>

              <div className="org-stem" aria-hidden="true" />
            </div>

            <div className="org-tier-bar-wrap">
              <div className="org-horizontal-bar org-bar-commissions" aria-hidden="true" />
              <div className="org-commissions-grid">
                {commissionsWithData.map((commission) => (
                  <div key={commission.id || commission.slug} className="org-commission-col">
                    <div className="org-branch-stem" aria-hidden="true" />
                    <div className="org-commission-box">
                      <Link
                        href={commission.slug ? `/komisyonlar/${commission.slug}` : "/komisyonlar"}
                        className="org-commission-title"
                      >
                        {commission.name}
                      </Link>
                      {commission.presidentList.length > 0 ? (
                        <div
                          className={`org-commission-presidents count-${commission.presidentList.length}`}
                        >
                          {commission.presidentList.map((pres, pIdx) => {
                            const fullName = getPresidentFullName(pres);
                            return (
                              <div key={`${commission.id}-p-${pIdx}`} className="org-sub-person">
                                <div className="org-photo org-photo-sm">
                                  {pres.imageUrl ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={pres.imageUrl} alt={fullName} />
                                  ) : (
                                    <span className="org-initials">{getInitials(fullName)}</span>
                                  )}
                                </div>
                                <strong className="org-sub-name">{fullName}</strong>
                                <span className="org-sub-role">
                                  {pres.role || "Komisyon Başkanı"}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="org-empty-note">Yakında açıklanacak</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
