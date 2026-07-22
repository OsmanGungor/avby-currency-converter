(async function() {
  'use strict';

  console.log('AV.BY BYN→USD Converter başlatıldı');

  // Döviz kurunu al
  let exchangeRate = 0.31; // Varsayılan değer
  
  try {
    const data = await chrome.storage.local.get(['exchangeRate']);
    if (data.exchangeRate) {
      exchangeRate = data.exchangeRate;
      console.log('✓ Kur yüklendi: 1 BYN = $' + exchangeRate + ' USD (yani $1 = ' + (1/exchangeRate).toFixed(2) + ' BYN)');
    } else {
      console.warn('⚠ Kur bulunamadı, varsayılan kullanılıyor');
    }
  } catch (error) {
    console.error('❌ Kur alınamadı:', error);
  }

  // Fiyat elementlerini bul ve dönüştür
  function convertPrices() {
    // AV.BY'deki fiyat sınıfları
    const priceSelectors = [
      '.listing-item__price',
      '.listing__item-price',
      '.card__price',
      '[class*="price"]'
    ];

    const allElements = document.querySelectorAll(priceSelectors.join(','));
    let convertedCount = 0;

    allElements.forEach(element => {
      // Zaten dönüştürülmüş mü kontrol et
      if (element.dataset.converted === 'true') return;

      const text = element.textContent || element.innerText;
      
      // BYN fiyat formatını bul (örn: "25 000 р." veya "25000 р.")
      const priceMatch = text.match(/([\d\s]+)\s*р\.?/i);
      
      if (priceMatch) {
        // Sayıyı temizle (boşlukları kaldır)
        const cleanNumber = priceMatch[1].replace(/\s/g, '');
        const bynPrice = parseFloat(cleanNumber);
        
        if (!isNaN(bynPrice) && bynPrice > 0) {
          // USD'ye çevir
          const usdPrice = Math.round(bynPrice * exchangeRate);
          
          // Orijinal fiyatı sakla
          if (!element.dataset.originalPrice) {
            element.dataset.originalPrice = text;
          }
          
          // Yeni fiyatı göster
          const formattedUSD = usdPrice.toLocaleString('en-US');
          const formattedBYN = bynPrice.toLocaleString('ru-RU');
          
          // Kur bilgisini düzelt: $1 = X BYN
          const usdToByn = (1 / exchangeRate).toFixed(2);
          
          element.innerHTML = `
            <span style="color: #27ae60; font-weight: bold; font-size: 1.1em;">
              $${formattedUSD}
            </span>
            <br>
            <span style="font-size: 0.8em; color: #95a5a6;">
              ${formattedBYN} BYN
            </span>
          `;
          
          element.dataset.converted = 'true';
          // Tooltip'i düzelt
          element.title = `Orijinal: ${formattedBYN} BYN\nDönüştürülmüş: $${formattedUSD} USD\n\nGüncel Kur: $1 = ${usdToByn} BYN`;
          
          convertedCount++;
        }
      }
    });

    if (convertedCount > 0) {
      console.log(`✓ ${convertedCount} fiyat dönüştürüldü`);
    }
  }

  // İlk dönüştürme
  setTimeout(convertPrices, 500);

  // Sayfa değişikliklerini izle (dinamik içerik için)
  const observer = new MutationObserver((mutations) => {
    let shouldConvert = false;
    
    mutations.forEach(mutation => {
      if (mutation.addedNodes.length > 0) {
        shouldConvert = true;
      }
    });
    
    if (shouldConvert) {
      convertPrices();
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  // Periyodik kontrol
  setInterval(convertPrices, 3000);

  console.log('✓ Fiyat izleyici aktif');

})();