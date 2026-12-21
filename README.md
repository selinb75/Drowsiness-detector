# Akıllı Yorgunluk Tespit ve Uyarı Sistemi

Bilgisayarlı görü (Computer Vision) ve Arduino teknolojilerini
bir araya getiren gerçek zamanlı bir uyuklama tespit sistemidir.

Kamera üzerinden alınan görüntüler MediaPipe Face Landmarker
modeli ile analiz edilir. Gözlerin belirli bir süre kapalı
kalması durumunda Arduino üzerinden sesli ve ışıklı uyarı
verilmesi amaçlanır.

## Özellikler

- Gerçek zamanlı yüz ve göz noktalarının tespiti
- EAR (Eye Aspect Ratio) hesaplama
- Gözlerin açık ve kapalı olma durumunun belirlenmesi
- Uzun süreli göz kapanmasının tespit edilmesi
- Arduino ile seri port haberleşmesi
- LED ve buzzer destekli alarm sistemi
- Anlık EAR ve alarm durumunun görüntülenmesi

## Kullanılan Teknolojiler

| Teknoloji | Kullanım Amacı |
| --- | --- |
| HTML5 & CSS3 | Kullanıcı arayüzü |
| JavaScript | Uygulama ve görüntü analizi |
| MediaPipe Face Landmarker | Yüz ve göz noktalarının tespiti |
| TensorFlow Lite | Model çıkarımı |
| Canvas API | Görüntü ve göz noktalarının çizilmesi |
| Web Serial API | Arduino ile haberleşme |
| Arduino Uno R3 | Donanım kontrolü |
| C++ | Arduino programlama |

## Çalışma Prensibi

1. Kamera üzerinden gerçek zamanlı görüntü alınır.
2. Yüz üzerindeki 478 referans noktası tespit edilir.
3. Sağ ve sol göz için EAR değeri hesaplanır.
4. İki gözün EAR değerinin ortalaması alınır.
5. EAR değeri 0.20'nin altında 1.5 saniye boyunca kalırsa
   alarm tetiklenir.
6. Arduino'ya seri port üzerinden `1` komutu gönderilir.
7. LED ve buzzer ile uyarı verilmesi sağlanır.
8. Gözler tekrar açıldığında `0` komutu gönderilir.

## EAR (Eye Aspect Ratio)

EAR, gözün dikey ve yatay açıklıkları arasındaki oranı
hesaplayarak gözün açık veya kapalı olduğunu belirlemek
için kullanılan bir yöntemdir.

$$
EAR = \frac{A+B}{2C}
$$

- A ve B: Gözün dikey noktaları arasındaki mesafeler
- C: Gözün yatay noktaları arasındaki mesafe

## Sistem Mimarisi

```mermaid
flowchart TD
    A[Kamera] --> B[MediaPipe Face Landmarker]
    B --> C[EAR Hesaplama]
    C --> D[Göz Durumu Analizi]
    D --> E[Web Serial API]
    E --> F[Arduino Uno R3]
    F --> G[LED]
    F --> H[Buzzer]
```

## Donanım Gereksinimleri

- Arduino Uno R3
- LED
- Buzzer
- 220 ohm dirençler
- Breadboard
- Jumper kablolar
- USB kablosu
- Kamera

## Kurulum ve Çalıştırma

1. Arduino kodunu Arduino IDE üzerinden karta yükleyin.
2. Arduino Serial Monitor ekranını kapatın.
3. Proje klasöründe terminali açın.
4. Aşağıdaki komutu çalıştırın:

```bash
npx live-server
```

5. Tarayıcı üzerinden `dedector.html` dosyasını açın.
6. Arduino bağlantısını gerçekleştirin.
7. Kamerayı başlatarak sistemi test edin.

> Web Serial API desteği için Google Chrome veya
> Microsoft Edge kullanılması önerilir.

## Planlanan Geliştirmeler

- Görüntü işleme performansının optimizasyonu
- Dinamik EAR eşik değeri
- Uyuklama sayısının kaydedilmesi
- Farklı sesli alarm seçenekleri
- Kullanıcı arayüzünün iyileştirilmesi


## Projenin Amacı

Derin öğrenme, bilgisayarlı görü ve gömülü sistem
teknolojilerini bir araya getirerek gerçek zamanlı
bir tespit ve uyarı sistemi geliştirmektir.

Bu proje eğitim ve prototip geliştirme amacıyla
hazırlanmıştır. Sertifikalı bir güvenlik sistemi değildir.

## Proje Demosu
https://github.com/user-attachments/assets/7a8bc03b-04e7-41f4-aaf8-b3d93e142b98



https://github.com/user-attachments/assets/22fd986a-9bed-4b06-b2cf-c90980d06083


