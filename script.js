import { FilesetResolver, FaceLandmarker } from
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/vision_bundle.mjs";

//Göz kapaklarının hareketlerini incelemek için FaceLandmarker kullanacagız
const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
);

const faceLandmarker = await FaceLandmarker.createFromOptions(
    vision, {
    baseOptions: {
        modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
        delegate: "CPU"
    },
    runningMode: "VIDEO",
    numFaces: 1
}
);

let baslat = document.getElementById("baslat")
let video = document.getElementById("kamera")
let durdur = document.getElementById("durdur")
let baglan = document.getElementById("baglan")
let canvas = document.getElementById("tuval")
let gozDurumu = document.getElementById("gozDurumu")
let earDegeri = document.getElementById("earDegeri")
let alarmDurumu = document.getElementById("alarmDurumu")
let arduinoDurumu = document.getElementById("arduinoDurumu")
let baglam = canvas.getContext("2d")
let port = null;//Arduino ile kurulan seri bağlantıyı tutacak.
let writer = null;//Arduino'ya komut göndermemizi sağlayacak.
let stream = null//kamera akışını saklayacak
let animId = null// animasyon isteğinin kimlik numarasını saklayacak  henuz bu işlemler aktif olmadgı için null deger atıyoruz

let kapanmaBaslangici = null;
const alarmSuresi = 1500;//Gözün kaç milisaniye kapalı kalması durumunda alarmın çalışacağını belirleyecek. Şimdilik 1,5 saniye seçtik.

const sagGoz = [33, 160, 158, 133, 153, 144];
const solGoz = [362, 385, 387, 263, 373, 380];

function mesafe(p1, p2) {
    const dx = (p1.x - p2.x) * video.videoWidth; //yatay koordinat dikey koordinat
    const dy = (p1.y - p2.y) * video.videoHeight; //dikey **
    return Math.hypot(dx, dy);//iki nokta arasındaki oklit uzaklıgı hesaplama
}

function earHesaplama(yuz, goz) {
    const A = mesafe(yuz[goz[1]], yuz[goz[5]]); //ear algoritmasında 1 ve 5 karsı karsıya bakar
    const B = mesafe(yuz[goz[2]], yuz[goz[4]]);
    const C = mesafe(yuz[goz[0]], yuz[goz[3]]);
    return (A + B) / (2 * C); //ear forumulu 
}

function ciz() {

    if (!stream || video.videoWidth === 0 || video.videoHeight === 0) {//kamera akısı(stream )yoksa genişlik ve yükseklik yoksa
        animId = requestAnimationFrame(ciz);//ciz fonksiyonunu bir sonraki ekran yenilemesinden önce çalıştırmasını ister.
        return;
    }

    baglam.setTransform(1, 0, 0, 1, 0, 0);//ile koordinat sistemini normal haline getiriyoruz

    baglam.clearRect(0, 0, canvas.width, canvas.height);//önceki goruntuyu temziliyoruz: görüntünün doğru çizilmesini sağlamak. için

    //clear rect ile Sol üst köşeden, yani (0,0) noktasından başlayarak Canvas'ın tamamını temizliyoruz. Böylece önceki yüz kutuları ve noktalar ekranda kalmıyor.

    baglam.setTransform(
        -canvas.width / video.videoWidth, 0, 0,
        canvas.height / video.videoHeight, canvas.width, 0
    );

    baglam.drawImage(video, 0, 0);

    //baglam:cizim aracları
    //Landmark, yüz üzerindeki belirli bir referans noktasıdır. Göz, burun, dudak ve yüz çevresinin konumlarını belirlememizi sağlar.

    const sonuc = faceLandmarker.detectForVideo(
        video, performance.now()
    );

    if (sonuc.faceLandmarks.length > 0) {

        const yuz = sonuc.faceLandmarks[0];//birinci kişinin yuzunu alıyor

        //Birinci kişinin yüzündeki 478 noktanın tamamı.
        //MediaPipe, yüz üzerindeki her noktaya önceden belirlenmiş bir indeks numarası vermiştir. 33 numaralı nokta,
        //  kişinin sağ gözünün dış köşesine karşılık gelir.

        baglam.setTransform(1, 0, 0, 1, 0, 0);//aynalama

        for (const indeks of [...sagGoz, ...solGoz]) {

            const gozNoktasi = yuz[indeks]; // gozNoktasi: yuz[33,160.. şeklinde devam eder ve goz cercevelenir]

            const x = canvas.width - gozNoktasi.x * canvas.width;
            const y = gozNoktasi.y * canvas.height;

            baglam.fillStyle = "lime";
            baglam.fillRect(x - 2, y - 2, 4, 4);//fillrect dikdortgen cizmke için

            //4×4 piksellik bir kare çiziyor. x - 2 ve y - 2 sayesinde karenin merkezi göz noktasına denk geliyor.
        }

        const sagEAR = earHesaplama(yuz, sagGoz);
        const solEAR = earHesaplama(yuz, solGoz);

        const ortalamaEAR = (sagEAR + solEAR) / 2; //iki gozun ear degerini aritmetik ort

        earDegeri.textContent = ortalamaEAR.toFixed(3);

        if (ortalamaEAR < 0.20) {

            gozDurumu.textContent = "Kapalı";

            if (kapanmaBaslangici === null) {
                kapanmaBaslangici = performance.now();//zaman bilgisi verir
            }

            const gecenSure = performance.now() - kapanmaBaslangici;  //Geçen süre = Şimdiki zaman − Başlangıç zamanı

            if (gecenSure >= alarmSuresi) {
                alarmDurumu.textContent = "ALARM!";
                alarmDurumu.style.color = "red";

                komutGonder("1"); // YENİ: Arduino alarmını çalıştır

            } else {
                alarmDurumu.textContent = "Bekleniyor";
                alarmDurumu.style.color = "gray";

                komutGonder("0"); // YENİ: Alarmı kapalı tut
            }

        } else {

            gozDurumu.textContent = "Açık";
            kapanmaBaslangici = null;

            alarmDurumu.textContent = "Normal";
            alarmDurumu.style.color = "lime";

            komutGonder("0"); // YENİ: Arduino alarmını kapat
        }

    } else {

        gozDurumu.textContent = "Yüz algılanmadı";
        earDegeri.textContent = "-";
        kapanmaBaslangici = null;

        alarmDurumu.textContent = "Bekleniyor";
        alarmDurumu.style.color = "gray";

        komutGonder("0"); // YENİ: Yüz algılanmadığında alarmı kapat
    }

    //console.log(sonuc.faceLandmarks);

    animId = requestAnimationFrame(ciz);
}
//getUserMedia() :mediaDevices departmanının içindeki fonksiyondur. Kullanıcıdan izin isteme penceresini tetikleyen, kamerayı fiziksel olarak açan ve video akışını (stream) getirip size teslim eden asıl komut budur.
//mediadDevices navigatorun altındaki bir ozelliktir cihaza baglı kamera mikrofon gibi medya donanımlarını yonetmekten sorumludur

