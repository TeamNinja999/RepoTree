"use strict";

const $ = id => document.getElementById(id);
const paths = {
  book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
  moon: "M21 14A9 9 0 0 1 10 3a9.2 9.2 0 1 0 11 11Z",
  shield: "M12 2Q8 5 4 5v6q0 7 8 11 8-4 8-11V5q-4 0-8-3ZM8.5 12l2.5 2.5 5-5",
  folder: "M2 6q0-2 2-2h5l3 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2Z",
  open: "M2 18V6q0-2 2-2h5l3 3h7q2 0 2 2M2 18l3-7h18l-3 9H4q-2 0-2-2Z",
  sliders: "M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",
  terminal: "M4 5l7 7-7 7m9-1h7",
  file: "M5 3h9l5 5v13H5ZM14 3v6h5",
  doc: "M5 3h9l5 5v13H5ZM14 3v6h5M9 13h6m-6 4h4",
  code: "M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16",
  json: "M9 3Q6 3 6 6v3q0 3-3 3 3 0 3 3v3q0 3 3 3M15 3q3 0 3 3v3q0 3 3 3-3 0-3 3v3q0 3-3 3",
  image: "M3 3h18v18H3ZM3 18l6-6 4 4 3-3 5 5M16 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0",
  hash: "M5 8h16M3 16h16M10 3L6 21M18 3l-4 18",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
  copy: "M9 9h12v12H9ZM5 15H3V3h12v2",
  x: "M6 6l12 12M6 18 18 6"
};

function icon(key, tint) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const path = document.createElementNS(svg.namespaceURI, "path");
  svg.setAttribute("class", "icon");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("viewBox", "0 0 24 24");
  if (tint) svg.style.setProperty("--tint", "var(--" + tint + ")");
  path.setAttribute("fill", "none");
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", "1.8");
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  path.setAttribute("d", paths[key]);
  svg.append(path);
  return svg;
}
document.querySelectorAll("[data-icon]").forEach(el => el.replaceWith(icon(el.dataset.icon)));

function rowIcon(row) {
  if (row.folder) return icon("folder", "green");
  if (/\.(png|jpe?g|gif|webp|svg|ico)$/i.test(row.name)) return icon("image", "purple");
  if (/\.(ts|tsx|jsx|py|go|rs)$/i.test(row.name)) return icon("code", "blue");
  if (/\.(js|mjs)$/i.test(row.name)) return icon("code", "yellow");
  if (/\.(html|vue|svelte)$/i.test(row.name)) return icon("code", "orange");
  if (/\.(css|scss)$/i.test(row.name)) return icon("hash", "purple");
  if (/\.(json|yaml|yml)$/i.test(row.name)) return icon("json", "yellow");
  return icon("doc");
}

const sample = directory("orbit-app");
[
  "public/favicon.svg", "public/logo.png", "src/components/Button.tsx",
  "src/components/Navbar.tsx", "src/styles/globals.css", "src/App.tsx",
  "src/main.tsx", "index.html", "package.json", "README.md", "tsconfig.json",
  "vite.config.ts", ".gitignore", "dist/index.html", "node_modules/react/index.js"
].forEach(path => addPath(sample, path.split("/")));

let root = sample;
let markdown = false;
let output = "";
let timer;
const ignore = new Set(["node_modules", "dist", "build", ".git"]);

function notify(message) {
  clearTimeout(timer);
  $("toast").textContent = message;
  timer = setTimeout(() => $("toast").textContent = "", 3600);
}

function render() {
  const rows = treeRows(root, {
    style: $("style").value, depth: Number($("depth").value),
    files: $("files").checked, hidden: $("hidden").checked, ignore
  });
  output = formatTree(rows, markdown);
  const folders = rows.filter(row => row.folder).length - 1;
  const files = rows.length - folders - 1;
  $("dirCount").textContent = folders + (folders === 1 ? " folder" : " folders");
  $("fileCount").textContent = files + (files === 1 ? " file" : " files");
  $("plain").setAttribute("aria-pressed", !markdown);
  $("markdown").setAttribute("aria-pressed", markdown);
  $("copy").querySelector("span").textContent = markdown ? "Copy Markdown" : "Copy tree";
  $("download").title = markdown ? "Download Markdown (.md)" : "Download text (.txt)";
  $("download").setAttribute("aria-label", $("download").title);
  $("sample").hidden = root !== sample;
  $("reset").hidden = root === sample;
  $("dropTitle").textContent = root === sample ? "Drop a folder here" : root.name;

  // Limit DOM work for large repositories. Copy and download always include every row.
  const lines = markdown ? output.split("\n") : rows;
  const fragment = document.createDocumentFragment();
  lines.slice(0, 2000).forEach((line, i) => {
    const div = document.createElement("div");
    div.className = "row";
    if (markdown) {
      div.textContent = line;
      if (!i || i === lines.length - 1) div.classList.add("fence");
    } else {
      const branch = document.createElement("span");
      branch.className = "branch";
      branch.textContent = line.branch;
      if (line.folder) div.classList.add("directory");
      div.append(branch, rowIcon(line), line.name);
    }
    fragment.append(div);
  });
  if (lines.length > 2000) fragment.append("  Preview limited to 2,000 lines. Export includes all lines.");
  $("output").replaceChildren(fragment);
  $("output").scrollTo(0, 0);
}

