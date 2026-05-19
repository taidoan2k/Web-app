export const FILTERS = ["All", "Manicures", "Pedicures", "Enhancements"];
export const CONTACT_METHODS = ["Text", "Call", "Email"];

const SERVICES = [
  {
    id: "gel-mani",
    category: "Manicures",
    name: "Gloss Gel Manicure",
    price: 42,
    duration: 50,
    description: "Detailed cuticle work, shaping, gel polish, and a high-shine finish."
  },
  {
    id: "builder-overlay",
    category: "Enhancements",
    name: "Builder Gel Overlay",
    price: 68,
    duration: 80,
    description: "Structure, strength, and a clean natural overlay with color."
  },
  {
    id: "spa-pedi",
    category: "Pedicures",
    name: "Luna Spa Pedicure",
    price: 64,
    duration: 60,
    description: "Exfoliation, callus care, massage, hot towel wrap, and polish."
  },
  {
    id: "art-upgrade",
    category: "Enhancements",
    name: "Minimal Nail Art",
    price: 20,
    duration: 20,
    description: "Chrome accents, line work, or aura details added to any set."
  },
  {
    id: "classic-mani",
    category: "Manicures",
    name: "Classic Manicure",
    price: 30,
    duration: 40,
    description: "Nail shaping, cuticle care, buffing, and regular polish."
  },
  {
    id: "express-pedi",
    category: "Pedicures",
    name: "Express Pedicure",
    price: 45,
    duration: 35,
    description: "A quick refresh with shaping, tidy cuticles, and polish."
  }
];

const ARTISTS = [
  { name: "Linh", specialty: "Builder gel and editorial finishes" },
  { name: "Amy", specialty: "Natural nail care and clean manicures" },
  { name: "Rosa", specialty: "Restorative spa pedicures" }
];

const AVAILABLE_TIMES = ["10:00 AM", "11:30 AM", "1:00 PM", "2:30 PM", "4:00 PM", "5:30 PM"];

const HERO_STATS = [
  { label: "5-star reviews", value: "1.2k+" },
  { label: "Booking time", value: "< 1 min" },
  { label: "Open late", value: "Until 8 PM" }
];

const HIGHLIGHTS = [
  {
    title: "Structured gel specialists",
    body: "Ideal for clients who want longevity without bulky enhancement."
  },
  {
    title: "Quiet, appointment-led studio",
    body: "Fewer chairs, more attention, and easy online scheduling."
  },
  {
    title: "Design-forward finishes",
    body: "Soft aura fades, chrome accents, and modern neutrals done cleanly."
  }
];

const EXPERIENCE_CARDS = [
  {
    title: "Prep-first technique",
    body: "Every set starts with precise prep so polish lasts and edges stay crisp."
  },
  {
    title: "Flexible add-ons",
    body: "Layer in art, overlays, or a pedicure refresh while booking online."
  },
  {
    title: "Fast confirmations",
    body: "Requests are saved instantly and followed up through your chosen contact method."
  }
];

function defaultDate() {
  return "2026-05-20";
}

export function createInitialState() {
  return {
    services: SERVICES,
    artists: ARTISTS,
    availableTimes: AVAILABLE_TIMES,
    activeFilter: "All",
    selectedServiceIds: ["gel-mani"],
    booking: {
      name: "",
      phone: "",
      date: defaultDate(),
      time: AVAILABLE_TIMES[1],
      artist: ARTISTS[0].name,
      contactMethod: CONTACT_METHODS[0],
      notes: ""
    },
    lastSubmittedBooking: null
  };
}

export function setFilter(state, filter) {
  return {
    ...state,
    activeFilter: FILTERS.includes(filter) ? filter : "All"
  };
}

export function getServiceOptions(state) {
  if (state.activeFilter === "All") {
    return state.services;
  }

  return state.services.filter((service) => service.category === state.activeFilter);
}

export function toggleServiceSelection(state, serviceId) {
  const isSelected = state.selectedServiceIds.includes(serviceId);

  return {
    ...state,
    selectedServiceIds: isSelected
      ? state.selectedServiceIds.filter((id) => id !== serviceId)
      : [...state.selectedServiceIds, serviceId]
  };
}

export function getSelectedServices(state) {
  return state.services.filter((service) => state.selectedServiceIds.includes(service.id));
}

export function getBookingSummary(state) {
  const selectedServices = getSelectedServices(state);
  const totalPrice = selectedServices.reduce((sum, service) => sum + service.price, 0);
  const totalDuration = selectedServices.reduce((sum, service) => sum + service.duration, 0);

  if (selectedServices.length === 0) {
    return {
      title: "Select services to begin",
      serviceCountLabel: "0 selected",
      durationLabel: "0 min",
      priceLabel: "$0"
    };
  }

  return {
    title: selectedServices.map((service) => service.name).join(" + "),
    serviceCountLabel: `${selectedServices.length} selected`,
    durationLabel: `${totalDuration} min`,
    priceLabel: formatCurrency(totalPrice)
  };
}

export function sanitizeBookingInput(booking) {
  return {
    name: booking.name.trim(),
    phone: booking.phone.trim(),
    date: booking.date,
    time: booking.time,
    artist: booking.artist,
    contactMethod: CONTACT_METHODS.includes(booking.contactMethod)
      ? booking.contactMethod
      : CONTACT_METHODS[0],
    notes: booking.notes.trim()
  };
}

export function createSubmissionFromState(state) {
  const selectedServices = getSelectedServices(state);
  const summary = getBookingSummary(state);

  return {
    ...sanitizeBookingInput(state.booking),
    services: selectedServices.map((service) => service.name),
    estimatedPrice: summary.priceLabel,
    estimatedDuration: summary.durationLabel
  };
}

export function getHeroStats() {
  return HERO_STATS;
}

export function getHighlightCards() {
  return HIGHLIGHTS;
}

export function getExperienceCards() {
  return EXPERIENCE_CARDS;
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(value);
}
