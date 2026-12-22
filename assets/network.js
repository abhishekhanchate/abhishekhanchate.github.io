const explorer = document.querySelector("[data-network]");
const controls = explorer.querySelector(".network-controls");
const stage = explorer.querySelector(".graph-stage");
const result = explorer.querySelector(".network-result");
const zoomIn = explorer.querySelector('[data-zoom="in"]');
const zoomOut = explorer.querySelector('[data-zoom="out"]');
const zoomReset = explorer.querySelector('[data-zoom="reset"]');
const svgNS = "http://www.w3.org/2000/svg";

const topics = [...document.querySelectorAll(".network-roster")].map(details => ({
  title: details.querySelector("summary").textContent.trim(),
  people: [...details.querySelector(".network-paper-list").children].map(entry => ({
    name: entry.querySelector("strong").textContent,
    papers: entry.querySelector("ul")
  }))
}));

const locations = {
  4: [[28, 26], [72, 26], [28, 75], [72, 75]],
  5: [[50, 17], [76, 38], [72, 75], [28, 75], [24, 38]],
  6: [[50, 15], [76, 31], [76, 65], [50, 83], [24, 65], [24, 31]]
};

function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content) node.textContent = content;
  if (className) node.className = className;
  return node;
}

let zoom = 0;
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

function showPerson(person, nodes, selected) {
  nodes.forEach(node => node.setAttribute("aria-pressed", String(node === selected)));
  result.replaceChildren(
    element("p", "Shared work", "network-result-label"),
    element("h3", person.name),
    person.papers.cloneNode(true)
  );
}

function showTopic(topic, control) {
  controls.querySelectorAll("button").forEach(button => {
    button.setAttribute("aria-pressed", String(button === control));
  });
  zoom = 0;
  applyZoom();
  const edges = document.createElementNS(svgNS, "svg");
  edges.setAttribute("aria-hidden", "true");
  edges.setAttribute("viewBox", "0 0 100 100");
  edges.setAttribute("preserveAspectRatio", "none");
  edges.classList.add("graph-edges");

  const center = element("div", "Abhi Hanchate", "graph-center");
  const buttons = [];
  for (const [index, person] of topic.people.entries()) {
    const [x, y] = locations[topic.people.length][index];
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
    node.addEventListener("click", () => showPerson(person, buttons, node));
    buttons.push(node);
  }

  stage.replaceChildren(edges, center, ...buttons);
  showPerson(topic.people[0], buttons, buttons[0]);
}

const topicButtons = topics.map(topic => {
  const button = element("button", topic.title);
  button.type = "button";
  button.addEventListener("click", () => showTopic(topic, button));
  return button;
});
controls.append(...topicButtons);
showTopic(topics[0], topicButtons[0]);
explorer.hidden = false;
