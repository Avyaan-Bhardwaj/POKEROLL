const FILTER_CONFIG = [
  {
    key: "generation",
    label: "Generation",
    options: [
      { id: 1, label: "Gen 1" }, { id: 2, label: "Gen 2" }, { id: 3, label: "Gen 3" },
      { id: 4, label: "Gen 4" }, { id: 5, label: "Gen 5" }, { id: 6, label: "Gen 6" },
      { id: 7, label: "Gen 7" }, { id: 8, label: "Gen 8" }, { id: 9, label: "Gen 9" }
    ]
  },
  {
    key: "type",
    label: "Types (Select up to 2)",
    options: [
      "normal", "fire", "water", "electric", "grass", "ice",
      "fighting", "poison", "ground", "flying", "psychic", "bug",
      "rock", "ghost", "dragon", "dark", "steel", "fairy"
    ].map((t) => ({ id: t, label: t.charAt(0).toUpperCase() + t.slice(1) }))
  },
  {
    key: "evolution",
    label: "Evolution Stage",
    options: [
      { id: "stage0", label: "Unevolved" },
      { id: "stage1", label: "Evolved Once" },
      { id: "stage2", label: "Evolved Twice" },
      { id: "nfe", label: "Not Fully Evolved" },
      { id: "fully", label: "Fully Evolved" }
    ]
  },
  {
    key: "regional",
    label: "Regional Variants",
    options: [
      { id: "alola", label: "Alolan" },
      { id: "galar", label: "Galarian" },
      { id: "hisui", label: "Hisuian" },
      { id: "paldea", label: "Paldean" }
    ]
  },
  {
    key: "special",
    label: "Special Categories",
    options: [
      { id: "legendary", label: "Legendary" },
      { id: "mythical", label: "Mythical" },
      { id: "paradox", label: "Paradox" },
      { id: "ultrabeast", label: "Ultra Beast" }
    ]
  },
  {
    key: "formType",
    label: "Form Category",
    options: [
      { id: "normal", label: "Normal (Default)" },
      { id: "alternate", label: "Alternate Form" },
      { id: "cosmetic", label: "Cosmetic Form" }
    ]
  },
  {
    key: "altForm",
    label: "Alternate Transformations",
    options: [
      { id: "mega", label: "Mega Evolution" },
      { id: "gmax", label: "Gigantamax" }
    ]
  }
];

const NATURES_ALPHABETICAL = [
  "Adamant", "Bashful", "Bold", "Brave", "Calm",
  "Careful", "Docile", "Gentle", "Hardy", "Hasty",
  "Impish", "Jolly", "Lax", "Lonely", "Mild",
  "Modest", "Naive", "Naughty", "Quiet", "Quirky",
  "Rash", "Relaxed", "Sassy", "Serious", "Timid"
];

const STARTER_IDS = new Set([
  1, 4, 7, 25, 133, 152, 155, 158, 252, 255, 258,
  387, 390, 393, 495, 498, 501, 650, 653, 656,
  722, 725, 728, 810, 813, 816, 906, 909, 912
]);

const LEGENDARY_IDS = new Set([
  144, 145, 146, 150, 243, 244, 245, 249, 250, 377, 378, 379, 380, 381, 382, 383, 384,
  480, 481, 482, 483, 484, 485, 486, 487, 488, 638, 639, 640, 641, 642, 643, 644, 645, 646,
  716, 717, 718, 772, 773, 785, 786, 787, 788, 789, 790, 791, 792, 800, 888, 889, 890,
  891, 892, 894, 895, 896, 897, 898, 905, 1001, 1002, 1003, 1004, 1007, 1008, 1014, 1015,
  1016, 1017, 1024
]);

const MYTHICAL_IDS = new Set([
  151, 251, 385, 386, 489, 490, 491, 492, 493, 494, 647, 648, 649, 719, 720, 721,
  801, 802, 807, 808, 809, 893, 1025
]);

