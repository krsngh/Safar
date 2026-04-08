document.addEventListener("DOMContentLoaded", () => {
  const destinations = getDestinations();
  const searchInput = document.querySelector("#searchInput");
  const regionFilter = document.querySelector("#regionFilter");
  const styleFilter = document.querySelector("#styleFilter");
  const budgetFilter = document.querySelector("#budgetFilter");
  const resultsGrid = document.querySelector("[data-search-results]");
  const resultsCount = document.querySelector("[data-results-count]");
  const resetButton = document.querySelector("[data-reset-filters]");

  function fillSelect(select, values) {
    values.forEach((value) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      select.append(option);
    });
  }

  fillSelect(regionFilter, [...new Set(destinations.map((item) => item.region))]);
  fillSelect(styleFilter, [...new Set(destinations.map((item) => item.style))]);
  fillSelect(budgetFilter, [...new Set(destinations.map((item) => item.budget))]);

  function render() {
    const term = searchInput.value.trim().toLowerCase();
    const region = regionFilter.value;
    const style = styleFilter.value;
    const budget = budgetFilter.value;

    const filtered = destinations.filter((item) => {
      const matchesTerm =
        item.name.toLowerCase().includes(term) ||
        item.state.toLowerCase().includes(term) ||
        item.shortDescription.toLowerCase().includes(term);

      return matchesTerm &&
        (region === "All" || item.region === region) &&
        (style === "All" || item.style === style) &&
        (budget === "All" || item.budget === budget);
    });

    resultsGrid.innerHTML = "";
    if (!filtered.length) {
      resultsGrid.innerHTML = `
        <div class="empty-state">
          <h3>No destinations matched.</h3>
          <p class="muted">Try a broader region, style, or budget filter.</p>
        </div>
      `;
    } else {
      filtered.forEach((item) => resultsGrid.append(buildDestinationCard(item)));
    }

    resultsCount.textContent = `${filtered.length} destination${filtered.length === 1 ? "" : "s"} found`;
    syncFavoriteButtons();
    initializeReveal();
  }

  [searchInput, regionFilter, styleFilter, budgetFilter].forEach((element) => {
    element.addEventListener("input", render);
    element.addEventListener("change", render);
  });

  resetButton.addEventListener("click", () => {
    searchInput.value = "";
    regionFilter.value = "All";
    styleFilter.value = "All";
    budgetFilter.value = "All";
    render();
  });

  render();
});
