"use strict";
const form = document.querySelector("form"),
  view = document.querySelector("#view");
const warning = document.querySelector("#warning");
function esc(value) {
  return String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}
function fmt(x, digits = 3) {
  return Number(x.toFixed(digits)).toString();
}
function metrics(items) {
  return (
    "<dl>" +
    items
      .map(
        ([label, value]) =>
          `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`,
      )
      .join("") +
    "</dl>"
  );
}
function table(head, rows) {
  return (
    '<div class="scroll"><table><thead><tr>' +
    head.map((s) => "<th>" + esc(s) + "</th>").join("") +
    "</tr></thead><tbody>" +
    rows
      .map(
        (row) =>
          "<tr>" + row.map((s) => "<td>" + esc(s) + "</td>").join("") + "</tr>",
      )
      .join("") +
    "</tbody></table></div>"
  );
}
function diagram(title, body, height = 258) {
  return `<svg role="img" aria-label="${esc(title)}" viewBox="0 0 640 ${height}" style="background:#102433;color:white;font:15px monospace">${body}</svg>`;
}
function save(name, data) {
  const url = URL.createObjectURL(
    new Blob([data], { type: "text/plain;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
let download = null;
function refresh() {
  const out = document.querySelector("#download");
  download = null;
  try {
    const inputs = {};
    for (const field of form.elements) {
      if (!field.name) continue;
      if (!field.validity.valid)
        throw Error(
          field.labels[0].firstChild.textContent.trim() +
            " — " +
            field.validationMessage,
        );
      inputs[field.name] =
        field.type === "number" ? field.valueAsNumber : field.value;
    }
    view.innerHTML = render(inputs);
    warning.textContent = "";
  } catch (error) {
    warning.textContent = error.message;
    view.replaceChildren();
  }
  out.hidden = !download;
  if (download)
    out.textContent = "Save " + download[0].split(".").pop().toUpperCase();
}
form.addEventListener("input", refresh);
form.addEventListener("submit", (event) => {
  event.preventDefault();
  refresh();
});
form.addEventListener("reset", () => setTimeout(refresh, 0));
document.querySelector("#download").onclick = () => {
  if (download) save(...download);
};
document.querySelector("#print").onclick = () => window.print();

function render(input) {
  const { hz, rate, amp } = input;
  const { alias, points, wave } = sample(input);
  const y = (v) => 121 - (88 * v) / amp;
  let body = "";
  for (let i = 0; i <= 12; i++)
    body += `<path stroke="#32505b" d="M${26 + i * 49} 20v200"/>`;
  body += '<path stroke="#8ba5ad" d="M26 121H614"/>';
  const curve = (f, color, dash) => {
    let coords = [];
    for (let i = 0; i <= 1500; i++)
      coords.push(
        (26 + (588 * i) / 1500).toFixed(2) +
          "," +
          y(wave(f, (i * 12) / (rate * 1500))).toFixed(2),
      );
    return `<polyline fill="none" stroke="${color}" stroke-width="2.6" stroke-dasharray="${dash}" points="${coords.join(" ")}"/>`;
  };
  if (hz <= rate * 4) body += curve(hz, "#69ddcb", "none");
  body += curve(alias, "#ffc56d", "7 6");
  points.forEach(
    ([t, v], i) =>
      (body += `<circle cx="${26 + i * 49}" cy="${y(v)}" r="5" fill="#fff"/>`),
  );
  body += `<text x="24" y="242" fill="#bed7dd">0 ms</text><text x="614" y="242" text-anchor="end" fill="#bed7dd">${fmt(12000 / rate, 5)} ms</text>`;
  download = [
    "samples.csv",
    "time_s,voltage_V\n" + points.map((p) => p.join(",")).join("\n"),
  ];
  return (
    metrics([
      ["Apparent tone", fmt(Math.abs(alias)) + " Hz"],
      ["Nyquist limit", rate / 2 + " Hz"],
      [
        "Region",
        hz * 2 > rate ? "Aliased" : hz * 2 === rate ? "Boundary" : "Baseband",
      ],
    ]) +
    diagram("Input and folded wave with thirteen samples", body) +
    `<p class="note">${hz > rate * 4 ? "Input curve hidden above four cycles per sample." : "Solid teal = input."} Dashed amber = folded wave. White dots = samples.</p>` +
    table(
      ["Sample", "Time (ms)", "Voltage (V)"],
      points.map(([t, v], i) => [i, fmt(t * 1000, 6), fmt(v, 6)]),
    )
  );
}
refresh();
