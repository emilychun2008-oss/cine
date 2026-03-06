const movies = [
  {
    id: "m1",
    name: "Dune: Parte Dos",
    kind: "Pelicula",
    rating: "B",
    durationMin: 166,
    time: "14:30",
    priceGTQ: 62,
    poster: "https://image.tmdb.org/t/p/w500/8b8R8l88Qje9dn9OE8PY05Nxl1X.jpg",
    fallbackPoster: "https://source.unsplash.com/600x900/?dune,desert,movie"
  },
  {
    id: "m2",
    name: "IntensaMente 2",
    kind: "Pelicula",
    rating: "A",
    durationMin: 96,
    time: "17:00",
    priceGTQ: 48,
    poster: "https://image.tmdb.org/t/p/w500/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg",
    fallbackPoster: "https://upload.wikimedia.org/wikipedia/en/f/f7/Inside_Out_2_poster.jpg"
  },
  {
    id: "m3",
    name: "Deadpool & Wolverine",
    kind: "Pelicula",
    rating: "C",
    durationMin: 128,
    time: "19:20",
    priceGTQ: 55,
    poster: "https://image.tmdb.org/t/p/w500/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg",
    fallbackPoster: "https://upload.wikimedia.org/wikipedia/en/5/5a/Deadpool_%26_Wolverine_poster.jpg"
  },
  {
    id: "m4",
    name: "The Batman",
    kind: "Pelicula",
    rating: "B15",
    durationMin: 176,
    time: "20:15",
    priceGTQ: 58,
    poster: "https://image.tmdb.org/t/p/w500/74xTEgt7R36Fpooo50r9T25onhq.jpg",
    fallbackPoster: "https://source.unsplash.com/600x900/?batman,dark,hero"
  },
  {
    id: "s1",
    name: "Stranger Things",
    kind: "Serie",
    rating: "B15",
    durationMin: 60,
    time: "18:10",
    priceGTQ: 46,
    poster: "https://image.tmdb.org/t/p/w500/49WJfeN0moxb9IPfGn8AIqMGskD.jpg",
    fallbackPoster: "https://source.unsplash.com/600x900/?stranger-things,neon,series"
  },
  {
    id: "s2",
    name: "The Last of Us",
    kind: "Serie",
    rating: "C",
    durationMin: 58,
    time: "21:10",
    priceGTQ: 44,
    poster: "https://image.tmdb.org/t/p/w500/uKvVjHNqB5VmOrdxqAt2F7J78ED.jpg",
    fallbackPoster: "https://source.unsplash.com/600x900/?post-apocalyptic,series,city"
  },
  {
    id: "m5",
    name: "Spider-Man: Across the Spider-Verse",
    kind: "Pelicula",
    rating: "B",
    durationMin: 140,
    time: "16:00",
    priceGTQ: 50,
    poster: "https://image.tmdb.org/t/p/w500/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg",
    fallbackPoster: "https://upload.wikimedia.org/wikipedia/en/f/fb/Spider-Man_Across_the_Spider-Verse_poster.jpg"
  },
  {
    id: "m6",
    name: "Howl's Moving Castle",
    kind: "Pelicula",
    rating: "A",
    durationMin: 112,
    time: "15:20",
    priceGTQ: 47,
    poster: "https://upload.wikimedia.org/wikipedia/en/a/a0/Howls-moving-castleposter.jpg",
    fallbackPoster: "https://image.tmdb.org/t/p/w500/23hUJh7JdO23SpgUB5oiFDQk2wX.jpg"
  }
];

const USD_RATE = 7.8;
const TOTAL_SEATS = 48;
const OCCUPIED_SEATS = [2, 4, 7, 13, 18, 29, 33, 41];

