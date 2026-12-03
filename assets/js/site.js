(() => {
  const themeToggle = document.querySelector("#theme-toggle");
  const themeLabel = themeToggle?.querySelector(".theme-toggle__label");
  const themeIcon = themeToggle?.querySelector(".theme-toggle__icon");
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  const storedTheme = localStorage.getItem("recipe-theme");

  function updateThemeButton(theme) {
    if (!themeLabel || !themeIcon || !themeToggle) return;
    const dark = theme === "dark";
    themeLabel.textContent = dark ? "Light mode" : "Dark mode";
    themeIcon.textContent = dark ? "☀" : "☾";
    themeToggle.setAttribute("aria-label", `Switch to ${dark ? "light" : "dark"} mode`);
  }

  function currentTheme() {
    return document.documentElement.dataset.theme || (systemTheme.matches ? "dark" : "light");
  }

  updateThemeButton(currentTheme());
  themeToggle?.addEventListener("click", () => {
    const nextTheme = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem("recipe-theme", nextTheme);
    updateThemeButton(nextTheme);
  });

  systemTheme.addEventListener("change", () => {
    if (!localStorage.getItem("recipe-theme")) updateThemeButton(currentTheme());
  });

  const cards = [...document.querySelectorAll("[data-recipe-card]")];
  const baseTitle = document.title;
  const searchInput = document.querySelector("#recipe-search");
  const filterContainer = document.querySelector("#tag-filters");
  const clearFilters = document.querySelector("#clear-filters");
  const visibleCount = document.querySelector("#visible-count");
  const emptyState = document.querySelector("#empty-state");
  const browseSection = document.querySelector("#recipes");
  const recipeView = document.querySelector("#recipe-view");
  const recipeContent = document.querySelector("#recipe-content");
  const activeTags = new Set();

  const illustrationTypes = [
    { match: /cookie|madeleine/, type: "cookie", pieces: ["round", "round", "round", "round"] },
    { match: /muffin/, type: "muffin", pieces: ["muffin", "muffin", "muffin"] },
    { match: /balls?/, type: "truffle", pieces: ["round", "round", "round"] },
    { match: /brownie|bars?/, type: "bar", pieces: ["square", "square", "square"] },
    { match: /donut|churro|twist/, type: "donut", pieces: ["ring", "ring", "ring"] },
    { match: /pancake|french-toast/, type: "stack", pieces: ["round", "round", "round"] },
    { match: /fritter/, type: "fritter", pieces: ["round", "round", "round"] },
    { match: /pie|tart|turnover|cheesecake|cake/, type: "pie", pieces: ["slice", "slice", "slice"] },
    { match: /bread|focaccia|roll/, type: "bread", pieces: ["loaf"] },
    { match: /pho|noodle/, type: "noodles", pieces: ["strip", "strip", "strip", "strip"] },
    { match: /soup/, type: "soup", pieces: ["round", "round", "leaf"] },
    { match: /frosting/, type: "bowl", pieces: ["round", "round", "round"] },
    { match: /rice|gyudon|bulgogi/, type: "bowl", pieces: ["square", "round", "leaf"] },
    { match: /spring-rolls?|lettuce-wraps?/, type: "wrap", pieces: ["wrap", "wrap", "wrap"] },
    { match: /roast|one-pan/, type: "roast", pieces: ["drumstick", "wedge", "wedge"] },
    { match: /wing|chicken|katsu|fried|popcorn/, type: "fried", pieces: ["drumstick", "drumstick", "drumstick"] },
    { match: /shrimp|salmon|fish|scampi/, type: "seafood", pieces: ["fish"] },
    { match: /tofu|yu-choy|veggie/, type: "greens", pieces: ["leaf", "leaf", "leaf", "leaf"] },
    { match: /egg/, type: "skillet", pieces: ["round", "round", "round"] },
    { match: /potato/, type: "potato", pieces: ["wedge", "wedge", "wedge"] },
    { match: /ribs/, type: "ribs", pieces: ["square", "square", "square"] },
    { match: /sweet-sour|meat|beef|oxtail|luncheon/, type: "bites", pieces: ["square", "square", "square"] },
  ];

  function illustrationPalette(slug) {
    if (/matcha|yu-choy|veggie|tofu/.test(slug)) return "green";
    if (/apple|pumpkin|carrot|peach/.test(slug)) return "fruit";
    if (/chocolate|brownie|oreo|cocoa/.test(slug)) return "cocoa";
    if (/blueberry|berry|red-velvet/.test(slug)) return "berry";
    return "golden";
  }

  function createRecipeIllustration(card) {
    const art = card.querySelector("[data-recipe-art]");
    if (!art) return;

    const slug = card.dataset.slug || "";
    const title = card.querySelector("h3")?.textContent?.trim() || "recipe";
    const illustration = illustrationTypes.find(({ match }) => match.test(slug)) || {
      type: "bowl",
      pieces: ["round", "round", "leaf"],
    };

    art.classList.add("food-art", `food-art--${illustration.type}`);
    art.dataset.palette = illustrationPalette(slug);
    art.setAttribute("role", "img");
    art.setAttribute("aria-label", `Cartoon illustration of ${title}`);

    const scene = document.createElement("span");
    scene.className = "food-art__scene";
    scene.setAttribute("aria-hidden", "true");
    const dish = document.createElement("span");
    dish.className = "food-art__dish";
    const food = document.createElement("span");
    food.className = "food-art__food";

    for (const shape of illustration.pieces) {
      const piece = document.createElement("span");
      piece.className = `food-art__piece food-art__piece--${shape}`;
      food.append(piece);
    }

    scene.append(dish, food);
    art.append(scene);
  }

  cards.forEach(createRecipeIllustration);

  function normalize(value) {
    return value.toLocaleLowerCase().trim().replace(/\s+/g, " ");
  }

  function renderCards() {
    const query = normalize(searchInput?.value || "");
    let visible = 0;
    for (const card of cards) {
      const matchesQuery = !query || normalize(card.dataset.search || "").includes(query);
      const tags = (card.dataset.tags || "").split("|").filter(Boolean);
      const matchesTags = [...activeTags].every((tag) => tags.includes(tag));
      const show = matchesQuery && matchesTags;
      card.hidden = !show;
      if (show) visible += 1;
    }
    if (visibleCount) visibleCount.textContent = String(visible);
    if (emptyState) emptyState.hidden = visible !== 0;
    if (clearFilters) clearFilters.hidden = !query && activeTags.size === 0;
  }

  function createFilters() {
    if (!filterContainer) return;
    const tags = [...new Set(cards.flatMap((card) => (card.dataset.tags || "").split("|").filter(Boolean)))].sort();
    for (const tag of tags) {
      const button = document.createElement("button");
      button.className = "tag-filter";
      button.type = "button";
      button.textContent = tag;
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => {
        if (activeTags.has(tag)) activeTags.delete(tag);
        else activeTags.add(tag);
        button.setAttribute("aria-pressed", String(activeTags.has(tag)));
        renderCards();
      });
      filterContainer.append(button);
    }
  }

  function showRecipe(slug, updateHash = false) {
    const template = document.querySelector(`#recipe-content-${CSS.escape(slug)}`);
    const card = cards.find((item) => item.dataset.slug === slug);
    if (!template || !card || !recipeContent || !recipeView || !browseSection) return false;

    recipeContent.replaceChildren(template.content.cloneNode(true));
    browseSection.hidden = true;
    recipeView.hidden = false;
    document.title = `${card.querySelector("h3")?.textContent || "Recipe"} | ${baseTitle}`;
    if (updateHash) history.pushState(null, "", `#recipe=${encodeURIComponent(slug)}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
    return true;
  }

  function showBrowse() {
    if (!recipeView || !browseSection) return;
    recipeView.hidden = true;
    browseSection.hidden = false;
    document.title = baseTitle;
  }

  function syncRoute() {
    const match = location.hash.match(/^#recipe=(.+)$/);
    if (match && showRecipe(decodeURIComponent(match[1]))) return;
    showBrowse();
  }

  createFilters();
  renderCards();
  searchInput?.addEventListener("input", renderCards);
  searchInput?.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      searchInput.value = "";
      renderCards();
    }
  });
  document.querySelector("#clear-filters")?.addEventListener("click", () => {
    if (searchInput) searchInput.value = "";
    activeTags.clear();
    for (const button of filterContainer?.querySelectorAll(".tag-filter") || []) {
      button.setAttribute("aria-pressed", "false");
    }
    renderCards();
  });
  document.querySelector("#recipe-grid")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-open-recipe]");
    if (button) showRecipe(button.dataset.openRecipe, true);
  });
  document.querySelector("#back-to-recipes")?.addEventListener("click", () => {
    history.pushState(null, "", `${location.pathname}${location.search}#recipes`);
    showBrowse();
  });
  window.addEventListener("hashchange", syncRoute);
  window.addEventListener("popstate", syncRoute);
  document.addEventListener("keydown", (event) => {
    if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) {
      event.preventDefault();
      searchInput?.focus();
    }
  });
  syncRoute();
})();
