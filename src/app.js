import {
  CONTACT_METHODS,
  FILTERS,
  createInitialState,
  createSubmissionFromState,
  getBookingSummary,
  getExperienceCards,
  getHighlightCards,
  getHeroStats,
  getSelectedServices,
  getServiceOptions,
  sanitizeBookingInput,
  setFilter,
  toggleServiceSelection
} from "./booking.js";

const STORAGE_KEY = "luna-studio-booking";

const heroStatsElement = document.querySelector("#hero-stats");
const highlightListElement = document.querySelector("#highlight-list");
const serviceFiltersElement = document.querySelector("#service-filters");
const serviceGridElement = document.querySelector("#service-grid");
const experienceCardsElement = document.querySelector("#experience-cards");
const bookingFormElement = document.querySelector("#booking-form");
const guestNameElement = document.querySelector("#guest-name");
const guestPhoneElement = document.querySelector("#guest-phone");
const bookingDateElement = document.querySelector("#booking-date");
const bookingTimeElement = document.querySelector("#booking-time");
const bookingArtistElement = document.querySelector("#booking-artist");
const contactMethodElement = document.querySelector("#contact-method");
const bookingNotesElement = document.querySelector("#booking-notes");
const selectedServicesElement = document.querySelector("#selected-services");
const summaryTitleElement = document.querySelector("#summary-title");
const summaryLinesElement = document.querySelector("#summary-lines");
const latestBookingElement = document.querySelector("#latest-booking");
const bookingMessageElement = document.querySelector("#booking-message");
const clearBookingButton = document.querySelector("#clear-booking");

let state = loadState();

function loadState() {
  const fallbackState = createInitialState();

  try {
    const savedState = window.localStorage.getItem(STORAGE_KEY);

    if (!savedState) {
      return fallbackState;
    }

    return {
      ...fallbackState,
      ...JSON.parse(savedState)
    };
  } catch {
    return fallbackState;
  }
}

function persistState() {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function currency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(value);
}

function renderHeroStats() {
  heroStatsElement.replaceChildren(
    ...getHeroStats().map((stat) => {
      const card = document.createElement("article");
      card.className = "stat-card";
      card.innerHTML = `<span>${stat.label}</span><strong>${stat.value}</strong>`;
      return card;
    })
  );
}

function renderHighlights() {
  highlightListElement.replaceChildren(
    ...getHighlightCards().map((item) => {
      const card = document.createElement("article");
      card.className = "highlight-card";
      card.innerHTML = `<h3>${item.title}</h3><p>${item.body}</p>`;
      return card;
    })
  );
}

function renderExperience() {
  experienceCardsElement.replaceChildren(
    ...getExperienceCards().map((item) => {
      const card = document.createElement("article");
      card.className = "experience-card";
      card.innerHTML = `<h3>${item.title}</h3><p>${item.body}</p>`;
      return card;
    })
  );
}

function renderFilters() {
  serviceFiltersElement.replaceChildren(
    ...FILTERS.map((filter) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = filter;

      if (filter === state.activeFilter) {
        button.classList.add("is-active");
      }

      button.addEventListener("click", () => {
        state = setFilter(state, filter);
        persistState();
        renderFilters();
        renderServices();
      });

      return button;
    })
  );
}

function renderServices() {
  serviceGridElement.replaceChildren(
    ...getServiceOptions(state).map((service) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "service-card";

      if (state.selectedServiceIds.includes(service.id)) {
        card.classList.add("is-selected");
      }

      card.innerHTML = `
        <span class="chip">${service.category}</span>
        <h3>${service.name}</h3>
        <p>${service.description}</p>
        <div class="service-meta">
          <strong>${currency(service.price)}</strong>
          <span>${service.duration} min</span>
        </div>
      `;

      card.addEventListener("click", () => {
        state = toggleServiceSelection(state, service.id);
        persistState();
        renderServices();
        renderSelectedServices();
        renderSummary();
      });

      return card;
    })
  );
}

function renderSelectOptions() {
  bookingTimeElement.replaceChildren(
    ...state.availableTimes.map((time) => {
      const option = document.createElement("option");
      option.value = time;
      option.textContent = time;
      option.selected = time === state.booking.time;
      return option;
    })
  );

  bookingArtistElement.replaceChildren(
    ...state.artists.map((artist) => {
      const option = document.createElement("option");
      option.value = artist.name;
      option.textContent = `${artist.name} — ${artist.specialty}`;
      option.selected = artist.name === state.booking.artist;
      return option;
    })
  );

  contactMethodElement.replaceChildren(
    ...CONTACT_METHODS.map((method) => {
      const option = document.createElement("option");
      option.value = method;
      option.textContent = method;
      option.selected = method === state.booking.contactMethod;
      return option;
    })
  );
}

