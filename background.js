const API_URL = 'https://open.er-api.com/v6/latest/USD';
const UPDATE_ALARM = 'updateRates';

// Fetch rates and save to storage
async function fetchRates() {
  try {
    const response = await fetch(API_URL);
    const data = await response.json();
    if (data && data.rates && data.rates.TRY) {
      const rate = data.rates.TRY;
      const lastUpdated = Date.now();
      await browser.storage.local.set({ rate, lastUpdated });
      console.log('Rates updated:', rate);
    }
  } catch (error) {
    console.error('Failed to fetch rates:', error);
  }
}

// Initial fetch on install
browser.runtime.onInstalled.addListener(() => {
  fetchRates();
  browser.alarms.create(UPDATE_ALARM, { periodInMinutes: 60 }); // Update every hour
});

// Alarm listener
browser.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === UPDATE_ALARM) {
    fetchRates();
  }
});

// Message listener for popup or content script manual refresh
browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'refreshRates') {
    fetchRates().then(() => sendResponse({ success: true }));
    return true; // Keep channel open for async response
  }
});
