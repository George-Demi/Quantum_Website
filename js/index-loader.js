document.addEventListener("DOMContentLoaded", () => {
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
        const card = document.createElement("a");
        card.className = "q-card" + (article.hideImage ? " q-card-textonly" : "");
        card.href = `article.html?id=${article.id}`;

        if (!article.hideImage && article.image) {
          const img = document.createElement("img");
          img.src = article.image;
          img.alt = article.title;
          img.className = "q-card-img";
          img.loading = "lazy";
          card.appendChild(img);
        }

        if (article.eyebrow) {
          const eyebrow = document.createElement("div");
          eyebrow.className = "q-card-eyebrow";
          eyebrow.textContent = article.eyebrow;
          card.appendChild(eyebrow);
        }

        const title = document.createElement("h3");
        title.className = "q-card-title";
        title.textContent = article.title;
        card.appendChild(title);

        const summary = document.createElement("p");
        summary.className = "q-card-summary";
        summary.textContent = article.summary;
        card.appendChild(summary);

        const meta = document.createElement("div");
        meta.className = "q-card-meta";
        const dateStr = new Date(article.date + "T00:00:00").toLocaleDateString("en-US", {
          year: "numeric", month: "long", day: "numeric"
        });
        meta.textContent = dateStr;
        card.appendChild(meta);

        container.appendChild(card);
      });
    })
    .catch(err => {
      console.error("Failed to load latest articles:", err);
      container.innerHTML = "<p>Error loading articles.</p>";
    });
});
