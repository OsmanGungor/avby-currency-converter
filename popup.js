async function displayRate() {
  try {
    const data = await chrome.storage.local.get(['exchangeRate', 'lastUpdate']);
    
    if (data.exchangeRate) {
      const oneUsdInByn = 1 / data.exchangeRate;
      document.getElementById('rate').textContent = oneUsdInByn.toFixed(4);
    } else {
      document.getElementById('rate').textContent = '---';
    }
    
    if (data.lastUpdate) {
      const updateDate = new Date(data.lastUpdate);
      // Rusça tarih formatı
      const options = { 
        year: 'numeric', 
        month: '2-digit', 
        day: '2-digit',
        hour: '2-digit', 
        minute: '2-digit'
      };
      const ruDate = updateDate.toLocaleString('ru-RU', options);
      document.getElementById('updateTime').textContent = 'Последнее обновление: ' + ruDate;
    } else {
      document.getElementById('updateTime').textContent = 'Еще не обновлено';
    }
  } catch (error) {
    console.error('Display error:', error);
    document.getElementById('rate').textContent = 'Ошибка';
  }
}

document.getElementById('refresh').addEventListener('click', async () => {
  const button = document.getElementById('refresh');
  button.disabled = true;
  button.textContent = '⏳ Обновление...';
  
  try {
    const response = await fetch('https://api.exchangerate-api.com/v4/latest/BYN');
    const data = await response.json();
    const rate = data.rates.USD;
    
    await chrome.storage.local.set({
      exchangeRate: rate,
      lastUpdate: Date.now()
    });
    
    await displayRate();
    
    // Перезагрузить активную вкладку (если это av.by)
    const tabs = await chrome.tabs.query({active: true, currentWindow: true});
    if (tabs[0] && tabs[0].url && tabs[0].url.includes('av.by')) {
      chrome.tabs.reload(tabs[0].id);
    }
    
    button.textContent = '✓ Обновлено!';
    button.style.background = '#27ae60';
    
    setTimeout(() => {
      button.textContent = '🔄 Обновить курс';
      button.style.background = '#3498db';
      button.disabled = false;
    }, 2000);
  } catch (error) {
    console.error('Refresh error:', error);
    button.textContent = '❌ Ошибка!';
    button.style.background = '#e74c3c';
    
    setTimeout(() => {
      button.textContent = '🔄 Обновить курс';
      button.style.background = '#3498db';
      button.disabled = false;
    }, 3000);
  }
});

// При загрузке страницы
displayRate();