const bookingForm = document.querySelector(".booking-form");
const bookingService = document.getElementById("booking-service");
const bookingPhone = document.getElementById("booking-phone");
const bookingPrice = document.getElementById("booking-price");
const bookingStatus = bookingForm.querySelector(".booking-status");
const bookingSubmit = bookingForm.querySelector('button[type="submit"]');
const requiredFields = [...bookingForm.querySelectorAll("[required]")];
const rubles = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  maximumFractionDigits: 0,
});

const errors = new Map(requiredFields.map((field, index) => {
  const error = document.createElement("span");
  error.id = "booking-error-" + (index + 1);
  error.className = "booking-error";
  error.setAttribute("aria-live", "polite");
  (field.closest(".car-combobox") ?? field).after(error);
  field.setAttribute("aria-describedby", error.id);
  return [field, error];
}));

function updatePrice() {
  bookingPrice.value = bookingService.value
    ? "от " + rubles.format(Number(bookingService.value))
    : "Выберите услугу";
}

function formatRussianPhone(value) {
  const digits = value.replace(/\D/g, "");
  if (!/^(?:\+7|[78])[\d ()-]*$/.test(value) || digits.length > 11) return value;

  const local = digits.slice(1);
  let formatted = "+7";
  if (local.length) formatted += " (" + local.slice(0, 3);
  if (local.length > 3) formatted += ") " + local.slice(3, 6);
  if (local.length > 6) formatted += "-" + local.slice(6, 8);
  if (local.length > 8) formatted += "-" + local.slice(8, 10);
  return formatted;
}

function fieldError(field) {
  const value = field.value.trim();
  if (field.dataset.catalogError) return field.dataset.catalogError;
  if (!value) return field === bookingService ? "Выберите услугу." : "Заполните это поле.";
  if (field !== bookingPhone) return "";

  const digits = value.replace(/\D/g, "");
  if (!/^(?:\+7|8)[\d ()-]*$/.test(value) || digits.length !== 11) {
    return "Введите 11 цифр, начиная с +7 или 8.";
  }

  const local = digits.slice(1);
  if (/^(\d)\1{9}$|^(\d{2})\2{4}$/.test(local) || ["0123456789", "1234567890", "9876543210"].includes(local)) {
    return "Введите действующий номер телефона вместо заглушки.";
  }
  return "";
}

function showError(field) {
  const message = fieldError(field);
  errors.get(field).textContent = message;
  field.setAttribute("aria-invalid", String(Boolean(message)));
  return Boolean(message);
}

bookingService.addEventListener("change", updatePrice);

bookingForm.addEventListener("input", (event) => {
  const field = event.target;
  if (field === bookingPhone) {
    const value = field.value;
    const digitOffset = value.slice(0, field.selectionStart).replace(/\D/g, "").length;
    const atEnd = field.selectionStart === value.length;
    const formatted = formatRussianPhone(value);
    if (formatted !== value) {
      field.value = formatted;
      if (!atEnd) {
        let position = 0;
        let digits = 0;
        while (position < formatted.length && digits < digitOffset) {
          if (/\d/.test(formatted[position++])) digits++;
        }
        field.setSelectionRange(position, position);
      }
    }
  }

  if (errors.has(field) && field.getAttribute("aria-invalid") === "true") showError(field);
  bookingStatus.textContent = "";
});

bookingForm.noValidate = true;
bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  bookingStatus.textContent = "";

  const invalid = requiredFields.filter((field) => !field.disabled && showError(field));
  if (invalid.length) {
    (invalid[0].dropdownButton ?? invalid[0]).focus();
    return;
  }

  bookingStatus.textContent = "Демонстрационная заявка сформирована. Данные остались на этой странице.";
});

document.querySelectorAll("[data-booking-service]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    bookingService.value = link.dataset.bookingService;
    updatePrice();
    showError(bookingService);
    bookingStatus.textContent = "";
    bookingService.dispatchEvent(new Event("change", { bubbles: true }));
    (bookingService.dropdownButton ?? bookingService).focus({ preventScroll: true });
    document.getElementById("booking").scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  });
});

updatePrice();
bookingSubmit.disabled = false;

bookingForm.addEventListener("car-selection-change", () => {
  for (const field of requiredFields) {
    if (field.closest(".car-selector") && (field.disabled || !field.value)) {
      errors.get(field).textContent = "";
      field.removeAttribute("aria-invalid");
    }
  }
  bookingStatus.textContent = "";
});
