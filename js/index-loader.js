document.addEventListener("DOMContentLoaded", () => {
  // Search form redirect functionality
  const searchForm = document.getElementById("search-form");
  if (searchForm) {
    searchForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const query = document.getElementById("search-input").value.trim();
      if (query) {
        window.location.href = `articles.html?search=${encodeURIComponent(query)}`;
      }
    });
  }

  // Load latest articles functionality
  const container = document.getElementById("latest-articles");
  if (!container) return;

  fetch("data/articles.json")
    .then(res => res.json())
    .then(articles => {
      container.innerHTML = "";

      const latest = [...articles]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 6);

      latest.forEach(article => {
        const card = document.createElement("article");
        card.className = "card";

        const img = document.createElement("img");
        img.src = article.image;
        img.alt = article.title;
        img.className = "card-image";

        const cardContent = document.createElement("div");
        cardContent.className = "card-content";

        const h3 = document.createElement("h3");
        h3.textContent = article.title;

        const p = document.createElement("p");
        p.textContent = article.summary;

        const a = document.createElement("a");
        a.href = `article.html?id=${article.id}`;
        a.textContent = "Read more";

        cardContent.appendChild(h3);
        cardContent.appendChild(p);
        cardContent.appendChild(a);
        card.appendChild(img);
        card.appendChild(cardContent);
        container.appendChild(card);
      });
    })
    .catch(err => {
      console.error("Failed to load latest articles:", err);
      container.innerHTML = "<p>Error loading articles.</p>";
    });
});