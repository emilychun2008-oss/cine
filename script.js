const movies = [
  {
    id: "m1",
    name: "Duna: Parte Dos",
    time: "14:30",
    priceGTQ: 55,
    poster: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=400&q=80"
  },
  {
    id: "m2",
    name: "IntensaMente 2",
    time: "17:00",
    priceGTQ: 45,
    poster: "https://images.unsplash.com/photo-1585951237318-9ea5e175b891?auto=format&fit=crop&w=400&q=80"
  },
  {
    id: "m3",
    name: "Deadpool & Wolverine",
    time: "20:15",
    priceGTQ: 65,
    poster: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=400&q=80"
  }
];

const USD_RATE = 7.8;
const TOTAL_SEATS = 48;
const OCCUPIED_SEATS = [2, 4, 7, 13, 18, 29, 33, 41];

const el = {
  movieSelect: document.getElementById("movieSelect"),
  currencySelect: document.getElementById("currencySelect"),
  moviePoster: document.getElementById("moviePoster"),
  movieName: document.getElementById("movieName"),
  movieTime: document.getElementById("movieTime"),
  moviePrice: document.getElementById("moviePrice"),
  seatsGrid: document.getElementById("seatsGrid"),
  ticketCount: document.getElementById("ticketCount"),
  totalPrice: document.getElementById("totalPrice"),
  paymentForm: document.getElementById("paymentForm"),
  paymentStatus: document.getElementById("paymentStatus"),
  cancelBtn: document.getElementById("cancelBtn"),
  pdfBtn: document.getElementById("pdfBtn"),
  themeToggle: document.getElementById("themeToggle")
};

const state = {
  selectedMovieId: movies[0].id,
  currency: "GTQ",
  selectedSeats: new Set(),
  paid: false
};

function formatMoney(valueGTQ, currency) {
  if (currency === "USD") {
    return `$ ${(valueGTQ / USD_RATE).toFixed(2)}`;
  }
  return `Q ${valueGTQ.toFixed(2)}`;
}

function getMovieById(id) {
  return movies.find((movie) => movie.id === id);
}

function renderMovieOptions() {
  el.movieSelect.innerHTML = movies
    .map(
      (movie) =>
        `<option value="${movie.id}">${movie.name} | ${movie.time} | Q ${movie.priceGTQ.toFixed(2)}</option>`
    )
    .join("");
}

function renderMovieDetails() {
  const movie = getMovieById(state.selectedMovieId);
  if (!movie) {
    return;
  }

  el.moviePoster.src = movie.poster;
  el.moviePoster.alt = `Poster de ${movie.name}`;
  el.movieName.textContent = movie.name;
  el.movieTime.textContent = `Horario: ${movie.time}`;
  el.moviePrice.textContent = `Precio por boleto: ${formatMoney(movie.priceGTQ, state.currency)}`;
}

function renderSeats() {
  const html = [];
  for (let i = 1; i <= TOTAL_SEATS; i += 1) {
    const isOccupied = OCCUPIED_SEATS.includes(i);
    const isSelected = state.selectedSeats.has(i);
    const cls = ["seat"];
    if (isOccupied) cls.push("occupied");
    if (isSelected) cls.push("selected");
    html.push(
      `<button class="${cls.join(" ")}" data-seat="${i}" type="button" aria-label="Asiento ${i}"></button>`
    );
  }
  el.seatsGrid.innerHTML = html.join("");
}

function renderSummary() {
  const movie = getMovieById(state.selectedMovieId);
  const tickets = state.selectedSeats.size;
  const total = movie ? movie.priceGTQ * tickets : 0;
  el.ticketCount.textContent = String(tickets);
  el.totalPrice.textContent = formatMoney(total, state.currency);
}

function renderAll() {
  el.movieSelect.value = state.selectedMovieId;
  el.currencySelect.value = state.currency;
  renderMovieDetails();
  renderSeats();
  renderSummary();
}

function sanitizeCardNumber(value) {
  return value.replace(/\D/g, "").slice(0, 16);
}

function sanitizeExpiry(value) {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length < 3) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function validatePayment(data) {
  const cardNum = sanitizeCardNumber(data.cardNumber);
  const cvv = data.cvv.replace(/\D/g, "");
  const exp = data.expiry;
  const validExpiry = /^(0[1-9]|1[0-2])\/\d{2}$/.test(exp);

  if (!data.cardName.trim()) return "Ingrese el nombre de la tarjeta.";
  if (cardNum.length !== 16) return "El número de tarjeta debe tener 16 dígitos.";
  if (!validExpiry) return "La fecha de vencimiento debe estar en formato MM/AA.";
  if (cvv.length < 3 || cvv.length > 4) return "CVV inválido.";
  if (state.selectedSeats.size === 0) return "Seleccione al menos un asiento.";
  return "";
}

