document.addEventListener("DOMContentLoaded", () => {
  const urlParams = new URLSearchParams(window.location.search);
  const articleId = parseInt(urlParams.get("id"));

  const titleEl = document.getElementById("article-title");
  const imageEl = document.getElementById("article-image");
  // ( name of author anonymous for now) const authorEl = document.getElementById("article-author");
  const dateEl = document.getElementById("article-date");
  
  const contentEl = document.getElementById("article-content");

  if (!articleId || isNaN(articleId)) {
    titleEl.textContent = "Invalid article ID.";
    return;
  }

  fetch("data/articles.json")
    .then(res => res.json())
    .then(articles => {
      const article = articles.find(a => a.id === articleId);

      if (!article) {
        titleEl.textContent = "Article not found.";
        return;
      }

      // Set article metadata
      titleEl.textContent = article.title;
    if (article.image && !article.hideImage) {
        imageEl.src = article.image;
        imageEl.alt = article.title;
        imageEl.style.display = "block";
      } else {
        imageEl.style.display = "none";  // hide image if not available and if hideImage is true in json file
      }
      // ( name of author anonymous for now) authorEl.textContent = article.author;
      dateEl.textContent = new Date(article.date + "T00:00:00").toLocaleDateString("en-US", {
        year: "numeric", month: "long", day: "numeric"
      });

      // ✅ Update SEO meta tags dynamically
      const pageTitle = `${article.title} | Quantum Research Brief`;
      const pageUrl = `https://www.quantumresearchbrief.com/article.html?id=${article.id}`;
      const pageImage = article.image ? `https://www.quantumresearchbrief.com/${article.image}` : 'https://www.quantumresearchbrief.com/data/img/Logo-QRB.png';

      // Update page title and meta description
      document.title = pageTitle;
      document.querySelector('meta[name="description"]').setAttribute('content', article.summary);

      // Update Open Graph tags
      document.getElementById('og-url').setAttribute('content', pageUrl);
      document.getElementById('og-title').setAttribute('content', pageTitle);
      document.getElementById('og-description').setAttribute('content', article.summary);
      document.getElementById('og-image').setAttribute('content', pageImage);
      document.getElementById('article-published-time').setAttribute('content', article.date);

      // Update Twitter Card tags
      document.getElementById('twitter-url').setAttribute('content', pageUrl);
      document.getElementById('twitter-title').setAttribute('content', pageTitle);
      document.getElementById('twitter-description').setAttribute('content', article.summary);
      document.getElementById('twitter-image').setAttribute('content', pageImage);

      // Update canonical URL
      document.getElementById('canonical-url').setAttribute('href', pageUrl);

      // Load .md content from path
      fetch(article.contentPath)
        .then(res => res.text())
        .then(markdown => {
          // Convert Markdown to HTML
          const rawHTML = marked.parse(markdown);

          // ✅ Sanitize HTML to prevent XSS attacks
          const cleanHTML = DOMPurify.sanitize(rawHTML, {
            ADD_TAGS: ['math', 'mrow', 'mi', 'mo', 'mn', 'msup', 'msub', 'mfrac'], // Allow MathML tags
            ADD_ATTR: ['xmlns'] // Allow MathML attributes
          });

          contentEl.innerHTML = cleanHTML;

          // ✅ Trigger MathJax to typeset the LaTeX content
          if (window.MathJax) {
            MathJax.typesetPromise([contentEl]).catch((err) => {
              console.error("MathJax rendering failed:", err);
            });
          }
        })
        .catch(err => {
          console.error("Failed to load article content:", err);
          contentEl.innerHTML = "<p>Could not load article content.</p>";
        });
    })
    .catch(err => {
      console.error("Failed to load article metadata:", err);
      titleEl.textContent = "Error loading article.";
    });
});