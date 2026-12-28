(() => {
  let language = "en";
  const languageButton = document.getElementById("languageSwitch");
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");
  const search = document.getElementById("recipeSearch");
  const cards = [...document.querySelectorAll(".recipe-card")];
  const chips = [...document.querySelectorAll(".filter-chip")];
  const toast = document.getElementById("toast");
  let activeFilter = "all";
  let toastTimer;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  }

  function setLanguage(next) {
    language = next;
    document.documentElement.lang = language;
    document.body.classList.toggle("bn", language === "bn");
    document.querySelectorAll("[data-en][data-bn]").forEach(el => {
      el.innerHTML = el.dataset[language];
    });
    languageButton.innerHTML = language === "en"
      ? '<span>বাংলা</span><span class="globe">◎</span>'
      : '<span>English</span><span class="globe">◎</span>';
    search.placeholder = language === "en" ? "Search a recipe..." : "রেসিপি খুঁজুন...";
  }
  languageButton.addEventListener("click", () => setLanguage(language === "en" ? "bn" : "en"));

  menuToggle.addEventListener("click", () => {
    const open = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });
  mainNav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }));

  function applyFilters() {
    const query = search.value.trim().toLocaleLowerCase();
    let visible = 0;
    cards.forEach(card => {
      const matchesCategory = activeFilter === "all" || card.dataset.category === activeFilter;
      const matchesSearch = !query || (card.dataset.search + " " + card.innerText).toLocaleLowerCase().includes(query);
      const show = matchesCategory && matchesSearch;
      card.hidden = !show;
      if (show) visible++;
    });
    document.getElementById("noResults").hidden = visible !== 0;
  }

  chips.forEach(chip => chip.addEventListener("click", () => {
    activeFilter = chip.dataset.filter;
    chips.forEach(c => c.classList.toggle("active", c === chip));
    applyFilters();
  }));
  document.querySelectorAll(".category-card").forEach(card => card.addEventListener("click", () => {
    activeFilter = card.dataset.filter;
    chips.forEach(c => c.classList.toggle("active", c.dataset.filter === activeFilter));
    applyFilters();
    document.getElementById("recipes").scrollIntoView({behavior:"smooth"});
  }));
  search.addEventListener("input", applyFilters);

  document.querySelectorAll(".save-button").forEach(button => button.addEventListener("click", () => {
    const saved = button.classList.toggle("saved");
    button.textContent = saved ? "♥" : "♡";
    showToast(language === "en" ? (saved ? "Saved to your favourites (demo)." : "Removed from favourites.") : (saved ? "পছন্দের তালিকায় রাখা হয়েছে (ডেমো)।" : "পছন্দের তালিকা থেকে সরানো হয়েছে।"));
  }));

  document.querySelectorAll("[data-recipe]").forEach(link => link.addEventListener("click", event => {
    event.preventDefault();
    const names = {
      macher: ["Macher Jhol — recipe details coming soon.", "মাছের ঝোল — সম্পূর্ণ রেসিপি শীঘ্রই আসছে।"],
      biryani: ["Chicken Biryani — recipe details coming soon.", "চিকেন বিরিয়ানি — সম্পূর্ণ রেসিপি শীঘ্রই আসছে।"],
      shukto: ["Bengali Shukto — recipe details coming soon.", "বাঙালি শুক্তো — সম্পূর্ণ রেসিপি শীঘ্রই আসছে।"],
      doi: ["Mishti Doi — recipe details coming soon.", "মিষ্টি দই — সম্পূর্ণ রেসিপি শীঘ্রই আসছে।"]
    };
    showToast(names[link.dataset.recipe][language === "en" ? 0 : 1]);
  }));

  setLanguage("en");
})();