function getReservationRows() {
  const movie = getMovieById(state.selectedMovieId);
  const seats = Array.from(state.selectedSeats).sort((a, b) => a - b);
  const unitGTQ = movie ? movie.priceGTQ : 0;
  const totalGTQ = unitGTQ * seats.length;
  return {
    movieName: movie ? movie.name : "-",
    movieTime: movie ? movie.time : "-",
    seats: seats.join(", ") || "-",
    totalGTQ,
    totalFormatted: formatMoney(totalGTQ, state.currency),
    currency: state.currency
  };
}

function buildPdfTicket() {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    el.paymentStatus.textContent = "No se pudo cargar la librería de PDF.";
    return;
  }
  if (state.selectedSeats.size === 0) {
    el.paymentStatus.textContent = "No hay reserva para exportar.";
    return;
  }
  if (!state.paid) {
    el.paymentStatus.textContent = "Debe completar el pago antes de generar el boleto.";
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  const info = getReservationRows();
  doc.setFontSize(16);
  doc.text("Boleto de Cine", 20, 20);
  doc.setFontSize(12);
  doc.text(`Pelicula: ${info.movieName}`, 20, 35);
  doc.text(`Horario: ${info.movieTime}`, 20, 45);
  doc.text(`Asientos: ${info.seats}`, 20, 55);
  doc.text(`Total (${info.currency}): ${info.totalFormatted}`, 20, 65);
  doc.text(`Total (GTQ): Q ${info.totalGTQ.toFixed(2)}`, 20, 75);
  doc.save("boleto-cine.pdf");
  el.paymentStatus.textContent = "PDF generado correctamente.";
}

function cancelReservation() {
  state.selectedSeats.clear();
  state.paid = false;
  el.paymentForm.reset();
  el.paymentStatus.textContent = "Reserva cancelada.";
  renderAll();
}

function setupEvents() {
  el.movieSelect.addEventListener("change", (event) => {
    state.selectedMovieId = event.target.value;
    state.paid = false;
    el.paymentStatus.textContent = "";
    renderAll();
  });

  el.currencySelect.addEventListener("change", (event) => {
    state.currency = event.target.value;
    renderMovieDetails();
    renderSummary();
  });

  el.seatsGrid.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const seatValue = target.getAttribute("data-seat");
    if (!seatValue) return;
    const seatId = Number(seatValue);
    if (OCCUPIED_SEATS.includes(seatId)) return;

    if (state.selectedSeats.has(seatId)) {
      state.selectedSeats.delete(seatId);
    } else {
      state.selectedSeats.add(seatId);
    }
    state.paid = false;
    renderSeats();
    renderSummary();
  });

  el.paymentForm.addEventListener("input", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    if (target.id === "cardNumber") {
      const digits = sanitizeCardNumber(target.value);
      target.value = digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
    } else if (target.id === "expiry") {
      target.value = sanitizeExpiry(target.value);
    } else if (target.id === "cvv") {
      target.value = target.value.replace(/\D/g, "").slice(0, 4);
    }
  });

  el.paymentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(el.paymentForm);
    const payload = {
      cardName: String(formData.get("cardName") || ""),
      cardNumber: String(formData.get("cardNumber") || ""),
      expiry: String(formData.get("expiry") || ""),
      cvv: String(formData.get("cvv") || "")
    };
    const error = validatePayment(payload);
    if (error) {
      el.paymentStatus.textContent = error;
      return;
    }
    state.paid = true;
    el.paymentStatus.textContent = "Pago aprobado. Reserva confirmada.";
  });

  el.cancelBtn.addEventListener("click", cancelReservation);
  el.pdfBtn.addEventListener("click", buildPdfTicket);

  el.themeToggle.addEventListener("click", () => {
    const dark = document.body.classList.toggle("dark");
    el.themeToggle.textContent = dark ? "Modo Claro" : "Modo Oscuro";
    localStorage.setItem("cineTheme", dark ? "dark" : "light");
  });
}

function initTheme() {
  const theme = localStorage.getItem("cineTheme");
  const dark = theme === "dark";
  if (dark) {
    document.body.classList.add("dark");
    el.themeToggle.textContent = "Modo Claro";
  }
}

function init() {
  renderMovieOptions();
  initTheme();
  setupEvents();
  renderAll();
}

init();
