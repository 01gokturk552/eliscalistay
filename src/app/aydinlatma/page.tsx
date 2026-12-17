import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

export const metadata: Metadata = {
  title: "KVKK Aydınlatma Metni | ELİS ÇALIŞTAY",
  description:
    "ELİS \"SORGULAMA\" Çalıştayı 2027 ekip ve delege başvuruları, etkinlik katılımı ve geri bildirim süreçleri kapsamında 6698 sayılı KVKK uyarınca hazırlanan aydınlatma metni.",
};

export default function AydinlatmaPage() {
  return (
    <>
      <SiteHeader />

      <main className="section-wrap">
        <section className="content-page" aria-labelledby="kvkk-title">
          <div className="section-label">
            <span>HUKUK / KVKK</span>
            <span>AYDINLATMA METNİ</span>
          </div>

          <h1 id="kvkk-title">
            Kişisel Verilerin Korunması Hakkında Aydınlatma Metni
          </h1>

          <p className="content-date">Son güncelleme: 17 Aralık 2026</p>

          <div className="content-block highlight">
            <p>
              Bu aydınlatma metni,{" "}
              <strong>ELİS &ldquo;SORGULAMA&rdquo; Çalıştayı 2027</strong>{" "}
              (&ldquo;<strong>ELİS ÇALIŞTAY</strong>&rdquo;) kapsamında
              yürütülen ekip başvuruları, delege başvuruları, komisyon
              çalışmaları, etkinlik alanı giriş doğrulama işlemleri, görsel/işitsel
              kayıtlar ve geri bildirim süreçleri çerçevesinde elde edilen
              kişisel verilerin <strong>6698 sayılı Kişisel Verilerin Korunması Kanunu (&ldquo;KVKK&rdquo;)</strong>{" "}
              uyarınca işlenmesine ilişkin sizleri bilgilendirmek amacıyla
              hazırlanmıştır.
            </p>
          </div>

          <div className="content-block">
            <h2>1. Veri Sorumlusunun Kimliği</h2>
            <p>
              6698 sayılı KVKK uyarınca kişisel verileriniz, veri sorumlusu
              sıfatıyla <strong>ELİS ÇALIŞTAY Organizasyon Komitesi</strong>{" "}
              tarafından aşağıda açıklanan kapsamda işlenmektedir.
            </p>
            <p>
              <strong>Etkinlik:</strong> ELİS &ldquo;SORGULAMA&rdquo; Çalıştayı
              2027 (<em>&ldquo;Bir Fikir, Bin Değişim&rdquo;</em>)
              <br />
              <strong>Web Sitesi:</strong>{" "}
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
                href="https://www.instagram.com/elis.calistay/"
                target="_blank"
                rel="noreferrer"
              >
                @elis.calistay
              </a>
              <br />
              <strong>KVKK ve İletişim E-postası:</strong>{" "}
              <a href="mailto:eliscalistay@gmail.com">eliscalistay@gmail.com</a>
            </p>
          </div>

          <div className="content-block">
            <h2>2. İşlenen Kişisel Verileriniz</h2>
            <p>
              ELİS ÇALIŞTAY web sitesi ve etkinlik organizasyonu süreçlerinde,
              başvuru veya katılım türünüze bağlı olarak aşağıdaki kişisel veri
              kategorileri işlenebilmektedir:
            </p>
            <ul>
              <li>
                <strong>Kimlik Bilgileri:</strong> Ad, soyad.
              </li>
              <li>
                <strong>İletişim Bilgileri:</strong> E-posta adresi.
              </li>
              <li>
                <strong>Eğitim / Meslek Bilgileri:</strong> Okul veya çalışma
                alanı bilgisi.
              </li>
              <li>
                <strong>Başvuru ve Değerlendirme Bilgileri:</strong>{" "}
                <Link href="/basvuru">Başvuru</Link> türü (Ekip veya Delege),
                tercih edilen departman (<em>İletişim ve PR</em>,{" "}
                <em>Saha Operasyonları</em>, <em>Bilgi Teknolojileri</em>,{" "}
                <em>Finans</em>, <em>İnsan Kaynakları</em>), motivasyon metni,
                departmana özgü sorulara verilen yanıtlar (ilgili deneyim
                açıklamaları, portfolyo/örnek çalışma bağlantısı, tercih edilen
                saha görevi, teknik uzmanlık ve kullanılan araç bilgileri, ekip
                içi iletişim senaryosu yanıtları) ile başvuru değerlendirme
                durumu.
              </li>
              <li>
                <strong>
                  Etkinlik Giriş Doğrulama ve Görsel/İşitsel Kayıtlar:
                </strong>{" "}
                Etkinlik günü kapı giriş ve katılımcı doğrulama sürecinde
                görevli ekip tarafından başvuru kaydınızla eşleştirilerek
                alınabilen referans doğrulama fotoğrafı; çalıştay oturumları,
                komisyon çalışmaları ve etkinlik alanında çekilen fotoğraf ve
                video kayıtları.
              </li>
              <li>
                <strong>Geri Bildirim (Feedback) Bilgileri:</strong>{" "}
                <Link href="/feedback">Geri bildirim formu</Link> üzerinden
                iletilen görüş, eleştiri, öneri, puanlama ve isteğe bağlı olarak
                paylaşılan ad ile e-posta adresi.
              </li>
              <li>
                <strong>İşlem Güvenliği Verileri:</strong> Başvuru ve form
                güvenliğini sağlamak, spam/bot gönderimlerini engellemek ve
                sistem bütünlüğünü korumak amacıyla işlenen istek doğrulama ve
                erişim kayıtları.
              </li>
            </ul>
          </div>

          <div className="content-block">
            <h2>3. Kişisel Verilerin İşlenme Amaçları</h2>
            <p>Toplanan kişisel verileriniz aşağıdaki amaçlarla işlenmektedir:</p>
            <ul>
              <li>
                Ekip üyeliği (PR, Saha, IT, Finans, İK) ve delege
                başvurularının alınması, departman ve organizasyon yetkililerince
                değerlendirilmesi ve sonuçların tarafınıza bildirilmesi,
              </li>
              <li>
                Etkinlik tarih, mekân, program, komisyon yerleştirme ve
                operasyonel koordinasyon süreçlerinin planlanması ve
                yürütülmesi,
              </li>
              <li>
                Etkinlik girişlerinde katılımcı doğrulamasının yapılması,
                yaka/kayıt kontrolünün sağlanması ve etkinlik alanı güvenliğinin
                temin edilmesi,
              </li>
              <li>
                Başvuru sahiplerine, delegelere ve ekip üyelerine organizasyon
                duyuruları ile bilgilendirme e-postalarının gönderilmesi,
              </li>
              <li>
                Çalıştay çıktı ve raporlarının hazırlanması; açık rızanızın
                bulunduğu hallerde etkinliğin tanıtımı amacıyla web sitesinde ve
                resmi sosyal medya kanallarında (Instagram{" "}
                <code>@elis.calistay</code> vb.) paylaşım yapılması,
              </li>
              <li>
                Katılımcı ve ziyaretçi geri bildirimlerinin incelenerek
                etkinlik kalitesinin geliştirilmesi,
              </li>
              <li>
                Bilgi güvenliği süreçlerinin yürütülmesi ve yetkili kurumlara
                karşı hukuki yükümlülüklerin yerine getirilmesi.
              </li>
            </ul>
          </div>

          <div className="content-block">
            <h2>4. Kişisel Verilerin Toplanma Yöntemi ve Hukuki Sebepleri</h2>
            <p>
              Kişisel verileriniz; web sitemizdeki çevrim içi başvuru ve geri
              bildirim formları, e-posta yazışmaları, etkinlik kapı doğrulama
              ekranı ve etkinlik alanındaki görsel/işitsel kayıt araçları
              vasıtasıyla elektronik veya fiziki ortamda otomatik ya da kısmen
              otomatik yollarla toplanmaktadır.
            </p>
            <p>
              Verileriniz, 6698 sayılı KVKK&rsquo;nın 5. maddesinde belirtilen
              aşağıdaki hukuki sebeplere dayanılarak işlenmektedir:
            </p>
            <ul>
              <li>
                <strong>KVKK m. 5/2-(c):</strong> Başvuru, seçme-yerleştirme ve
                çalıştaya katılım/görevlendirme ilişkisinin kurulması ve
                yürütülmesiyle doğrudan doğruya ilgili olması,
              </li>
              <li>
                <strong>KVKK m. 5/2-(ç):</strong> Veri sorumlusunun hukuki
                yükümlülüğünü yerine getirebilmesi için zorunlu olması,
              </li>
              <li>
                <strong>KVKK m. 5/2-(e):</strong> Bir hakkın tesisi,
                kullanılması veya korunması için veri işlemenin zorunlu olması,
              </li>
              <li>
                <strong>KVKK m. 5/2-(f):</strong> İlgili kişinin temel hak ve
                özgürlüklerine zarar vermemek kaydıyla, etkinlik güvenliğinin ve
                başvuru değerlendirme düzeninin sağlanması kapsamındaki meşru
                menfaatlerimiz,
              </li>
              <li>
                <strong>KVKK m. 5/1 (Açık Rıza):</strong> Katılımcının belirgin
                biçimde yer aldığı fotoğraf ve video kayıtlarının tanıtım veya
                sosyal medya mecralarında paylaşılması gibi açık rıza gerektiren
                faaliyetler.
              </li>
            </ul>
          </div>

          <div className="content-block">
            <h2>5. Etkinlik Giriş Doğrulama, Fotoğraf ve Video Kayıtları</h2>
            <p>
              Etkinlik günü kapı doğrulama sürecinde alınabilen{" "}
              <strong>referans fotoğrafları</strong>, yalnızca katılımcı kimlik
              eşleştirmesi ve alan güvenliği amacıyla yetkili organizasyon
              ekibinin erişimine açıktır; kamuya açık platformlarda veya sosyal
              medyada kesinlikle yayınlanmaz.
            </p>
            <p>
              Çalıştay oturumları ve komisyon çalışmaları sırasında etkinlik
              atmosferini belgelemek üzere genel fotoğraf ve video çekimleri
              yapılabilmektedir. Bireysel olarak ön planda yer aldığınız
              görüntülerin web sitemizde veya sosyal medya hesaplarımızda
              kullanılmasını istemiyorsanız, etkinlik sırasında saha/PR
              ekibimize bildirimde bulunabilir veya dilediğiniz zaman{" "}
              <a href="mailto:eliscalistay@gmail.com">eliscalistay@gmail.com</a>{" "}
              adresine e-posta göndererek ilgili görsel veya kaydın
              kullanılmamasını / kaldırılmasını talep edebilirsiniz.
            </p>
          </div>

          <div className="content-block">
            <h2>6. 18 Yaş Altı Katılımcılar Hakkında Bilgilendirme</h2>
            <p>
              ELİS ÇALIŞTAY&rsquo;a 18 yaşın altındaki öğrencilerin veya
              katılımcıların başvurması halinde, başvuru ve katılım
              süreçlerine ilişkin bilgilendirme ve gerekli durumlarda açık rıza
              işlemleri yasal temsilci (veli/vasi) bilgisi ve onayı gözetilerek
              yürütülür.
            </p>
          </div>

          <div className="content-block">
            <h2>7. Kişisel Verilerin Aktarılması ve Altyapı Sağlayıcıları</h2>
            <p>
              Kişisel verileriniz, yalnızca yukarıda belirtilen amaçların
              gerçekleştirilmesi için gerekli olan asgari kapsamda ve erişim
              yetkisi sınırlandırılarak aşağıdaki alıcı gruplarına
              aktarılabilmektedir:
            </p>
            <ul>
              <li>
                <strong>ELİS ÇALIŞTAY Organizasyon Ekibi:</strong> Başvuru
                değerlendirme ve etkinlik operasyonları kapsamında yetkili
                yönetim kurulu, insan kaynakları ve yalnızca başvurulan ilgili
                departman sorumluları,
              </li>
              <li>
                <strong>Teknik Altyapı ve İletişim Hizmeti Sağlayıcıları:</strong>{" "}
                Web sitesi barındırma ve bulut dosya depolama hizmeti (Vercel /
                Vercel Blob), veritabanı hizmeti (Neon), yetkili panel kimlik
                doğrulama altyapısı (Clerk) ve bilgilendirme e-postalarının
                iletimi için e-posta servis sağlayıcıları (Google / Gmail),
              </li>
              <li>
                <strong>Yetkili Kamu Kurum ve Kuruluşları:</strong> Yasal bir
                zorunluluk doğması veya resmi makamlarca usulüne uygun talep
                edilmesi halinde ilgili merciler.
              </li>
            </ul>
            <p>
              Web sitemizin barındırma, veritabanı ve e-posta iletiminde
              kullanılan bulut altyapı sağlayıcılarının sunucularının yurt
              dışında bulunabilmesi nedeniyle kişisel verileriniz, 6698 sayılı
              KVKK&rsquo;nın 9. maddesinde öngörülen hukuki şartlar ve gerekli
              teknik/idari güvenlik tedbirleri çerçevesinde sınırlı olarak yurt
              dışındaki hizmet sağlayıcıları nezdinde işlenebilmektedir.
            </p>
          </div>

          <div className="content-block">
            <h2>8. Kişisel Verilerin Saklama Süresi ve İmhası</h2>
            <p>
              Kişisel verileriniz, işleme amacının gerektirdiği süre boyunca
              muhafaza edilir ve sürenin sonunda KVKK&rsquo;nın 7. maddesi
              uyarınca silinir, yok edilir veya anonim hale getirilir:
            </p>
            <ul>
              <li>
                <strong>Değerlendirme sonucu olumsuz veya yedek kalan başvurular:</strong>{" "}
                Başvuru döneminin kapanmasını takiben en fazla{" "}
                <strong>1 yıl</strong>,
              </li>
              <li>
                <strong>Kabul edilen ekip ve delege başvuru kayıtları:</strong>{" "}
                Organizasyon, katılım belgelendirme ve olası uyuşmazlıkların
                çözümü amacıyla etkinliğin tamamlanmasından itibaren en fazla{" "}
                <strong>2 yıl</strong>,
              </li>
              <li>
                <strong>Kapı doğrulama referans fotoğrafları:</strong> Etkinliğin
                sona ermesini takiben en geç <strong>90 gün</strong> içinde
                kalıcı olarak silinir,
              </li>
              <li>
                <strong>Etkinlik tanıtım ve arşiv fotoğraf/videoları:</strong>{" "}
                Kurumsal arşiv amaçlarıyla <strong>5 yıl</strong> (ilgili
                kişinin kaldırma ve itiraz hakkı saklıdır),
              </li>
              <li>
                <strong>Geri bildirim kayıtları:</strong> İyileştirme çalışmaları
                kapsamında en fazla <strong>2 yıl</strong> veya kimliksizleştirilerek
                anonim istatistik olarak.
              </li>
            </ul>
          </div>

          <div className="content-block">
            <h2>9. KVKK Madde 11 Kapsamındaki Haklarınız ve Başvuru Usulü</h2>
            <p>
              6698 sayılı KVKK&rsquo;nın 11. maddesi uyarınca veri sorumlusu
              olan ELİS ÇALIŞTAY Organizasyon Komitesi&rsquo;ne başvurarak
              aşağıdaki haklarınızı kullanabilirsiniz:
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
                bunların düzeltilmesini isteme ve bu kapsamda yapılan işlemin
                verilerin aktarıldığı üçüncü kişilere bildirilmesini talep etme,
              </li>
              <li>
                KVKK ve ilgili diğer kanun hükümlerine uygun olarak işlenmiş
                olmasına rağmen, işlenmesini gerektiren sebeplerin ortadan
                kalkması hâlinde kişisel verilerinizin silinmesini veya yok
                edilmesini isteme ve bu işlemin aktarılan üçüncü kişilere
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
            <p>
              Haklarınıza ilişkin taleplerinizi{" "}
              <em>&ldquo;Veri Sorumlusuna Başvuru Usul ve Esasları Hakkında Tebliğ&rdquo;</em>{" "}
              uyarınca kimliğinizi tevsik edici bilgiler ve açık talebinizle
              birlikte <strong>&ldquo;KVKK Bilgi Talebi&rdquo;</strong> konu
              başlığıyla{" "}
              <a href="mailto:eliscalistay@gmail.com">eliscalistay@gmail.com</a>{" "}
              adresine iletebilirsiniz. Başvurularınız, talebin niteliğine göre
              en kısa sürede ve en geç <strong>30 gün</strong> içinde
              sonuçlandırılacaktır.
            </p>
          </div>

          <div className="content-block">
            <h2>10. Güncellemeler ve İletişim</h2>
            <p>
              Bu aydınlatma metni, yasal düzenlemelerdeki değişiklikler veya
              ELİS ÇALIŞTAY organizasyon süreçlerindeki güncellemeler
              doğrultusunda revize edilebilir. Güncel metin her zaman{" "}
              <Link href="/aydinlatma">/aydinlatma</Link> sayfasında
              yayınlanır.
            </p>
            <p>
              Sorularınız için{" "}
              <a href="mailto:eliscalistay@gmail.com">eliscalistay@gmail.com</a>{" "}
              üzerinden veya <Link href="/iletisim">İletişim</Link> sayfamızdan
              bize ulaşabilirsiniz.
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
