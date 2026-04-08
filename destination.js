document.addEventListener("DOMContentLoaded", () => {
  const root = document.querySelector("[data-destination-root]");
  const params = new URLSearchParams(window.location.search);
  const destination = getDestinationById(params.get("id")) || getDestinations()[0];

  if (!destination) {
    root.innerHTML = `
      <section class="page-header">
        <h1>Destination not found.</h1>
      </section>
    `;
    return;
  }

  document.title = `Safar | ${destination.name}`;

  root.innerHTML = `
    <section class="detail-layout">
      <article class="panel detail-hero reveal">
        <p class="eyebrow">${destination.state}</p>
        <h1>${destination.name}</h1>
        <p>${destination.description}</p>
        <div class="selected-media" style="background-image: linear-gradient(180deg, rgba(8, 10, 14, 0.04), rgba(8, 10, 14, 0.44)), url('${destination.image || ""}');"></div>
        <div class="detail-meta">
          <span class="chip active">${destination.region}</span>
          <span class="chip">${destination.style}</span>
          <span class="chip">${destination.budgetLabel}</span>
        </div>
        <div class="button-row">
          <a class="button" href="./explore.html">Back to explore</a>
          <button class="favorite-button" type="button" data-favorite-id="${destination.id}">&#10084;</button>
        </div>
        <div class="detail-banner">
          <p class="eyebrow">Travel mood</p>
          <h2>${destination.shortDescription}</h2>
        </div>
      </article>

      <aside class="detail-sidebar reveal">
        <article class="panel">
          <p class="eyebrow">Quick facts</p>
          <div class="facts-grid">
            <div class="fact-card">
              <span>Best time</span>
              <strong>${destination.bestTime}</strong>
            </div>
            <div class="fact-card">
              <span>Duration</span>
              <strong>${destination.duration}</strong>
            </div>
            <div class="fact-card">
              <span>Budget</span>
              <strong>${destination.budget}</strong>
            </div>
            <div class="fact-card">
              <span>Rating</span>
              <strong>${destination.rating}</strong>
            </div>
          </div>
        </article>
        <article class="panel">
          <p class="eyebrow">Travel tips</p>
          <ul class="quick-list">
            ${destination.tips.map((tip) => `<li>${tip}</li>`).join("")}
          </ul>
        </article>
      </aside>
    </section>

    <section class="page-section detail-layout">
      <article class="panel reveal">
        <p class="eyebrow">Highlights</p>
        <h2>What to experience</h2>
        <ul class="detail-list">
          ${destination.highlights.map((item) => `<li>${item}</li>`).join("")}
        </ul>
      </article>
      <article class="panel reveal">
        <p class="eyebrow">Suggested itinerary</p>
        <h2>How Safar would structure the trip</h2>
        <ul class="detail-list">
          ${destination.itinerary.map((item) => `<li>${item}</li>`).join("")}
        </ul>
      </article>
    </section>
  `;

  syncFavoriteButtons();
  initializeReveal();
});
