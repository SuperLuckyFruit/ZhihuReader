<p align="center">
  <img src="extension/icons/sudu-128.png" width="76" height="76" alt="素读图标">
</p>
<h1 align="center">素读 · Sudu Reader</h1>
<p align="center">为知乎网页版调整阅读宽度、字号和侧栏，让长回答更容易读下去。</p>
<p align="center">
  <a href="#安装">安装</a> · <a href="#功能">功能</a> · <a href="#使用">使用</a> · <a href="#工作原理">工作原理</a> · <a href="#隐私与权限">隐私与权限</a> · <a href="#常见问题">常见问题</a> · <a href="#参与贡献">参与贡献</a> · <a href="README.en.md">English</a>
</p>

<p align="center">
  <a href="https://github.com/SuperLuckyFruit/sudu-reader/releases/download/v1.6.2/sudu-reader-1.6.2.zip"><strong>下载 v1.6.2 安装包</strong></a>　·　<a href="CHANGELOG.md">更新记录</a>　·　<a href="LICENSE">MIT</a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/preview-dark.png">
  <img src="docs/images/preview-light.png" alt="素读的阅读界面。左侧是跟随滚动的回答目录，中间是居中的问答正文，右侧是工具栏设置面板。">
</picture>

<sub>界面示意图使用虚构问答和素读的实际样式。设置面板从浏览器工具栏打开。[浅色预览](docs/images/preview-light.png) · [深色预览](docs/images/preview-dark.png)</sub>

读到一半想调大字号，可以让当前段落尽量留在眼前。长图看完收起来，接着读下一段。首页、搜索、问题和专栏各自保留一套侧栏设置，想在首页看热榜、进问题只看回答也可以。

## 安装

适用于支持 Manifest V3 和现代 CSS 的桌面 Chromium 浏览器。已在 Ego 中实测。Chrome 和 Edge 可通过开发者模式加载，界面为简体中文。

