# Yankı

Yankı, Türkçe arayüze sahip, duyarlı bir mesajlaşma uygulaması prototipidir. Herhangi bir derleme adımı veya ek bağımlılık gerektirmez; `index.html` dosyasını tarayıcıda açarak çalıştırabilirsiniz.

## Özellikler

- Sohbet listesi, okunmamış mesaj sayacı ve kişi/grup sohbetleri
- Sohbet adı ve son mesaj içeriğine göre arama (`⌘ K` veya `Ctrl+K`)
- Tümü, okunmamış ve grup sohbeti filtreleri
- Mesaj gönderme, Shift+Enter ile yeni satır ve emoji ekleme
- Sohbetlerin tarayıcıda `localStorage` ile saklanması
- Mobil uyumlu arayüz ve küçük ekranda açılır sohbet listesi
- Sesli/görüntülü arama, dosya paylaşımı ve sohbet bilgileri için prototip yer tutucuları

> Bu prototip gerçek zamanlı sunucu bağlantısı veya uçtan uca şifreleme içermez. Mesajlar yalnızca aynı tarayıcıdaki `localStorage` alanında tutulur; bu bir güvenlik veya yedekleme garantisi değildir.
