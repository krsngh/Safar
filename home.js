const heroFeatureCards = [
  {
    icon: "Plan",
    title: "Day-by-day planner",
    copy: "Build each trip day in a simple, easy-to-follow layout."
  },
  {
    icon: "Bud",
    title: "Budget overview",
    copy: "Keep an eye on trip costs before you travel."
  },
  {
    icon: "Pack",
    title: "Packing checklist",
    copy: "Track the things you need to carry for the trip."
  },
  {
    icon: "Save",
    title: "Saved places",
    copy: "Store favorite destinations for later use."
  }
];

const featureCards = [
  ...heroFeatureCards,
  {
    icon: "Note",
    title: "Trip notes",
    copy: "Keep reminders, ideas, and small trip details together."
  },
  {
    icon: "Share",
    title: "Wanderlust sharing",
    copy: "Share your trip ideas and keep the memories in one place."
  }
];

const paceCopy = {
  slow: "Keep the route spacious with longer meals, downtime, and fewer transfers.",
  balanced: "Balance sightseeing, food stops, and relaxed transitions without overpacking the day.",
  packed: "Front-load the must-sees and keep the day moving with tighter timing."
};

const budgetCopy = {
  budget: "Keep transport local, choose mid-range stays, and limit paid extras.",
  "mid-range": "Mix comfortable stays with a few premium moments and a flexible food budget.",
  premium: "Use higher-end stays, private transfers, and more polished experiences."
};

let activeDestinationId = "udaipur";
let activeDayIndex = 0;
let latestPrompt = "";
let latestPlan = null;

function iconMarkup(label) {
  return `<span>${label}</span>`;
}

function getActiveDestination() {
  return getDestinationById(activeDestinationId) || getDestinations()[0];
}

function setActiveDestination(id) {
  const destination = getDestinationById(id);
  if (!destination) {
    return;
  }

  activeDestinationId = destination.id;
  activeDayIndex = 0;
  const plannerSelect = document.querySelector("#plannerDestination");
  if (plannerSelect && plannerSelect.value !== destination.id) {
    plannerSelect.value = destination.id;
  }

  renderSelectedDestination();
  renderHeroPreview();
  syncActiveMarker();
  requestItinerary();
}

function renderFeatureCards() {
  const featureGrid = document.querySelector("[data-feature-grid]");
  const heroGrid = document.querySelector("[data-hero-feature-grid]");

  if (!featureGrid && !heroGrid) {
    return;
  }

  const buildMarkup = (cards) => cards.map((card) => `
    <article class="feature-card reveal">
      <div class="icon">${iconMarkup(card.icon)}</div>
      <h3>${card.title}</h3>
      <p class="muted">${card.copy}</p>
    </article>
  `).join("");

  if (heroGrid) {
    heroGrid.innerHTML = buildMarkup(heroFeatureCards);
  }

  if (featureGrid) {
    featureGrid.innerHTML = buildMarkup(featureCards);
  }
}

function renderHeroPreview() {
  const title = document.querySelector("[data-hero-preview-title]");
  const copy = document.querySelector("[data-hero-preview-copy]");
  const location = document.querySelector("[data-hero-location]");
  const miniTitle = document.querySelector("[data-hero-mini-title]");
  const miniDuration = document.querySelector("[data-hero-mini-duration]");
  const miniBudget = document.querySelector("[data-hero-mini-budget]");
  const miniTime = document.querySelector("[data-hero-mini-time]");
  const destination = getActiveDestination();

  if (!title || !copy || !destination) {
    return;
  }

  title.textContent = destination.name.toUpperCase();
  copy.textContent = `${destination.shortDescription} Built for a ${destination.duration.toLowerCase()} trip.`;
  if (location) {
    location.textContent = `${destination.name}, ${destination.state}`;
  }
  if (miniTitle) {
    miniTitle.textContent = destination.name;
  }
  if (miniDuration) {
    miniDuration.textContent = destination.duration;
  }
  if (miniBudget) {
    miniBudget.textContent = destination.budgetLabel;
  }
  if (miniTime) {
    miniTime.textContent = destination.bestTime;
  }

  const backdrop = document.querySelector("[data-hero-backdrop]");
  if (backdrop) {
    backdrop.style.backgroundImage = `linear-gradient(180deg, rgba(8, 10, 14, 0.12), rgba(8, 10, 14, 0.78)), url('${destination.image || ""}')`;
  }
}

