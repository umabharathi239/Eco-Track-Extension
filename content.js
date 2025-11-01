(function() {
  console.log("Content script running 🌱");

  let cachedProductData = {}; // store last extracted data

  function extractProductData() {
    let title = "";
    let price = "";
    let weight = "";

    // ✅ Amazon product page
    if (window.location.hostname.includes("amazon")) {
      title = document.querySelector("#productTitle")?.innerText.trim() || "";
      price = document.querySelector(".a-price .a-offscreen")?.innerText || "";

      // ✅ improved weight extraction (multiple fallbacks)
      const items = document.querySelectorAll(
        "#detailBullets_feature_div li, #productDetails_techSpec_section_1 tr, #prodDetails tr"
      );

      items.forEach(el => {
        if (el.innerText.includes("Weight")) {
          weight = el.innerText.trim();
        }
      });
    }

    // ✅ Flipkart product page
    if (window.location.hostname.includes("flipkart")) {
      title = document.querySelector("span.B_NuCI")?.innerText.trim() || "";
      price = document.querySelector("._30jeq3._16Jk6d")?.innerText || "";
      // Flipkart rarely shows weight
    }

    cachedProductData = { title, price, weight };
    console.log("Extracted product data:", cachedProductData);

    // Also push to background if needed
    chrome.runtime.sendMessage({ type: "PRODUCT_DATA", data: cachedProductData });
  }

  // Run when page loads
  window.addEventListener("load", extractProductData);

  // ✅ Listen for popup requests
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.type === "GET_PRODUCT_DATA") {
      sendResponse({ data: cachedProductData });
    }
  });
})();
