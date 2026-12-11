import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { neon } from "@neondatabase/serverless";
import type { Commission } from "@/lib/content-types";

const hardcodedCommissions: Commission[] = [
  {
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
  {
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
  {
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
  {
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
  {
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
  {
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
  {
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
  {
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
  {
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
  {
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
];

async function getCommissions(): Promise<Commission[]> {
  try {
    const sql = neon(process.env.DATABASE_URL!);
    const commissions = await sql`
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
      WHERE visible = true
      ORDER BY sort_order ASC
    `;
    return commissions as Commission[];
  } catch (error) {
    console.error("Error fetching commissions:", error);
    return hardcodedCommissions;
  }
}

export default async function KomisyonlarPage() {
  const commissions = await getCommissions();

  return (
    <>
      <SiteHeader />

      <main>
        <section className="section-wrap page-hero">
          <div className="section-label">
            <span>KOMİSYONLAR</span>
            <span>ETKİNLİK YÖNETİMİ</span>
          </div>
          <div className="page-heading">
            <div>
              <p className="eyebrow">KOMİSYONLARIMIZ</p>
              <h1>
                Her komisyon
                <br />
                <span>kendi alanında.</span>
              </h1>
            </div>
            <p className="page-heading-copy">
              ELİS ÇALIŞTAY'ın her yönünü yöneten profesyonel komisyonlarımız
              ile tanışın.
            </p>
          </div>
          <div className="commission-grid">
            {commissions.map((commission) => (
              <Link
                key={commission.id}
                className="commission-card"
                href={`/komisyonlar/${commission.slug}`}
              >
                <span className="card-index">{String(commissions.indexOf(commission) + 1).padStart(2, "0")}</span>
                <h3>{commission.name}</h3>
                <p>{commission.description}</p>
                <span className="card-link">Detaylar <span aria-hidden="true">↗</span></span>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
