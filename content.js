// content.js

let currentRate = 0;

// Initialize
async function init() {
    const data = await browser.storage.local.get('rate');
    if (data.rate) {
        currentRate = data.rate;
        convertPrices();
        observeMutations();
    } else {
        // If no rate, ask background to fetch
        browser.runtime.sendMessage({ action: 'refreshRates' }).then(() => {
            browser.storage.local.get('rate').then(newData => {
                if (newData.rate) {
                    currentRate = newData.rate;
                    convertPrices();
                    observeMutations();
                }
            });
        });
    }
}

// Listen for storage changes (if rate updates in background)
browser.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.rate) {
        currentRate = changes.rate.newValue;
        convertPrices();
    }
});

function convertPrices() {
    if (!currentRate) return;

    // Selectors for various price elements on Steam
    const selectors = [
        '.discount_final_price',
        '.game_purchase_price',
        '.price',
        '.search_price',
        '.weeklydeals_product_price',
        '.dailydeal_price'
    ];

    const priceElements = document.querySelectorAll(selectors.join(', '));

    priceElements.forEach(el => {
        if (el.dataset.converted === 'true') return; // Skip if already processed

        // Check if it has child nodes that might be the actual price text (sometimes Steam puts "Free" or other text)
        // We want to find the text node that has the $ sign.

        const text = el.innerText;
        const usdMatch = text.match(/\$\s?(\d+(?:\.\d{2})?)/);

        if (usdMatch) {
            const usdAmount = parseFloat(usdMatch[1]);
            const tryAmount = (usdAmount * currentRate).toFixed(2);

            // Append the converted price
            const convertedSpan = document.createElement('span');
            convertedSpan.style.color = '#a4d007'; // Steam-ish green or distinct color
            convertedSpan.style.marginLeft = '5px';
            convertedSpan.style.fontSize = '0.9em';
            convertedSpan.innerText = `(≈ ${tryAmount} TL)`;

            el.appendChild(convertedSpan);
            el.dataset.converted = 'true';
        }
    });
}

function observeMutations() {
    const observer = new MutationObserver((mutations) => {
        // Debounce or just run convertPrices? 
        // For simplicity, run convertPrices. It checks dataset.converted so it's relatively cheap.
        convertPrices();
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
}

init();
