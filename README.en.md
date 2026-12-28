<p align="center">
  <img src="extension/icons/sudu-128.png" width="76" height="76" alt="ZhihuReader icon">
</p>
<h1 align="center">ZhihuReader · 素读</h1>
<p align="center">Adjust text size, column width and sidebars on Zhihu, with an in-page outline for long answers.</p>
<p align="center">
  <a href="#browser-guide">Browser guide</a> · <a href="#features">Features</a> · <a href="#usage">Usage</a> · <a href="#how-it-works">How it works</a> · <a href="#privacy-and-permissions">Privacy</a> · <a href="#faq">FAQ</a> · <a href="#contributing">Contributing</a> · <a href="README.md">简体中文</a>
</p>
<p align="center">
  <a href="https://github.com/SuperLuckyFruit/ZhihuReader/releases/download/v1.6.2/sudu-reader-1.6.2.zip"><strong>Download v1.6.2</strong></a> · <a href="CHANGELOG.md">Changelog</a> · <a href="LICENSE">MIT</a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/preview-dark.png">
  <img src="docs/images/preview-light.png" alt="An answer with its outline on the left and the ZhihuReader toolbar popup on the right.">
</picture>

<sub>This example uses fictional content and the extension's styles. The controls are in Simplified Chinese. [Light preview](docs/images/preview-light.png) · [Dark preview](docs/images/preview-dark.png)</sub>

Keep the homepage navigation, hide related links while reading, and collapse a long image without losing the next paragraph. Each page type has its own sidebar preferences.

<a name="installation"></a>

## Browser guide

The popup is in Simplified Chinese. This desktop Chromium extension uses Manifest V3. Ego has been tested directly. The Chrome and Edge steps below follow their official documentation. Use a recent browser version.

### 1. Download and extract

