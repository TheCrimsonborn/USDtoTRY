document.addEventListener('DOMContentLoaded', async () => {
    const rateSpan = document.getElementById('rate');
    const refreshBtn = document.getElementById('refresh');

    async function updateUI() {
        const data = await browser.storage.local.get('rate');
        if (data.rate) {
            rateSpan.innerText = data.rate.toFixed(2);
        } else {
            rateSpan.innerText = 'Unknown';
        }
    }

    refreshBtn.addEventListener('click', () => {
        rateSpan.innerText = 'Refreshing...';
        browser.runtime.sendMessage({ action: 'refreshRates' }).then(() => {
            setTimeout(updateUI, 500); // Give it a moment to save
        });
    });

    updateUI();
});
