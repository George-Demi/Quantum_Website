document.addEventListener("DOMContentLoaded", () => {
  const articlesContainer = document.getElementById("articles-list");
  const searchTitle = document.getElementById("search-title");
  const sortSelect = document.getElementById("sort-select");

  let allArticles = [];
  let currentSort = "newest";
  const urlParams = new URLSearchParams(window.location.search);
  const searchQuery = urlParams.get("search")?.toLowerCase() || "";

  // Sort select change handler
  if (sortSelect) {
    sortSelect.addEventListener("change", (e) => {
      currentSort = e.target.value;
      renderArticles();
    });
  }

  // Fetch and load articles
  fetch("data/articles.json")
    .then((res) => res.json())
    .then((data) => {
      allArticles = data;
      renderArticles();
    })
    .catch((err) => {
      articlesContainer.innerHTML = "<p>Error loading articles.</p>";
      console.error(err);
    });

  // Render articles based on search, filter, and sort
  function renderArticles() {
    let filtered = allArticles;

    // Filter by search term
    if (searchQuery) {
      filtered = filtered.filter((article) =>
        article.title.toLowerCase().includes(searchQuery) ||
        article.summary.toLowerCase().includes(searchQuery)
      );
      searchTitle.textContent = `Results for "${searchQuery}"`;
    } else {
      searchTitle.textContent = "All Articles";
    }

    // Sort by date
    filtered.sort((a, b) => {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return currentSort === "newest" ? dateB - dateA : dateA - dateB;
    });

    // Render
    articlesContainer.innerHTML = "";
    if (filtered.length === 0) {
      articlesContainer.innerHTML = "<p>No articles found.</p>";
      return;
    }

    filtered.forEach((article) => {
      const card = document.createElement("article");
      card.className = "article-card";

      const inner = document.createElement("div");
      inner.className = "article-card-inner";

      const content = document.createElement("div");
      content.className = "article-card-content";

      const h3 = document.createElement("h3");
      h3.textContent = article.title;

      const p = document.createElement("p");
      p.textContent = article.summary;

      const meta = document.createElement("div");
      meta.className = "meta";

      const dateSpan = document.createElement("span");
      dateSpan.className = "date";
      dateSpan.textContent = new Date(article.date + "T00:00:00").toLocaleDateString("en-US", {
        year: "numeric", month: "long", day: "numeric"
      });
      meta.appendChild(dateSpan);

      const readMore = document.createElement("a");
      readMore.href = `article.html?id=${article.id}`;
      readMore.className = "read-more";
      readMore.textContent = "Read more";

      content.appendChild(h3);
      content.appendChild(p);
      content.appendChild(meta);
      content.appendChild(readMore);

      const imageWrapper = document.createElement("div");
      imageWrapper.className = "article-card-image-wrapper";

      const img = document.createElement("img");
      img.src = article.image;
      img.className = "article-card-image";
      img.alt = article.title;
      imageWrapper.appendChild(img);

      inner.appendChild(content);
      inner.appendChild(imageWrapper);
      card.appendChild(inner);
      articlesContainer.appendChild(card);
    });
  }
});