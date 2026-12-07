const circuit = document.getElementById("circuit");
const status = document.getElementById("status");
const result = document.getElementById("result");

let components = [];
let selectedTool = "Select";
let firstWirePoint = null;

const tools = document.querySelectorAll(".tools button");

tools.forEach(function(button) {
    button.addEventListener("click", function() {
        selectedTool = button.innerText;
        firstWirePoint = null;
        status.innerText = selectedTool + " tool selected";

        if (selectedTool !== "Wire" &&
            selectedTool !== "Select" &&
            selectedTool !== "Erase") {
            addComponent(selectedTool);
        }
    });
});

function addComponent(name) {
    const placeholder = circuit.querySelector("p");
if (placeholder) {
    placeholder.remove();
}
    const item = document.createElement("div");
    item.className = "circuit-component";

    let symbol = "";

    if (name === "Resistor") {
        symbol = `
        <svg width="100" height="45" viewBox="0 0 100 45">
            <line x1="0" y1="22" x2="15" y2="22" stroke="#263449" stroke-width="2"/>
            <polyline points="15,22 23,10 33,34 43,10 53,34 63,10 73,34 83,22"
                fill="none" stroke="#263449" stroke-width="2.5"/>
            <line x1="83" y1="22" x2="100" y2="22" stroke="#263449" stroke-width="2"/>
        </svg>`;
    }
    else if (name === "DC Source") {
        symbol = `
        <svg width="100" height="45" viewBox="0 0 100 45">
            <line x1="0" y1="22" x2="38" y2="22" stroke="#263449" stroke-width="2"/>
            <line x1="38" y1="5" x2="38" y2="39" stroke="#263449" stroke-width="3"/>
            <line x1="55" y1="12" x2="55" y2="32" stroke="#263449" stroke-width="2"/>
            <line x1="55" y1="22" x2="100" y2="22" stroke="#263449" stroke-width="2"/>
            <text x="30" y="9" font-size="10">+</text>
            <text x="58" y="10" font-size="10">−</text>
        </svg>`;
    }
    else if (name === "Ground") {
        symbol = `
        <svg width="100" height="45" viewBox="0 0 100 45">
            <line x1="50" y1="0" x2="50" y2="17" stroke="#263449" stroke-width="2"/>
            <line x1="30" y1="17" x2="70" y2="17" stroke="#263449" stroke-width="2"/>
            <line x1="36" y1="24" x2="64" y2="24" stroke="#263449" stroke-width="2"/>
            <line x1="43" y1="31" x2="57" y2="31" stroke="#263449" stroke-width="2"/>
        </svg>`;
    }
    else if (name === "Switch") {
        symbol = `
        <svg width="100" height="45" viewBox="0 0 100 45">
            <line x1="0" y1="22" x2="25" y2="22" stroke="#263449" stroke-width="2"/>
            <circle cx="25" cy="22" r="3" fill="#263449"/>
            <line x1="25" y1="22" x2="70" y2="8" stroke="#263449" stroke-width="2"/>
            <circle cx="75" cy="22" r="3" fill="#263449"/>
            <line x1="75" y1="22" x2="100" y2="22" stroke="#263449" stroke-width="2"/>
        </svg>`;
    }
    else {
        symbol = `<div class="simple-symbol">${name}</div>`;
    }
item.innerHTML = `
    <div class="symbol-wrapper">
        <div class="symbol">${symbol}</div>
    </div>
    <div class="component-label">${name}</div>
    <div class="component-value">
        ${name === "Resistor" ? "1000 Ω" :
          name === "DC Source" ? "12 V" : ""}
    </div>
`;

// Add connection terminals
item.insertAdjacentHTML("beforeend", `
    <span class="terminal terminal-left"></span>
    <span class="terminal terminal-right"></span>
`);
    circuit.appendChild(item);
    // Set the component's starting position
item.style.position = "absolute";
item.style.left = (40 + components.length * 130) + "px";
item.style.top = "80px";

// Make the component draggable
let dragging = false;
let offsetX = 0;
let offsetY = 0;

item.addEventListener("pointerdown", function(event) {
    if (selectedTool !== "Select") return;

    dragging = true;

    const rect = item.getBoundingClientRect();

    offsetX = event.clientX - rect.left;
    offsetY = event.clientY - rect.top;

    item.setPointerCapture(event.pointerId);
});

item.addEventListener("pointermove", function(event) {
    if (!dragging) return;

    const area = circuit.getBoundingClientRect();

    let x = event.clientX - area.left - offsetX;
    let y = event.clientY - area.top - offsetY;

    // Snap components to the 22px grid
x = Math.round(x / 22) * 22;
y = Math.round(y / 22) * 22;

x = Math.max(0, Math.min(x, area.width - item.offsetWidth));
y = Math.max(0, Math.min(y, area.height - item.offsetHeight));

    item.style.left = x + "px";
    item.style.top = y + "px";
});

item.addEventListener("pointerup", function() {
    dragging = false;
});

    components.push({
        name: name,
        value: name === "Resistor" ? "1000 Ω" :
               name === "DC Source" ? "12 V" : "",
        element: item
    });

    item.addEventListener("click", function(event) {
        selectedComponent = item;
        event.stopPropagation();

        if (selectedTool === "Wire") {
            if (firstWirePoint === null) {
                firstWirePoint = item;
                status.innerText = "Select another component";
            } else if (firstWirePoint !== item) {
                drawWire(firstWirePoint, item);
                firstWirePoint = null;
                status.innerText = "Wire connected";
            }
        }

        if (selectedTool === "Erase") {
            item.remove();
            components = components.filter(c => c.element !== item);
            status.innerText = "Component erased";
        }
    });

    status.innerText = name + " added successfully";
}