const ULTRA_BEAST_IDS = new Set([793, 794, 795, 796, 797, 798, 799, 803, 804, 805, 806]);

const PARADOX_IDS = new Set([
  984, 985, 986, 987, 988, 989, 990, 991, 992, 993, 994, 995,
  1005, 1006, 1009, 1010, 1020, 1021, 1022, 1023
]);

const filterState = new Map();
FILTER_CONFIG.forEach((g) => filterState.set(g.key, new Map()));

const advDropdownState = {
  ability: new Map(),
  gender: new Map(),
  nature: new Map()
};

let allPokemon = new Array();
let allAbilitiesList = new Array();
let currentPool = new Array();
let displayedPokemon = new Array();

const filtersPanel = document.getElementById("filtersPanel");
const advancedPanel = document.getElementById("advancedPanel");
const generateBtn = document.getElementById("generateBtn");
const resetFiltersBtn = document.getElementById("resetFiltersBtn");
const countSelect = document.getElementById("countSelect");
const shinyModeSelect = document.getElementById("shinyModeSelect");
const statusEl = document.getElementById("status");
const resultsEl = document.getElementById("results");
function buildFilterUI() {
  filtersPanel.innerHTML = "";
  for (const group of FILTER_CONFIG) {
    const box = document.createElement("div");
    box.className = "filter-group";

    const title = document.createElement("div");
    title.className = "filter-title";
    title.textContent = group.label;
    box.appendChild(title);

    const chipsWrap = document.createElement("div");
    chipsWrap.className = "chips";

    for (const opt of group.options) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip";
      chip.textContent = opt.label;
      chip.dataset.group = group.key;
      chip.dataset.id = opt.id;
      chip.dataset.state = "off";

      chip.addEventListener("click", () => cycleChipState(group.key, opt.id, chip));
      chipsWrap.appendChild(chip);
    }

    box.appendChild(chipsWrap);
    filtersPanel.appendChild(box);
  }
}

function createTriDropdown(key, defaultLabel, items, searchable) {
  const wrapper = document.createElement("div");
  wrapper.className = "tri-dropdown";
  wrapper.dataset.dropdownKey = key;

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "tri-dropdown-btn";
  btn.textContent = defaultLabel + " \u25BE";

  const menu = document.createElement("div");
  menu.className = "tri-dropdown-menu";

  let searchInput = null;
  if (searchable) {
    searchInput = document.createElement("input");
    searchInput.type = "text";
    searchInput.className = "tri-search";
    searchInput.placeholder = "Search...";
    menu.appendChild(searchInput);
  }

  const list = document.createElement("div");
  list.className = "tri-list";

  function updateButtonLabel() {
    const map = advDropdownState[key];
    let inc = 0;
    let exc = 0;
    map.forEach((v) => {
      if (v === "include") inc++;
      if (v === "exclude") exc++;
    });
    if (inc === 0 && exc === 0) {
      btn.textContent = defaultLabel + " \u25BE";
      btn.classList.remove("has-active");
    } else {
      const parts = new Array();
      if (inc > 0) parts.push("+" + inc);
      if (exc > 0) parts.push("-" + exc);
      btn.textContent = defaultLabel + " (" + parts.join(", ") + ") \u25BE";
      btn.classList.add("has-active");
    }
  }

  items.forEach((item) => {
    const optBtn = document.createElement("button");
    optBtn.type = "button";
    optBtn.className = "tri-option";
    optBtn.textContent = item.label;
    optBtn.dataset.id = item.id;
    optBtn.dataset.state = "off";

    optBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const map = advDropdownState[key];
      const curr = map.get(item.id) || "off";
      const next = curr === "off" ? "include" : curr === "include" ? "exclude" : "off";

      if (next === "off") map.delete(item.id);
      else map.set(item.id, next);

      optBtn.dataset.state = next;
      updateButtonLabel();
    });

    list.appendChild(optBtn);
  });

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      const q = searchInput.value.toLowerCase().trim();
      list.querySelectorAll(".tri-option").forEach((el) => {
        el.style.display = el.textContent.toLowerCase().includes(q) ? "" : "none";
      });
    });
    searchInput.addEventListener("click", (e) => e.stopPropagation());
  }

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const wasOpen = wrapper.classList.contains("open");
    document.querySelectorAll(".tri-dropdown.open").forEach((d) => d.classList.remove("open"));
    if (!wasOpen) {
      wrapper.classList.add("open");
      if (searchInput) searchInput.focus();
    }
  });

  menu.appendChild(list);
  wrapper.appendChild(btn);
  wrapper.appendChild(menu);
  wrapper.updateButtonLabel = updateButtonLabel;
  return wrapper;
}

