<p align="center">
  <img src="logo.svg" width="68" alt="">
</p>
<h1 align="center">RepoTree</h1>
<p align="center">
  <strong>Turn a folder into a README-ready tree.</strong><br>
  Local processing · Zero dependencies · Plain text &amp; Markdown
</p>
<p align="center">
  <a href="https://teamninja999.github.io/RepoTree/"><strong>Launch RepoTree ↗</strong></a>
  &nbsp; · &nbsp; <a href="https://github.com/TeamNinja999/RepoTree/archive/refs/heads/main.zip">Download ZIP</a>
  &nbsp; · &nbsp; <a href="#learn-from-the-code">Explore the code</a>
  &nbsp; · &nbsp; <a href="LICENSE">MIT license</a>
</p>

[![RepoTree showing a sample project, tree settings and live preview](docs/preview.png)](https://teamninja999.github.io/RepoTree/)

## Quick start

1. [Try it online](https://teamninja999.github.io/RepoTree/) or download the ZIP, extract it, and open **index.html** in a browser.
2. Explore the sample or select **Choose folder**. On desktop, you can also drag a single folder onto the page.
3. Pick a branch style, limit the depth, or switch off **Show files** for a shorter overview.
4. Select **Markdown** and **Copy Markdown** to paste directly into a GitHub README. The download button saves the selected format as `.md` or `.txt`.

## Example

With the maximum depth set to two levels, this repository looks like this.

```text
RepoTree/
├── docs/
│   └── preview.png
├── tests/
│   └── tree.test.js
├── app.js
├── index.html
├── LICENSE
├── logo.svg
├── README.md
├── style.css
└── tree.js
```

## Filters and privacy

- **Ignore names** matches a complete file or folder name at any depth, including capitalization. Type a name and press Enter. You can also paste a comma-separated list. Click a chip to remove it.
- **Show hidden items** reveals names beginning with a dot. To include `.git`, also remove its ignore chip. The other defaults are `node_modules`, `dist`, and `build`.
- **Max depth** counts levels below the selected folder. The folder count excludes the root. Only the first 2,000 lines appear in the preview. Copy and download include the full filtered tree.
- **Local processing** uses names and relative paths in memory. RepoTree makes no external requests and never reads file contents. Your browser may display an upload prompt when granting folder access. Check the names before publishing a tree.

Folder support varies by browser. The file picker can omit empty directories. Try dragging the folder into a desktop browser to include them. Large directories may take a while because filters apply after the browser lists the entries.

## Learn from the code

Start with [tree.js](tree.js). Each directory stores its children in a JavaScript `Map`. As paths are added, shared folders reuse the same entry. The recursive traversal filters siblings before drawing branches, so the last visible child always gets the correct connector.

[app.js](app.js) handles folder selection, drag and drop, preview rendering, and exports. [index.html](index.html) and [style.css](style.css) define the interface and both color themes. All icons are local SVGs.

To run the optional tests, use Node.js 20 or newer from the project directory.

```sh
node --test
```

## Hosting and contributions

Serve this folder as a static site, including on GitHub Pages. Keep `index.html` at the root of the published folder. There is no build step.

Issues and pull requests are welcome. For changes to tree formatting, include an example and a test in [tests/tree.test.js](tests/tree.test.js).

## License

[MIT](LICENSE)
