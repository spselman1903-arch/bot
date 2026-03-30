const mineflayer = require('mineflayer');
const { SocksProxyAgent } = require('socks-proxy-agent');
const axios = require('axios');

// --- AYARLAR ---
const SUNUCU_IP = 'PenguenSMP152.aternos.me';
const SURUM = '1.20.1'; // Sunucu sürümün farklıysa mutlaka değiştir
const BOT_SAYISI = 5;    // Sunucuya girmesini istediğin toplam bot

// Ücretsiz SOCKS5 Proxy Kaynağı
const PROXY_API = 'https://api.proxyscrape.com/v2/?request=displayproxies&protocol=socks5&timeout=10000&country=all&ssl=all&anonymity=all';

// Rastgele dize fonksiyonu (Anti-Spam için)
function randomString(length) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

// Proxy listesini indiren fonksiyon
async function getProxies() {
    try {
        console.log("[?] Proxy listesi çekiliyor...");
        const response = await axios.get(PROXY_API);
        const list = response.data.split('\r\n').filter(p => p.trim() !== '');
        console.log(`[!] ${list.length} adet potansiyel proxy bulundu.`);
        return list;
    } catch (error) {
        console.error("[X] Proxy listesi alınamadı:", error.message);
        return [];
    }
}

// Bot oluşturma fonksiyonu
function createBot(index, proxyHost) {
    const proxyUrl = `socks5://${proxyHost}`;
    const agent = new SocksProxyAgent(proxyUrl);

    const bot = mineflayer.createBot({
        host: SUNUCU_IP,
        port: 25565,
        username: `SelmanBot_${index}_${randomString(2)}`,
        version: SURUM,
        agent: agent,
        hideErrors: true // Konsol kirliliğini önlemek için
    });

    bot.on('spawn', () => {
        console.log(`[+] AKTİF: ${bot.username} | Proxy: ${proxyHost}`);
        
        // Kayıt eklentisi varsa alt satırdaki yorumu kaldır ve şifre belirle
        // bot.chat('/register Selman123 Selman123');

        // 5 Saniyede Bir Spam
        setInterval(() => {
            const mesajlar = [
                "SYSTEM_TEST_RUNNING",
                "LAG_SIMULATION_ACTIVE",
                "MARRIOT_Klan_Saldırısı",
                "Aternos_AntiSpam_Test"
            ];
            const msg = mesajlar[Math.floor(Math.random() * mesajlar.length)];
            bot.chat(`${msg} [${randomString(6)}]`);
        }, 5000);
    });

    // Bot atılırsa veya hata verirse
    bot.on('kicked', () => {
        console.log(`[-] ${bot.username} sunucudan çıkarıldı.`);
        bot.quit();
    });

    bot.on('error', (err) => {
        // Proxy çalışmıyorsa botu kapat
        bot.quit();
    });
}

// Ana Başlatıcı
async function run() {
    const proxies = await getProxies();
    
    if (proxies.length === 0) {
        console.log("Hata: Çalıştırılacak proxy bulunamadı.");
        return;
    }

    console.log(`[!] ${BOT_SAYISI} adet bot 3'er saniye arayla başlatılıyor...`);

    for (let i = 1; i <= BOT_SAYISI; i++) {
        // Her bot için listeden rastgele bir proxy seç
        const randomProxy = proxies[Math.floor(Math.random() * proxies.length)];
        
        createBot(i, randomProxy);

        // Sunucunun IP ban atmaması için bot girişleri arasına süre koyuyoruz
        await new Promise(resolve => setTimeout(resolve, 3000));
    }
}

run();