function createAdvCheckbox(id, labelText) {
  const wrap = document.createElement("div");
  wrap.className = "adv-item";

  const label = document.createElement("label");
  label.className = "checkbox-label";

  const input = document.createElement("input");
  input.type = "checkbox";
  input.id = id;

  label.appendChild(input);
  label.appendChild(document.createTextNode(" " + labelText));
  wrap.appendChild(label);
  return wrap;
}
function buildAdvancedTogglesUI() {
  let panel = document.getElementById("advancedPanel");
  if (!panel) {
    panel = document.createElement("div");
    panel.className = "advanced-panel";
    panel.id = "advancedPanel";
    filtersPanel.insertAdjacentElement("afterend", panel);
  }

  panel.innerHTML = "";
  const title = document.createElement("div");
  title.className = "filter-title";
  title.textContent = "Advanced Toggles";
  panel.appendChild(title);

  const grid = document.createElement("div");
  grid.className = "advanced-grid";

  grid.appendChild(createAdvCheckbox("startersOnlyChk", "Starter Pok\u00e9mon Only"));

  const abilityWrap = createAdvCheckbox("showAbilitiesChk", "Show Abilities");
  const abilityItems = allAbilitiesList.map((slug) => ({
    id: slug,
    label: slug.replace(/-/g, " ")
  }));
  abilityWrap.appendChild(createTriDropdown("ability", "Filter Abilities", abilityItems, true));
  grid.appendChild(abilityWrap);

  const genderWrap = createAdvCheckbox("showGenderChk", "Show Gender");
  const genderItems = [
    { id: "male", label: "Male (100% Male)" },
    { id: "female", label: "Female (100% Female)" },
    { id: "genderless", label: "Genderless" }
  ];
  genderWrap.appendChild(createTriDropdown("gender", "Filter Gender", genderItems, false));
  grid.appendChild(genderWrap);

  const natureWrap = createAdvCheckbox("showNatureChk", "Show Nature");
  const natureItems = NATURES_ALPHABETICAL.map((n) => ({ id: n, label: n }));
  natureWrap.appendChild(createTriDropdown("nature", "Filter Natures", natureItems, true));
  grid.appendChild(natureWrap);

  grid.appendChild(createAdvCheckbox("uniqueTypesChk", "Unique Types Only"));
  grid.appendChild(createAdvCheckbox("allowDuplicatesChk", "Allow Duplicates"));

  panel.appendChild(grid);

  ["showAbilitiesChk", "showGenderChk", "showNatureChk"].forEach((id) => {
    document.getElementById(id).addEventListener("change", () => {
      if (displayedPokemon.length > 0) renderResults();
    });
  });
}

document.addEventListener("click", () => {
  document.querySelectorAll(".tri-dropdown.open").forEach((d) => d.classList.remove("open"));
});

function cycleChipState(groupKey, optId, chipEl) {
  const groupMap = filterState.get(groupKey);
  const current = groupMap.get(optId) || "off";
  let next = "off";

  if (current === "off") {
    if (groupKey === "type") {
      const includedTypes = Array.from(groupMap.values()).filter((v) => v === "include").length;
      next = includedTypes >= 2 ? "exclude" : "include";
    } else {
      next = "include";
    }
  } else if (current === "include") {
    next = "exclude";
  } else {
    next = "off";
  }

  if (next === "off") {
    groupMap.delete(optId);
  } else {
    groupMap.set(optId, next);
  }
  chipEl.dataset.state = next;
}

