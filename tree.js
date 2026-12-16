"use strict";

// A Map keeps duplicate path segments together and treats names like "__proto__" as ordinary keys.
function directory(name) {
  return { name, children: new Map() };
}

function addPath(root, parts, isDirectory = false) {
  let parent = root;
  for (const [index, name] of parts.entries()) {
    if (!parent.children.has(name)) {
      const folder = isDirectory || index < parts.length - 1;
      parent.children.set(name, folder ? directory(name) : { name });
    }
    parent = parent.children.get(name);
  }
}

const styles = {
  classic: ["├── ", "└── ", "│   "],
  rounded: ["├── ", "╰── ", "│   "],
  ascii: ["|-- ", "`-- ", "|   "]
};
const byName = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

// Keep the original tree intact so filters can be changed without selecting the folder again.
function treeRows(root, { style = "classic", depth = 0, files = true, hidden = false, ignore = new Set() } = {}) {
  const [fork, end, rail] = styles[style];
  const rows = [];

  function visit(node, level, prefix, connector) {
    const folder = Boolean(node.children);
    const name = node.name.replace(/[\r\n\t]/g, " ") + (folder ? "/" : "");
    rows.push({ branch: prefix + connector, name, folder });
    if (!folder || (depth && level >= depth)) return;

    // Filter before deciding which sibling gets the final elbow.
    const visible = [...node.children.values()]
      .filter(item => (files || item.children) && (hidden || !item.name.startsWith(".")) && !ignore.has(item.name))
      .sort((a, b) => Number(!!b.children) - Number(!!a.children) || byName.compare(a.name, b.name));

    const next = prefix + (level === 0 ? "" : connector === end ? "    " : rail);
    visible.forEach((child, i) => visit(child, level + 1, next, i === visible.length - 1 ? end : fork));
  }

  visit(root, 0, "", "");
  return rows;
}

function formatTree(rows, markdown = false) {
  const text = rows.map(row => row.branch + row.name).join("\n");
  if (!markdown) return text;

  // A name can contain backticks. Always use a fence longer than any run in the tree.
  let length = 3;
  for (const match of text.matchAll(/`+/g)) length = Math.max(length, match[0].length + 1);
  const fence = "`".repeat(length);
  return fence + "text\n" + text + "\n" + fence;
}

if (typeof module !== "undefined") module.exports = { directory, addPath, treeRows, formatTree };
