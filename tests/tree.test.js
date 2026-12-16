const test = require("node:test");
const assert = require("node:assert/strict");
const { directory, addPath, treeRows, formatTree } = require("../tree.js");

function example(options) {
  const root = directory("demo");
  for (const path of ["README.md", ".env", "src/10.js", "src/2.js", "src/.cache/log"]) {
    addPath(root, path.split("/"));
  }
  return formatTree(treeRows(root, options));
}

test("groups folders first and sorts filenames numerically", () => {
  assert.equal(example(), [
    "demo/",
    "├── src/",
    "│   ├── 2.js",
    "│   └── 10.js",
    "└── README.md"
  ].join("\n"));
});

test("ignoring the last sibling changes the branches above it", () => {
  const ignore = new Set(["README.md", "10.js"]);
  assert.equal(example({ ignore, style: "rounded" }), "demo/\n╰── src/\n    ╰── 2.js");
});

test("depth starts below the root and dot items can be shown", () => {
  assert.equal(example({ depth: 1, hidden: true, style: "ascii" }),
    "demo/\n|-- src/\n|-- .env\n`-- README.md");
});

test("folder-only mode preserves directories at the deepest level", () => {
  assert.equal(example({ files: false, hidden: true }), "demo/\n└── src/\n    └── .cache/");
});

test("handles an empty directory and special names", () => {
  const root = directory("example");
  addPath(root, ["__proto__"], true);
  addPath(root, ["صور", "صورة.png"]);
  assert.equal(treeRows(root).length, 4);
  assert.match(formatTree(treeRows(root)), /__proto__\//);
});

test("Markdown fences cannot be closed by a filename", () => {
  const root = directory("demo");
  addPath(root, ["a```b\nfile"]);
  assert.equal(formatTree(treeRows(root), true), "````text\ndemo/\n└── a```b file\n````");
});