function resetAllFilters() {
  filterState.forEach((m) => m.clear());
  document.querySelectorAll(".chip").forEach((c) => (c.dataset.state = "off"));

  Object.values(advDropdownState).forEach((m) => m.clear());
  document.querySelectorAll(".tri-option").forEach((o) => (o.dataset.state = "off"));
  document.querySelectorAll(".tri-dropdown").forEach((d) => {
    if (d.updateButtonLabel) d.updateButtonLabel();
  });

  [
    "startersOnlyChk", "showAbilitiesChk", "showGenderChk",
    "showNatureChk", "uniqueTypesChk", "allowDuplicatesChk"
  ].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.checked = false;
  });

  shinyModeSelect.value = "none";
}

function rollIsShiny() {
  const mode = shinyModeSelect.value;
  if (mode === "only") return true;
  if (mode === "natural") return Math.floor(Math.random() * 4096) === 0;
  return false;
}

function getGenFromDexId(dexId) {
  if (dexId <= 151) return 1;
  if (dexId <= 251) return 2;
  if (dexId <= 386) return 3;
  if (dexId <= 493) return 4;
  if (dexId <= 649) return 5;
  if (dexId <= 721) return 6;
  if (dexId <= 809) return 7;
  if (dexId <= 905) return 8;
  return 9;
}
async function loadPokedexData() {
  try {
    const query = `{
      pokemon {
        id
        name
        is_default
        pokemontypes {
          type { name }
        }
        pokemonabilities {
          ability { name }
        }
        pokemonspecy {
          id
          gender_rate
          evolves_from_species_id
        }
      }
      ability(where: {is_main_series: {_eq: true}}, order_by: {name: asc}) {
        name
      }
    }`;

    const graphqlUrl = "https://graphql.pokeapi.co/v1beta2";
    const res = await fetch(graphqlUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query })
    });

    if (!res.ok) throw new Error("Failed to fetch GraphQL Pok\u00e9dex data");
    const json = await res.json();
    if (json.errors) throw new Error(json.errors[0].message);

    const rawPokemon = json.data.pokemon;
    allAbilitiesList = json.data.ability.map((a) => a.name);

    const speciesMap = new Map();
    const childrenMap = new Map();

    rawPokemon.forEach((p) => {
      const spec = p.pokemonspecy;
      if (!spec || speciesMap.has(spec.id)) return;
      speciesMap.set(spec.id, spec);
      if (spec.evolves_from_species_id) {
        if (!childrenMap.has(spec.evolves_from_species_id)) {
          childrenMap.set(spec.evolves_from_species_id, new Array());
        }
        childrenMap.get(spec.evolves_from_species_id).push(spec.id);
      }
    });

    function getEvolutionTags(specId) {
      const spec = speciesMap.get(specId);
      if (!spec) return ["stage0", "fully"];

      let depth = 0;
      let curr = spec;
      while (curr && curr.evolves_from_species_id) {
        depth++;
        curr = speciesMap.get(curr.evolves_from_species_id);
      }

      const hasChildren = (childrenMap.get(specId) || new Array()).length > 0;
      const tags = new Array();
      if (depth === 0) tags.push("stage0");
      else if (depth === 1) tags.push("stage1");
      else tags.push("stage2");

      tags.push(hasChildren ? "nfe" : "fully");
      return tags;
    }

    const cosmeticKeywords = [
      "pikachu-", "unown-", "vivillon-", "furfrou-", "alcremie-",
      "flabebe-", "floette-", "florges-", "minior-", "tatsugiri-",
      "squawkabilly-", "maushold-", "dudunsparce-", "sinistcha-", "poltchageist-"
    ];

    allPokemon = rawPokemon
      .map((item) => {
        const id = item.id;
        const nameLower = item.name.toLowerCase();
        const types = item.pokemontypes.map((t) => t.type.name);
        if (!types.length) return null;

        const spec = item.pokemonspecy || {};
        const dexId = spec.id || id;
        const abilities = Array.from(new Set(item.pokemonabilities.map((a) => a.ability.name)));
        const genderRate = spec.gender_rate !== undefined && spec.gender_rate !== null ? spec.gender_rate : -1;

        let regional = null;
        if (nameLower.includes("-alola")) regional = "alola";
        else if (nameLower.includes("-galar")) regional = "galar";
        else if (nameLower.includes("-hisui")) regional = "hisui";
        else if (nameLower.includes("-paldea")) regional = "paldea";

        const isMega = nameLower.includes("-mega");
        const isGmax = nameLower.includes("-gmax");

        let formCategory = "normal";
        if (!item.is_default) {
          const isCosmetic = !isMega && !isGmax && !regional &&
            cosmeticKeywords.some((kw) => nameLower.includes(kw));
          formCategory = isCosmetic ? "cosmetic" : "alternate";
        }

        const specials = new Array();
        if (LEGENDARY_IDS.has(dexId)) specials.push("legendary");
        if (MYTHICAL_IDS.has(dexId)) specials.push("mythical");
        if (PARADOX_IDS.has(dexId)) specials.push("paradox");
        if (ULTRA_BEAST_IDS.has(dexId)) specials.push("ultrabeast");

        const altForms = new Array();
        if (isMega) altForms.push("mega");
        if (isGmax) altForms.push("gmax");

        let generation = getGenFromDexId(dexId);
        if (regional === "alola") generation = 7;
        else if (regional === "galar" || regional === "hisui") generation = 8;
        else if (regional === "paldea") generation = 9;

        const evoTags = getEvolutionTags(dexId);
        const isStarter = STARTER_IDS.has(dexId) && item.is_default;

        const guaranteedGenders = new Array();
        if (genderRate === 0) guaranteedGenders.push("male");
        if (genderRate === 8) guaranteedGenders.push("female");
        if (genderRate === -1) guaranteedGenders.push("genderless");

        return {
          id,
          dexId,
          name: item.name.replace(/-/g, " "),
          generation,
          types,
          abilities,
          genderRate,
          guaranteedGenders,
          evoTags,
          isStarter,
          regional,
          specials,
          formCategory,
          altForms
        };
      })
      .filter(Boolean);

    buildAdvancedTogglesUI();
    statusEl.textContent = "Loaded " + allPokemon.length + " Pok\u00e9mon & forms.";
    generateBtn.disabled = false;
    generateBtn.textContent = "Generate Pok\u00e9mon";
    generate();
  } catch (err) {
    statusEl.textContent = "Error loading Pok\u00e9API data: " + err.message;
    console.error(err);
  }
}

