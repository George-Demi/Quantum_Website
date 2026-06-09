document.addEventListener("DOMContentLoaded", () => {
  const articlesContainer = document.getElementById("articles-list");
  const searchTitleEl     = document.getElementById("search-title");
  const listCountEl       = document.getElementById("list-count");
  const sortSelect        = document.getElementById("sort-select");
  const filtersEl         = document.getElementById("category-filters");

  const CATEGORIES         = ["All", "Quantum Computing", "Quantum Sensing", "Communications", "Foundations", "Explainer"];
  const PAGE_INITIAL       = 10;
  const PAGE_MORE          = 5;

  let allArticles    = [];
  let currentSort    = "newest";
  let currentCategory = "All";
  let visibleCount   = PAGE_INITIAL;

  const urlParams    = new URLSearchParams(window.location.search);
  const searchQuery  = urlParams.get("search")?.toLowerCase() || "";

  if (sortSelect) {
    sortSelect.addEventListener("change", (e) => {
      currentSort  = e.target.value;
      visibleCount = PAGE_INITIAL;
      renderArticles();
    });
  }

  fetch("data/articles.json")
    .then(res => res.json())
    .then(data => {
      allArticles = data;
      renderFilters();
      renderArticles();
    })
    .catch(err => {
      if (articlesContainer) articlesContainer.innerHTML = "<p>Error loading articles.</p>";
      console.error(err);
    });

  function renderFilters() {
    if (!filtersEl) return;
    filtersEl.innerHTML = "";
    CATEGORIES.forEach(cat => {
      const btn = document.createElement("button");
      btn.className = "q-filter" + (currentCategory === cat ? " active" : "");
      btn.textContent = cat;
      btn.addEventListener("click", () => {
        currentCategory = cat;
        visibleCount    = PAGE_INITIAL;
        renderFilters();
        renderArticles();
      });
      filtersEl.appendChild(btn);
    });
  }

  function getFiltered() {
    let list = allArticles.slice();

    if (currentCategory !== "All") {
      list = list.filter(a =>
        (a.eyebrow || "").toLowerCase().includes(currentCategory.toLowerCase())
      );
    }
    if (searchQuery) {
      list = list.filter(a =>
        a.title.toLowerCase().includes(searchQuery) ||
        a.summary.toLowerCase().includes(searchQuery)
      );
    }
    list.sort((a, b) =>
      currentSort === "newest"
        ? new Date(b.date) - new Date(a.date)
        : new Date(a.date) - new Date(b.date)
    );
    return list;
  }

  function renderArticles() {
    if (!articlesContainer) return;

    const filtered   = getFiltered();
    const showing    = Math.min(visibleCount, filtered.length);
    const remaining  = filtered.length - showing;

    if (searchTitleEl) {
      searchTitleEl.textContent = searchQuery ? `Results for "${searchQuery}"` : "All articles";
    }
    if (listCountEl) {
      listCountEl.textContent = `Showing ${showing} of ${filtered.length}`;
    }

    articlesContainer.innerHTML = "";

    if (filtered.length === 0) {
      const empty = document.createElement("p");
      empty.style.cssText = "padding: 40px 0; color: var(--qrb-fg-3); font-style: italic;";
      empty.textContent = "No articles match this filter.";
      articlesContainer.appendChild(empty);
      return;
    }

    filtered.slice(0, visibleCount).forEach(article => {
      articlesContainer.appendChild(buildCard(article));
    });

    if (remaining > 0) {
      const btn = document.createElement("button");
      btn.className = "q-load-more";
      btn.textContent = `Load ${Math.min(PAGE_MORE, remaining)} more`;
      btn.addEventListener("click", () => {
        const prevCount = visibleCount;
        visibleCount += PAGE_MORE;
        renderArticles();
        // Scroll the first newly revealed card into view
        const cards = articlesContainer.querySelectorAll(".q-list-card");
        if (cards[prevCount]) {
          cards[prevCount].scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      });
      articlesContainer.appendChild(btn);
    }
  }

  function buildCard(article) {
    const card = document.createElement("a");
    card.className = "q-list-card" + (article.hideImage ? " q-list-card-textonly" : "");
    card.href = `article.html?id=${article.id}`;

    if (!article.hideImage && article.image) {
      const img = document.createElement("img");
      img.src      = article.image;
      img.alt      = article.title;
      img.className = "q-list-card-img";
      img.loading  = "lazy";
      card.appendChild(img);
    }

    const content = document.createElement("div");

    if (article.eyebrow) {
      const eyebrow = document.createElement("div");
      eyebrow.className   = "q-card-eyebrow";
      eyebrow.textContent = article.eyebrow;
      content.appendChild(eyebrow);
    }

    const title = document.createElement("h3");
    title.className   = "q-card-title";
    title.textContent = article.title;
    content.appendChild(title);

    const summary = document.createElement("p");
    summary.className   = "q-card-summary";
    summary.textContent = article.summary;
    content.appendChild(summary);

    const meta = document.createElement("div");
    meta.className   = "q-card-meta";
    meta.textContent = new Date(article.date + "T00:00:00").toLocaleDateString("en-US", {
      year: "numeric", month: "long", day: "numeric"
    });
    content.appendChild(meta);

    card.appendChild(content);
    return card;
  }
});
