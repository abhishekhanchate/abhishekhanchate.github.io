const root = document.documentElement;
const colorPreference = matchMedia("(prefers-color-scheme: dark)");
const themeButton = document.querySelector("[data-theme-toggle]");
const ambientButton = document.querySelector("[data-ambient-toggle]");

function remember(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The change still applies if browser storage is disabled.
  }
}

function darkModeIsActive() {
  return root.dataset.theme ? root.dataset.theme === "dark" : colorPreference.matches;
}

function updateThemeButton() {
  const dark = darkModeIsActive();
  themeButton.setAttribute("aria-pressed", String(dark));
  themeButton.querySelector(".theme-icon").textContent = dark ? "☼" : "☾";
  document.querySelector('meta[name="theme-color"]').content = dark ? "#1e1b27" : "#fbf8fe";
}

themeButton.hidden = false;
updateThemeButton();
colorPreference.addEventListener("change", updateThemeButton);
themeButton.addEventListener("click", () => {
  const mode = darkModeIsActive() ? "light" : "dark";
  root.dataset.theme = mode;
  remember("abhi-theme", mode);
  updateThemeButton();
});

function updateAmbientButton() {
  const active = root.dataset.ambient === "on";
  ambientButton.textContent = active ? "Pause background color" : "Animate background color";
}

updateAmbientButton();
ambientButton.hidden = false;
ambientButton.addEventListener("click", () => {
  const mode = root.dataset.ambient === "on" ? "off" : "on";
  root.dataset.ambient = mode;
  remember("abhi-ambient", mode);
  updateAmbientButton();
});

const filter = document.querySelector("[data-publication-filter]");
if (filter) {
  const input = filter.querySelector("input");
  const output = filter.querySelector("output");
  const groups = [...document.querySelectorAll(".page-section:has(.papers)")].map(section => ({
    section,
    jump: document.querySelector('.jump-links a[href="#' + section.id + '"]'),
    items: [...section.querySelectorAll(".paper")].map(paper => ({
      paper, searchable: paper.textContent.toLocaleLowerCase()
    }))
  }));
  const showMatches = () => {
    const terms = input.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
    let total = 0;
    for (const { section, jump, items } of groups) {
      let groupTotal = 0;
      for (const { paper, searchable } of items) {
        const matches = terms.every(term => searchable.includes(term));
        paper.hidden = !matches;
        if (matches) groupTotal++;
      }
      section.hidden = groupTotal === 0;
      if (jump) jump.hidden = section.hidden;
      total += groupTotal;
    }
    output.textContent = total === 0 ? "No matching entries." : `${total} ${total === 1 ? "entry" : "entries"}`;
  };
  input.addEventListener("input", showMatches);
  showMatches();
  filter.hidden = false;
}

const researchNav = document.querySelector(".research-page .jump-links");
if (researchNav) {
  const topics = [...researchNav.querySelectorAll("a")].map(link => ({
    link, section: document.getElementById(link.hash.slice(1))
  }));
  let pending = false;
  let current;
  function updateTopic() {
    let next;
    for (const item of topics) {
      if (item.section.getBoundingClientRect().top <= 155) next = item.link;
    }
    if (next !== current) {
      current?.removeAttribute("aria-current");
      next?.setAttribute("aria-current", "location");
      current = next;
    }
    pending = false;
  }
  function scheduleTopicUpdate() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(updateTopic);
  }
  addEventListener("scroll", scheduleTopicUpdate, { passive: true });
  addEventListener("resize", scheduleTopicUpdate);
  scheduleTopicUpdate();
}

const ambientInput = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
let pointerFrame = 0;
function resetAmbientPointer() {
  root.style.removeProperty("--ambient-x");
  root.style.removeProperty("--ambient-y");
}
addEventListener("pointermove", event => {
  if (!ambientInput.matches || root.dataset.ambient !== "on") return;
  cancelAnimationFrame(pointerFrame);
  pointerFrame = requestAnimationFrame(() => {
    if (root.dataset.ambient !== "on") return;
    root.style.setProperty("--ambient-x", ((event.clientX / innerWidth - 0.5) * 26).toFixed(1) + "px");
    root.style.setProperty("--ambient-y", ((event.clientY / innerHeight - 0.5) * 20).toFixed(1) + "px");
  });
}, { passive: true });
document.body.addEventListener("pointerleave", resetAmbientPointer);
ambientInput.addEventListener("change", resetAmbientPointer);
ambientButton.addEventListener("click", resetAmbientPointer);

const counterImage = document.querySelector("[data-counter-image]");
if (counterImage) {
  const showCounterFallback = () => {
    counterImage.hidden = true;
    const fallback = document.querySelector("[data-counter-fallback]");
    if (fallback) fallback.hidden = false;
  };
  counterImage.addEventListener("error", showCounterFallback, { once: true });
  if (counterImage.complete && !counterImage.naturalWidth) showCounterFallback();
}
