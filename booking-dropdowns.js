document.querySelectorAll(".booking-form select").forEach((select) => {
  const label = select.labels[0].firstChild.textContent.trim();
  const wrapper = document.createElement("div");
  wrapper.className = "car-combobox";
  select.before(wrapper);

  const button = document.createElement("button");
  button.type = "button";
  button.className = "booking-dropdown-button";
  button.setAttribute("role", "combobox");
  button.setAttribute("aria-expanded", "false");

  const menu = document.createElement("ul");
  menu.id = select.id + "-menu";
  menu.className = "car-menu";
  menu.setAttribute("role", "listbox");
  menu.setAttribute("aria-label", label);
  menu.hidden = true;
  button.setAttribute("aria-controls", menu.id);
  wrapper.append(button, menu);
  select.dropdownButton = button;
  select.hidden = true;

  let active = -1;

  function sync() {
    const value = select.selectedOptions[0]?.textContent ?? "Выберите вариант";
    button.textContent = value;
    button.disabled = select.disabled;
    button.setAttribute("aria-label", label + ", " + value);
    for (const attribute of ["aria-invalid", "aria-describedby"]) {
      if (select.hasAttribute(attribute)) button.setAttribute(attribute, select.getAttribute(attribute));
      else button.removeAttribute(attribute);
    }
  }

  function close() {
    menu.hidden = true;
    button.setAttribute("aria-expanded", "false");
    button.removeAttribute("aria-activedescendant");
    active = -1;
  }

  function move(index) {
    const options = [...menu.children];
    if (!options.length) return;
    active = Math.max(0, Math.min(index, options.length - 1));
    options.forEach((option, i) => option.classList.toggle("is-highlighted", i === active));
    const option = options[active];
    button.setAttribute("aria-activedescendant", option.id);
    option.scrollIntoView({ block: "nearest" });
  }

  function open() {
    const options = [...select.options].filter((option) => option.value && !option.disabled);
    if (!options.length) return;
    menu.replaceChildren(...options.map((option) => {
      const item = document.createElement("li");
      item.id = menu.id + "-" + option.index;
      item.dataset.index = option.index;
      item.textContent = option.textContent;
      item.setAttribute("role", "option");
      item.setAttribute("aria-selected", String(option.selected));
      return item;
    }));
    menu.hidden = false;
    button.setAttribute("aria-expanded", "true");
    move(Math.max(0, options.findIndex((option) => option.selected)));
  }

  function choose(item) {
    if (!item) return;
    select.selectedIndex = Number(item.dataset.index);
    select.dispatchEvent(new Event("input", { bubbles: true }));
    select.dispatchEvent(new Event("change", { bubbles: true }));
    close();
    button.focus({ preventScroll: true });
  }

  button.addEventListener("click", () => { if (menu.hidden) open(); else close(); });
  button.addEventListener("keydown", (event) => {
    if (event.key === "Tab") close();
    if (event.key === "Escape" && !menu.hidden) {
      event.preventDefault();
      close();
    }
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      if (menu.hidden) open();
      else if (event.key === "Home") move(0);
      else if (event.key === "End") move(menu.children.length - 1);
      else move(active + (event.key === "ArrowDown" ? 1 : -1));
    }
    if (["Enter", " "].includes(event.key) && !menu.hidden) {
      event.preventDefault();
      choose(menu.children[active]);
    }
  });

  menu.addEventListener("click", (event) => {
    event.preventDefault();
    choose(event.target.closest('[role="option"]'));
  });
  for (const eventName of ["pointerdown", "focusin"]) {
    document.addEventListener(eventName, (event) => {
      if (!wrapper.contains(event.target)) close();
    });
  }

  select.addEventListener("change", sync);
  new MutationObserver((records) => {
    if (records.some((record) => record.type === "childList" || record.attributeName === "disabled")) close();
    sync();
  }).observe(select, { childList: true, attributes: true });
  sync();
});