function checkTriStateMap(values, map, requireAllIncludes) {
  const arr = Array.isArray(values) ? values : values ? [values] : new Array();
  const includes = new Array();
  const excludes = new Array();

  map.forEach((state, id) => {
    if (state === "include") includes.push(id);
    if (state === "exclude") excludes.push(id);
  });

  if (excludes.some((ex) => arr.includes(ex))) return false;
  if (includes.length > 0) {
    return requireAllIncludes
      ? includes.every((inc) => arr.includes(inc))
      : includes.some((inc) => arr.includes(inc));
  }
  return true;
}

function getAllowedAbilities(pokemon) {
  const map = advDropdownState.ability;
  const includes = new Array();
  const excludes = new Array();
  map.forEach((v, k) => {
    if (v === "include") includes.push(k);
    if (v === "exclude") excludes.push(k);
  });

  let valid = pokemon.abilities.filter((a) => !excludes.includes(a));
  if (includes.length > 0) {
    valid = valid.filter((a) => includes.includes(a));
  }
  return valid;
}

function getAllowedNatures() {
  const map = advDropdownState.nature;
  const includes = new Array();
  const excludes = new Array();
  map.forEach((v, k) => {
    if (v === "include") includes.push(k);
    if (v === "exclude") excludes.push(k);
  });

  let valid = NATURES_ALPHABETICAL.filter((n) => !excludes.includes(n));
  if (includes.length > 0) {
    valid = valid.filter((n) => includes.includes(n));
  }
  return valid;
}