Download **`sudu-reader-1.6.2.zip`** from [Releases](https://github.com/SuperLuckyFruit/ZhihuReader/releases/latest). Version 1.6.2 retains its original filename after the rename to ZhihuReader.

| Download | Folder to select |
| --- | --- |
| The `sudu-reader-1.6.2.zip` release asset | The extracted folder containing `manifest.json` at its top level |
| Code → Download ZIP or Source code | The [`extension/`](extension/) subfolder inside the extracted repository |

No build step is needed. Keep that folder in a permanent location so your browser can continue loading it.

### 2. Load the extension and pin the icon

Paste the address for your browser into the address bar and press Enter.

| Browser | Extensions page | Install | Find the icon |
| --- | --- | --- | --- |
| [Chrome](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked) | `chrome://extensions/` | Turn on **Developer mode** at the top right and click **Load unpacked** | Open the puzzle-piece menu and pin **素读** |
| [Edge](https://learn.microsoft.com/en-us/microsoft-edge/extensions/getting-started/extension-sideloading) | `edge://extensions/` | Turn on **Developer mode** in the sidebar and click **Load unpacked** | Find **素读** in Extensions and select **Show in toolbar** |
| Ego | `chrome://extensions/` | Enable **开发者模式** and click **加载未打包的扩展程序** | Open **素读 → 详情** and enable **固定到工具栏** |

Select the folder from step 1. Once **素读** appears as enabled, refresh any Zhihu tabs that were already open.

### 3. Try the popup

1. Open a Zhihu question and click the green book in the browser toolbar. A popup opens in place.
2. Under **阅读排版**, change the text size from 16 px to 18 px. The answer updates and the choice is saved automatically.
3. Follow the [illustrated width guide](#widen-the-reading-column) to widen the column. To pause, use the switch at the top right of the popup. Switching it back on restores your choices.

**Missing icon?** Open **素读** from the browser's extensions menu. In Ego you can also use **素读 → 详情 → 扩展程序选项**.

### Updates and troubleshooting

- **Update manually.** Extract the new release into the original folder with `manifest.json` in the same location. Reload the extension on the extensions page, then refresh Zhihu. Keep the current installation.
- **Manifest missing.** Extract the ZIP first. If the folder contains the README and project files, select its `extension/` subfolder.
- **No visible changes.** Check both the browser's extension switch and the popup switch, confirm access to the current Zhihu site, then refresh. Temporarily pause other Zhihu styling extensions to check for conflicts.

## Features

| Tab in the popup | Controls | Initial settings |
| --- | --- | --- |
| 阅读排版 · Reading | GitHub-inspired theme, text size, centered answers, maximum width and scroll anchoring | Theme and anchoring on, 16 px text, centering off |
| 目录与图片 · Outline and images | In-page outline, back links, image sizing and folding | Outline and image sizing on, folding off |
| 页面精简 · Page controls | Sidebars, composer, trending searches, footer, branding and tab icon | Sidebars visible, site logo and mascot hidden, document favicon |
| 极简办公 · Focus mode | Hide selected badges, search prompts, creation shortcuts, composer and trends temporarily | Off |

### Sidebars by page

| Page | Left navigation | Right sidebar |
| --- | --- | --- |
| Home, following, trending, column directory and circles | Show / Hide | Show / Hide |
| Search | Show / Hide | Show / Hide |
| Questions and individual answers | Show / Hide | Show / Related questions only / Hide |
| Articles | Show / Hide | Show / Hide |

## Usage

### Widen the reading column

1. Open **页面精简** and set the right sidebar for **问题与回答** to **隐藏** (hide).
2. Under **阅读排版**, enable **右栏收起时居中正文** (center when the right sidebar is collapsed).
3. Select a maximum width of 800, 1040 or 1280 px. Narrow windows retain side margins.

![Hide the question sidebar, enable centering and choose 1280 px.](docs/images/reading-width.png)

The **设置右栏** shortcut in the Reading tab takes you straight to sidebar controls. The initial width is 1040 px. Choose **仅相关问题** to keep related questions when available. The sidebar collapses when there are none. Answers and articles also support native text size, 16 px or 18 px.

### Navigate a long answer

- On answers with a native outline, open **目录** to jump to a heading. The outline follows your scroll in a wide margin. In a narrow window it moves above the answer, with optional **返回目录** links beside headings.
- Enable **将大图折叠为缩略图** under **目录与图片** to show thumbnails. Open a tall image, scroll down, then click **收起图片** to collapse it. ZhihuReader tries to keep the next paragraph in place.
- Image sizing caps a picture at its loaded width. Zhihu's full-size viewer remains available.

### Temporarily hide distractions

Select items under **极简办公** and enable the preset. Switching it off restores your individual page choices. Message buttons, search suggestions after typing and the original browser tab title remain available.

## How it works

[The content script](extension/reading.js) applies saved preferences as document attributes at startup. [Layout rules](extension/reading.css) and [theme rules](extension/github-theme.css) use these attributes. [Outline placement](extension/answer-catalog.js) follows the available margin. [Image controls](extension/fold-images.js) handle eligible figures, and [scroll anchoring](extension/reading-position.js) tracks visible text in the current document only.

## Privacy and permissions

The only API permission is `storage`. Preferences stay in `chrome.storage.local`. The content scripts read and modify the DOM on `https://zhihu.com/*`, `https://www.zhihu.com/*` and `https://zhuanlan.zhihu.com/*`.

There is no telemetry, remote code or backend. Hiding elements leaves the URL, browser history and Zhihu's own network activity intact. See the [privacy notes](PRIVACY.md#english) and [manifest](extension/manifest.json).

## FAQ

**Why is the width selector disabled?**

Hide the question sidebar or choose related questions only, then turn on centering. The width applies to questions and answers when the sidebar is collapsed.

**Why is there no outline?**

An answer needs its own Zhihu outline. Bold paragraphs alone do not create one.

**Can I pause the extension?**

Use the switch in the top-right corner of the popup. Your choices are retained.

## Contributing

[Report a bug](https://github.com/SuperLuckyFruit/ZhihuReader/issues/new?template=bug_report.md) or [suggest a feature](https://github.com/SuperLuckyFruit/ZhihuReader/issues/new?template=feature_request.md). Include the browser, viewport width, page type and relevant settings. Redact accounts, messages and private links from screenshots. See the [contribution guide](CONTRIBUTING.md#english) for checks and packaging.

## License

[MIT](LICENSE). This independent project is unaffiliated with Zhihu, GitHub and browser vendors.
