document.addEventListener("DOMContentLoaded", () => {
  const footprintEl = document.getElementById("footprint");
  const refreshBtn = document.getElementById("refresh");
  const totalEl = document.getElementById("total");
  const historyEl = document.getElementById("history");
  const resetBtn = document.getElementById("reset");

  // Tabs
  const tabOverview = document.getElementById("tab-overview");
  const tabDashboard = document.getElementById("tab-dashboard");
  const sectionOverview = document.getElementById("overview");
  const sectionDashboard = document.getElementById("dashboard");

  function switchTab(tab) {
    if (tab === "overview") {
      tabOverview.classList.add("active");
      tabDashboard.classList.remove("active");
      sectionOverview.classList.add("active");
      sectionDashboard.classList.remove("active");
    } else {
      tabDashboard.classList.add("active");
      tabOverview.classList.remove("active");
      sectionDashboard.classList.add("active");
      sectionOverview.classList.remove("active");
    }
  }

  tabOverview.addEventListener("click", () => switchTab("overview"));
  tabDashboard.addEventListener("click", () => {
    switchTab("dashboard");
    loadDashboard();
  });

  // ✅ Estimate footprint
  function estimateFootprint(weightText) {
    if (!weightText) return "N/A";
    const match = weightText.match(/([\d.]+)\s?kg/i);
    if (match) {
      const weightKg = parseFloat(match[1]);
      const footprint = (weightKg * 5).toFixed(2);
      return `${footprint} kg CO₂`;
    }
    return "N/A";
  }

  // ✅ Request product data
  function requestProductData() {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.tabs.sendMessage(
        tabs[0].id,
        { type: "GET_PRODUCT_DATA" },
        (response) => {
          if (chrome.runtime.lastError) {
            footprintEl.textContent = "No product detected ❌";
            return;
          }

          if (response && response.data) {
            const { title, price, weight } = response.data;
            const footprintEstimate = estimateFootprint(weight);

            footprintEl.innerHTML =
              `🌱 Product: ${title || "N/A"}<br>` +
              `💰 Price: ${price || "N/A"}<br>` +
              `⚖️ Weight: ${weight || "N/A"}<br>` +
              `<strong style="color:#15803d;">🌍 Estimated footprint: ${footprintEstimate}</strong>`;

            // Save to history
            if (footprintEstimate !== "N/A") {
              chrome.storage.local.get(["history"], (result) => {
                const history = result.history || [];
                history.unshift({
                  title,
                  footprint: footprintEstimate,
                  date: new Date().toLocaleString()
                });
                chrome.storage.local.set({ history }, loadDashboard);
              });
            }
          } else {
            footprintEl.textContent = "No data available";
          }
        }
      );
    });
  }

  // ✅ Load dashboard
  function loadDashboard() {
    chrome.storage.local.get(["history"], (result) => {
      const history = result.history || [];
      if (history.length === 0) {
        historyEl.innerHTML = "No history yet.";
        totalEl.textContent = "Total: 0 kg CO₂";
        return;
      }

      let total = 0;
      historyEl.innerHTML = "";
      history.forEach((item) => {
        historyEl.innerHTML += `<p>🌱 ${item.title}<br>🌍 ${item.footprint}<br><small>${item.date}</small></p>`;
        const num = parseFloat(item.footprint);
        if (!isNaN(num)) total += num;
      });
      totalEl.textContent = `Total: ${total.toFixed(2)} kg CO₂`;
    });
  }

  // ✅ Reset button
  resetBtn.addEventListener("click", () => {
    chrome.storage.local.set({ history: [] }, loadDashboard);
  });

  // ✅ Events
  refreshBtn.addEventListener("click", requestProductData);

  // Auto load
  requestProductData();
});