function buildFilteredPool() {
  const formCatMap = filterState.get("formType");
  const altFormMap = filterState.get("altForm");
  const regionalMap = filterState.get("regional");

  const hasFormInclude = Array.from(formCatMap.values()).includes("include");
  const hasAltInclude = Array.from(altFormMap.values()).includes("include");
  const hasRegionalInclude = Array.from(regionalMap.values()).includes("include");

  const startersOnlyEl = document.getElementById("startersOnlyChk");
  const startersOnly = startersOnlyEl ? startersOnlyEl.checked : false;

  return allPokemon.filter((p) => {
    if (startersOnly && !p.isStarter) return false;

    if (!startersOnly && !hasFormInclude && !hasAltInclude && !hasRegionalInclude && p.formCategory !== "normal") {
      return false;
    }

    if (!checkTriStateMap(p.generation, filterState.get("generation"), false)) return false;
    if (!checkTriStateMap(p.types, filterState.get("type"), true)) return false;
    if (!checkTriStateMap(p.evoTags, filterState.get("evolution"), false)) return false;
    if (!checkTriStateMap(p.regional, filterState.get("regional"), false)) return false;
    if (!checkTriStateMap(p.specials, filterState.get("special"), false)) return false;
    if (!checkTriStateMap(p.formCategory, filterState.get("formType"), false)) return false;
    if (!checkTriStateMap(p.altForms, filterState.get("altForm"), false)) return false;

    if (getAllowedAbilities(p).length === 0) return false;
    if (!checkTriStateMap(p.guaranteedGenders, advDropdownState.gender, false)) return false;

    return true;
  });
}

function rollSlotAttributes(pokemon) {
  const validAbilities = getAllowedAbilities(pokemon);
  const ability = validAbilities.length > 0
    ? validAbilities[Math.floor(Math.random() * validAbilities.length)]
    : (pokemon.abilities.at(0) || "none");

  let gender = "genderless";
  if (pokemon.genderRate >= 0) {
    const femaleChance = pokemon.genderRate / 8;
    gender = Math.random() < femaleChance ? "female" : "male";
  }

  const validNatures = getAllowedNatures();
  const nature = validNatures.length > 0
    ? validNatures[Math.floor(Math.random() * validNatures.length)]
    : "Hardy";

  return { ability, gender, nature };
}

function getSpriteDetails(pokemon, isShiny, mode) {
  const base = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon";
  const shinyDir = isShiny ? "shiny/" : "";

  if (mode === "sprite") {
    return {
      url: base + "/" + shinyDir + pokemon.id + ".png",
      fallback: base + "/" + pokemon.id + ".png",
      pixelated: true
    };
  }
  if (mode === "anim") {
    return {
      url: base + "/versions/generation-v/black-white/animated/" + shinyDir + pokemon.id + ".gif",
      fallback: base + "/" + shinyDir + pokemon.id + ".png",
      pixelated: true
    };
  }
  return {
    url: base + "/other/official-artwork/" + shinyDir + pokemon.id + ".png",
    fallback: base + "/" + shinyDir + pokemon.id + ".png",
    pixelated: false
  };
}
function formatGenderDisplay(gender) {
  if (gender === "male") return "\u2642 Male";
  if (gender === "female") return "\u2640 Female";
  return "\u26B2 Genderless";
}