const el = {
  movieSelect: document.getElementById("movieSelect"),
  movieGrid: document.getElementById("movieGrid"),
  currencySelect: document.getElementById("currencySelect"),
  moviePoster: document.getElementById("moviePoster"),
  movieName: document.getElementById("movieName"),
  movieTime: document.getElementById("movieTime"),
  moviePrice: document.getElementById("moviePrice"),
  seatsGrid: document.getElementById("seatsGrid"),
  ticketCount: document.getElementById("ticketCount"),
  totalPrice: document.getElementById("totalPrice"),
  selectedSeatsList: document.getElementById("selectedSeatsList"),
  occupancyText: document.getElementById("occupancyText"),
  occupancyBar: document.getElementById("occupancyBar"),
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
      (movie) => `<option value="${movie.id}">${movie.name}</option>`
    )
    .join("");
}

function renderMovieGrid() {
  el.movieGrid.innerHTML = movies
    .map((movie) => {
      const active = movie.id === state.selectedMovieId ? "active" : "";
      const fallback = movie.fallbackPoster || "";
      return `
        <button class="movie-card ${active}" type="button" data-movie-id="${movie.id}" aria-label="Seleccionar ${movie.name}">
          <div class="movie-poster-wrap">
            <img src="${movie.poster}" alt="Poster de ${movie.name}" class="movie-card-poster" data-fallback="${fallback}">
            <span class="movie-badge">Estreno</span>
          </div>
          <div class="movie-copy">
            <h3>${movie.name}</h3>
            <p>${movie.rating} | ${movie.durationMin} Minutos</p>
          </div>
        </button>
      `;
    })
    .join("");
}

