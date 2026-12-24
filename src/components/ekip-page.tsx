"use client";

import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { usePublicSiteData } from "@/components/use-public-site";
import type { PublicPerson } from "@/lib/content-types";

function teamDepartment(person: PublicPerson) {
  const title = person.title.trim();
  return title.replace(/\s+başkanı?$/i, "").replace(/\s+yöneticisi$/i, "") || "Ekip";
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.slice(0, 1).toLocaleUpperCase("tr-TR"))
    .join("");
}

function MemberCard({ person }: { person: PublicPerson }) {
  return (
    <article className="team-member">
      <div className="team-photo">
        {person.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={person.imageUrl} alt={person.name} />
        ) : (
          <span className="team-initials">{getInitials(person.name)}</span>
        )}
      </div>
      <h3>{person.name}</h3>
      <span>{person.title}</span>
    </article>
  );
}

export default function EkipPage() {
  const { site } = usePublicSiteData();
  const leadership = site.team.filter((p) =>
    /genel koordinatör|genel sekreter|organizasyon başkanı/i.test(p.title),
  );
  const rest = site.team.filter((p) => !leadership.includes(p));
  const orgMembers = rest.filter((p) =>
    /başkan|koordinatör|yönetici|direktör/i.test(p.title),
  );
  const otherMembers = rest.filter((p) => !orgMembers.includes(p));

  const departmentGroups = Object.entries(
    orgMembers.reduce<Record<string, PublicPerson[]>>((acc, person) => {
      const dept = teamDepartment(person);
      acc[dept] = [...(acc[dept] ?? []), person];
      return acc;
    }, {}),
  );

  return (
    <>
      <SiteHeader />
      <main>
        <div className="app-container">
          <header className="page-header">
            <span className="eyebrow">Ekibimiz</span>
            <h1>Organizasyon Ekibi</h1>
            <p className="page-lead">
              ELİS ULUSAL FORUM’u hayata geçiren yönetim ve departman ekipleri. Ekibimize katılmak için{" "}
              <Link href="/basvuru/ekip" style={{ color: "var(--ink)", textDecoration: "underline", textUnderlineOffset: 3 }}>
                ekip başvuru sayfasını
              </Link>{" "}
              ziyaret edebilirsiniz.
            </p>
          </header>

          {site.team.length === 0 && (
            <div className="empty-state">
              <h3>Ekip üyeleri yakında açıklanacak</h3>
              <p>Yönetim ve departman ekipleri admin panelinden eklendiğinde burada listelenecektir.</p>
            </div>
          )}

          {leadership.length > 0 && (
            <section className="section-block">
              <span className="eyebrow">Yönetim</span>
              <h2 className="section-heading" style={{ marginBottom: 24 }}>Yönetim Ekibi</h2>
              <div className="team-grid">
                {leadership.map((person) => (
                  <MemberCard key={person.id} person={person} />
                ))}
              </div>
            </section>
          )}

          {departmentGroups.length > 0 && (
            <section className="section-block">
              <span className="eyebrow">Organizasyon Ekibi</span>
              <h2 className="section-heading" style={{ marginBottom: 24 }}>Departmanlar</h2>
              {departmentGroups.map(([deptName, people]) => (
                <div key={deptName} style={{ marginBottom: 36 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 600, color: "var(--muted)", margin: "0 0 16px" }}>
                    {deptName}
                  </h3>
                  <div className="team-grid">
                    {people.map((person) => (
                      <MemberCard key={person.id} person={person} />
                    ))}
                  </div>
                </div>
              ))}
            </section>
          )}

          {otherMembers.length > 0 && (
            <section className="section-block">
              <span className="eyebrow">Diğer Ekipler</span>
              <h2 className="section-heading" style={{ marginBottom: 24 }}>Ekip Üyeleri</h2>
              <div className="team-grid">
                {otherMembers.map((person) => (
                  <MemberCard key={person.id} person={person} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
