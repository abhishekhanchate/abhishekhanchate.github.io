const explorer = document.querySelector("[data-network]");
const controls = explorer.querySelector(".network-controls");
const search = explorer.querySelector("#collaborator-search");
const count = explorer.querySelector("[data-network-count]");
const previous = explorer.querySelector("[data-network-previous]");
const next = explorer.querySelector("[data-network-next]");
const pageNumber = explorer.querySelector("[data-network-page]");
const stage = explorer.querySelector(".graph-stage");
const result = explorer.querySelector(".network-result");
const zoomIn = explorer.querySelector('[data-zoom="in"]');
const zoomOut = explorer.querySelector('[data-zoom="out"]');
const zoomReset = explorer.querySelector('[data-zoom="reset"]');
const svgNS = "http://www.w3.org/2000/svg";
const pageSize = 6;

const people = [...document.querySelectorAll(".person-record")].map(entry => ({
  name: entry.querySelector("summary").textContent.trim(),
  affiliation: entry.querySelector(".person-affiliation"),
  papers: [...entry.querySelector("ul").children]
})).sort((a, b) => b.papers.length - a.papers.length || a.name.localeCompare(b.name));

const locations = [
  [],
  [[50, 22]],
  [[28, 29], [72, 71]],
  [[50, 18], [25, 69], [75, 69]],
  [[28, 26], [72, 26], [28, 75], [72, 75]],
  [[50, 17], [76, 38], [72, 75], [28, 75], [24, 38]],
  [[50, 15], [76, 31], [76, 65], [50, 83], [24, 65], [24, 31]]
];

const element = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
};

let zoom = 0;
let currentPage = 0;
let topic = "all";
const zoomLevels = [1, 1.1, 1.2];
function applyZoom() {
  stage.style.setProperty("--graph-scale", zoomLevels[zoom]);
  zoomReset.textContent = Math.round(zoomLevels[zoom] * 100) + "%";
  zoomOut.disabled = zoom === 0;
  zoomIn.disabled = zoom === zoomLevels.length - 1;
}
zoomIn.addEventListener("click", () => { zoom++; applyZoom(); });
zoomOut.addEventListener("click", () => { zoom--; applyZoom(); });
zoomReset.addEventListener("click", () => { zoom = 0; applyZoom(); });

function sharedWorks(person) {
  return person.papers.filter(paper => topic === "all" || paper.dataset.topic === topic);
}
function showPerson(person, nodes, selected) {
  nodes.forEach(node => node.setAttribute("aria-pressed", String(node === selected)));
  result.replaceChildren(element("p", "Shared work", "network-result-label"), element("h3", person.name));
  if (person.affiliation) result.append(person.affiliation.cloneNode(true));
  const works = document.createElement("ul");
  works.append(...sharedWorks(person).map(paper => paper.cloneNode(true)));
  result.append(works);
}

function render() {
  zoom = 0;
  applyZoom();
  const terms = search.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = people.filter(person => {
    const searchable = (person.name + " " + (person.affiliation?.textContent ?? "")).toLocaleLowerCase();
    return terms.every(term => searchable.includes(term)) && sharedWorks(person).length > 0;
  });
  const shown = matches.slice(currentPage * pageSize, (currentPage + 1) * pageSize);
  const totalPages = Math.max(1, Math.ceil(matches.length / pageSize));
  count.textContent = matches.length + (matches.length === 1 ? " collaborator" : " collaborators");
  pageNumber.textContent = matches.length > 0 ? (currentPage + 1) + " of " + totalPages : "";
  previous.disabled = currentPage === 0;
  next.disabled = currentPage + 1 >= totalPages;

  const edges = document.createElementNS(svgNS, "svg");
  edges.setAttribute("aria-hidden", "true");
  edges.setAttribute("viewBox", "0 0 100 100");
  edges.setAttribute("preserveAspectRatio", "none");
  edges.classList.add("graph-edges");
  const center = element("div", "Abhi Hanchate", "graph-center");
  const nodes = [];
  for (const [index, person] of shown.entries()) {
    const [x, y] = locations[shown.length][index];
    const line = document.createElementNS(svgNS, "line");
    line.setAttribute("x1", "50");
    line.setAttribute("y1", "50");
    line.setAttribute("x2", x);
    line.setAttribute("y2", y);
    edges.append(line);
    const node = element("button", person.name, "graph-person");
    node.type = "button";
    node.style.setProperty("--node-x", x + "%");
    node.style.setProperty("--node-y", y + "%");
    node.addEventListener("click", () => showPerson(person, nodes, node));
    nodes.push(node);
  }
  stage.replaceChildren(edges, center, ...nodes);
  if (shown.length > 0) showPerson(shown[0], nodes, nodes[0]);
  else result.replaceChildren(element("p", "No collaborators match these filters."));
}

controls.addEventListener("click", event => {
  const button = event.target.closest("button[data-topic]");
  if (!button) return;
  topic = button.dataset.topic;
  controls.querySelectorAll("button").forEach(item => item.setAttribute("aria-pressed", String(item === button)));
  currentPage = 0;
  render();
});
search.addEventListener("input", () => { currentPage = 0; render(); });
previous.addEventListener("click", () => { currentPage--; render(); });
next.addEventListener("click", () => { currentPage++; render(); });
render();
explorer.hidden = false;
