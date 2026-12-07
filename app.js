(async function () {
  const grid = document.getElementById("productGrid");
  const filterRow = document.getElementById("filterRow");
  const searchInput = document.getElementById("searchInput");
  const emptyState = document.getElementById("emptyState");

  const resp = await fetch("./products.json?v=" + Date.now());
  const data = await resp.json();
  const items = data.items || [];

  const episodes = ["전체", ...Array.from(new Set(items.map((x) => x.episode)))];
  let activeEpisode = "전체";
  let query = "";

  function renderFilters() {
    filterRow.innerHTML = "";
    for (const ep of episodes) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-btn";
      btn.role = "tab";
      btn.setAttribute("aria-selected", String(ep === activeEpisode));
      const count = ep === "전체" ? items.length : items.filter((x) => x.episode === ep).length;
      btn.textContent = `${ep} (${count})`;
      btn.addEventListener("click", () => {
        activeEpisode = ep;
        renderFilters();
        renderGrid();
      });
      filterRow.appendChild(btn);
    }
  }

  function buildActions(links) {
    const valid = (links || []).filter((l) => l.url && /^https:\/\//.test(l.url));
    if (!valid.length) {
      return `<div class="buy-btn disabled">제휴 링크 연결 준비 중</div>`;
    }
    return valid
      .map((l, idx) => {
        const cls = idx === 0 ? "buy-btn primary" : "buy-btn secondary";
        return `<a class="${cls}" href="${l.url}" target="_blank" rel="noopener noreferrer sponsored">
          <span>${l.label}</span>
          <span aria-hidden="true">↗</span>
        </a>`;
      })
      .join("");
  }

  function renderGrid() {
    const q = query.trim().toLowerCase();
    const filtered = items.filter((item) => {
      if (activeEpisode !== "전체" && item.episode !== activeEpisode) return false;
      if (!q) return true;
      const hay = [item.name, item.episode, item.tag, ...(item.specs || []), ...(item.keywords || [])]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });

    grid.innerHTML = "";
    emptyState.hidden = filtered.length > 0;

    for (const item of filtered) {
      const card = document.createElement("article");
      card.className = "card";
      card.id = item.id;
      card.innerHTML = `
        <div class="card-media">
          <img src="${item.image}" alt="${item.name}" loading="lazy" />
        </div>
        <div class="card-body">
          <div class="card-meta">
            <span class="ep-label">${item.tag}</span>
            <span class="price-band">${item.priceBand}</span>
          </div>
          <h2 class="card-title">${item.name}</h2>
          <ul class="spec-list">
            ${(item.specs || []).map((s) => `<li>${s}</li>`).join("")}
          </ul>
          <div class="actions">
            ${buildActions(item.links)}
          </div>
        </div>
      `;
      grid.appendChild(card);
    }
  }

  searchInput.addEventListener("input", (e) => {
    query = e.target.value || "";
    renderGrid();
  });

  renderFilters();
  renderGrid();
})();
