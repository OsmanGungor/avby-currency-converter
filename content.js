(async function() {
  'use strict';

  console.log('AV.BY BYN→USD Конвертер запущен');

  // Получить курс валют
  let exchangeRate = 0.31; // Значение по умолчанию
  
  try {
    const data = await chrome.storage.local.get(['exchangeRate']);
    if (data.exchangeRate) {
      exchangeRate = data.exchangeRate;
      console.log('✓ Курс загружен: 1 BYN = $' + exchangeRate + ' USD (т.е. $1 = ' + (1/exchangeRate).toFixed(2) + ' BYN)');
    } else {
      console.warn('⚠ Курс не найден, используется значение по умолчанию');
    }
  } catch (error) {
    console.error('❌ Не удалось получить курс:', error);
  }

  // Найти и конвертировать цены
  function convertPrices() {
    // Классы цен на AV.BY
    const priceSelectors = [
      '.listing-item__price',
      '.listing__item-price',
      '.card__price',
      '[class*="price"]'
    ];

    const allElements = document.querySelectorAll(priceSelectors.join(','));
    let convertedCount = 0;

    allElements.forEach(element => {
      // Проверить, уже конвертировано?
      if (element.dataset.converted === 'true') return;

      const text = element.textContent || element.innerText;
      
      // Найти формат цены BYN (например: "25 000 р." или "25000 р.")
      const priceMatch = text.match(/([\d\s]+)\s*р\.?/i);
      
      if (priceMatch) {
        // Очистить число (удалить пробелы)
        const cleanNumber = priceMatch[1].replace(/\s/g, '');
        const bynPrice = parseFloat(cleanNumber);
        
        if (!isNaN(bynPrice) && bynPrice > 0) {
          // Конвертировать в USD
          const usdPrice = Math.round(bynPrice * exchangeRate);
          
          // Сохранить оригинальную цену
          if (!element.dataset.originalPrice) {
            element.dataset.originalPrice = text;
          }
          
          // Показать новую цену
          const formattedUSD = usdPrice.toLocaleString('en-US');
          const formattedBYN = bynPrice.toLocaleString('ru-RU');
          
          // Информация о курсе: $1 = X BYN
          const usdToByn = (1 / exchangeRate).toFixed(4);
          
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
          // Tooltip на русском
          element.title = `Оригинал: ${formattedBYN} BYN\nКонвертировано: $${formattedUSD} USD\n\nТекущий курс: $1 = ${usdToByn} BYN`;
          
          convertedCount++;
        }
      }
    });

    if (convertedCount > 0) {
      console.log(`✓ Конвертировано цен: ${convertedCount}`);
    }
  }

  // Первая конвертация
  setTimeout(convertPrices, 500);

  // Следить за изменениями страницы (для динамического контента)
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

  // Периодическая проверка
  setInterval(convertPrices, 3000);

  console.log('✓ Отслеживание цен активно');

})();