# ClimaVero · MBIL 215

**Akıllı Ev – Enerji ve İklimlendirme**  
Akıllı Konfor, Sıfır İsraf. / Smart Comfort, Zero Waste.

## Ziyaretçi sitesi ve yönetim paneli

Bu dizin, GitHub Pages için hazırlanmış derlemesiz web projesidir. `index.html` ziyaretçi sitesini, `admin.html` özel içerik yönetim panelini açar. İkisini de aynı tarayıcı profilinde ve aynı web sunucusu üzerinden kullanın.

### Yerel kullanım

Proje dizininde VS Code Live Server kullanabilir veya Python 3 kuruluysa `python -m http.server 8000 --bind 127.0.0.1` çalıştırabilirsiniz. [Siteyi](http://127.0.0.1:8000/) ve [yönetim panelini](http://127.0.0.1:8000/admin.html) açın. Derleme veya paket kurulumu gerekmez. GitHub Pages dağıtımı için yalnızca bu dizinin içeriğini deponun köküne yerleştirin. Kaynak dalı ve klasörü [GitHub Pages ayarlarından](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) seçin.

### Site ve panel

Sayfalar `#anasayfa`, `#kurumsal`, `#cozumler`, `#ekibimiz`, `#galeri`, `#makaleler` ve `#iletisim` adreslerindedir. Dil seçimi aynı tarayıcıda saklanır. Makale kimliği ve çözüm bağlantısı URL’de kalır. Galeri fotoğrafını seçtikten sonra yön tuşlarıyla veya kaydırarak ilerleyin. Pencereyi Esc ile kapatabilirsiniz.

Ana sayfadaki termostat yalnızca bir demodur. Odaya göre hedef sıcaklığı yarım derece değiştirebilirsiniz. Eko mod hedefi en çok 20 °C yapar. Kapatınca önceki ayara döner. Demo ayarları sayfa yenilendiğinde sıfırlanır.

İletişim formunda ad, e-posta, konu ve mesaj doğrulanır. Yerel modda gönderim aynı tarayıcının gelen kutusuna kaydedilir. Bu işlem e-posta göndermez. Paneldeki **Gelen Mesajlar** bölümünden gelen kayıtları okuyabilir ve silebilirsiniz.

- **Genel Bakış** sayfasında dört sayaç, sayfa kısayolları ve son makaleler görünür. **Canlı Siteyi Aç** ziyaretçi ekranını ayrı sekmeye getirir.
- **Sayfa Yönetimi** ekranında sayfa satırını seçerek TR ve EN alanlarını ayrı düzenleyin. Cihaz tablosu ve iki liste Kurumsal sayfasındadır. Çözüm ve ekip kartları kendi sayfalarının altındadır. Her kart ayrı kaydedilir.
- **Makale Yönetimi** ekranında kategori ve etiketleri iki dilde yazın. Aynı etiketi her dilde aynı sıraya koyun. **Galeri Yönetimi** ekranında projedeki fotoğraflardan birini, HTTPS adresini veya YouTube video kimliğini kullanın.
- **Veri & Yayın Araçları** marka ve arayüz metinlerini değiştirir, kaydedilen içeriği indirir ve başlangıç durumuna geri dönebilir. Yerel modda düzenlemelerin herkese ulaşması için indirdiğiniz dosyayı `assets/js/default-data.js` yerine koyarak yayınlayın. Değişiklikleri temiz bir tarayıcı profilinde doğrulayın.
- Düzenlemeleri kaydetmek için **Kaydet** veya Ctrl+S kullanın. Başka sekme aynı içerik sürümünü güncellediyse yazdıklarınızı kopyalayıp son sürümü açın. İşiniz bittiğinde çıkış yapın.

| Dosya | Görevi |
| --- | --- |
| `index.html` | Ziyaretçi sayfası, favicon ve betiklerin yüklenmesi |
| `admin.html`, `assets/css/admin.css`, `assets/js/admin.js` | Özel panel, oturum ekranı ve düzenleyiciler |
| `assets/js/config.js` | İsteğe bağlı ortak bulut ayarı |
| `assets/logo.svg` | Menü ve sekme simgesi |
| `assets/images/` | 13 yerel WebP görsel ve bağlantı hataları için yedek SVG |
| `assets/css/style.css` | Renkler, yazı tipleri, tüm sayfa düzenleri ve responsive kurallar |
| `assets/js/default-data.js` | Yedi sayfa, üç çözüm, üç ekip profili, sekiz fotoğraf, bir video, iki makale ve arayüz metinleri |
| `assets/js/cms-core.js` | Dil, kayıt, oturum, mesajlar, doğrulama, dışa aktarma ve isteğe bağlı bulut bağlantısı |
| `assets/js/site.js` | Sayfa geçişleri, menü, termostat, galeri, filtreler ve iletişim formu |
| `firestore.rules` | Bulutta içerik, yönetici ve mesaj yetkileri |

## Entegrasyon

Her iki HTML sayfası `config.js`, `default-data.js` ve `cms-core.js` dosyalarını bu sırada yükler. Ardından `globalThis.ClimaVeroCMS` kullanılabilir. Aynı site adresi ve klasörü üzerinden çalıştırın. Dosyaları doğrudan `file://` ile açmak tarayıcıların ayrı depolama alanları kullanmasına yol açabilir.

- `read()` bağımsız içerik kopyası döndürür. `snapshot()` içerikle birlikte kayıt sürümünü verir. Hücreleri, başlıkları ve gövde metnini metin olarak oluşturun. Makalelerde iki satır sonu paragrafları, `## ` ile başlayan satırlar bölüm başlıklarını ayırır.
- `getLang()`, `setLang("en")`, `setLang("tr")` ve `t(alan)` elle yazılmış iki dil arasında seçim yapar.
- `subscribe(fn)` aboneliği durduran bir işlev döndürür. Olay türleri `content`, `language`, `messages`, `session`, `reset`, `status` ve `error` olarak ayrılır.
- `await ready` sonrasında `status()` ile etkin bağlantı türü, oturum ve hata durumu okunur. `login(kullanici, parola)` ve `logout()` asenkrondur. Yerel gösterim oturumu sekmenin sessionStorage alanında tutulur. Bu modda gerçek kişisel mesajlar toplamaktan kaçının.
- `save(data, revision)` veya `update(fn, revision)` kullanırken form açıldığında alınan sürümü gönderin. `edit-conflict` oluşursa son veriyi alıp değişikliği yeniden uygulayın. `update` eşzamanlı bir düzenleme işlevi alır. Her iki yöntem de Promise döndürür.
- `validate(data)` yapısal hataları reddeder. `requirements(data)` azalan içerik sayılarını ayrı bir listede bildirir. `makeId()` yeni kayıt kimliği verir. `splitTags(metin)` etiketleri ayırır. Yeni makalelerde kaynak eklenmeyecekse `sources` boş dizi olmalıdır.
- `youtubeId` ve `youtubeEmbed` video kimliği, kısa bağlantı, izleme bağlantısı veya gömme bağlantısı alabilir. Ana video `pages.anasayfa.videoUrl` alanındadır. Galeri videosu ayrı düzenlenir. `mapEmbed` Google Maps, `imageUrl` yerel görsel ve HTTPS adreslerini doğrular.
- `validateMessage` ve `submitMessage` alanları `name`, `email`, `subject`, `message` olarak bekler. Kayıt sonucundaki `delivery` değerine göre yerel veya bulut bildirimi seçilir. `messages()` ve `deleteMessage(id)` yönetici oturumu gerektirir.
- `download()` yayımlanabilir içeriği `default-data.js` olarak indirir. Mesajlar, oturum ve bulut yapılandırması bu dosyaya girmez. `reset()` başlangıç içeriğini geri yükler. Mesajlar ve dil seçimi korunur.

## Saklama ve isteğe bağlı Firestore

Varsayılan modda içerik ve form mesajları aynı cihazdaki aynı tarayıcı profilinde saklanır. Yerel değişikliği başka cihazlara ulaştırmak için dışa aktarılan dosya projedeki karşılığıyla değiştirilir. Önceden yerel düzenlemesi olan tarayıcılarda bu düzenlemeler önceliklidir. Yerel oturum, sınıf gösterimi için bir arayüz kontrolüdür. Ortak bir gelen kutusu ve sunucuda denetlenen yetkiler için bulut modu gerekir.

1. Firebase projesinde Firestore veritabanını oluşturun. Authentication bölümünde e-posta ve parola girişini etkinleştirip yönetici hesabı açın.
2. Bu projeye ait ayrı veritabanında `firestore.rules` içeriğini kullanın. Konsoldan `cvAdmins` koleksiyonuna belge kimliği yöneticinin Authentication UID’si olan bir belge ekleyin. Yetki belgenin varlığına bağlıdır. Belgeyi silmek erişimi kaldırır.
3. Yerel değişikliğinizi aktarmak istiyorsanız önce dışa aktarın. Her iki sayfanın yüklediği `assets/js/config.js` içindeki `globalThis.CLIMAVERO_FIREBASE` nesnesini düzenleyin. `enabled` değerini `true` yapın. `firebase` alanına Firebase’in web uygulaması yapılandırma nesnesini atayın. Tarayıcıya servis hesabı, yönetici parolası veya gizli anahtar koymayın.
4. Bulut modunda yönetici, Firebase hesabının e-postasıyla oturum açar. İstenirse aynı nesnede `adminEmail` alanı ayarlanarak kullanıcı adıyla girişe eşleme yapılabilir. Bu alan tarayıcıya açık olacağından özel adresler için boş bırakın.
5. İçerik `climavero/site` belgesinden izlenir. Bu belge henüz yoksa başlangıç dosyası kullanılır. İlk yönetici kaydı bulut belgesini oluşturur. Mesajlar `cvMessages` koleksiyonunda ayrı tutulur. Bulutta iletişim formu herkese yazma imkânı verdiği için herkese açık gerçek kullanımda kötüye kullanıma karşı kota ve uygulama doğrulaması planlayın.

## İçerik kaynakları

- [Google · Nest Learning Thermostat tanıtımı](https://www.youtube.com/watch?v=iJ7ZZ1Xy5HU) — cihaz tanıtımıdır. Dersin final sunum videosu ayrıca hazırlanır.
- [ABD Enerji Bakanlığı](https://www.energy.gov/save/home-upgrades), [Energy Saving Trust · Isı pompaları](https://energysavingtrust.org.uk/advice/in-depth-guide-to-heat-pumps/), [Energy Saving Trust · Güneş enerjisi](https://energysavingtrust.org.uk/advice/solar-panels) ve [Home Assistant](https://www.home-assistant.io/home-energy-management/) — makalelerdeki teknik konular için başvuru kaynakları. Hesaplamalar kurgusal tüketim senaryolarıdır.
- [Firebase web kurulumu](https://firebase.google.com/docs/web/alt-setup), [erişim kuralları](https://firebase.google.com/docs/firestore/security/get-started) ve [MDN yerel depolama](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage).

### Görseller ve dış hizmetler

Logo ClimaVero için çizilmiştir. Ekip isimleri, öz geçmişler, uygulama sahneleri ve çalışma saatleri öğrenci projesine özgü kurgusal içeriktir. Mekânlar, ürünler ve portreler için yapay zekâ ile üretilen temsili görseller WebP olarak yerel klasörde saklanır. Google Fonts için bağlantı olmadığında sistem yazı tipleri kullanılır. YouTube oynatıcı ve Google Maps internet erişimi gerektirir. Bu alanların yanında dışarıdan açma bağlantıları da bulunur.
