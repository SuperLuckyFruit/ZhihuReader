<p align="center">
  <img src="extension/icons/sudu-128.png" width="76" height="76" alt="Sudu Reader icon">
</p>
<h1 align="center">Sudu Reader · 素读</h1>
<p align="center">Adjust text size, column width and sidebars on Zhihu, with an in-page outline for long answers.</p>
<p align="center">
  <a href="#installation">Installation</a> · <a href="#features">Features</a> · <a href="#usage">Usage</a> · <a href="#how-it-works">How it works</a> · <a href="#privacy-and-permissions">Privacy</a> · <a href="#faq">FAQ</a> · <a href="#contributing">Contributing</a> · <a href="README.md">简体中文</a>
</p>
<p align="center">
  <a href="https://github.com/SuperLuckyFruit/sudu-reader/releases/download/v1.6.2/sudu-reader-1.6.2.zip"><strong>Download v1.6.2</strong></a> · <a href="CHANGELOG.md">Changelog</a> · <a href="LICENSE">MIT</a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/preview-dark.png">
  <img src="docs/images/preview-light.png" alt="An answer with its outline on the left and the Sudu Reader toolbar popup on the right.">
</picture>

<sub>This example uses fictional content and the extension's styles. The controls are in Simplified Chinese. [Light preview](docs/images/preview-light.png) · [Dark preview](docs/images/preview-dark.png)</sub>

Keep the homepage navigation, hide related links while reading, and collapse a long image without losing the next paragraph. Each page type has its own sidebar preferences.

## Installation

Sudu Reader is a Manifest V3 extension for desktop Chromium browsers with modern CSS support. It has been tested in Ego. You can load it manually in Chrome or Edge.

1. Download `sudu-reader-1.6.2.zip` from [Releases](https://github.com/SuperLuckyFruit/sudu-reader/releases/latest) and extract it to a permanent folder.
2. Open `chrome://extensions/` in Chrome or Ego, or `edge://extensions/` in Edge.
3. Turn on **Developer mode**, select **Load unpacked**, then choose the folder that directly contains `manifest.json`.
4. Pin the green book icon to the toolbar. Refresh open Zhihu tabs and click the icon to adjust your settings.

If you downloaded the source from **Code → Download ZIP**, select the [`extension/`](extension/) subfolder. No build or package manager is needed.

**Updates**　Replace the files in the same folder, reload the extension on the extensions page, then refresh your Zhihu tabs. Keeping the existing installation and path preserves your preferences.

[Chrome instructions](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked) · [Edge instructions](https://learn.microsoft.com/en-us/microsoft-edge/extensions/getting-started/extension-sideloading)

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

Choose **仅相关问题** to keep related questions when available. The sidebar collapses when there are none. Answers and articles also support native text size, 16 px or 18 px.

### Navigate a long answer

- On answers with a native outline, open **目录** to jump to a heading. The outline follows your scroll in a wide margin. In a narrow window it moves above the answer, with optional **返回目录** links beside headings.
- Enable **将大图折叠为缩略图** under **目录与图片** to show thumbnails. Open a tall image, scroll down, then click **收起图片** to collapse it. Sudu Reader tries to keep the next paragraph in place.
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

**Why does an old tab still show the previous version?**

Check the loaded folder and version, reload the extension and refresh that tab. Updates are manual.

## Contributing

[Report a bug](https://github.com/SuperLuckyFruit/sudu-reader/issues/new?template=bug_report.md) or [suggest a feature](https://github.com/SuperLuckyFruit/sudu-reader/issues/new?template=feature_request.md). Include the browser, viewport width, page type and relevant settings. Redact accounts, messages and private links from screenshots. See the [contribution guide](CONTRIBUTING.md#english) for checks and packaging.

## License

[MIT](LICENSE). This independent project is unaffiliated with Zhihu, GitHub and browser vendors.
