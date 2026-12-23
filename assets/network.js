const explorer = document.querySelector("[data-network]");
const controls = explorer.querySelector(".network-controls");
const search = explorer.querySelector("#collaborator-search");
const count = explorer.querySelector("[data-network-count]");
const scroller = explorer.querySelector(".graph-scroll");
const stage = explorer.querySelector(".graph-stage");
const result = explorer.querySelector(".network-result");
const zoomIn = explorer.querySelector('[data-zoom="in"]');
const zoomOut = explorer.querySelector('[data-zoom="out"]');
const zoomReset = explorer.querySelector('[data-zoom="reset"]');
const svgNS = "http://www.w3.org/2000/svg";

const people = [...document.querySelectorAll(".person-record")].map(entry => {
  const name = entry.querySelector("summary").textContent.trim();
  const affiliation = entry.querySelector(".person-affiliation");
  return {
    name,
    affiliation,
    searchText: (name + " " + (affiliation?.textContent ?? "")).toLocaleLowerCase(),
    works: [...entry.querySelector("ul").children]
  };
}).sort((a, b) => b.works.length - a.works.length || a.name.localeCompare(b.name));

const rings = [
  { share: 7 / 51, x: 15, y: 17, offset: 0.30 },
  { share: 16 / 51, x: 31, y: 26.5, offset: 0.16 },
  { share: 28 / 51, x: 44, y: 45, offset: 0 }
];

function makeElement(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}

let topic = "all";
let selected;
const edges = document.createElementNS(svgNS, "svg");
edges.setAttribute("aria-hidden", "true");
edges.setAttribute("viewBox", "0 0 100 100");
edges.setAttribute("preserveAspectRatio", "none");
edges.classList.add("graph-edges");
stage.append(edges, makeElement("div", "Abhi Hanchate", "graph-center"));

let start = 0;
for (const [ringIndex, ring] of rings.entries()) {
  const end = ringIndex === rings.length - 1 ? people.length : start + Math.round(people.length * ring.share);
  const ringPeople = people.slice(start, end);
  for (const [position, person] of ringPeople.entries()) {
    const angle = position * 2 * Math.PI / ringPeople.length + ring.offset;
    const x = 50 + ring.x * Math.cos(angle);
    const y = 50 + ring.y * Math.sin(angle);

    const line = document.createElementNS(svgNS, "line");
    line.setAttribute("x1", "50");
    line.setAttribute("y1", "50");
    line.setAttribute("x2", x);
    line.setAttribute("y2", y);
    edges.append(line);
    person.edge = line;

    const node = makeElement("button", person.name, "graph-person");
    node.type = "button";
    node.setAttribute("aria-pressed", "false");
    node.style.setProperty("--node-x", x + "%");
    node.style.setProperty("--node-y", y + "%");
    node.addEventListener("click", () => showPerson(person));
    stage.append(node);
    person.button = node;
  }
  start = end;
}

function sharedWorks(person) {
  return person.works.filter(work => topic === "all" || work.dataset.topic === topic);
}

function showPerson(person) {
  selected?.button.setAttribute("aria-pressed", "false");
  selected = person;
  person?.button.setAttribute("aria-pressed", "true");
  if (!person) {
    result.replaceChildren(makeElement("p", "No collaborators match this selection.", ""));
    return;
  }

  result.replaceChildren(makeElement("p", "Shared work", "network-result-label"), makeElement("h3", person.name, ""));
  if (person.affiliation) result.append(person.affiliation.cloneNode(true));
  const works = sharedWorks(person);
  const list = document.createElement("ul");
  if (!works.length) result.append(makeElement("p", "Listed work is in other research areas.", "person-affiliation"));
  list.append(...(works.length ? works : person.works).map(work => work.cloneNode(true)));
  result.append(list);
}

function highlight() {
  const terms = search.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  const filtering = topic !== "all" || terms.length > 0;
  const matches = people.filter(person => terms.every(term => person.searchText.includes(term)) && sharedWorks(person).length > 0);
  const matchingPeople = new Set(matches);
  const ranked = matches.sort((a, b) => sharedWorks(b).length - sharedWorks(a).length || b.works.length - a.works.length);
  for (const person of people) {
    const match = matchingPeople.has(person);
    for (const item of [person.button, person.edge]) {
      item.classList.toggle("is-muted", filtering && !match);
      item.classList.toggle("is-match", filtering && match);
      item.classList.toggle("is-key", topic !== "all" && match && ranked.indexOf(person) < 4);
    }
  }
  count.textContent = filtering
    ? `${matches.length} of ${people.length} highlighted`
    : `${people.length} collaborators on the map`;
  showPerson(matchingPeople.has(selected) ? selected : ranked[0]);
}

controls.addEventListener("click", event => {
  const button = event.target.closest("button[data-topic]");
  if (!button) return;
  topic = button.dataset.topic;
  controls.querySelectorAll("button").forEach(item => item.setAttribute("aria-pressed", String(item === button)));
  highlight();
});
search.addEventListener("input", highlight);

let zoom = 0;
const zoomLevels = [1, 1.15, 1.30];
function applyZoom(next) {
  const oldWidth = stage.offsetWidth;
  const oldHeight = stage.offsetHeight;
  const focusX = (scroller.scrollLeft + scroller.clientWidth / 2) / oldWidth;
  const focusY = (scroller.scrollTop + scroller.clientHeight / 2) / oldHeight;
  zoom = next;
  stage.style.setProperty("--graph-zoom", zoomLevels[zoom]);
  zoomReset.textContent = Math.round(zoomLevels[zoom] * 100) + "%";
  zoomOut.disabled = zoom === 0;
  zoomIn.disabled = zoom === zoomLevels.length - 1;
  scroller.scrollLeft = focusX * stage.offsetWidth - scroller.clientWidth / 2;
  scroller.scrollTop = focusY * stage.offsetHeight - scroller.clientHeight / 2;
}
zoomIn.addEventListener("click", () => applyZoom(zoom + 1));
zoomOut.addEventListener("click", () => applyZoom(zoom - 1));
zoomReset.addEventListener("click", () => applyZoom(0));

explorer.hidden = false;
applyZoom(0);
scroller.scrollLeft = (stage.offsetWidth - scroller.clientWidth) / 2;
scroller.scrollTop = (stage.offsetHeight - scroller.clientHeight) / 2;
highlight();
