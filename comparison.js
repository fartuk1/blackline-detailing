document.querySelectorAll(".comparison-frame").forEach((frame) => {
  const slider = frame.querySelector('input[type="range"]');

  const updateComparison = () => {
    frame.style.setProperty("--position", slider.value + "%");
    slider.setAttribute("aria-valuetext", slider.value + "% изображения до обработки");
  };

  slider.addEventListener("input", updateComparison);
  updateComparison();
  slider.disabled = false;
});

const serviceDetails = document.getElementById("service-details");
const desktopHome = serviceDetails.parentElement;
const comparisonMobile = matchMedia("(max-width: 36rem)");
let activeButton;
let panelOwner;

function placeComparison() {
  const home = comparisonMobile.matches && panelOwner ? panelOwner.closest("li") : desktopHome;
  if (serviceDetails.parentElement !== home) home.append(serviceDetails);
}

comparisonMobile.addEventListener("change", placeComparison);

document.querySelectorAll("button.service-toggle").forEach((button) => {
  const comparison = document.getElementById(button.dataset.service);

  button.addEventListener("click", () => {
    const wasActive = activeButton === button;

    if (activeButton) {
      activeButton.setAttribute("aria-expanded", "false");
      activeButton.textContent = "Подробнее";
    }

    if (wasActive) {
      activeButton = undefined;
      serviceDetails.inert = true;
      serviceDetails.classList.remove("is-open");
      return;
    }

    for (const panel of serviceDetails.querySelectorAll("[id]")) {
      panel.hidden = panel !== comparison;
    }

    panelOwner = button;
    placeComparison();
    activeButton = button;
    button.setAttribute("aria-expanded", "true");
    button.textContent = "Свернуть";
    serviceDetails.inert = false;
    serviceDetails.classList.add("is-open");
  });

  button.disabled = false;
});