function renderFormValues() {
  guestNameElement.value = state.booking.name;
  guestPhoneElement.value = state.booking.phone;
  bookingDateElement.value = state.booking.date;
  bookingNotesElement.value = state.booking.notes;
}

function renderSelectedServices() {
  const services = getSelectedServices(state);

  if (services.length === 0) {
    const emptyState = document.createElement("p");
    emptyState.textContent = "Tap any service from the menu to build your booking.";
    selectedServicesElement.replaceChildren(emptyState);
    return;
  }

  selectedServicesElement.replaceChildren(
    ...services.map((service) => {
      const button = document.createElement("button");
      button.type = "button";
      button.innerHTML = `${service.name} • ${currency(service.price)}`;
      button.addEventListener("click", () => {
        state = toggleServiceSelection(state, service.id);
        persistState();
        renderServices();
        renderSelectedServices();
        renderSummary();
      });
      return button;
    })
  );
}

function renderSummary() {
  const summary = getBookingSummary(state);
  summaryTitleElement.textContent = summary.title;

  summaryLinesElement.replaceChildren(
    createSummaryLine("Services", summary.serviceCountLabel),
    createSummaryLine("Estimated time", summary.durationLabel),
    createSummaryLine("Starting at", summary.priceLabel, true)
  );
}

function createSummaryLine(label, value, emphasize = false) {
  const row = document.createElement("div");
  row.className = "summary-line";
  row.innerHTML = emphasize
    ? `<span>${label}</span><strong>${value}</strong>`
    : `<span>${label}</span><p>${value}</p>`;
  return row;
}

function renderLatestBooking() {
  if (!state.lastSubmittedBooking) {
    latestBookingElement.innerHTML = `
      <strong>No booking submitted yet.</strong>
      <p>Your latest online request will appear here after submission.</p>
    `;
    return;
  }

  const booking = state.lastSubmittedBooking;
  latestBookingElement.innerHTML = `
    <strong>${booking.name}</strong>
    <p>${booking.date} at ${booking.time}</p>
    <p>${booking.artist}</p>
    <p>${booking.services.join(" • ")}</p>
  `;
}

function render() {
  renderHeroStats();
  renderHighlights();
  renderExperience();
  renderFilters();
  renderServices();
  renderSelectOptions();
  renderFormValues();
  renderSelectedServices();
  renderSummary();
  renderLatestBooking();
}

function updateBookingField(field, value) {
  state = {
    ...state,
    booking: {
      ...state.booking,
      [field]: value
    }
  };
  persistState();
}

guestNameElement.addEventListener("input", (event) => {
  updateBookingField("name", event.target.value);
});

guestPhoneElement.addEventListener("input", (event) => {
  updateBookingField("phone", event.target.value);
});

bookingDateElement.addEventListener("input", (event) => {
  updateBookingField("date", event.target.value);
});

bookingTimeElement.addEventListener("change", (event) => {
  updateBookingField("time", event.target.value);
});

bookingArtistElement.addEventListener("change", (event) => {
  updateBookingField("artist", event.target.value);
});

contactMethodElement.addEventListener("change", (event) => {
  updateBookingField("contactMethod", event.target.value);
});

bookingNotesElement.addEventListener("input", (event) => {
  updateBookingField("notes", event.target.value);
});

clearBookingButton.addEventListener("click", () => {
  state = {
    ...state,
    selectedServiceIds: [],
    booking: {
      ...state.booking,
      notes: ""
    }
  };
  bookingMessageElement.textContent = "Selection cleared.";
  persistState();
  renderServices();
  renderSelectedServices();
  renderSummary();
  renderLatestBooking();
  bookingNotesElement.value = "";
});

bookingFormElement.addEventListener("submit", (event) => {
  event.preventDefault();

  const nextBooking = sanitizeBookingInput({
    ...state.booking,
    name: guestNameElement.value,
    phone: guestPhoneElement.value,
    date: bookingDateElement.value,
    time: bookingTimeElement.value,
    artist: bookingArtistElement.value,
    contactMethod: contactMethodElement.value,
    notes: bookingNotesElement.value
  });

  if (state.selectedServiceIds.length === 0) {
    bookingMessageElement.textContent = "Please choose at least one service before booking.";
    return;
  }

  if (!nextBooking.name || !nextBooking.phone || !nextBooking.date) {
    bookingMessageElement.textContent = "Please complete your name, phone, and date.";
    return;
  }

  state = {
    ...state,
    booking: nextBooking,
    lastSubmittedBooking: createSubmissionFromState({
      ...state,
      booking: nextBooking
    })
  };

  persistState();
  bookingMessageElement.textContent = `Thanks ${nextBooking.name}, your request is in. We'll confirm by ${nextBooking.contactMethod.toLowerCase()}.`;
  renderLatestBooking();
});

render();
