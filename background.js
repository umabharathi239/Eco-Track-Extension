chrome.runtime.onInstalled.addListener(() => {
  console.log("Carbon Footprint Extension installed 🚀");
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "PRODUCT_DATA") {
    console.log("Received product data:", message.data);

    // Store data in Chrome storage
    chrome.storage.local.set({ productData: message.data });
  }
});
