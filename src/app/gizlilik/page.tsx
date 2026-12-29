import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

export const metadata: Metadata = {
  title: "Gizlilik Politikası | ELİS Çalıştay",
  description:
    "ELİS Çalıştay internet sitesi, başvuru süreçleri, paylaşım alanları ve etkinlik faaliyetleri kapsamında hazırlanan Gizlilik Politikası taslağı.",
};

export default function GizlilikPage() {
  return (
    <>
      <SiteHeader />

      <main className="section-wrap">
        <section className="content-page" aria-labelledby="gizlilik-title">
          <div className="section-label">
            <span>HUKUK / GİZLİLİK</span>
            <span>GİZLİLİK POLİTİKASI TASLAĞI</span>
          </div>

          <h1 id="gizlilik-title">Gizlilik Politikası</h1>

          <p className="content-date">
            Son güncelleme: 25 Aralık 2026 · Yayımlanmadan önce yetkin bir
            hukukçu tarafından incelenmesi önerilen taslak metindir.
          </p>

          <div className="content-block highlight">
            <p>
              Bu Gizlilik Politikası; gençleri akademik tartışma, araştırma,
              diplomasi ve müzakere etrafında buluşturan{" "}
              <strong>ELİS Çalıştay</strong>&rsquo;un internet sitesi,
              başvuru formları, paylaşım alanları ve etkinlik süreçleri
              kapsamında toplanan bilgilerin nasıl kullanıldığını, korunduğunu
              ve paylaşıldığını açıklamak amacıyla hazırlanmıştır.
            </p>
          </div>

          <div className="content-block">
            <h2>01 – Genel Gizlilik İlkeleri</h2>
            <p>
              ELİS Çalıştay, ziyaretçilerinin ve katılımcılarının
              gizliliğine önem verir ve veri işleme süreçlerinde aşağıdaki temel
              ilkeleri esas alır:
            </p>
            <ul>
              <li>
                Ziyaretçilerin ve katılımcıların kişisel bilgilerinin korunması,
              </li>
              <li>
                Başvuru süreçleri sırasında paylaşılan bilgilerin gizliliğinin
                gözetilmesi,
              </li>
              <li>
                Katılımcı bilgilerinin yetkisiz erişime, değişikliğe ve ifşaya
                karşı korunması,
              </li>
              <li>
                Bilgilerin yalnızca açıkça belirlenen ve meşru amaçlar
                doğrultusunda kullanılması,
              </li>
              <li>
                Kişisel verilerin organizasyon ve akademik süreçler için
                gerekli olandan fazlasının toplanmaması.
              </li>
            </ul>
          </div>

          <div className="content-block">
            <h2>02 – Toplanan Bilgiler</h2>
            <p>
              İnternet sitesi ve etkinlik organizasyonu süreçlerinde yalnızca
              gerçekten talep edilen veya teknik olarak oluşan aşağıdaki bilgi
              kategorileri işlenebilmektedir:
            </p>
            <ul>
              <li>
                <strong>Kimlik Bilgileri:</strong> Ad ve soyad (delege,
                delegasyon başkanı ve katılımcı listesi üyeleri, ekip başvurusu
                yapanlar ve geri bildirim formunda isteğe bağlı olarak adını
                paylaşanlar).
              </li>
              <li>
                <strong>İletişim Bilgileri:</strong> E-posta adresi; delege ve
                delegasyon başvurularında telefon numarası; geri bildirim
                formunda isteğe bağlı e-posta adresi.
              </li>
              <li>
                <strong>Eğitim ve Kurum Bilgileri:</strong> Okul, kurum veya
                çalışma alanı bilgisi; delege ve delegasyon listelerinde sınıf
                düzeyi.
              </li>
              <li>
                <strong>Delege Başvuru Bilgileri:</strong> 1. ve 2. komisyon
                tercihleri, motivasyon metni, önceki deneyimler (varsa),
                referans (varsa), isteğe bağlı alerji bilgisi ve ek notlar.
              </li>
              <li>
                <strong>Delegasyon Başvuru Bilgileri:</strong> Katılımcı
                sayısı (5–20), delegasyon listesindeki üyelerin ad-soyad,
                okul/kurum, sınıf, e-posta, telefon, komisyon tercihleri ve
                deneyim bilgileri ile isteğe bağlı besin alerjisi, referans ve
                ek notlar.
              </li>
              <li>
                <strong>Ekip Başvuru Bilgileri:</strong> Seçilen departman (
                <em>İletişim ve PR</em>, <em>Saha Operasyonları</em>,{" "}
                <em>IT</em>, <em>Finans</em>, <em>İnsan Kaynakları</em>,{" "}
                <em>Press Ekibi</em>, <em>Akademi Ekibi</em>), motivasyon metni
                ve departmana özgü yanıtlar (deneyim, müsaitlik, teknik araçlar,
                ekip içi senaryo yanıtları, kamera bilgisi, örnek fotoğraf
                bağlantısı veya komisyon tercihleri).
              </li>
              <li>
                <strong>Komisyon ve Etkinlik Katılım Bilgileri:</strong>{" "}
                Başvuru değerlendirme durumu, ödeme durumu ve ödeme referansı
                (varsa), etkinlik giriş doğrulama (check-in) zamanı ve katılım
                sertifikası numarası.
              </li>
              <li>
                <strong>Geri Bildirim ve Değerlendirme Bilgileri:</strong>{" "}
                <Link href="/feedback">Feedback formu</Link> üzerinden iletilen
                tür, puanlama (1–5), mesaj metni ve isteğe bağlı ad/e-posta.
              </li>
              <li>
                <strong>
                  İnternet Sitesi Kullanım ve İşlem Güvenliği Bilgileri:
                </strong>{" "}
                Form güvenliğini sağlamak, istek kaynağını doğrulamak ve kötüye
                kullanımı engellemek amacıyla altyapı düzeyinde işlenen teknik
                erişim, oturum ve güvenlik kayıtları.
              </li>
              <li>
                <strong>Fotoğraf ve Video Kayıtları:</strong> Etkinlik günü
                giriş doğrulama için alınabilen referans fotoğrafı ile forum
                oturumları ve komisyon çalışmaları sırasında çekilen fotoğraf ve
                video kayıtları.
              </li>
            </ul>
            <p>
              <strong>Not:</strong> Delege ve delegasyon formlarındaki isteğe
              bağlı alerji bilgisi gibi sağlık niteliği taşıyabilecek hassas
              bilgiler gereksiz yere toplanmamalıdır; KVKK kapsamındaki hukuki
              değerlendirmeler için{" "}
              <Link href="/aydinlatma">Aydınlatma Metni</Link> sayfasını
              inceleyebilirsiniz.
            </p>
          </div>

          <div className="content-block">
            <h2>03 – Bilgilerin Kullanım Amaçları</h2>
            <p>Toplanan bilgiler aşağıdaki amaçlarla kullanılmaktadır:</p>
            <ul>
              <li>Delege ve delegasyon başvurularının alınması ve yönetilmesi,</li>
              <li>
                Organizasyon ekibi başvurularının ilgili departmanlarca
                değerlendirilmesi,
              </li>
              <li>
                Başvuru sahipleri, delegeler, delegasyon başkanları ve ekip
                üyeleriyle iletişim kurulması,
              </li>
              <li>
                Komisyon atamalarının ve akademik program süreçlerinin
                yürütülmesi,
              </li>
              <li>
                Etkinlik programının, giriş doğrulama ve katılımcı
                organizasyonunun yönetilmesi,
              </li>
              <li>Sertifika ve ödül süreçlerinin gerçekleştirilmesi,</li>
              <li>Katılımcı geri bildirimlerinin değerlendirilmesi,</li>
              <li>
                İnternet sitesi güvenliğinin ve teknik işleyişinin sağlanması.
              </li>
            </ul>
          </div>

          <div className="content-block">
            <h2>04 – Bilgilerin Paylaşılması</h2>
            <p>
              Kişisel bilgileriniz, yalnızca belirli amaçların yerine
              getirilmesi için gerekli olduğu ölçüde ve erişim yetkisi
              sınırlandırılarak aşağıdaki taraflarla paylaşılabilir:
            </p>
            <ul>
              <li>
                <strong>Yetkili Kamu Kurumları:</strong> Mevzuattan doğan
                yükümlülükler veya hukuka uygun resmî talepler kapsamında yetkili
                kamu kurum ve kuruluşları.
              </li>
              <li>
                <strong>Teknik Hizmet Sağlayıcılar:</strong> İnternet sitesinin
                barındırılması, veritabanı yönetimi, yetkili yönetim paneli
                kimlik doğrulaması ve bilgilendirme e-postalarının iletimi için
                mevcut projede kullanılan teknik altyapı sağlayıcıları (Vercel,
                veritabanı altyapısı, siteye özgü oturum sistemi ve yapılandırılan e-posta hizmeti).
              </li>
              <li>
                <strong>Organizasyon İçin Gerekli Hizmet Sağlayıcılar:</strong>{" "}
                Etkinliğin yürütülmesi için gerekli olduğu doğrulanan ve
                yetkilendirilen destek hizmet sağlayıcıları (varsa).
              </li>
            </ul>
            <p>
              Yukarıdaki teknik altyapı ve hukuki zorunluluk hâlleri dışında
              bilgileriniz ticari amaçlarla satılmaz veya ilgisiz üçüncü
              kişilerle paylaşılmaz. Bulut altyapı sağlayıcılarının sunucuları
              yurt dışında bulunabildiğinden, yurt dışına aktarım koşulları{" "}
              <Link href="/aydinlatma">KVKK Aydınlatma Metni</Link> kapsamında
              değerlendirilmektedir.
            </p>
          </div>

          <div className="content-block">
            <h2>05 – Verilerin Saklanması ve Güvenliği</h2>
            <p>
              ELİS Çalıştay, toplanan kişisel bilgileri yetkisiz erişime,
              kayıp, değişiklik veya hukuka aykırı paylaşıma karşı korumak
              amacıyla uygun teknik ve idari tedbirleri uygular. Yönetim
              paneline erişim kimlik doğrulama ve rol bazlı yetkilendirme ile
              sınırlandırılmıştır.
            </p>
            <p>
              Kişisel veriler yalnızca ilgili amaç ve mevzuat kapsamında
              gerekli olan süre boyunca saklanır. Saklama amacı sona erdiğinde
              ilgili mevzuata uygun silme, yok etme veya anonimleştirme
              süreçleri uygulanır. Kesin saklama süreleri hukuki inceleme
              sırasında doğrulanarak{" "}
              <Link href="/aydinlatma">Aydınlatma Metni</Link> üzerinde
              yayımlanacaktır.
            </p>
          </div>

          <div className="content-block">
            <h2>06 – Çerezler ve İnternet Sitesi Kullanımı</h2>
            <p>
              Mevcut internet sitesinin kod yapısında üçüncü taraf reklam veya
              pazarlama/analitik takip çerezleri kullanılmamaktadır. Yalnızca
              sitenin güvenli ve düzgün çalışması için gerekli olan aşağıdaki
              çerez türleri söz konusu olabilir:
            </p>
            <ul>
              <li>
                <strong>Zorunlu Çerezler:</strong> İnternet sitesinin temel
                sayfa ve güvenlik işlevlerinin çalışması için gereken çerezler.
              </li>
              <li>
                <strong>Oturum ve Güvenlik Çerezleri:</strong> Yalnızca yetkili
                yönetim paneli oturum açma ve kimlik doğrulama süreçlerinde
                kullanılan siteye özgü oturum ve güvenlik çerezleri.
              </li>
            </ul>
            <p>
              Çerez kullanımına ilişkin ayrıntılar için{" "}
              <Link href="/cerezler">Çerez Politikası</Link> sayfasını da
              ziyaret edebilirsiniz.
            </p>
          </div>

          <div className="content-block">
            <h2>07 – AnaGossipKutusu ve Paylaşım Alanları</h2>
            <p>
              Sitede yer alan <Link href="/anagossip">AnaGossipKutusu</Link>{" "}
              alanında katılımcılardan form aracılığıyla ad, soyad veya e-posta
              adresi istenmez; veritabanına yalnızca seçilen kategori, mesaj
              metni (10–600 karakter), onay durumu ve kayıt zamanı kaydedilir.
            </p>
            <ul>
              <li>
                Gönderilen içerikler doğrudan yayımlanmaz; önce yönetici
                incelemesine ve moderasyon onayına düşer.
              </li>
              <li>
                Yalnızca onaylanan içerikler ziyaretçilere açık alanda
                görüntülenir.
              </li>
              <li>
                Hakaret, nefret söylemi, hedef gösterme ve kişisel bilgilerin
                ifşasına yönelik içerikler moderasyon kapsamında reddedilir veya
                kaldırılır.
              </li>
              <li>
                İnternet sitesinin barındırılması sırasında sunucu ve altyapı
                düzeyinde teknik erişim kayıtları oluşabileceğinden, mutlak
                teknik anonimlik garantisi verilmez.
              </li>
              <li>
                Bir paylaşım metninin kişisel veri içerdiğinin fark edilmesi
                veya bildirilmesi hâlinde ilgili içerik incelenerek yayından
                kaldırılır veya silinir.
              </li>
            </ul>
          </div>

          <div className="content-block">
            <h2>08 – Fotoğraf ve Video Kayıtları</h2>
            <p>
              ELİS Çalıştay etkinliklerinde, forum atmosferini ve akademik
              çalışmaları belgelemek amacıyla fotoğraf ve video çekimleri
              yapılabilir. Etkinlik günü kapı giriş doğrulama sürecinde
              alınabilen referans doğrulama fotoğrafları yalnızca güvenlik ve
              eşleştirme amacıyla kullanılır; kamuya açık platformlarda veya
              sosyal medyada yayımlanmaz.
            </p>
            <p>
              Genel etkinlik fotoğraf ve videoları; bilgilendirme, kurumsal
              arşiv ve gerekli durumlarda açık rıza esaslarına uyularak resmi
              internet sitesi ve sosyal medya kanallarında paylaşılabilir. Bu
              kapsamdaki KVKK hakları ve açık rıza süreçleri{" "}
              <Link href="/aydinlatma">Aydınlatma Metni</Link>&rsquo;nde ayrıca
              açıklanmaktadır.
            </p>
          </div>

          <div className="content-block">
            <h2>09 – Kullanıcıların Hakları ve İletişim</h2>
            <p>
              Kişisel verilerinizin korunmasına ilişkin her türlü soru ve
              talebinizi aşağıdaki iletişim kanallarından iletebilirsiniz:
            </p>
            <p>
              <strong>E-posta:</strong>{" "}
              <a href="mailto:info@elisulusalforum.com.tr">
                info@elisulusalforum.com.tr
              </a>
              <br />
              <strong>İnternet Sitesi:</strong>{" "}
              <a
                href="https://www.elisulusalforum.com.tr/"
                target="_blank"
                rel="noreferrer"
              >
                https://www.elisulusalforum.com.tr/
              </a>
              <br />
              <strong>Instagram:</strong> @elisulusalforum
            </p>
            <p>
              6698 sayılı KVKK kapsamındaki haklarınız ve veri işleme
              süreçlerine ilişkin ayrıntılı bilgilendirme için{" "}
              <Link href="/aydinlatma">
                https://eliscalistay.vercel.app/aydinlatma
              </Link>{" "}
              sayfasını ziyaret edebilirsiniz.
            </p>
          </div>

          <div className="content-block">
            <h2>10 – Politika Değişiklikleri</h2>
            <p>
              Bu Gizlilik Politikası; mevzuat değişiklikleri, internet sitesinin
              teknik yapısındaki güncellemeler veya ELİS Çalıştay
              organizasyon süreçlerindeki ihtiyaçlar doğrultusunda
              güncellenebilir. Önemli değişiklikler internet sitesi üzerinden
              duyurulabilir ve güncel metin her zaman{" "}
              <Link href="/gizlilik">/gizlilik</Link> sayfasında yayımlanır.
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
