const menuToggle = document.querySelector(".menu-toggle");
const siteMenu = document.getElementById("site-menu");
const mobileMenu = matchMedia("(max-width: 50rem)");

function setMenuOpen(open) {
  siteMenu.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
}

function updateMenuLayout() {
  menuToggle.hidden = !mobileMenu.matches;
  setMenuOpen(false);
}

menuToggle.closest(".site-header").classList.add("has-mobile-menu");
menuToggle.addEventListener("click", () => setMenuOpen(menuToggle.getAttribute("aria-expanded") === "false"));
siteMenu.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenuOpen(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    menuToggle.focus();
  }
});
mobileMenu.addEventListener("change", updateMenuLayout);
updateMenuLayout();

const stickyHeader = menuToggle.closest(".site-header");
function updateAnchorOffset() {
  document.documentElement.style.setProperty("--header-height", stickyHeader.offsetHeight + "px");
}

updateAnchorOffset();
new ResizeObserver(updateAnchorOffset).observe(stickyHeader);
