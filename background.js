// Обновлять курс каждый час
const UPDATE_INTERVAL = 3600000; // 1 час

async function fetchExchangeRate() {
  try {
    console.log('Получение курса валют...');
    const response = await fetch('https://api.exchangerate-api.com/v4/latest/BYN');
    const data = await response.json();
    const rate = data.rates.USD;
    
    await chrome.storage.local.set({
      exchangeRate: rate,
      lastUpdate: Date.now()
    });
    
    console.log('Курс валют обновлен:', rate);
    return rate;
  } catch (error) {
    console.error('Не удалось получить курс валют:', error);
    // В случае ошибки использовать приблизительное значение
    const fallbackRate = 0.31;
    await chrome.storage.local.set({
      exchangeRate: fallbackRate,
      lastUpdate: Date.now()
    });
    return fallbackRate;
  }
}

// При установке расширения
chrome.runtime.onInstalled.addListener(async () => {
  console.log('Расширение установлено');
  await fetchExchangeRate();
});

// Периодическое обновление
chrome.runtime.onStartup.addListener(() => {
  chrome.alarms.create('updateRate', { periodInMinutes: 60 });
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'updateRate') {
    fetchExchangeRate();
  }
});

// Первоначальная настройка
fetchExchangeRate();
chrome.alarms.create('updateRate', { periodInMinutes: 60 });

// Обработчик сообщений (для запросов из popup)
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'updateRate') {
    fetchExchangeRate().then(rate => {
      sendResponse({ success: true, rate: rate });
    });
    return true; // Для асинхронного ответа
  }
});