1. 从 [Releases](https://github.com/SuperLuckyFruit/sudu-reader/releases/latest) 下载 `sudu-reader-1.6.2.zip`，解压到准备长期保留的目录。
2. 打开扩展管理页。Chrome 和 Ego 可在地址栏输入 `chrome://extensions/`，Edge 输入 `edge://extensions/`。
3. 开启「开发者模式」，点击「加载已解压的扩展程序」，选择**直接包含 `manifest.json` 的文件夹**。
4. 在工具栏固定「素读」，刷新已打开的知乎页面，点击绿色书本图标即可调整设置。

从 GitHub 的 **Code → Download ZIP** 下载源码时，解压后选择仓库中的 [`extension/`](extension/) 子目录。无需安装开发工具或构建。

**更新**　用新安装包里的文件替换原安装目录中的文件，在扩展管理页点击素读的重新加载按钮，再刷新知乎。保留原路径和扩展即可沿用已有设置。

[Chrome 加载指南](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked) · [Edge 加载指南](https://learn.microsoft.com/microsoft-edge/extensions/getting-started/extension-sideloading)

## 功能

| 设置面板 | 可以调整什么 | 初次安装 |
| --- | --- | --- |
| 阅读排版 | GitHub 风格、字号、问题正文居中和宽度、调整排版时保持位置 | GitHub 风格、16 px、保持位置开启。居中关闭 |
| 目录与图片 | 页内目录、返回目录、图片居中、缩略图、长图收起按钮 | 页内目录、限制放大、保持图片位置开启。折叠关闭 |
| 页面精简 | 分页设置左右栏、首页发布框、热搜和页脚、站点标识、标签页图标 | 保留左右栏，隐藏站点标志和看山，使用文档图标 |
| 极简办公 | 临时隐藏角标、搜索热词和空框历史、创作入口、首页发布框、侧栏热搜 | 模式关闭，可提前勾选需要隐藏的项目 |

### 按页面设置侧栏

| 页面 | 左侧导航 | 右侧栏 |
| --- | --- | --- |
| 首页、关注、热榜、专栏广场、圈子 | 显示 / 隐藏 | 显示 / 隐藏 |
| 搜索结果 | 显示 / 隐藏 | 显示 / 隐藏 |
| 问题与单条回答 | 显示 / 隐藏 | 显示 / 仅相关问题 / 隐藏 |
| 专栏文章 | 显示 / 隐藏 | 显示 / 隐藏 |

## 使用

### 把问题正文调宽

1. 进入「页面精简」，把「问题与回答」的右侧栏设为「隐藏」。
2. 返回「阅读排版」，开启「右栏收起时居中正文」。
3. 在 800、1040 和 1280 px 中选择一个宽度。窗口较窄时，阅读栏会缩窄并保留两侧留白。

想保留关联内容，可以改选「仅相关问题」。有相关问题时保留右栏，没有时自动收起。字号适用于回答和专栏文章，可选网页原样、16 px 或 18 px。

### 用目录和缩略图读长回答

- 对自带目录的回答，点击「目录」即可在页内跳转。左侧空间充足时目录跟随滚动，空间不足时目录位于回答开头，章节旁可以显示「返回目录」。
- 在「目录与图片」开启「将大图折叠为缩略图」。展开长图后，「收起图片」可以跟随滚动。滚过图片顶部再收起时，素读会尽量保持下方段落的位置。
- 「图片居中，避免放大变糊」会以实际加载的图片宽度为上限。仍可点击图片进入知乎原有的大图查看器。

### 临时减少干扰

在「极简办公」勾选需要收起的内容，再打开模式。关闭后，原来的「页面精简」设置继续生效。消息和私信按钮、输入关键词后的搜索联想，以及**原始标签页标题**都会保留。

## 工作原理

- [页面脚本](extension/reading.js) 在文档开始加载时读取偏好，给页面设置对应属性。[阅读样式](extension/reading.css) 和 [主题样式](extension/github-theme.css) 用这些属性控制排版。
- [回答目录](extension/answer-catalog.js) 使用页面已有的目录和标题，根据实际留白切换位置。[图片处理](extension/fold-images.js) 只对符合条件的正文图片添加折叠控件。
- [位置保持](extension/reading-position.js) 在当前页面记录可见文字的位置，排版变化后尝试恢复。关闭页面后不保存进度。

## 隐私与权限

| 范围 | 用途 |
| --- | --- |
| `storage` | 用 `chrome.storage.local` 保存字号、宽度和各项开关 |
| `https://zhihu.com/*`、`https://www.zhihu.com/*`、`https://zhuanlan.zhihu.com/*` | 在这些页面读取和调整网页结构、样式、图片和目录 |

素读没有统计上报、远程脚本或自建服务，不上传文章、搜索内容和浏览记录。隐藏标识只改变本地显示，网址、浏览历史和知乎本身的网络请求仍会保留。详见 [隐私说明](PRIVACY.md) 和 [扩展清单](extension/manifest.json)。

## 常见问题

<details>
<summary>正文宽度为什么是灰色的？</summary>

先在「页面精简」将问题右侧栏改为「隐藏」或「仅相关问题」，再开启正文居中。宽度选项只在问题和回答页的右栏收起后生效。

</details>

<details>
<summary>为什么有些回答看不到目录？</summary>

素读沿用知乎提供的目录。普通段落、加粗文字和没有原生目录的回答不会自动生成目录。

</details>

<details>
<summary>如何临时恢复原来的知乎页面？</summary>

点击工具栏图标，关闭面板右上角的总开关。重新开启后会沿用原来的设置。若知乎改版或其他样式扩展造成冲突，可暂停其他扩展并刷新页面对照。

</details>

<details>
<summary>为什么更换了文件，页面还是旧的？</summary>

先在扩展管理页确认加载的目录和版本，点击重新加载，再刷新原有的知乎标签页。手动安装的版本需要手动更新。

</details>

## 参与贡献

欢迎提交 [问题反馈](https://github.com/SuperLuckyFruit/sudu-reader/issues/new?template=bug_report.md) 或 [功能建议](https://github.com/SuperLuckyFruit/sudu-reader/issues/new?template=feature_request.md)。报告排版问题时，请注明浏览器、窗口宽度、页面类型和已开启的选项。截图请先遮住头像、账号、消息和私人链接。

开发、验证与打包步骤见 [贡献指南](CONTRIBUTING.md)。

## 许可

采用 [MIT 许可证](LICENSE)。素读是独立的社区项目，与知乎、GitHub 及浏览器厂商均无隶属关系。