function renderResults() {
  const showAbilitiesEl = document.getElementById("showAbilitiesChk");
  const showGenderEl = document.getElementById("showGenderChk");
  const showNatureEl = document.getElementById("showNatureChk");

  const showAbilities = showAbilitiesEl ? showAbilitiesEl.checked : false;
  const showGender = showGenderEl ? showGenderEl.checked : false;
  const showNature = showNatureEl ? showNatureEl.checked : false;

  resultsEl.innerHTML = "";

  displayedPokemon.forEach((slot, index) => {
    const { pokemon, isShiny, mode, ability, gender, nature } = slot;
    const sprite = getSpriteDetails(pokemon, isShiny, mode);
    const hasAnim = pokemon.id <= 649;
    const dexFormatted = "#" + String(pokemon.dexId).padStart(4, "0");

    const card = document.createElement("div");
    card.className = "card" + (isShiny ? " is-shiny" : "");
    card.dataset.index = index;

    const header = document.createElement("div");
    header.className = "card-header";
    const dexSpan = document.createElement("span");
    dexSpan.textContent = dexFormatted;
    const rerollBtn = document.createElement("button");
    rerollBtn.type = "button";
    rerollBtn.className = "reroll-btn";
    rerollBtn.dataset.action = "reroll";
    rerollBtn.textContent = "\u21BB Reroll";
    header.appendChild(dexSpan);
    header.appendChild(rerollBtn);
    card.appendChild(header);

    const spriteBox = document.createElement("div");
    spriteBox.className = "sprite-box";
    const img = document.createElement("img");
    img.src = sprite.url;
    img.alt = pokemon.name;
    if (sprite.pixelated) img.classList.add("pixelated");
    img.loading = "lazy";
    img.addEventListener("error", () => {
      if (img.src !== sprite.fallback) {
        img.src = sprite.fallback;
        img.classList.add("pixelated");
      }
    });
    spriteBox.appendChild(img);
    card.appendChild(spriteBox);

    const nameEl = document.createElement("div");
    nameEl.className = "name";
    nameEl.textContent = (isShiny ? "\u2605 " : "") + pokemon.name;
    card.appendChild(nameEl);

    const typesEl = document.createElement("div");
    typesEl.className = "types";
    pokemon.types.forEach((t) => {
      const badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = t;
      typesEl.appendChild(badge);
    });
    card.appendChild(typesEl);

    if (showAbilities || showGender || showNature) {
      const detailsEl = document.createElement("div");
      detailsEl.className = "card-details";

      const addDetailRow = (label, value) => {
        const row = document.createElement("div");
        row.className = "detail-row";
        row.appendChild(document.createTextNode(label + ": "));
        const valSpan = document.createElement("span");
        valSpan.textContent = value;
        row.appendChild(valSpan);
        detailsEl.appendChild(row);
      };

      if (showAbilities) addDetailRow("Ability", ability.replace(/-/g, " "));
      if (showGender) addDetailRow("Gender", formatGenderDisplay(gender));
      if (showNature) addDetailRow("Nature", nature);
      card.appendChild(detailsEl);
    }

    const controls = document.createElement("div");
    controls.className = "media-controls";

    const makeToggleBtn = (text, action, extraAttrKey, extraAttrVal, isActive, isDisabled) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "toggle-btn" + (isActive ? " active" : "");
      b.dataset.action = action;
      if (extraAttrKey) b.dataset[extraAttrKey] = extraAttrVal;
      if (isDisabled) b.disabled = true;
      b.textContent = text;
      return b;
    };

    controls.appendChild(makeToggleBtn("Art", "mode", "mode", "artwork", mode === "artwork", false));
    controls.appendChild(makeToggleBtn("Sprite", "mode", "mode", "sprite", mode === "sprite", false));
    controls.appendChild(makeToggleBtn("GIF", "mode", "mode", "anim", mode === "anim", !hasAnim));
    controls.appendChild(makeToggleBtn("\u2605 Shiny", "shiny", "control", "shiny", isShiny, false));

    card.appendChild(controls);
    resultsEl.appendChild(card);
  });
}

