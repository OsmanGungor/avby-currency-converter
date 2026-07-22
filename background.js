// Döviz kurunu her 1 saatte bir güncelle
const UPDATE_INTERVAL = 3600000; // 1 saat

async function fetchExchangeRate() {
  try {
    console.log('Döviz kuru alınıyor...');
    const response = await fetch('https://api.exchangerate-api.com/v4/latest/BYN');
    const data = await response.json();
    const rate = data.rates.USD;
    
    await chrome.storage.local.set({
      exchangeRate: rate,
      lastUpdate: Date.now()
    });
    
    console.log('Döviz kuru güncellendi:', rate);
    return rate;
  } catch (error) {
    console.error('Döviz kuru alınamadı:', error);
    // Hata durumunda yaklaşık bir kur kullan
    const fallbackRate = 0.31;
    await chrome.storage.local.set({
      exchangeRate: fallbackRate,
      lastUpdate: Date.now()
    });
    return fallbackRate;
  }
}

// Eklenti yüklendiğinde
chrome.runtime.onInstalled.addListener(async () => {
  console.log('Eklenti yüklendi');
  await fetchExchangeRate();
});

// Periyodik güncelleme için alarm oluştur
chrome.runtime.onStartup.addListener(() => {
  chrome.alarms.create('updateRate', { periodInMinutes: 60 });
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'updateRate') {
    fetchExchangeRate();
  }
});

// İlk kurulum
fetchExchangeRate();
chrome.alarms.create('updateRate', { periodInMinutes: 60 });

// Mesaj dinleyici (popup'tan gelen talepler için)
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'updateRate') {
    fetchExchangeRate().then(rate => {
      sendResponse({ success: true, rate: rate });
    });
    return true; // Async response için
  }
});