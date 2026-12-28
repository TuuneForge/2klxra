<div align="center">

# 2klxra

**Windows için animasyonlu Electron masaüstü arayüzü**

Windows x64 · Electron 39 · WebGL 2 · Canvas 2D

[Kurulum](#kurulum) · [Temalar](#temalar) · [Geliştirme](#geliştirme)

![Koyu temada Türkçe ana ekran](docs/overview.png)

</div>

2klxra, hareketli arka planları ve şeffaf masaüstü geçişlerini tek bir pencerede deneyebileceğiniz yerel bir arayüz demosudur. Renk, parlaklık, hareket hızı ve kare hızı hedefini uygulama açıkken değiştirebilirsiniz.

> [!NOTE]
> Giriş ekranı bir arayüz örneğidir. Anahtar alanını boş bırakıp **Get Started** veya **Başla** düğmesine basabilirsiniz. Gerçek bir lisans anahtarı girmeyin. Uygulama bir üyelik ya da lisans sunucusuna bağlanmaz.

## Kurulum

Windows x64 üzerinde Node.js ve npm kurulu olmalıdır. Kaynak arşivini açın ve `package.json` dosyasının bulunduğu klasörde PowerShell çalıştırın.

```powershell
npm.cmd ci
npm.cmd start
```

İlk kurulumda npm bağımlılıkları ve Electron indirilir. Hazır taşınabilir EXE kullanıyorsanız Node.js kurmanız gerekmez.

## Temalar

| Türkçe | Türkish |
| --- | --- |
| ![Türkçe giriş ekranında dalgalı arka plan](docs/login.png) | ![Türkish temasında dalgalanan Türk bayrağı](docs/turkish.png) |
| Türkçe metinler ve standart arka plan | Masaüstünde ay yıldız geçişi ve dalgalanan bayrak |

Sağ alttaki dil menüsünden veya **Ayarlar → Dil** bölümünden seçim yapabilirsiniz. İngilizce, Türkçe, Rusça, İspanyolca ve İbranice desteklenir. Türkish ve İbranice seçenekleri özel masaüstü geçişleri içerir.

### Açık ve koyu görünüm

Sağ üstteki güneş veya ay düğmesiyle görünümü değiştirin. Yeni renkler düğmeden başlayarak pencereye yayılır. Sol üstteki iki nokta temanın renklerini kullanır. Üzerlerine geldiğinizde kapatma ve küçültme simgeleri belirir.

![Koyu temadan açık temaya geçiş](docs/theme.png)

### Menü geçişleri

Üst menüde bir sekmeyi seçin veya menü odaktayken **←** ve **→** tuşlarını kullanın. Seçim göstergesi yeni sekmeye kayar. Arka plan kesintisiz çalışırken sayfa içeriği geçiş yönüne göre sağdan veya soldan gelir.

| Ürünler | Sistem | Ayarlar |
| --- | --- | --- |
| ![Ürün listesi boşken](docs/products.png) | ![Ekran ve çizim bilgileri](docs/system.png) | ![Arka plan ve dil seçimi](docs/settings.png) |

### Kişiselleştirme

![Açık temada profil, renk paleti ve kare hızı ayarları](docs/studio.png)

| Kısayol | İşlev |
| --- | --- |
| **F2** | Profil ve görünüm ayarlarını açar. |
| **F3** | Kare hızı sayacını gösterir veya gizler. |
| **Esc** | Geçişi atlar, paneli kapatır veya önceki ekrana döner. |

Varsayılan hedef **144 FPS**. 60, 120, 144, 165 ve 240 FPS arasından seçim yapabilirsiniz. Gerçek kare hızı ekrana ve bilgisayarın yüküne bağlıdır. Profil fotoğrafı ve tercihler yerel olarak saklanır.

## Geliştirme

| Konum | İçerik |
| --- | --- |
| `main.js`, `preload.js` | Pencere yönetimi ve Electron işlemleri arasındaki iletişim |
| `src/views.js`, `src/templates.js` | Ekran durumu, form davranışları ve arayüz şablonları |
| `src/dashboard.js`, `styles/dashboard.css` | Sekme geçişleri ve ana menü sayfaları |
| `src/locales.js` | Çeviri metinleri ve dil seçenekleri |
| `src/webgl.js`, `src/canvas.js`, `src/backgrounds.js` | GPU çizimi, kare zamanlaması ve Canvas yedeği |
| `src/transitions.js`, `src/motion.js` | Masaüstü geçişleri ve pencere hareketi |
| `src/studio.js`, `styles/` | Kişiselleştirme paneli ve görünüm kuralları |
| `tests/controls.js` | Pencere düğmeleri ve tema geçişlerinin otomatik testleri |

### Test ve taşınabilir EXE

```powershell
npm.cmd test
npm.cmd run build
```

Test geçici bir kullanıcı profiliyle gerçek bir Electron penceresi açar. Dil seçeneklerini, açık ve koyu görünümü, pencere düğmelerini ve geçişleri kontrol eder. Etkileşimli bir Windows oturumu gerekir.

Derleme çıktısı `dist/v7.5/2klxra-v7.5.exe` konumuna yazılır. Varsayılan paket imzasızdır.

Windows x64 üzerinde Electron kurulumu yarım kalırsa `scripts/check-electron.js` arşivin SHA-256 değerini doğrular ve Windows ile gelen `tar.exe` aracını kullanarak kurulumu tamamlar.