function renderMovieDetails() {
  const movie = getMovieById(state.selectedMovieId);
  if (!movie) {
    return;
  }

  el.moviePoster.src = movie.poster;
  el.moviePoster.onerror = () => {
    el.moviePoster.onerror = null;
    if (movie.fallbackPoster) {
      el.moviePoster.src = movie.fallbackPoster;
    }
  };
  el.moviePoster.alt = `Poster de ${movie.name}`;
  el.movieName.textContent = movie.name;
  el.movieTime.textContent = `${movie.kind} | ${movie.rating} | ${movie.durationMin} min | Horario: ${movie.time}`;
  el.moviePrice.textContent = `Precio por boleto: ${formatMoney(movie.priceGTQ, state.currency)}`;

  const cards = el.movieGrid.querySelectorAll(".movie-card-poster");
  cards.forEach((img) => {
    if (!(img instanceof HTMLImageElement)) return;
    const fallback = img.dataset.fallback || "";
    img.onerror = () => {
      img.onerror = null;
      if (fallback) {
        img.src = fallback;
      }
    };
  });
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

function renderSelectedSeatsList() {
  const seats = Array.from(state.selectedSeats);
  if (seats.length === 0) {
    el.selectedSeatsList.innerHTML = '<span class="seat-tag empty">Ninguno</span>';
    return;
  }

  el.selectedSeatsList.innerHTML = seats
    .map((seat, index) => `<span class="seat-tag" style="animation-delay:${index * 45}ms">Asiento ${seat}</span>`)
    .join("");
}

function renderOccupancy() {
  const selectedCount = state.selectedSeats.size;
  const occupiedNow = OCCUPIED_SEATS.length + selectedCount;
  const percent = Math.min((occupiedNow / TOTAL_SEATS) * 100, 100);

  el.occupancyText.textContent = `${occupiedNow}/${TOTAL_SEATS}`;
  el.occupancyBar.style.width = `${percent.toFixed(1)}%`;
}

function renderSummary() {
  const movie = getMovieById(state.selectedMovieId);
  const tickets = state.selectedSeats.size;
  const total = movie ? movie.priceGTQ * tickets : 0;
  el.ticketCount.textContent = String(tickets);
  el.totalPrice.textContent = formatMoney(total, state.currency);
  renderSelectedSeatsList();
  renderOccupancy();
}

function renderAll() {
  el.movieSelect.value = state.selectedMovieId;
  el.currencySelect.value = state.currency;
  renderMovieGrid();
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
  if (cardNum.length !== 16) return "El numero de tarjeta debe tener 16 digitos.";
  if (!validExpiry) return "La fecha de vencimiento debe estar en formato MM/AA.";
  if (cvv.length < 3 || cvv.length > 4) return "CVV invalido.";
  if (state.selectedSeats.size === 0) return "Seleccione al menos un asiento.";
  return "";
}

function getReservationRows() {
  const movie = getMovieById(state.selectedMovieId);
  const seats = Array.from(state.selectedSeats).sort((a, b) => a - b);
  const unitGTQ = movie ? movie.priceGTQ : 0;
  const totalGTQ = unitGTQ * seats.length;
  return {
    movieKind: movie ? movie.kind : "-",
    movieRating: movie ? movie.rating : "-",
    movieName: movie ? movie.name : "-",
    movieTime: movie ? movie.time : "-",
    seats,
    totalGTQ,
    unitGTQ,
    totalFormatted: formatMoney(totalGTQ, state.currency),
    currency: state.currency
  };
}

function buildPdfTicket() {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    el.paymentStatus.textContent = "No se pudo cargar la libreria de PDF.";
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
  const info = getReservationRows();
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}`;

  info.seats.forEach((seat, index) => {
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const invoiceId = `CN-${stamp}-${String(index + 1).padStart(3, "0")}`;
    const ticketGTQ = info.unitGTQ;
    const ticketCurrency = formatMoney(ticketGTQ, info.currency);

    doc.setFillColor(23, 52, 117);
    doc.rect(0, 0, 210, 34, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("CINE NOVA", 14, 15);
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text("Factura de Boleto", 14, 24);

    doc.setTextColor(20, 25, 35);
    doc.setDrawColor(210, 220, 238);
    doc.roundedRect(14, 42, 182, 85, 3, 3);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Detalle del Boleto", 20, 52);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.text(`Factura No: ${invoiceId}`, 20, 62);
    doc.text(`Titulo: ${info.movieName}`, 20, 71);
    doc.text(`Tipo: ${info.movieKind}`, 20, 80);
    doc.text(`Clasificacion: ${info.movieRating}`, 20, 89);
    doc.text(`Horario: ${info.movieTime}`, 20, 98);
    doc.text(`Asiento: ${seat}`, 20, 107);
    doc.text(`Valor del boleto (${info.currency}): ${ticketCurrency}`, 20, 116);
    doc.text(`Valor del boleto (GTQ): Q ${ticketGTQ.toFixed(2)}`, 20, 125);

    doc.setFillColor(245, 248, 255);
    doc.roundedRect(14, 136, 182, 35, 3, 3, "F");
    doc.setFont("helvetica", "bold");
    doc.text("Resumen de Compra", 20, 146);
    doc.setFont("helvetica", "normal");
    doc.text(`Boletos totales: ${info.seats.length}`, 20, 155);
    doc.text(`Total pagado (${info.currency}): ${info.totalFormatted}`, 20, 164);
    doc.text(`Total pagado (GTQ): Q ${info.totalGTQ.toFixed(2)}`, 112, 164);

    doc.setTextColor(86, 98, 120);
    doc.setFontSize(9);
    doc.text("Gracias por su compra. Presente este boleto en taquilla.", 14, 286);
    doc.text(`Emitido: ${now.toLocaleDateString()} ${now.toLocaleTimeString()}`, 14, 292);

    doc.save(`factura-boleto-${seat}.pdf`);
  });

  el.paymentStatus.textContent = `Facturas generadas: ${info.seats.length} archivo(s).`;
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

  el.movieGrid.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const card = target.closest(".movie-card");
    if (!card) return;

    const movieId = card.getAttribute("data-movie-id");
    if (!movieId) return;

    state.selectedMovieId = movieId;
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
  const dark = theme ? theme === "dark" : true;

  if (dark) {
    document.body.classList.add("dark");
    el.themeToggle.textContent = "Modo Claro";
    localStorage.setItem("cineTheme", "dark");
  } else {
    el.themeToggle.textContent = "Modo Oscuro";
  }
}

function init() {
  renderMovieOptions();
  initTheme();
  setupEvents();
  renderAll();
}

init();