function showTags() {
  $("tags").querySelectorAll("button").forEach(button => button.remove());
  for (const name of ignore) {
    const button = document.createElement("button");
    const label = document.createElement("span");
    label.textContent = name;
    button.title = "Remove " + name;
    button.setAttribute("aria-label", button.title);
    button.append(label, icon("x"));
    button.onclick = () => {
      ignore.delete(name);
      showTags();
      render();
      $("ignore").focus();
    };
    $("ignore").before(button);
  }
}

function addNames() {
  const input = $("ignore");
  if (!input.value) return;
  input.value.split(",").map(name => name.trim()).filter(Boolean).forEach(name => ignore.add(name));
  input.value = "";
  showTags();
  render();
}
$("ignore").onkeydown = event => {
  if (!event.isComposing && ["Enter", ","].includes(event.key)) {
    event.preventDefault();
    addNames();
  }
};
$("ignore").onblur = addNames;
document.querySelectorAll("select, input[role=switch]").forEach(el => el.onchange = render);
$("plain").onclick = () => { markdown = false; render(); };
$("markdown").onclick = () => { markdown = true; render(); };
$("reset").onclick = () => { root = sample; render(); };
$("help").onclick = () => $("guide").showModal();
$("theme").onclick = () => {
  const light = document.documentElement.classList.toggle("light");
  $("theme").replaceChildren(icon(light ? "moon" : "sun"));
  $("theme").setAttribute("aria-label", light ? "Switch to dark mode" : "Switch to light mode");
};

$("choose").onclick = () => $("picker").click();
$("picker").onchange = event => {
  const picker = event.target;
  if (!picker.files.length) return;
  if (!picker.files[0].webkitRelativePath) {
    notify("Folder selection is unavailable. Try dropping a folder instead.");
    return;
  }
  const project = directory(picker.files[0].webkitRelativePath.split("/")[0]);
  for (const file of picker.files) addPath(project, file.webkitRelativePath.split("/").slice(1));
  picker.value = "";
  root = project;
  render();
};

// A directory reader can return several batches, even for a single folder.
async function readFolder(entry) {
  const folder = directory(entry.name);
  if (entry.kind === "directory") {
    for await (const item of entry.values()) {
      folder.children.set(item.name, item.kind === "directory" ? await readFolder(item) : { name: item.name });
    }
    return folder;
  }
  const reader = entry.createReader();
  while (true) {
    const batch = await new Promise((resolve, reject) => reader.readEntries(resolve, reject));
    if (!batch.length) return folder;
    for (const item of batch) {
      folder.children.set(item.name, item.isDirectory ? await readFolder(item) : { name: item.name });
    }
  }
}

let busy = false;
window.ondragover = event => {
  if (!event.dataTransfer.types.includes("Files")) return;
  event.preventDefault();
  $("drop").classList.add("drag");
};
window.ondragleave = event => {
  if (!event.relatedTarget) $("drop").classList.remove("drag");
};
window.ondrop = async event => {
  event.preventDefault();
  $("drop").classList.remove("drag");
  if (busy) return;
  const items = event.dataTransfer.items;
  if (items.length !== 1) return notify("Drop one folder, or use Choose folder.");
  busy = $("choose").disabled = $("reset").disabled = true;
  $("dropTitle").textContent = "Reading names…";
  try {
    // Capture both handles while the drop event still grants access.
    const legacy = items[0].webkitGetAsEntry?.();
    const handle = await items[0].getAsFileSystemHandle?.().catch(() => null);
    if (handle?.kind === "directory") {
      root = await readFolder(handle);
    } else if (legacy?.isDirectory) {
      root = await readFolder(legacy);
    } else {
      notify("Drop one folder, or use Choose folder.");
    }
  } catch {
    notify("Could not read that folder. Try Choose folder instead.");
  } finally {
    busy = $("choose").disabled = $("reset").disabled = false;
    render();
  }
};

$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(output);
  } catch {
    const area = document.createElement("textarea");
    area.value = output;
    document.body.append(area);
    area.select();
    try {
      if (!document.execCommand("copy")) throw new Error();
    } catch {
      return notify("Clipboard unavailable. Use the download button.");
    } finally {
      area.remove();
      $("copy").focus();
    }
  }
  notify(markdown ? "Markdown copied" : "Tree copied");
};

$("download").onclick = () => {
  const link = document.createElement("a");
  const url = URL.createObjectURL(new Blob([output + "\n"], { type: "text/plain;charset=utf-8" }));
  link.href = url;
  link.download = "repo-tree" + (markdown ? ".md" : ".txt");
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
};

showTags();
render();