function drawWire(first, second) {

    const start = first.querySelector(".terminal-right");
    const end = second.querySelector(".terminal-left");

    if (!start || !end) {
        status.innerText = "Terminals not found";
        return;
    }

    const area = circuit.getBoundingClientRect();
    const a = start.getBoundingClientRect();
    const b = end.getBoundingClientRect();

    const x1 = a.left + a.width / 2 - area.left;
    const y1 = a.top + a.height / 2 - area.top;

    const x2 = b.left + b.width / 2 - area.left;
    const y2 = b.top + b.height / 2 - area.top;

    let svg = circuit.querySelector(".wire-layer");

    if (!svg) {
        svg = document.createElementNS(
            "http://www.w3.org/2000/svg", "svg"
        );

        svg.classList.add("wire-layer");
        svg.style.position = "absolute";
        svg.style.top = "0";
        svg.style.left = "0";
        svg.style.width = "100%";
        svg.style.height = "100%";
        svg.style.overflow = "visible";
        svg.style.pointerEvents = "none";
        svg.style.zIndex = "1";

        circuit.prepend(svg);
    }

    const line = document.createElementNS(
        "http://www.w3.org/2000/svg", "line"
    );

    line.setAttribute("x1", x1);
    line.setAttribute("y1", y1);
    line.setAttribute("x2", x2);
    line.setAttribute("y2", y2);
    line.setAttribute("stroke", "#2563eb");
    line.setAttribute("stroke-width", "3");

    svg.appendChild(line);
}
let selectedComponent = null;

// Select a component
circuit.addEventListener("click", function(event) {
    const item = event.target.closest(".circuit-component");

    if (item && selectedTool === "Select") {
        selectedComponent = item;
        status.innerText = "Component selected";
    }
});

// Rotate button
document.getElementById("rotate").addEventListener("click", function() {

    if (!selectedComponent) {
        status.innerText = "Select a component first";
        return;
    }

    const symbol = selectedComponent.querySelector(".symbol");

    if (!symbol) {
        status.innerText = "No symbol found";
        return;
    }

    let angle = Number(selectedComponent.dataset.angle || 0);

    angle = (angle + 90) % 360;

    selectedComponent.dataset.angle = angle;

    symbol.style.transform = `rotate(${angle}deg)`;
    symbol.style.transformOrigin = "center center";

    status.innerText = "Component rotated " + angle + "°";
});