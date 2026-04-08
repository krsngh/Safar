document.addEventListener("DOMContentLoaded", () => {
  const mapRoot = document.querySelector("#mapCanvas");
  const searchInput = document.querySelector("#mapSearch");
  const resultsList = document.querySelector("[data-map-results]");
  const details = document.querySelector("[data-map-details]");
  const quickPicks = document.querySelector("[data-map-quick-picks]");
  const clearButton = document.querySelector("[data-map-clear]");
  const localDestinations = getDestinations();

  if (!mapRoot || !window.maplibregl) {
    return;
  }

  const map = new maplibregl.Map({
    container: mapRoot,
    style: "https://demotiles.maplibre.org/style.json",
    center: [78.9629, 20.5937],
    zoom: 4.2,
    attributionControl: true
  });

  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-right");

  let activeMarker = null;

  function normalizeText(value) {
    return String(value || "").toLowerCase();
  }

  function findLocalDestination(place) {
    const text = normalizeText(`${place.display_name} ${place.name || ""}`);
    return localDestinations.find((destination) => {
      const query = normalizeText(destination.searchQuery || `${destination.name}, ${destination.state}, India`);
      return text.includes(normalizeText(destination.name)) || text.includes(normalizeText(destination.state)) || query.includes(text);
    });
  }

  function setDetails(place, destination) {
    const isLocal = Boolean(destination);
    const title = destination?.name || place.name || place.display_name;
    const subtitle = destination?.state || place.type || place.class || "OpenStreetMap result";
    const image = destination?.image;

    details.innerHTML = `
      <div class="preview-list">
        ${image ? `<div class="selected-media" style="background-image: linear-gradient(180deg, rgba(8, 10, 14, 0.04), rgba(8, 10, 14, 0.44)), url('${image}');"></div>` : ""}
        <div class="preview-row">
          <div>
            <p class="eyebrow">${isLocal ? "Local destination" : "Map search"}</p>
            <h3>${title}</h3>
          </div>
          ${isLocal ? `<button class="favorite-button" type="button" data-favorite-id="${destination.id}">&#10084;</button>` : ""}
        </div>
        <p>${place.display_name || destination?.description || "Search result from Nominatim."}</p>
        <div class="card-meta">
          <span class="chip active">${subtitle}</span>
          ${destination ? `<span class="chip">${destination.style}</span><span class="chip">${destination.budgetLabel}</span>` : ""}
        </div>
        ${destination ? `
          <div class="button-row">
            <a class="button button-sm" href="./destination.html?id=${destination.id}">Open destination</a>
          </div>
        ` : ""}
      </div>
    `;

    syncFavoriteButtons();
  }

  function clearMarker() {
    if (activeMarker) {
      activeMarker.remove();
      activeMarker = null;
    }
  }

  function setMarker(place, destination) {
    clearMarker();
    activeMarker = new maplibregl.Marker({ color: "#2c7dff" })
      .setLngLat([Number(place.lon), Number(place.lat)])
      .addTo(map);

    map.flyTo({
      center: [Number(place.lon), Number(place.lat)],
      zoom: 10.5,
      essential: true
    });

    setDetails(place, destination);
  }

  async function searchPlaces(query) {
    const term = query.trim();
    if (!term) {
      resultsList.innerHTML = "";
      return [];
    }

    resultsList.innerHTML = `<div class="location-item"><strong>Searching...</strong><span class="tiny-label">Looking up places via Nominatim</span></div>`;

    try {
      const response = await fetch(`/api/places/search?q=${encodeURIComponent(term)}&limit=6`);
      if (!response.ok) {
        throw new Error(`Search failed (${response.status})`);
      }

      const results = await response.json();
      resultsList.innerHTML = "";

      if (!results.length) {
        resultsList.innerHTML = `
          <div class="location-item">
            <strong>No matches found</strong>
            <span class="tiny-label">Try a broader search term.</span>
          </div>
        `;
        return [];
      }

      results.forEach((place) => {
        const destination = findLocalDestination(place);
        const item = document.createElement("article");
        item.className = "location-item";
        item.innerHTML = `
          <strong>${place.display_name}</strong>
          <span class="tiny-label">${destination ? destination.name : place.type || "Nominatim result"}</span>
          <div class="button-row">
            <button class="ghost-button button-sm" type="button">View on map</button>
          </div>
        `;

        item.querySelector("button").addEventListener("click", () => setMarker(place, destination));
        resultsList.append(item);
      });

      return results;
    } catch (error) {
      resultsList.innerHTML = `
        <div class="location-item">
          <strong>Search unavailable</strong>
          <span class="tiny-label">${error.message}</span>
        </div>
      `;
      return [];
    }
  }

  function renderQuickPicks() {
    if (!quickPicks) {
      return;
    }

    quickPicks.innerHTML = "";
    localDestinations.forEach((destination) => {
      const item = document.createElement("article");
      item.className = "location-item";
      item.innerHTML = `
        <strong>${destination.name}</strong>
        <span class="tiny-label">${destination.state}</span>
        <div class="button-row">
          <button class="ghost-button button-sm" type="button">Open</button>
        </div>
      `;
      item.querySelector("button").addEventListener("click", async () => {
        const query = destination.searchQuery || `${destination.name}, ${destination.state}, India`;
        const results = await searchPlaces(query);
        const first = results[0];
        if (first) {
          setMarker(first, destination);
        }
      });
      quickPicks.append(item);
    });
  }

  function clearSearch() {
    if (searchInput) {
      searchInput.value = "";
    }
    resultsList.innerHTML = "";
    clearMarker();
    map.flyTo({ center: [78.9629, 20.5937], zoom: 4.2, essential: true });
    const defaultDestination = localDestinations.find((destination) => destination.id === "udaipur") || localDestinations[0];
    if (defaultDestination) {
      const fakePlace = {
        display_name: `${defaultDestination.name}, ${defaultDestination.state}, India`,
        lat: defaultDestination.coordinates.top,
        lon: defaultDestination.coordinates.left
      };
      setDetails(fakePlace, defaultDestination);
    }
  }

  map.on("load", () => {
    renderQuickPicks();
    clearSearch();
    searchPlaces("Udaipur").then((results) => {
      const first = results[0];
      if (first) {
        setMarker(first, findLocalDestination(first));
      }
    });
  });

  searchInput?.addEventListener("input", () => {
    window.clearTimeout(searchInput._timer);
    searchInput._timer = window.setTimeout(() => searchPlaces(searchInput.value), 300);
  });

  clearButton?.addEventListener("click", clearSearch);
});
