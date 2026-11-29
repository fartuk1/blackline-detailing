(() => {
  const byId = (id) => document.getElementById(id);
  const catalog = byId("car-catalog");
  const manual = byId("car-manual");
  const manualFields = byId("car-manual-fields");
  const manualValue = byId("car-manual-value");
  const status = byId("car-catalog-status");
  const file = byId("car-file");
  const make = byId("car-make");
  const model = byId("car-model");
  const year = byId("car-year");
  const body = byId("car-body");
  const currentYear = new Date().getFullYear();
  const aliases = {
    BMW: ["БМВ", "Бэ Эм Вэ"],
    "Mercedes-Benz": ["Мерседес", "Мерседес-Бенц", "Mercedes"],
    Volkswagen: ["Фольксваген", "Фольцваген", "VW"],
    Toyota: ["Тойота"], Porsche: ["Порше", "Порш"], Audi: ["Ауди"],
    Hyundai: ["Хёндэ", "Хендай", "Хундай"], Kia: ["Киа"], Nissan: ["Ниссан"],
    Renault: ["Рено"], Peugeot: ["Пежо"], "Citroën": ["Ситроен"],
    Chevrolet: ["Шевроле"], Ford: ["Форд"], Volvo: ["Вольво"],
    Skoda: ["Шкода"], Lada: ["Лада", "ВАЗ"], Chery: ["Чери"], Geely: ["Джили"],
    Mazda: ["Мазда"], Mitsubishi: ["Мицубиси"], Lexus: ["Лексус"],
    Honda: ["Хонда"], Subaru: ["Субару"], Tesla: ["Тесла"], Haval: ["Хавал"],
  };
  const cyrillic = "абвгдежзийклмнопрстуфхцчшщыэюя";
  const latin = "a b v g d e zh z i i k l m n o p r s t u f h ts ch sh sch y e yu ya".split(" ");
  const normalize = (value) => value.toLowerCase().normalize("NFD")
    .replace(/\p{M}/gu, "").replace(/[^\p{L}\p{N}]/gu, "");
  const transliterate = (value) => [...normalize(value)]
    .map((letter) => latin[cyrillic.indexOf(letter)] ?? letter).join("");
  let makes = [];
  let selectedMake;
  let selectedModel;

  function searchNames(item, isMake) {
    return [item.name, ...(isMake ? aliases[item.name] ?? [] : [])];
  }

  function setupMenu(input, getItems, isMake) {
    const list = byId(input.getAttribute("aria-controls"));
    let matches = [];
    let active = -1;

    function close() {
      list.hidden = true;
      input.setAttribute("aria-expanded", "false");
      input.removeAttribute("aria-activedescendant");
      active = -1;
    }

    function choose(index) {
      const match = matches[index];
      if (!match) return;
      input.value = match.item.name;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      close();
    }

    function highlight(option, label, query) {
      const start = label.toLocaleLowerCase().indexOf(query.toLocaleLowerCase());
      if (!query || start < 0) {
        option.append(label);
        return;
      }

      const mark = document.createElement("mark");
      mark.textContent = label.slice(start, start + query.length);
      option.append(label.slice(0, start), mark, label.slice(start + query.length));
    }

    function open() {
      if (input.disabled) return;
      const raw = input.value.trim();
      const query = normalize(raw);
      matches = getItems().flatMap((item) => {
        const names = searchNames(item, isMake);
        const name = names.find((label) => normalize(label).includes(query));
        if (name !== undefined) return [{ item, label: name }];
        if (names.some((label) => transliterate(label).includes(transliterate(query)))) {
          return [{ item, label: raw }];
        }
        return [];
      });

      const options = matches.map(({ item, label }, index) => {
        const option = document.createElement("li");
        option.id = list.id + "-" + index;
        option.setAttribute("role", "option");
        option.setAttribute("aria-selected", "false");
        highlight(option, label, raw);
        if (label !== item.name) option.append(" — " + item.name);
        return option;
      });

      if (!options.length) {
        const empty = document.createElement("li");
        empty.setAttribute("role", "presentation");
        empty.textContent = "Совпадений нет";
        options.push(empty);
      }

      list.replaceChildren(...options);
      list.scrollTop = 0;
      active = -1;
      input.removeAttribute("aria-activedescendant");
      list.hidden = false;
      input.setAttribute("aria-expanded", "true");
    }

    input.addEventListener("focus", open);
    input.addEventListener("click", () => { if (list.hidden) open(); });
    input.addEventListener("input", open);
    document.addEventListener("focusin", (event) => {
      if (event.target !== input && !list.contains(event.target)) close();
    });
    list.addEventListener("mousedown", (event) => {
      event.preventDefault();
    });
    list.addEventListener("click", (event) => {
      const option = event.target.closest('[role="option"]');
      if (!option) return;
      event.preventDefault();
      choose(Array.from(list.children).indexOf(option));
    });
    document.addEventListener("pointerdown", (event) => {
      if (event.target !== input && !list.contains(event.target)) close();
    });

    input.addEventListener("keydown", (event) => {
      if (event.key === "Tab") close();
      if (event.key === "Escape" && !list.hidden) {
        event.preventDefault();
        close();
      } else if (event.key === "Enter" && !list.hidden && active >= 0) {
        event.preventDefault();
        choose(active);
      } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (list.hidden) open();
        if (!matches.length) return;
        if (active >= 0) list.children[active].setAttribute("aria-selected", "false");
        const direction = event.key === "ArrowDown" ? 1 : -1;
        active = active < 0 && direction < 0 ? matches.length - 1 :
          (active + direction + matches.length) % matches.length;
        const option = list.children[active];
        option.setAttribute("aria-selected", "true");
        input.setAttribute("aria-activedescendant", option.id);
        option.scrollIntoView({ block: "nearest" });
      }
    });

    return close;
  }

  const closeMakeMenu = setupMenu(make, () => makes, true);
  const closeModelMenu = setupMenu(model, () => selectedMake?.models ?? [], false);

  function resolve(input, items, isMake) {
    const value = input.value.split(" — ").at(-1);
    return items.find((item) => searchNames(item, isMake)
      .some((name) => normalize(name) === normalize(value)));
  }

  function setOptions(select, placeholder, values) {
    select.replaceChildren(new Option(placeholder, ""), ...values.map((value) => new Option(value, value)));
  }

  function updateBody() {
    const matching = (selectedModel?.generations ?? []).filter((generation) =>
      generation.yearStart && Number(year.value) >= generation.yearStart &&
      Number(year.value) <= (generation.yearEnd ?? currentYear));
    const labels = {
      stationwagen: "Универсал", sedan: "Седан", coupe: "Купе", hatchback: "Хэтчбек",
      cabriolet: "Кабриолет", MPV: "Минивэн", "pick-up truck": "Пикап",
    };
    const types = [...new Set(matching.map((generation) => generation.bodyType?.trim())
      .filter((type) => type && !/^(Niet geregistreerd|niet nader aangeduid)$/i.test(type))
      .map((type) => labels[type] ?? type))].sort((a, b) => a.localeCompare(b, "ru"));
    const fallback = ["Седан", "Хэтчбек", "Универсал", "Купе", "Кабриолет", "Лифтбек", "Кроссовер", "Внедорожник", "Минивэн", "Пикап", "Фургон"];
    setOptions(body, "Выберите кузов", [...(types.length ? types : fallback), "Не знаю"]);
    body.disabled = manual.checked || !selectedModel;
  }

  function updateYears() {
    const years = new Set();
    for (const entry of [selectedModel, ...(selectedModel?.generations ?? [])]) {
      if (!entry?.yearStart) continue;
      for (let value = entry.yearStart; value <= (entry.yearEnd ?? currentYear); value++) years.add(value);
    }
    const availableYears = years.size ? [...years].sort((a, b) => b - a) :
      Array.from({ length: currentYear - 1885 }, (_, index) => currentYear - index);
    setOptions(year, selectedModel ? "Выберите год" : "Сначала выберите модель", selectedModel ? [...availableYears, "Не знаю"] : []);
    year.disabled = manual.checked || !selectedModel;

    updateBody();
  }

  function notifyChange() {
    catalog.dispatchEvent(new Event("car-selection-change", { bubbles: true }));
  }

  function updateMode() {
    closeMakeMenu();
    closeModelMenu();
    catalog.hidden = manual.checked;
    manualFields.hidden = !manual.checked;
    manualValue.disabled = !manual.checked;
    make.disabled = manual.checked;
    model.disabled = manual.checked || !selectedMake;
    year.disabled = manual.checked || !selectedModel;
    body.disabled = manual.checked || !selectedModel;
    notifyChange();
  }

  make.addEventListener("input", () => {

    const next = resolve(make, makes, true);
    make.dataset.catalogError = make.value && !next ? "Выберите марку из списка или включите ручной ввод." : "";
    if (next === selectedMake) return;
    closeModelMenu();
    selectedMake = next;
    selectedModel = undefined;
    model.value = "";
    model.dataset.catalogError = "";
    model.disabled = !next;

    updateYears();
    notifyChange();
  });

  model.addEventListener("input", () => {
    const models = selectedMake?.models ?? [];

    const next = resolve(model, models, false);
    model.dataset.catalogError = model.value && !next ? "Выберите модель из списка или включите ручной ввод." : "";
    if (next === selectedModel) return;
    selectedModel = next;
    updateYears();
    notifyChange();
  });

  year.addEventListener("change", () => {
    updateBody();
    notifyChange();
  });
  manual.addEventListener("change", updateMode);

  function load(data) {
    if (!Array.isArray(data.makes) || !data.makes.length ||
        !data.makes.every((item) => typeof item.name === "string" && Array.isArray(item.models))) {
      throw new Error("Invalid car catalog");
    }
    makes = data.makes;
    status.textContent = "";
    file.closest("label").hidden = true;
    manual.checked = false;
    manual.disabled = false;

    updateYears();
    updateMode();
  }

  function unavailable(message) {
    status.textContent = message;
    file.closest("label").hidden = false;
    manual.checked = true;
    manual.disabled = true;
    updateMode();
  }

  file.addEventListener("change", async () => {
    if (!file.files.length) return;
    try {
      load(JSON.parse(await file.files[0].text()));
    } catch {
      unavailable("Не удалось открыть каталог. Выберите файл cars.json из папки сайта или заполните данные вручную.");
    }
  });

  if (location.protocol === "file:") {
    unavailable("Откройте файл cars.json из папки сайта, чтобы включить каталог.");
  } else {
    manual.disabled = true;
    fetch("cars.json").then((response) => {
      if (!response.ok) throw new Error("Catalog unavailable");
      return response.json();
    }).then(load).catch(() => unavailable("Каталог недоступен. Выберите файл cars.json или заполните данные вручную."));
  }
})();
