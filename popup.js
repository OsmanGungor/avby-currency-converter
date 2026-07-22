async function displayRate() {
  try {
    const data = await chrome.storage.local.get(['exchangeRate', 'lastUpdate']);
    
    if (data.exchangeRate) {
      const oneUsdInByn = 1 / data.exchangeRate;
      document.getElementById('rate').textContent = oneUsdInByn.toFixed(2);
    } else {
      document.getElementById('rate').textContent = '---';
    }
    
    if (data.lastUpdate) {
      const updateDate = new Date(data.lastUpdate);
      document.getElementById('updateTime').textContent = 
        'Son güncelleme: ' + updateDate.toLocaleString('tr-TR');
    } else {
      document.getElementById('updateTime').textContent = 'Henüz güncellenmedi';
    }
  } catch (error) {
    console.error('Display error:', error);
    document.getElementById('rate').textContent = 'Hata';
  }
}

// BUTON EVENT LISTENER - BU KISIM ÖNEMLİ
document.getElementById('refresh').addEventListener('click', async () => {
  const button = document.getElementById('refresh');
  button.disabled = true;
  button.textContent = '⏳ Güncelleniyor...';
  
  try {
    const response = await fetch('https://api.exchangerate-api.com/v4/latest/BYN');
    const data = await response.json();
    const rate = data.rates.USD;
    
    await chrome.storage.local.set({
      exchangeRate: rate,
      lastUpdate: Date.now()
    });
    
    await displayRate();
    
    // Aktif sekmeyi yenile (av.by ise)
    const tabs = await chrome.tabs.query({active: true, currentWindow: true});
    if (tabs[0] && tabs[0].url && tabs[0].url.includes('av.by')) {
      chrome.tabs.reload(tabs[0].id);
    }
    
    button.textContent = '✓ Güncellendi!';
    button.style.background = '#27ae60';
    
    setTimeout(() => {
      button.textContent = '🔄 Kuru Yenile';
      button.style.background = '#3498db';
      button.disabled = false;
    }, 2000);
  } catch (error) {
    console.error('Refresh error:', error);
    button.textContent = '❌ Hata!';
    button.style.background = '#e74c3c';
    
    setTimeout(() => {
      button.textContent = '🔄 Kuru Yenile';
      button.style.background = '#3498db';
      button.disabled = false;
    }, 3000);
  }
});

// Sayfa yüklendiğinde
displayRate();