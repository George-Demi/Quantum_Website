document.addEventListener("DOMContentLoaded", () => {
  const urlParams = new URLSearchParams(window.location.search);
  const articleId = parseInt(urlParams.get("id"));

  const titleEl    = document.getElementById("article-title");
  const eyebrowEl  = document.getElementById("article-eyebrow");
  const summaryEl  = document.getElementById("article-summary");
  const dateEl     = document.getElementById("article-date");
  const figureEl   = document.getElementById("article-figure");
  const imageEl    = document.getElementById("article-image");
  const contentEl  = document.getElementById("article-content");

  if (!articleId || isNaN(articleId)) {
    if (titleEl) titleEl.textContent = "Invalid article ID.";
    return;
  }

  fetch("data/articles.json")
    .then(res => res.json())
    .then(articles => {
      const article = articles.find(a => a.id === articleId);

      if (!article) {
        if (titleEl) titleEl.textContent = "Article not found.";
        return;
      }

      // Populate article header elements
      if (titleEl)    titleEl.textContent   = article.title;
      if (eyebrowEl)  eyebrowEl.textContent  = article.eyebrow  || "";
      if (summaryEl)  summaryEl.textContent  = article.summary  || "";
      if (dateEl) {
        dateEl.textContent = new Date(article.date + "T00:00:00").toLocaleDateString("en-US", {
          year: "numeric", month: "long", day: "numeric"
        });
      }

      // Update SEO meta tags dynamically
      const pageTitle = `${article.title} | Quantum Research Brief`;
      const pageUrl   = `https://www.quantumresearchbrief.com/article.html?id=${article.id}`;
      const pageImage = article.image
        ? `https://www.quantumresearchbrief.com/${article.image}`
        : "https://www.quantumresearchbrief.com/data/img/Logo-QRB.png";

      document.title = pageTitle;
      document.querySelector('meta[name="description"]')?.setAttribute("content", article.summary);
      document.getElementById("og-url")?.setAttribute("content", pageUrl);
      document.getElementById("og-title")?.setAttribute("content", pageTitle);
      document.getElementById("og-description")?.setAttribute("content", article.summary);
      document.getElementById("og-image")?.setAttribute("content", pageImage);
      document.getElementById("article-published-time")?.setAttribute("content", article.date);
      document.getElementById("twitter-url")?.setAttribute("content", pageUrl);
      document.getElementById("twitter-title")?.setAttribute("content", pageTitle);
      document.getElementById("twitter-description")?.setAttribute("content", article.summary);
      document.getElementById("twitter-image")?.setAttribute("content", pageImage);
      document.getElementById("canonical-url")?.setAttribute("href", pageUrl);

      // Load and render markdown content
      fetch(article.contentPath)
        .then(res => res.text())
        .then(markdown => {
          // Show cover figure only when the image is not already embedded in the body
          const coverInBody = !!(article.image && !article.hideImage && markdown.includes(article.image));

          if (figureEl) {
            if (article.image && !article.hideImage && !coverInBody) {
              if (imageEl) { imageEl.src = article.image; imageEl.alt = article.title; }
              figureEl.style.display = "block";
            } else {
              figureEl.style.display = "none";
            }
          }

          const rawHTML = marked.parse(markdown);
          const cleanHTML = DOMPurify.sanitize(rawHTML, {
            ADD_TAGS: ["math", "mrow", "mi", "mo", "mn", "msup", "msub", "mfrac"],
            ADD_ATTR: ["xmlns"]
          });

          if (contentEl) {
            contentEl.innerHTML = cleanHTML;

            // Transform inline figures into <figure class="q-article-figure"> elements
            // so they share the same format and styling as the cover figure
            Array.from(contentEl.querySelectorAll("img.centered-image")).forEach(img => {
              const parent = img.parentElement;
              const wrapper = parent && parent.tagName === "A" ? parent : img;
              const wrapperParent = wrapper.parentElement;
              if (!wrapperParent) return;

              // Find caption: skip any <br> siblings, then check for a "Figure N" paragraph
              let next = wrapper.nextElementSibling;
              const brsToRemove = [];
              while (next && next.tagName === "BR") {
                brsToRemove.push(next);
                next = next.nextElementSibling;
              }
              let captionEl = null;
              if (next && next.tagName === "P" && /^Figure\s+\d+/i.test(next.textContent.trim())) {
                captionEl = next;
              }

              // Build replacement <figure>
              const figure = document.createElement("figure");
              figure.className = "q-article-figure";

              const newImg = document.createElement("img");
              newImg.src = img.getAttribute("src") || "";
              newImg.alt = img.getAttribute("alt") || "";
              figure.appendChild(newImg);

              if (captionEl) {
                const figcap = document.createElement("figcaption");
                figcap.innerHTML = captionEl.innerHTML;
                figure.appendChild(figcap);
                captionEl.remove();
                brsToRemove.forEach(br => br.remove());
              }

              wrapperParent.insertBefore(figure, wrapper);
              wrapper.remove();
            });

            if (window.MathJax) {
              MathJax.typesetPromise([contentEl]).catch(err =>
                console.error("MathJax rendering failed:", err)
              );
            }
          }
        })
        .catch(err => {
          console.error("Failed to load article content:", err);
          if (contentEl) contentEl.innerHTML = "<p>Could not load article content.</p>";
        });
    })
    .catch(err => {
      console.error("Failed to load article metadata:", err);
      if (titleEl) titleEl.textContent = "Error loading article.";
    });
});