function shuffleArray(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy.at(i);
    copy.splice(i, 1, copy.at(j));
    copy.splice(j, 1, tmp);
  }
  return copy;
}

function generate() {
  const count = Number(countSelect.value);
  const dupEl = document.getElementById("allowDuplicatesChk");
  const uniqueTypesEl = document.getElementById("uniqueTypesChk");
  const allowDuplicates = dupEl ? dupEl.checked : false;
  const uniqueTypesOnly = uniqueTypesEl ? uniqueTypesEl.checked : false;

  if (getAllowedNatures().length === 0) {
    statusEl.textContent = "All natures are excluded! Reset or adjust your Nature filter.";
    resultsEl.innerHTML = "";
    displayedPokemon = new Array();
    return;
  }

  currentPool = buildFilteredPool();

  if (currentPool.length === 0) {
    statusEl.textContent = "No Pok\u00e9mon match those exact filters. Try clearing an exclusion or filter.";
    resultsEl.innerHTML = "";
    displayedPokemon = new Array();
    return;
  }

  const chosen = new Array();
  const usedTypes = new Set();

  if (allowDuplicates && !uniqueTypesOnly) {
    for (let i = 0; i < count; i++) {
      chosen.push(currentPool.at(Math.floor(Math.random() * currentPool.length)));
    }
  } else {
    const shuffled = shuffleArray(currentPool);
    for (const p of shuffled) {
      if (chosen.length >= count) break;
      if (uniqueTypesOnly && p.types.some((t) => usedTypes.has(t))) {
        continue;
      }
      chosen.push(p);
      p.types.forEach((t) => usedTypes.add(t));
    }
  }

  displayedPokemon = chosen.map((pokemon) => ({
    pokemon,
    isShiny: rollIsShiny(),
    mode: "artwork",
    ...rollSlotAttributes(pokemon)
  }));

  const limitNote = (uniqueTypesOnly && displayedPokemon.length < count)
    ? " (max reached with unique types)"
    : "";
  statusEl.textContent = "Showing " + displayedPokemon.length + " of " + currentPool.length + " matching Pok\u00e9mon" + limitNote + ".";
  renderResults();
}

resultsEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const card = btn.closest(".card");
  if (!card) return;

  const idx = Number(card.dataset.index);
  const slot = displayedPokemon.at(idx);
  if (!slot) return;

  const action = btn.dataset.action;
  if (action === "shiny") {
    slot.isShiny = !slot.isShiny;
    renderResults();
  } else if (action === "mode") {
    slot.mode = btn.dataset.mode;
    renderResults();
  } else if (action === "reroll") {
    const dupEl = document.getElementById("allowDuplicatesChk");
    const uniqueTypesEl = document.getElementById("uniqueTypesChk");
    const allowDuplicates = dupEl ? dupEl.checked : false;
    const uniqueTypesOnly = uniqueTypesEl ? uniqueTypesEl.checked : false;

    const otherSlots = displayedPokemon.filter((_, i) => i !== idx);
    const usedIds = new Set(otherSlots.map((s) => s.pokemon.id));
    const usedTypes = new Set();
    otherSlots.forEach((s) => s.pokemon.types.forEach((t) => usedTypes.add(t)));

    let candidates = currentPool.filter((p) => {
      if (!allowDuplicates && usedIds.has(p.id)) return false;
      if (uniqueTypesOnly && p.types.some((t) => usedTypes.has(t))) return false;
      return true;
    });

    if (candidates.length === 0) {
      candidates = currentPool;
    }

    const replacement = candidates.at(Math.floor(Math.random() * candidates.length));
    displayedPokemon.splice(idx, 1, {
      pokemon: replacement,
      isShiny: rollIsShiny(),
      mode: slot.mode,
      ...rollSlotAttributes(replacement)
    });
    renderResults();
  }
});

generateBtn.addEventListener("click", generate);
resetFiltersBtn.addEventListener("click", () => {
  resetAllFilters();
  generate();
});

buildFilterUI();
loadPokedexData();