import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { notFound } from "next/navigation";
import { neon } from "@neondatabase/serverless";
import type { Commission } from "@/lib/content-types";

const hardcodedCommissions: Record<string, Commission> = {
  "mars-2050": {
    id: "1",
    slug: "mars-2050",
    name: "Mars 2050",
    description: "Uzay Hukuku, Fütürizm ve Gelecek Çalışmaları",
    presidentName: "",
    topics: ["Uzay Hukuku", "Fütürizm", "Gelecek Çalışmaları", "Uzay Madenciliği", "Gezegen Kolonileşmesi"],
    sortOrder: 1,
    visible: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  "matrix": {
    id: "2",
    slug: "matrix",
    name: "Matrix",
    description: "Felsefe, Epistemoloji ve Yapay Zekâ Etiği",
    presidentName: "",
    topics: ["Felsefe", "Epistemoloji", "Yapay Zekâ Etiği", "Bilinç Teorisi", "Ontoloji"],
    sortOrder: 2,
    visible: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  "black-mirror": {
    id: "3",
    slug: "black-mirror",
    name: "Black Mirror",
    description: "Bilim, Teknoloji Etiği ve Dijital Sosyoloji",
    presidentName: "",
    topics: ["Bilim Etiği", "Teknoloji Etiği", "Dijital Sosyoloji", "Veri Gizliliği", "Yapay Zekâ"],
    sortOrder: 3,
    visible: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  "uluslararasi": {
    id: "4",
    slug: "uluslararasi",
    name: "Uluslararası İlişkiler",
    description: "Küresel Siyaset, Diplomasi ve Uluslararası Güvenlik",
    presidentName: "",
    topics: ["Küresel Siyaset", "Diplomasi", "Uluslararası Güvenlik", "Jeopolitik", "Bölgesel Çatışmalar"],
    sortOrder: 4,
    visible: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  "siyaset": {
    id: "5",
    slug: "siyaset",
    name: "Siyaset ve Kamu Politikaları",
    description: "Siyaset Bilimi, Kamu Yönetimi ve Yönetim Organizasyonu",
    presidentName: "",
    topics: ["Siyaset Bilimi", "Kamu Yönetimi", "Yönetim Organizasyonu", "Seçim Sistemleri", "Kamu Politikaları"],
    sortOrder: 5,
    visible: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  "hukuk": {
    id: "6",
    slug: "hukuk",
    name: "Hukuk ve İnsan Hakları",
    description: "Evrensel Hukuk, Siber Hukuk ve Ceza Adaleti",
    presidentName: "",
    topics: ["Evrensel Hukuk", "Siber Hukuk", "Ceza Adaleti", "İnsan Hakları", "Uluslararası Hukuk"],
    sortOrder: 6,
    visible: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  "ekonomi": {
    id: "7",
    slug: "ekonomi",
    name: "Ekonomi ve Küresel Finans",
    description: "Dijital Ekonomi, Finansal Teknolojiler ve Ekonomi Politik",
    presidentName: "",
    topics: ["Dijital Ekonomi", "Finansal Teknolojiler", "Ekonomi Politik", "Kripto Para", "Merkez Bankası"],
    sortOrder: 7,
    visible: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  "toplum": {
    id: "8",
    slug: "toplum",
    name: "Toplum ve Psikoloji",
    description: "Sosyoloji, Sosyal Psikoloji ve Toplumsal Dönüşüm",
    presidentName: "",
    topics: ["Sosyoloji", "Sosyal Psikoloji", "Toplumsal Dönüşüm", "Kültürel Antropoloji", "Sosyal Adalet"],
    sortOrder: 8,
    visible: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  "kultur": {
    id: "9",
    slug: "kultur",
    name: "Kültür ve Sanat",
    description: "Sanat Felsefesi, Dijital Kültür ve Telif Hukuku",
    presidentName: "",
    topics: ["Sanat Felsefesi", "Dijital Kültür", "Telif Hukuku", "Sanat Esinleme", "Kültürel Miras"],
    sortOrder: 9,
    visible: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  "soguk-savas": {
    id: "10",
    slug: "soguk-savas",
    name: "Soğuk Savaş",
    description: "Yakın Çağ Siyasi Tarihi, İdeolojiler ve Stratejik Analiz",
    presidentName: "",
    topics: ["Yakın Çağ Siyasi Tarihi", "İdeolojiler", "Stratejik Analiz", "Soğuk Savaş", "Jeopolitik"],
    sortOrder: 10,
    visible: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
};

async function getCommission(slug: string): Promise<Commission | null> {
  try {
    const sql = neon(process.env.DATABASE_URL!);
    const result = await sql`
      SELECT
        id,
        slug,
        name,
        description,
        president_name as "presidentName",
        topics,
        sort_order as "sortOrder",
        visible,
        created_at as "createdAt",
        updated_at as "updatedAt"
      FROM commissions
      WHERE slug = ${slug} AND visible = true
    `;
    return result.length > 0 ? (result[0] as Commission) : null;
  } catch (error) {
    console.error("Error fetching commission:", error);
    return hardcodedCommissions[slug] || null;
  }
}

export default async function CommissionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const commission = await getCommission(slug);

  if (!commission) {
    notFound();
  }

  return (
    <>
      <SiteHeader />

      <main>
        <section className="section-wrap page-hero">
          <div className="section-label">
            <span>KOMİSYONLAR</span>
            <span>{commission.name.toUpperCase()}</span>
          </div>
          <div className="page-heading">
            <div>
              <p className="eyebrow">KOMİSYON DETAYLARI</p>
              <h1>
                {commission.name}
              </h1>
            </div>
            <p className="page-heading-copy">
              {commission.description}
            </p>
          </div>
          <div className="about-grid">
            <div className="about-copy">
              <p className="eyebrow" style={{ color: "var(--accent)", marginBottom: "16px" }}>
                KOMİSYON BAŞKANI
              </p>
              <h3 style={{ fontSize: "24px", marginBottom: "12px" }}>
                {commission.presidentName}
              </h3>
              <p>
                Komisyon başkanı olarak {commission.name}'ın tüm faaliyetlerini
                yönetiyor ve koordine ediyor.
              </p>
            </div>
          </div>
          <div className="section-label" style={{ marginTop: "40px", marginBottom: "20px" }}>
            <span>KONULAR</span>
            <span>GÖREVLENME ALANLAR</span>
          </div>
          <div className="about-grid">
            <div className="about-copy">
              <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {commission.topics.map((topic, index) => (
                  <li key={index} style={{ 
                    padding: "12px 0", 
                    borderBottom: "1px solid var(--line)",
                    color: "#b7b1b2",
                    fontSize: "14px"
                  }}>
                    <span style={{ color: "var(--accent)", marginRight: "10px" }}>
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {topic}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="page-controls">
            <Link className="button button-dark" href="/komisyonlar">
              Tüm Komisyonlar <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
