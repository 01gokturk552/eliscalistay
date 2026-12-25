import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

export const metadata: Metadata = {
  title: "KVKK Aydınlatma Metni | ELİS Ulusal Forum",
  description:
    "ELİS Ulusal Forum delege, delegasyon ve ekip başvuruları, forum katılımı, geri bildirim ve paylaşım süreçleri kapsamında 6698 sayılı KVKK uyarınca hazırlanan aydınlatma metni taslağı.",
};

export default function AydinlatmaPage() {
  return (
    <>
      <SiteHeader />

      <main className="section-wrap">
        <section className="content-page" aria-labelledby="kvkk-title">
          <div className="section-label">
            <span>HUKUK / KVKK</span>
            <span>AYDINLATMA METNİ TASLAĞI</span>
          </div>

          <h1 id="kvkk-title">
            Kişisel Verilerin Korunması Hakkında Aydınlatma Metni
          </h1>

          <p className="content-date">
            Son güncelleme: [Doldurulacak: GG.AA.YYYY] · Yayımlanmadan önce yetkin
            bir hukukçu tarafından incelenmesi önerilen taslak metindir.
          </p>

          <div className="content-block highlight">
            <p>
              Bu aydınlatma metni, gençleri akademik tartışma, araştırma,
              diplomasi ve müzakere etrafında bir araya getiren{" "}
              <strong>ELİS Ulusal Forum</strong> kapsamında yürütülen delege
              başvuruları, delegasyon başvuruları, ekip başvuruları, komisyon
              çalışmaları, forum katılımı, etkinlik alanı giriş doğrulama
              işlemleri, görsel/işitsel kayıtlar, geri bildirim formları ve
              paylaşım alanları çerçevesinde elde edilen kişisel verilerin{" "}
              <strong>
                6698 sayılı Kişisel Verilerin Korunması Kanunu (&ldquo;KVKK&rdquo;)
              </strong>{" "}
              uyarınca işlenmesine ilişkin katılımcıları ve ziyaretçileri
              bilgilendirmek amacıyla hazırlanmıştır.
            </p>
          </div>

          <div className="content-block">
            <h2>01 – Veri Sorumlusu</h2>
            <p>
              6698 sayılı KVKK uyarınca kişisel verileriniz, aşağıda bilgileri
              yer alan veri sorumlusu tarafından işlenmektedir. ELİS Ulusal
              Forum&rsquo;un hukuki kimliğine (dernek, vakıf, eğitim kurumu veya
              gerçek kişi organizatör) ilişkin bilgiler doğrulanarak
              yayımlanmadan önce tamamlanmalıdır:
            </p>
            <p>
              <strong>Veri Sorumlusu (Gerçek / Tüzel Kişi Adı):</strong>{" "}
              [Doldurulacak: Resmi unvan veya sorumlu gerçek kişi adı]
              <br />
              <strong>Açık Adres:</strong> [Doldurulacak: Doğrulanmış yazışma
              adresi]
              <br />
              <strong>MERSİS / Vergi / Dernek Kütük No (varsa):</strong>{" "}
              [Doldurulacak: Varsa kayıt numarası]
              <br />
              <strong>İnternet Sitesi:</strong>{" "}
              <a
                href="https://eliscalistay.vercel.app"
                target="_blank"
                rel="noreferrer"
              >
                https://eliscalistay.vercel.app
              </a>
              <br />
              <strong>Resmi Instagram:</strong>{" "}
              <a
                href="https://www.instagram.com/eliscalistay/"
                target="_blank"
                rel="noreferrer"
              >
                @eliscalistay
              </a>
              <br />
              <strong>KVKK ve İletişim E-postası:</strong>{" "}
              [Doğrulanacak: Mevcut sitede yer alan iletişim adresi{" "}
              <a href="mailto:eliscalistay@gmail.com">eliscalistay@gmail.com</a>]
            </p>
          </div>

          <div className="content-block">
            <h2>02 – İşlenen Kişisel Veriler</h2>
            <p>
              ELİS Ulusal Forum internet sitesi ve etkinlik süreçlerinde
              yalnızca başvuru, katılım veya etkileşim türünüze bağlı olarak
              gerçekten toplanan kişisel veriler işlenmektedir:
            </p>
            <ul>
              <li>
                <strong>Kimlik Bilgileri:</strong> Ad, soyad (delege,
                delegasyon başkanı ve delegasyon listesi üyeleri, ekip
                başvurusu yapanlar ve geri bildirim formunda isteğe bağlı olarak
                adını paylaşanlar).
              </li>
              <li>
                <strong>İletişim Bilgileri:</strong> E-posta adresi; delege ve
                delegasyon başvurularında telefon numarası; geri bildirim
                formunda isteğe bağlı olarak paylaşılan e-posta adresi.
              </li>
              <li>
                <strong>Eğitim ve Kurum Bilgileri:</strong> Okul, kurum veya
                çalışma alanı bilgisi; delege ve delegasyon listesi
                başvurularında sınıf düzeyi.
              </li>
              <li>
                <strong>Başvuru ve Katılımcı Bilgileri:</strong>{" "}
                <Link href="/basvuru">Başvuru</Link> türüne göre farklılık
                göstermek üzere:
                <ul>
                  <li>
                    <em>Delege Başvurusu:</em> 1. ve 2. komisyon tercihleri,
                    motivasyon metni, önceki deneyimler (varsa), referans
                    (varsa) ve ek notlar.
                  </li>
                  <li>
                    <em>Delegasyon Başvurusu:</em> Katılımcı sayısı (5–20 kişi),
                    delegasyon listesindeki her katılımcının ad-soyad, okul/kurum,
                    sınıf, e-posta, telefon, komisyon tercihleri ve deneyim
                    bilgileri; referans (varsa) ve ek notlar.
                  </li>
                  <li>
                    <em>Ekip Başvurusu:</em> Seçilen departman (
                    <em>İletişim ve PR</em>, <em>Saha Operasyonları</em>,{" "}
                    <em>IT</em>, <em>Finans</em>, <em>İnsan Kaynakları</em>,{" "}
                    <em>Press Ekibi</em>, <em>Akademi Ekibi</em>), motivasyon
                    metni ve departmana özgü yanıtlar (deneyim, müsaitlik,
                    teknik araçlar, ekip içi senaryo yanıtları, kamera bilgisi,
                    örnek fotoğraf bağlantısı veya komisyon tercihleri).
                  </li>
                </ul>
              </li>
              <li>
                <strong>Organizasyon ve Etkinlik Katılım Bilgileri:</strong>{" "}
                Başvuru değerlendirme durumu, ödeme durumu ve ödeme referansı
                (varsa), yoklama/giriş (check-in) zamanı ve katılım sertifikası
                numarası.
              </li>
              <li>
                <strong>Görsel ve İşitsel Kayıtlar:</strong> Etkinlik günü kapı
                giriş doğrulama sürecinde görevli ekip tarafından başvuru
                kaydıyla eşleştirilerek alınabilen referans doğrulama fotoğrafı;
                forum oturumları, komisyon çalışmaları ve etkinlik alanında
                çekilen fotoğraf ve video kayıtları.
              </li>
              <li>
                <strong>
                  Geri Bildirim (Feedback) ve Paylaşım Alanı Verileri:
                </strong>{" "}
                <Link href="/feedback">Feedback formu</Link> üzerinden iletilen
                kategori, puanlama (1–5), mesaj içeriği ve isteğe bağlı ad ile
                e-posta bilgileri.{" "}
                <Link href="/anagossip">AnaGossipKutusu</Link> alanında form
                aracılığıyla ad, soyad veya e-posta istenmez; veritabanına
                yalnızca seçilen kategori, mesaj metni, onay durumu ve kayıt
                zamanı işlenir. Ancak kullanıcıların mesaj metni içerisinde
                kendilerine veya üçüncü kişilere ait kişisel veri paylaşmaması
                gerekmektedir.
              </li>
              <li>
                <strong>
                  İnternet Sitesi Kullanım ve İşlem Güvenliği Bilgileri:
                </strong>{" "}
                Başvuru ve form güvenliğini sağlamak, istek kaynağını doğrulamak
                ve kötüye kullanımı/spam gönderimlerini önlemek amacıyla
                altyapı düzeyinde işlenen teknik erişim, oturum ve güvenlik
                kayıtları.
              </li>
            </ul>
            <p>
              <strong>Özel Nitelikli Kişisel Veriler Hakkında Uyarı:</strong>{" "}
              Delege ve delegasyon başvuru formlarında etkinlik ikram ve gıda
              güvenliği planlaması amacıyla isteğe bağlı olarak{" "}
              <em>alerji bilgisi</em> alanı yer alabilmektedir. Sağlık verisi
              niteliği taşıyabilecek bu tür özel nitelikli kişisel veriler
              gereksiz yere toplanmamalı; yalnızca katılımcının güvenliği için
              zorunlu olması halinde ve 6698 sayılı KVKK&rsquo;nın 6. maddesi
              ile öngörülen açık rıza ve güvenlik şartları sağlanarak
              işlenmelidir.
            </p>
          </div>

          <div className="content-block">
            <h2>03 – Kişisel Verilerin İşlenme Amaçları</h2>
            <p>Toplanan kişisel verileriniz aşağıdaki amaçlarla işlenmektedir:</p>
            <ul>
              <li>Delege başvurularının alınması, incelenmesi ve değerlendirilmesi,</li>
              <li>
                Delegasyon başvurularının alınması, katılımcı listelerinin
                oluşturulması ve delegasyon sürecinin yönetilmesi,
              </li>
              <li>
                Organizasyon ekibi başvurularının ilgili departmanlarca
                değerlendirilmesi ve görevlendirme süreçlerinin yürütülmesi,
              </li>
              <li>
                Başvuru sahipleri, delegeler, delegasyon başkanları ve ekip
                üyeleriyle bilgilendirme ve organizasyon iletişimi kurulması,
              </li>
              <li>
                Komisyon atamalarının yapılması ve akademik program süreçlerinin
                yürütülmesi,
              </li>
              <li>
                Etkinlik organizasyonunun, giriş doğrulama (check-in) ve alan
                güvenliği süreçlerinin gerçekleştirilmesi,
              </li>
              <li>
                Katılım, sertifika ve ödül süreçlerinin yönetilmesi,
              </li>
              <li>
                Geri bildirimlerin ve paylaşım alanı moderasyonunun yürütülerek
                forum kalitesinin geliştirilmesi,
              </li>
              <li>
                Bilgi güvenliği ve teknik altyapı süreçlerinin yürütülmesi ile
                ilgili mevzuattan doğan yükümlülüklerin yerine getirilmesi.
              </li>
            </ul>
          </div>

          <div className="content-block">
            <h2>04 – Kişisel Verilerin Aktarılması</h2>
            <p>
              Kişisel verileriniz, yalnızca yukarıda belirtilen amaçların
              gerçekleştirilmesi için gerekli olan asgari kapsamda, erişim
              yetkisi sınırlandırılarak ve KVKK&rsquo;nın 8. ve 9. maddelerindeki
              şartlara uygun olarak aşağıdaki alıcı gruplarına
              aktarılabilmektedir:
            </p>
            <ul>
              <li>
                <strong>ELİS Ulusal Forum Organizasyon Ekibi:</strong> Başvuru
                değerlendirme, akademik yerleştirme ve etkinlik operasyonları
                kapsamında yetkili yönetim birimleri ile yalnızca ilgili
                departman sorumluları.
              </li>
              <li>
                <strong>Teknik Altyapı ve Hizmet Sağlayıcıları:</strong>{" "}
                İnternet sitesinin barındırılması, veritabanı yönetimi, yetkili
                panel kimlik doğrulaması ve bilgilendirme e-postalarının
                iletilmesi amacıyla kullanılan teknik hizmet sağlayıcıları
                (mevcut projede kullanılan altyapı: Vercel, Neon, Clerk ve
                yapılandırılan e-posta hizmeti — [Doğrulanacak: Aktarım yapılan
                sağlayıcıların güncel listesi ve sözleşmesel güvenceleri]).
              </li>
              <li>
                <strong>Yetkili Kamu Kurum ve Kuruluşları:</strong> Hukuki bir
                zorunluluk doğması veya yetkili mercilerce usulüne uygun talep
                edilmesi hâlinde ilgili kamu kurumları.
              </li>
            </ul>
            <p>
              Kullanılan bulut ve teknik hizmet sağlayıcılarının sunucularının
              yurt dışında bulunabilmesi nedeniyle yurt dışına veri aktarımı söz
              konusu olabilmektedir. Bu tür aktarımların 6698 sayılı KVKK&rsquo;nın
              9. maddesinde belirtilen güncel yurt dışına aktarım mekanizmaları
              ve yeterli güvenlik tedbirleri çerçevesinde değerlendirilmesi
              gerekmektedir ([Doldurulacak: Uygulanacak yurt dışına aktarım
              hukuki güvencesi]).
            </p>
          </div>

          <div className="content-block">
            <h2>05 – Kişisel Verilerin Toplanma Yöntemi ve Hukuki Sebepleri</h2>
            <p>
              Kişisel verileriniz; internet sitemizdeki çevrim içi delege,
              delegasyon ve ekip başvuru formları, geri bildirim formu,{" "}
              <Link href="/anagossip">AnaGossipKutusu</Link> paylaşım alanı,
              e-posta ve iletişim kanalları, etkinlik günü giriş doğrulama
              ekranı ile forum alanındaki fotoğraf ve video kayıt araçları
              vasıtasıyla elektronik veya fiziki ortamda otomatik ya da kısmen
              otomatik yollarla toplanmaktadır.
            </p>
            <p>
              6698 sayılı KVKK&rsquo;nın 5. maddesi kapsamında işleme
              faaliyetlerinin hukuki sebepleri sürecin niteliğine göre
              aşağıdaki şekilde sınıflandırılmaktadır:
            </p>
            <ul>
              <li>
                <strong>KVKK m. 5/2-(c):</strong> Delege, delegasyon ve ekip
                başvurularının alınması, katılım/görevlendirme ilişkisinin
                kurulması ve forum programının yürütülmesiyle doğrudan doğruya
                ilgili olması,
              </li>
              <li>
                <strong>KVKK m. 5/2-(ç):</strong> Veri sorumlusunun mevzuattan
                kaynaklanan hukuki yükümlülüklerini yerine getirmesi için
                zorunlu olması,
              </li>
              <li>
                <strong>KVKK m. 5/2-(e):</strong> Bir hakkın tesisi,
                kullanılması veya korunması (ör. katılım/sertifika kayıtları ve
                olası uyuşmazlıkların çözümü) için zorunlu olması,
              </li>
              <li>
                <strong>KVKK m. 5/2-(f):</strong> İlgili kişinin temel hak ve
                özgürlüklerine zarar vermemek kaydıyla, etkinlik güvenliği,
                moderasyon, bilgi güvenliği ve organizasyon düzeninin sağlanması
                kapsamındaki meşru menfaatler,
              </li>
              <li>
                <strong>KVKK m. 5/1 (ve gerekli hâllerde m. 6/2) Açık Rıza:</strong>{" "}
                Katılımcının belirgin şekilde yer aldığı fotoğraf ve video
                kayıtlarının tanıtım/sosyal medya mecralarında paylaşılması veya
                özel nitelikli kişisel veri niteliğindeki sağlık/alerji
                bilgilerinin işlenmesi gibi açık rıza gerektiren faaliyetler.
              </li>
            </ul>
            <p>
              <strong>18 Yaş Altı Katılımcılar:</strong> ELİS Ulusal Forum&rsquo;a
              18 yaşın altındaki öğrencilerin başvurması hâlinde, aydınlatma ve
              gereken durumlarda açık rıza süreçlerinin yasal temsilci
              (veli/vasi) bilgisi ve onayıyla yürütülmesi esas alınır
              ([Doldurulacak: Veli/vasi onay ve doğrulama süreci]).
            </p>
            <p>
              <strong>Fotoğraf, Video ve AnaGossipKutusu Bilgilendirmesi:</strong>{" "}
              Kapı doğrulama referans fotoğrafları yalnızca etkinlik güvenliği
              ve kimlik eşleştirmesi amacıyla kullanılır, kamuya açık alanlarda
              yayımlanmaz. Genel etkinlik fotoğraf ve videolarında yer almak
              istemeyen katılımcılar saha/PR ekibine veya iletişim e-postasına
              bildirimde bulunabilir. <Link href="/anagossip">AnaGossipKutusu</Link>{" "}
              uygulamasında form üzerinden kimlik/iletişim bilgisi alınmamakla
              birlikte, teknik barındırma altyapısı düzeyinde erişim kayıtları
              oluşabileceğinden mutlak teknik anonimlik taahhüt edilmemektedir.
            </p>
          </div>

          <div className="content-block">
            <h2>06 – Kişisel Verilerin Saklanması ve İmhası</h2>
            <p>
              Kişisel verileriniz, ilgili mevzuatta öngörülen veya işleme
              amacının gerektirdiği makul süre boyunca muhafaza edilir. Saklama
              süresinin sona ermesi veya işleme amacının ortadan kalkması
              hâlinde veriler, KVKK&rsquo;nın 7. maddesi ve{" "}
              <em>
                Kişisel Verilerin Silinmesi, Yok Edilmesi veya Anonim Hâle
                Getirilmesi Hakkında Yönetmelik
              </em>{" "}
              uyarınca silinir, yok edilir veya anonim hâle getirilir.
            </p>
            <p>
              Kesin saklama süreleri, ELİS Ulusal Forum&rsquo;un hukuki statüsü
              ve yasal zamanaşımı süreleri doğrultusunda veri sorumlusu ve
              hukuk danışmanı tarafından onaylanarak doldurulmalıdır:
            </p>
            <ul>
              <li>
                <strong>Olumsuz / yedek kalan başvurular:</strong> [Doldurulacak:
                Örn. başvuru dönemi bitiminden itibaren X ay/yıl]
              </li>
              <li>
                <strong>Kabul edilen delege, delegasyon ve ekip kayıtları:</strong>{" "}
                [Doldurulacak: Etkinlik tamamlanmasından itibaren X yıl]
              </li>
              <li>
                <strong>Kapı doğrulama referans fotoğrafları:</strong>{" "}
                [Doldurulacak: Etkinlik bitiminden itibaren en geç X gün]
              </li>
              <li>
                <strong>Etkinlik fotoğraf ve video arşivleri:</strong>{" "}
                [Doldurulacak: Saklama süresi ve imha periyodu]
              </li>
              <li>
                <strong>Geri bildirim ve AnaGossipKutusu kayıtları:</strong>{" "}
                [Doldurulacak: Saklama / anonimleştirme süresi]
              </li>
              <li>
                <strong>İşlem güvenliği kayıtları:</strong> [Doldurulacak: İlgili
                mevzuat ve teknik altyapı saklama süresi]
              </li>
            </ul>
          </div>

          <div className="content-block">
            <h2>07 – İlgili Kişinin Hakları</h2>
            <p>
              6698 sayılı KVKK&rsquo;nın 11. maddesi uyarınca kişisel verisi
              işlenen ilgili kişi olarak aşağıdaki haklara sahipsiniz:
            </p>
            <ul>
              <li>Kişisel verilerinizin işlenip işlenmediğini öğrenme,</li>
              <li>
                Kişisel verileriniz işlenmişse buna ilişkin bilgi talep etme,
              </li>
              <li>
                Kişisel verilerinizin işlenme amacını ve bunların amacına uygun
                kullanılıp kullanılmadığını öğrenme,
              </li>
              <li>
                Yurt içinde veya yurt dışında kişisel verilerinizin aktarıldığı
                üçüncü kişileri bilme,
              </li>
              <li>
                Kişisel verilerinizin eksik veya yanlış işlenmiş olması hâlinde
                bunların düzeltilmesini isteme ve bu işlemin aktarıldığı üçüncü
                kişilere bildirilmesini talep etme,
              </li>
              <li>
                KVKK ve ilgili diğer kanun hükümlerine uygun olarak işlenmiş
                olmasına rağmen, işlenmesini gerektiren sebeplerin ortadan
                kalkması hâlinde kişisel verilerinizin silinmesini veya yok
                edilmesini isteme ve bu işlemin aktarıldığı üçüncü kişilere
                bildirilmesini talep etme,
              </li>
              <li>
                İşlenen verilerin münhasıran otomatik sistemler vasıtasıyla analiz
                edilmesi suretiyle aleyhinize bir sonucun ortaya çıkmasına itiraz
                etme,
              </li>
              <li>
                Kişisel verilerinizin kanuna aykırı olarak işlenmesi sebebiyle
                zarara uğramanız hâlinde zararın giderilmesini talep etme.
              </li>
            </ul>
          </div>

          <div className="content-block">
            <h2>08 – Başvuru ve İletişim</h2>
            <p>
              KVKK&rsquo;nın 11. maddesi kapsamındaki taleplerinizi,{" "}
              <em>
                Veri Sorumlusuna Başvuru Usul ve Esasları Hakkında Tebliğ
              </em>{" "}
              uyarınca kimliğinizi doğrulayıcı bilgiler ve açık talebinizle
              birlikte aşağıdaki doğrulanmış kanallar üzerinden iletebilirsiniz.
              Başvurular, talebin niteliğine göre en kısa sürede ve en geç{" "}
              <strong>30 gün</strong> içinde sonuçlandırılır.
            </p>
            <p>
              <strong>KVKK Başvuru E-posta Adresi:</strong> [Doğrulanacak:{" "}
              <a href="mailto:eliscalistay@gmail.com">eliscalistay@gmail.com</a>]
              <br />
              <strong>Yazılı Başvuru Adresi:</strong> [Doldurulacak: Doğrulanmış
              fiziki yazışma adresi]
              <br />
              <strong>KEP Adresi (varsa):</strong> [Doldurulacak: Varsa kayıtlı
              elektronik posta adresi]
              <br />
              <strong>İletişim Sayfası:</strong>{" "}
              <Link href="/iletisim">/iletisim</Link>
            </p>
            <p>
              Bu metin, mevzuat değişiklikleri veya ELİS Ulusal Forum süreçleri
              güncellendikçe revize edilebilir. Güncel sürüm her zaman{" "}
              <Link href="/aydinlatma">/aydinlatma</Link> adresinde yayımlanır.
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
