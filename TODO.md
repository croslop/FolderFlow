# FolderFlow // Proje Takip ve Yapılacaklar Listesi (TODO)

Bu dosya, FolderFlow projesinde gerçekleştireceğimiz geliştirmeleri, planlarımızı ve yapılan işleri takip etmek amacıyla oluşturulmuştur.

---

## 🚀 Proje Durumu ve Yol Haritası

### 1. Mevcut Özellikler (Mevcut Durum)
- [x] **Klasör Seçimi**: Web API (`showDirectoryPicker`) ile hedef klasörün seçilmesi.
- [x] **Şablonlar**: Üç farklı hazır şablon desteği (Standart, Sosyal Medya, Minimalist).
- [x] **Proje Dosyası Oluşturma**: Seçilen kurgu programı (Premiere Pro, DaVinci Resolve, After Effects) için boş proje dosyası üretme.
- [x] **Dinamik Ağaç Önizlemesi**: Oluşturulacak yapıyı gerçek zamanlı görselleştirme.
- [x] **Tasarım & Deneyim**: Modern karanlık tema, cam efekti (glassmorphism), renk geçişleri ve başarı durumunda konfeti efekti.
- [x] **Yerel Sunucu**: PowerShell tabanlı hızlı yerel sunucu betiği (`serve.ps1`).
- [x] **Otomatik Dosya Düzenleme & Taşıma**: Klasörler oluşturulduktan sonra, ana dizindeki mevcut dosyaları (video, ses, görsel, doküman) kullanıcı onayıyla otomatik olarak ilgili alt klasörlere taşıma.

---

### 2. Önerilen Geliştirmeler & Fikirler (Yapılacaklar)
Projenin kalitesini ve kullanıcı deneyimini daha da artırmak için aşağıdaki geliştirmeleri yapabiliriz:

- [ ] **Özel Şablon Düzenleyici (Custom Template Editor)**:
  - Kullanıcıların kendi klasör yapılarını tarayıcı üzerinde tanımlayıp şablon olarak kaydedebilmesi.
- [ ] **Dosya Sürükle-Bırak Geliştirmesi**:
  - Klasör seçmek yerine bir klasörü drop-zone alanına sürükleyip bırakarak da seçilebilmesi.
- [ ] **Yeni Kurgu Programları**:
  - Final Cut Pro (`.fcp`), CapCut vb. için şablon/proje dosyası desteklerinin eklenmesi.
- [ ] **Dil Desteği (i18n)**:
  - Türkçe ve İngilizce dil seçeneğinin eklenmesi.
- [ ] **İstatistikler ve Raporlama**:
  - Başarıyla tamamlanan proje sayıları veya en çok tercih edilen şablonların localStorage üzerinde tutularak gösterilmesi.
- [ ] **Tasarım İyileştirmeleri**:
  - Mikro animasyonların artırılması, daha yumuşak geçiş efektleri.

---

## 🛠️ Yapılan İşlemler Günlüğü (Log)

### 26 Haziran 2026
- **Antigravity Entegrasyonu**: Antigravity çalışma dizini olarak `C:\Users\localadm\Desktop\test` klasörüne odaklandı. Takip dosyası (`TODO.md`) oluşturuldu.
- **Otomatik Dosya Taşıma Entegrasyonu**: Klasör oluşturma işleminden sonra, kullanıcıya *"Dosyalar Düzenlensin mi?"* sorusunu soran ve onay durumunda loose dosyaları uzantılarına göre (Video -> Footage, Audio -> Audio vb.) otomatik olarak taşıyan mekanizma eklendi.
- **Sosyal Medya Şablonu Güncellemesi**: Sosyal Medya şablonunda videolar (`Footage`) ve statik görüntüler (`Images`) olarak iki ayrı klasör oluşturulması sağlandı. Dosya taşıma algoritması buna göre güncellendi (örn: `.png`, `.jpg`, `.jpeg` gibi statik dosyalar artık `Images` klasörüne gidiyor).

---

*Not: Yapılmasını istediğiniz özellikleri veya değiştirmek istediğiniz yerleri belirterek yönlendirme yapabilirsiniz!*