function buildMapPin(destination) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "marker-button";
  button.style.top = `${destination.coordinates.top}%`;
  button.style.left = `${destination.coordinates.left}%`;
  button.dataset.destinationId = destination.id;
  button.title = destination.name;
  button.setAttribute("aria-label", `Select ${destination.name}`);

  button.addEventListener("click", () => setActiveDestination(destination.id));
  return button;
}

function renderSelectionMap() {
  const surface = document.querySelector("[data-selection-map]");
  if (!surface) {
    return;
  }

  surface.querySelectorAll(".marker-button").forEach((marker) => marker.remove());
  getDestinations().forEach((destination) => surface.append(buildMapPin(destination)));
  syncActiveMarker();
}

function syncActiveMarker() {
  document.querySelectorAll(".marker-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.destinationId === activeDestinationId);
    button.setAttribute("data-active", String(button.dataset.destinationId === activeDestinationId));
  });

  document.querySelectorAll("[data-destination-card]").forEach((card) => {
    card.classList.toggle("active", card.dataset.destinationId === activeDestinationId);
  });
}

function renderDestinationGrid() {
  const grid = document.querySelector("[data-destination-grid]");
  if (!grid) {
    return;
  }

  grid.innerHTML = "";
  getDestinations().forEach((destination) => {
    const card = document.createElement("article");
    card.className = "destination-mini card reveal";
    card.dataset.destinationCard = "true";
    card.dataset.destinationId = destination.id;
    card.innerHTML = `
      <div class="destination-mini-media" style="background-image: linear-gradient(180deg, rgba(8, 10, 14, 0.08), rgba(8, 10, 14, 0.36)), url('${destination.image || ""}');"></div>
      <div class="preview-row">
        <strong>${destination.name}</strong>
        <span class="tiny-label">${destination.region}</span>
      </div>
      <p class="muted">${destination.shortDescription}</p>
      <div class="card-meta">
        <span class="chip active">${destination.style}</span>
        <span class="chip">${destination.budget}</span>
      </div>
    `;

    card.addEventListener("click", () => setActiveDestination(destination.id));
    grid.append(card);
  });

  syncActiveMarker();
}

function renderSelectedDestination() {
  const panel = document.querySelector("[data-selected-destination]");
  const destination = getActiveDestination();

  if (!panel || !destination) {
    return;
  }

  panel.innerHTML = `
    <div class="preview-list">
      <div class="selected-media" style="background-image: linear-gradient(180deg, rgba(8, 10, 14, 0.04), rgba(8, 10, 14, 0.44)), url('${destination.image || ""}');"></div>
      <div class="preview-row">
        <div>
          <p class="eyebrow">${destination.state}</p>
          <h3>${destination.name}</h3>
        </div>
        <button class="favorite-button" type="button" data-favorite-id="${destination.id}">&#10084;</button>
      </div>
      <p>${destination.description}</p>
      <div class="card-meta">
        <span class="chip active">${destination.region}</span>
        <span class="chip">${destination.style}</span>
        <span class="chip">${destination.budgetLabel}</span>
      </div>
      <div class="preview-row">
        <span class="tiny-label">Best time</span>
        <strong>${destination.bestTime}</strong>
      </div>
      <div class="preview-row">
        <span class="tiny-label">Gateway</span>
        <strong>${destination.facts.gateway}</strong>
      </div>
      <div class="button-row">
        <a class="button button-sm" href="./destination.html?id=${destination.id}">Open full guide</a>
      </div>
    </div>
  `;

  syncFavoriteButtons();
}

function buildDayCopy(destination, index, pace) {
  const aiDay = latestPlan?.days?.[index];
  const source = aiDay?.title || destination.itinerary[index] || destination.itinerary[0];
  const prefix = index === 0 ? "Arrival and orientation" : index === destination.itinerary.length - 1 ? "Final slower day" : "Core sightseeing day";
  return {
    title: source,
    subtitle: prefix,
    note: aiDay?.summary || paceCopy[pace],
    morning: aiDay?.morning || "Start with the signature spot while the light is still soft.",
    afternoon: aiDay?.afternoon || "Move into food, a slower stop, or the center of the city.",
    evening: aiDay?.evening || "End with a viewpoint, dinner, or one memorable experience."
  };
}

