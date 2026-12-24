"use client";

import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { usePublicSiteData } from "@/components/use-public-site";
import type { PublicPerson } from "@/lib/content-types";
import { useEffect } from "react";

function useScrollReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }
    );

    document.querySelectorAll(".reveal-on-scroll, .reveal-fade, .reveal-scale, .team-departments").forEach((el) => {
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);
}

function TeamPortrait({ person, compact = false }: { person: PublicPerson; compact?: boolean }) {
  return (
    <div className={compact ? "team-portrait team-portrait-compact" : "team-portrait"}>
      {person.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={person.imageUrl} alt={person.name} />
      ) : (
        <span aria-hidden="true">{person.name.trim().slice(0, 1).toLocaleUpperCase("tr-TR")}</span>
      )}
    </div>
  );
}

function teamDepartment(person: PublicPerson) {
  const title = person.title.trim();
  return title.replace(/\s+başkanı?$/i, "").replace(/\s+yöneticisi$/i, "") || "Ekip";
}

export default function EkipPage() {
  const { site } = usePublicSiteData();
  useScrollReveal();
  const leadership = site.team.filter((person) => /genel koordinatör|genel sekreter|organizasyon başkanı/i.test(person.title));
  const members = site.team.filter((person) => !leadership.includes(person));
  const departments = members.reduce<Record<string, PublicPerson[]>>((groups, person) => {
    const department = teamDepartment(person);
    groups[department] = [...(groups[department] ?? []), person];
    return groups;
  }, {});

  return (
    <>
      <SiteHeader />

      <main>
        <section
          className="people section-wrap page-hero euro-arch-section"
          aria-labelledby="team-title"
        >
          <div className="section-label">
            <span>EKİBİMİZ</span>
            <span>ELİS ULUSAL FORUM 2027</span>
          </div>
          <div className="page-heading">
            <div>
              <p className="eyebrow">BİRLİKTE ÜRETENLER · 2027</p>
              <h1 id="team-title">
                Ekibimiz<span>.</span>
              </h1>
            </div>
            <p className="page-heading-copy">
              ELİS ULUSAL FORUM'u hayata geçiren ekibin bir parçası olmak için{" "}
              <Link href="/basvuru">başvuru sayfamızı</Link> inceleyebilirsin.
            </p>
          </div>
          {site.team.length === 0 ? (
            <p className="carousel-note">Ekip üyeleri yönetim panelinden eklendikçe burada yer alacak.</p>
          ) : (
            <div className="team-showcase">
              {/* Yönetim Ekibi */}
              {leadership.length > 0 && (
                <div className="team-section-block reveal-on-scroll">
                  <div className="team-section-header">
                    <span className="team-section-number">01</span>
                    <h2>Yönetim Ekibi</h2>
                  </div>
                  <div className="team-leadership">
                    {leadership.map((person) => <article className="team-leader-card" key={person.id}>
                      <TeamPortrait person={person} />
                      <div><span>{person.title}</span><h2>{person.name}</h2></div>
                      <b aria-hidden="true">ELİS</b>
                    </article>)}
                  </div>
                </div>
              )}

              {/* Organizasyon Ekibi */}
              {Object.entries(departments).length > 0 && (
                <div className="team-section-block reveal-on-scroll">
                  <div className="team-section-header">
                    <span className="team-section-number">02</span>
                    <h2>Organizasyon Ekibi</h2>
                  </div>
                  <div className="team-departments">
                    {Object.entries(departments).map(([department, people]) => <article className="team-department-card" key={department}>
                      <h2><span aria-hidden="true">✳</span>{department} Başkanları</h2>
                      <ul>{people.map((person) => <li key={person.id}><TeamPortrait person={person} compact /><div><strong>{person.name}</strong><span>{person.title}</span></div></li>)}</ul>
                    </article>)}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
