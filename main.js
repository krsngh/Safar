const appState = {
  favoritesKey: "safar-favorites",
  userKey: "safar-user"
};

function getDestinations() {
  return typeof destinations !== "undefined" && Array.isArray(destinations) ? destinations : [];
}

function getDestinationById(id) {
  return getDestinations().find((item) => item.id === id);
}

function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem(appState.favoritesKey)) || [];
  } catch {
    return [];
  }
}

function saveFavorites(favorites) {
  localStorage.setItem(appState.favoritesKey, JSON.stringify(favorites));
}

function isFavorite(id) {
  return getFavorites().includes(id);
}

function toggleFavorite(id) {
  const favorites = getFavorites();
  const updated = favorites.includes(id)
    ? favorites.filter((favoriteId) => favoriteId !== id)
    : [...favorites, id];

  saveFavorites(updated);
  syncFavoriteButtons();
  document.dispatchEvent(new CustomEvent("favorites:changed", { detail: updated }));
}

function initializeTheme() {
  document.body.dataset.theme = "dark";
}

function getUser() {
  try {
    const user = JSON.parse(localStorage.getItem(appState.userKey));
    if (user && typeof user === "object") {
      return user;
    }
  } catch {
    return null;
  }

  return null;
}

function saveUser(user) {
  localStorage.setItem(appState.userKey, JSON.stringify(user));
}

function renderUserBadge() {
  const button = document.querySelector("[data-user-pill]");
  if (!button) {
    return;
  }

  const user = getUser();
  if (!user?.name) {
    button.textContent = "Login";
    return;
  }

  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

  button.innerHTML = `
    <span class="user-avatar">${initials || "U"}</span>
    <span class="user-label">${user.name}</span>
  `;
}

function createChip(text, active = false) {
  const span = document.createElement("span");
  span.className = `chip${active ? " active" : ""}`;
  span.textContent = text;
  return span;
}

function createFavoriteButton(id) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "favorite-button";
  button.dataset.favoriteId = id;
  button.setAttribute("aria-label", "Toggle favorite");
  button.innerHTML = "&#10084;";
  return button;
}

function syncFavoriteButtons() {
  document.querySelectorAll("[data-favorite-id]").forEach((button) => {
    const active = isFavorite(button.dataset.favoriteId);
    button.classList.toggle("is-saved", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function buildDestinationCard(destination) {
  const article = document.createElement("article");
  article.className = "destination-card reveal";

  article.innerHTML = `
    <div class="card-media" data-tone="${destination.tone || "warm"}" style="background-image: linear-gradient(180deg, rgba(8, 12, 18, 0.08), rgba(8, 12, 18, 0.52)), url('${destination.image || ""}');">
      <div class="card-icon">${destination.emoji || "IN"}</div>
    </div>
    <div class="card-body">
      <p class="eyebrow">${destination.state}</p>
      <h3>${destination.name}</h3>
      <p class="muted">${destination.shortDescription}</p>
      <div class="card-meta"></div>
      <div class="card-footer">
        <a class="button button-sm" href="./destination.html?id=${destination.id}">Open guide</a>
      </div>
    </div>
  `;

  const meta = article.querySelector(".card-meta");
  meta.append(
    createChip(destination.region, true),
    createChip(destination.style),
    createChip(destination.budget)
  );

  article.querySelector(".card-footer").append(createFavoriteButton(destination.id));
  return article;
}

function buildFavoriteCard(destination) {
  const article = document.createElement("article");
  article.className = "favorite-card card reveal";
  article.innerHTML = `
    <div class="favorite-card-media" style="background-image: linear-gradient(180deg, rgba(8, 12, 18, 0.05), rgba(8, 12, 18, 0.42)), url('${destination.image || ""}');"></div>
    <div class="favorite-card-body">
      <p class="eyebrow">${destination.region} India</p>
      <h3>${destination.name}</h3>
      <p class="muted">${destination.shortDescription}</p>
      <div class="card-meta"></div>
      <div class="favorite-footer">
        <a class="ghost-button button-sm" href="./destination.html?id=${destination.id}">Open guide</a>
      </div>
    </div>
  `;

  const meta = article.querySelector(".card-meta");
  meta.append(createChip(destination.style), createChip(destination.budgetLabel));
  article.querySelector(".favorite-footer").append(createFavoriteButton(destination.id));
  return article;
}

function openModal(title, body) {
  const modal = document.querySelector("[data-modal]");
  if (!modal) {
    return;
  }

  modal.querySelector("[data-modal-title]").textContent = title;
  modal.querySelector("[data-modal-body]").innerHTML = body;
  modal.classList.add("is-open");
}

function closeModal() {
  document.querySelector("[data-modal]")?.classList.remove("is-open");
}

function initializeModal() {
  const modal = document.querySelector("[data-modal]");
  if (!modal) {
    return;
  }

  modal.addEventListener("click", (event) => {
    if (event.target === modal || event.target.matches("[data-modal-close]")) {
      closeModal();
    }
  });
}

function openAuthModal() {
  const modal = document.querySelector("[data-auth-modal]");
  if (!modal) {
    return;
  }

  const user = getUser();
  const nameInput = modal.querySelector("#userName");
  const emailInput = modal.querySelector("#userEmail");
  if (nameInput) {
    nameInput.value = user?.name || "";
  }
  if (emailInput) {
    emailInput.value = user?.email || "";
  }

  modal.classList.add("is-open");
  nameInput?.focus();
}

function closeAuthModal() {
  document.querySelector("[data-auth-modal]")?.classList.remove("is-open");
}

function initializeAuth() {
  const modal = document.querySelector("[data-auth-modal]");
  if (!modal) {
    return;
  }

  document.addEventListener("click", (event) => {
    const openTrigger = event.target.closest("[data-auth-open]");
    if (openTrigger) {
      event.preventDefault();
      openAuthModal();
    }
  });

  modal.addEventListener("click", (event) => {
    if (event.target === modal || event.target.matches("[data-auth-close]")) {
      closeAuthModal();
    }
  });

  const form = modal.querySelector("[data-auth-form]");
  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();

    if (!name || !email) {
      return;
    }

    saveUser({ name, email });
    renderUserBadge();
    closeAuthModal();
  });
}

function initializeReveal() {
  const elements = document.querySelectorAll(".reveal:not(.is-visible)");
  if (!elements.length || !("IntersectionObserver" in window)) {
    elements.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  elements.forEach((element) => observer.observe(element));
}

function initializeNav() {
  const currentPath = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("[data-nav]").forEach((link) => {
    const href = link.getAttribute("href") || "";
    link.classList.toggle("is-active", href === `./${currentPath}` || href === currentPath);
  });
}

document.addEventListener("click", (event) => {
  const favoriteButton = event.target.closest("[data-favorite-id]");
  if (favoriteButton) {
    toggleFavorite(favoriteButton.dataset.favoriteId);
  }
});

document.addEventListener("DOMContentLoaded", () => {
  initializeTheme();
  initializeModal();
  initializeAuth();
  initializeNav();
  syncFavoriteButtons();
  renderUserBadge();
  initializeReveal();
});