baslat.addEventListener("click", async () => {

    baslat.disabled = true;

    try {
        stream = await navigator.mediaDevices.getUserMedia({
            video: { width: 640, height: 480, facingMode: "user" },
        });

        // Kamera akışını video elemanına aktarma
        video.srcObject = stream; //kamera akışını aktarma

        // Videoyu oynatma
        //video.style.width = "640px";//video boyutunu 640 genişlik  480 yükseklik olarak ayarla
        //video.style.height = "480px";

        await video.play();

        durdur.disabled = false; // Durdur butonunu etkinleştirme

        ciz();

    } catch (err) {
        console.log(err);

        if (stream) {
            stream.getTracks().forEach((track) => track.stop());
            stream = null;
        }

        video.srcObject = null;
        baslat.disabled = false;
        durdur.disabled = true;
    }
});

durdur.addEventListener("click", () => {

    if (animId !== null) {

        // Animasyonu durdur
        cancelAnimationFrame(animId)
        animId = null;
    }

    // Videoyu duraklat
    video.pause()

    if (stream) {
        stream.getTracks().forEach((track) => track.stop()); // medya kanallarının dizisini getir gettrack ile dizikdeki her medya kanalını sırayla track değişkenine veiri for each ile
        stream = null;
    }

    video.srcObject = null

    baglam.setTransform(1, 0, 0, 1, 0, 0);
    baglam.clearRect(0, 0, canvas.width, canvas.height);

    // Video kaynağını temizle
    // Canvas koordinat sistemini sıfırla
    // Canvas'ı temizle
    // Durdur butonunu pasif yap

    durdur.disabled = true; //durdur butonunu pasif yap
    baslat.disabled = false;

    kapanmaBaslangici = null;
    gozDurumu.textContent = "-";
    earDegeri.textContent = "-";
    alarmDurumu.textContent = "Bekleniyor";
    alarmDurumu.style.color = "gray";
    komutGonder("0");
});
baglan.addEventListener("click", async () => {
    try {
        port = await navigator.serial.requestPort();

        await port.open({ baudRate: 9600 });

        writer = port.writable.getWriter();

        arduinoDurumu.textContent = "Bağlandı";
        arduinoDurumu.style.color = "lime";

    } catch (err) {
        console.log(err);
    }
});
let sonKomut = null;

async function komutGonder(komut) {
    if (writer === null || sonKomut === komut) {
        return;
    }

    sonKomut = komut;

    try {
        await writer.write(new TextEncoder().encode(komut));

        console.log("Arduino'ya gönderildi:", komut);

    } catch (err) {
        sonKomut = null;
        console.log(err);
    }
}