function renderDayRail() {
  const tabs = document.querySelector("[data-day-tabs]");
  const story = document.querySelector("[data-day-story]");
  if (!tabs || !story) {
    return;
  }

  const destination = getActiveDestination();
  const days = Number(document.querySelector("#plannerDays")?.value || 3);
  const pace = document.querySelector("#plannerPace")?.value || "balanced";
  const totalDays = Math.max(1, days);
  const railDays = Array.from({ length: totalDays }, (_, index) => buildDayCopy(destination, index, pace));
  if (activeDayIndex >= totalDays) {
    activeDayIndex = totalDays - 1;
  }

  tabs.innerHTML = railDays.map((day, index) => `
    <button class="day-tab${index === activeDayIndex ? " active" : ""}" type="button" data-day-tab="${index}">
      Day ${index + 1}
    </button>
  `).join("");

  const current = railDays[activeDayIndex] || railDays[0];
  story.innerHTML = `
    <div class="planner-story-head">
      <div>
        <p class="eyebrow">Day ${activeDayIndex + 1}</p>
        <h3>${current.subtitle}</h3>
      </div>
      <div class="story-score">0${activeDayIndex + 1}</div>
    </div>
    <p class="story-copy">${current.title}</p>
    <div class="story-meta">
      <span class="chip active">${destination.region}</span>
      <span class="chip">${destination.style}</span>
      <span class="chip">${destination.duration}</span>
    </div>
    <div class="story-card">
      <div class="story-time">09:00 AM</div>
      <div>
        <strong>Morning strategy</strong>
        <p>${current.morning}</p>
      </div>
    </div>
    <div class="story-card">
      <div class="story-time">02:00 PM</div>
      <div>
        <strong>Afternoon</strong>
        <p>${current.afternoon}</p>
      </div>
    </div>
    <div class="story-card">
      <div class="story-time">06:30 PM</div>
      <div>
        <strong>Evening</strong>
        <p>${current.evening}</p>
      </div>
    </div>
  `;

  tabs.querySelectorAll("[data-day-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      activeDayIndex = Number(button.dataset.dayTab);
      renderDayRail();
    });
  });
}

function buildGeminiPrompt(destination, days, pace, budget) {
  return `Create a ${days}-day travel itinerary for ${destination.name}, ${destination.state}.
Style: ${destination.style}
Budget: ${budget}
Pace: ${pace}
Constraints:
- Start from the destination details below.
- Keep the plan practical, day-by-day, and easy to follow.
- Include morning, afternoon, and evening suggestions.
- Keep the tone concise and premium.

Destination summary:
${destination.description}

Highlights:
${destination.highlights.map((item) => `- ${item}`).join("\n")}
`;
}

function renderPlanner() {
  const output = document.querySelector("[data-planner-output]");
  const destination = getActiveDestination();
  const days = Number(document.querySelector("#plannerDays")?.value || 3);
  const pace = document.querySelector("#plannerPace")?.value || "balanced";
  const budget = document.querySelector("#plannerBudget")?.value || "mid-range";
  latestPrompt = buildGeminiPrompt(destination, days, pace, budget);

  if (!output) {
    return;
  }

  if (!latestPlan) {
    output.innerHTML = `
      <div class="planner-board">
        <div class="planner-board-top">
          <div>
            <p class="eyebrow">Preparing plan</p>
            <h3>${destination.name} for ${days} days</h3>
          </div>
          <span class="chip active">Loading</span>
        </div>
        <div class="planner-banner">
          <p class="muted">Generating your itinerary...</p>
        </div>
      </div>
    `;
    return;
  }

  output.innerHTML = `
      <div class="planner-board">
        <div class="planner-board-top">
          <div>
            <p class="eyebrow">Generated plan</p>
            <h3>${destination.name} for ${days} days</h3>
        </div>
        <span class="chip active">${destination.budget}</span>
      </div>
      <div class="planner-rail" data-day-tabs></div>
      <div class="planner-stage">
        <div class="planner-story" data-day-story></div>
        <div class="planner-mini-map">
          <div class="preview-panel preview-panel-compact">
            <p class="eyebrow">Map view</p>
            <h3>${destination.name}</h3>
            <p class="muted">${destination.facts.vibe}</p>
          </div>
          <div class="preview-map preview-map-small">
            <svg viewBox="0 0 500 620" aria-hidden="true">
              <path fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.1)" stroke-width="2"
                d="M182 53l41 20 31-8 34 18 44 2 18 26 23 7 12 45-26 27 7 31 34 43-10 31 15 35-18 26-21 11-9 33-29 22-11 30 12 26-22 31-9 44-29 10-24-13-20 8-30-19-17-35-29-23-8-47-28-31-28-8-12-30 10-33-26-23 7-39-18-35 21-18 2-41 31-18 12-26 33-10 28-30z"/>
            </svg>
          </div>
        </div>
      </div>
      <div class="preview-row">
        <span class="tiny-label">Budget guidance</span>
        <strong>${budgetCopy[budget]}</strong>
      </div>
      <div class="planner-banner">
        <p class="tiny-label">Trip summary</p>
        <p>${latestPlan.summary}</p>
      </div>
      <pre>${latestPrompt.replaceAll("<", "&lt;").replaceAll(">", "&gt;")}</pre>
    </div>
  `;

  renderDayRail();
}

