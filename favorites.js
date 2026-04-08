document.addEventListener("DOMContentLoaded", () => {
  const grid = document.querySelector("[data-favorites-grid]");
  const emptyState = document.querySelector("[data-favorites-empty]");

  function render() {
    const favoriteIds = getFavorites();
    const saved = getDestinations().filter((item) => favoriteIds.includes(item.id));

    grid.innerHTML = "";

    if (!saved.length) {
      emptyState.hidden = false;
      return;
    }

    emptyState.hidden = true;
    saved.forEach((destination) => grid.append(buildFavoriteCard(destination)));
    syncFavoriteButtons();
    initializeReveal();
  }

  document.addEventListener("favorites:changed", render);
  render();
});
