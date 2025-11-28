// content.js

let currentRate = 0;
let isConverting = false;

// Initialize
async function init() {
    const data = await browser.storage.local.get('rate');
    if (data.rate) {
        currentRate = data.rate;
        convertPrices();
        observeMutations();
    } else {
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

browser.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.rate) {
        currentRate = changes.rate.newValue;
        convertPrices();
    }
});

function convertPrices() {
    if (!currentRate || isConverting) return;
    isConverting = true;

    // Use TreeWalker to find all text nodes containing "$"
    const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
        {
            acceptNode: function (node) {
                // Skip hidden or script/style tags
                if (node.parentElement) {
                    const tag = node.parentElement.tagName;
                    if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'INPUT', 'CODE', 'PRE'].includes(tag)) {
                        return NodeFilter.FILTER_REJECT;
                    }
                    if (node.parentElement.dataset.converted === 'true') {
                        return NodeFilter.FILTER_REJECT;
                    }
                }
                // Check if text contains a dollar sign followed by digits
                if (/\$\s?\d+/.test(node.nodeValue)) {
                    return NodeFilter.FILTER_ACCEPT;
                }
                return NodeFilter.FILTER_SKIP;
            }
        },
        false
    );

    const nodesToConvert = [];
    let node;
    while (node = walker.nextNode()) {
        nodesToConvert.push(node);
    }

    nodesToConvert.forEach(textNode => {
        const text = textNode.nodeValue;
        // Regex to capture price: $12.34 or $ 12.34
        const usdMatch = text.match(/(\$\s?)(\d+(?:,\d{3})*(?:\.\d{2})?)/);

        if (usdMatch) {
            const usdAmount = parseFloat(usdMatch[2].replace(/,/g, ''));
            if (isNaN(usdAmount)) return;

            const tryAmount = (usdAmount * currentRate).toFixed(2);

            // Create the converted span
            const span = document.createElement('span');
            span.style.color = '#a4d007';
            span.style.fontSize = '0.9em';
            span.style.marginLeft = '4px';
            span.textContent = `(≈ ${tryAmount} TL)`;

            // Insert after the text node
            if (textNode.parentNode) {
                textNode.parentNode.insertBefore(span, textNode.nextSibling);
                textNode.parentNode.dataset.converted = 'true';
            }
        }
    });

    isConverting = false;
}

function observeMutations() {
    const observer = new MutationObserver((mutations) => {
        // Check if any added nodes are relevant (optimization)
        let shouldUpdate = false;
        for (const mutation of mutations) {
            if (mutation.addedNodes.length > 0) {
                shouldUpdate = true;
                break;
            }
        }
        if (shouldUpdate) {
            convertPrices();
        }
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
}

init();