async function requestItinerary() {
  const destination = getActiveDestination();
  const days = Number(document.querySelector("#plannerDays")?.value || 3);
  const pace = document.querySelector("#plannerPace")?.value || "balanced";
  const budget = document.querySelector("#plannerBudget")?.value || "mid-range";
  const output = document.querySelector("[data-planner-output]");

  latestPrompt = buildGeminiPrompt(destination, days, pace, budget);
  latestPlan = null;
  if (output) {
    output.innerHTML = `
      <div class="planner-board">
        <div class="planner-board-top">
          <div>
            <p class="eyebrow">Preparing plan</p>
            <h3>${destination.name} for ${days} days</h3>
          </div>
          <span class="chip active">Planning</span>
        </div>
        <div class="planner-banner">
          <p class="muted">Requesting your itinerary...</p>
        </div>
      </div>
    `;
  }

  try {
    const response = await fetch("/api/itinerary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        destination,
        days,
        pace,
        budget,
        prompt: latestPrompt
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    latestPlan = await response.json();
  } catch (error) {
    latestPlan = {
      summary: "The planner is not available right now, so this uses the local itinerary fallback.",
      days: destination.itinerary.slice(0, days).map((item, index) => ({
        day: index + 1,
        title: item,
        summary: paceCopy[pace],
        morning: "Start with the main attraction before the crowds build.",
        afternoon: "Use the middle of the day for food and slower movement.",
        evening: "End with a scenic or social highlight."
      }))
    };
  }

  renderPlanner();
}

function initializePlannerControls() {
  const destinationSelect = document.querySelector("#plannerDestination");
  const daysSelect = document.querySelector("#plannerDays");
  const paceSelect = document.querySelector("#plannerPace");
  const budgetSelect = document.querySelector("#plannerBudget");
  const form = document.querySelector("[data-planner-form]");
  const copyButton = document.querySelector("[data-copy-prompt]");
  const destinations = getDestinations();

  if (destinationSelect) {
    destinationSelect.innerHTML = destinations.map((destination) => `
      <option value="${destination.id}">${destination.name}</option>
    `).join("");
  }

  const initial = getDestinationById(activeDestinationId) || destinations[0];
  if (initial && destinationSelect) {
    destinationSelect.value = initial.id;
  }

  [destinationSelect, daysSelect, paceSelect, budgetSelect].forEach((element) => {
    element?.addEventListener("change", () => {
      if (destinationSelect && destinationSelect.value !== activeDestinationId) {
        setActiveDestination(destinationSelect.value);
        return;
      }

      requestItinerary();
    });
  });

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    requestItinerary();
  });

  copyButton?.addEventListener("click", async () => {
    if (!latestPrompt) {
      renderPlanner();
    }

    try {
      await navigator.clipboard.writeText(latestPrompt);
      copyButton.textContent = "Copied";
      window.setTimeout(() => {
        copyButton.textContent = "Copy trip prompt";
      }, 1200);
    } catch {
      openModal("Trip prompt", `<pre>${latestPrompt.replaceAll("<", "&lt;").replaceAll(">", "&gt;")}</pre>`);
    }
  });
}

function initializeHomepage() {
  renderFeatureCards();
  renderSelectionMap();
  renderDestinationGrid();
  renderHeroPreview();
  renderSelectedDestination();
  initializePlannerControls();
  syncFavoriteButtons();
  initializeReveal();
  requestItinerary();
}

document.addEventListener("DOMContentLoaded", initializeHomepage);
