# 更新记录 · Changelog

## [1.6.2](https://github.com/SuperLuckyFruit/ZhihuReader/releases/tag/v1.6.2)

首个公开发行版。已在 Ego 的桌面环境中验证。下列行为也会受知乎页面结构和异步内容影响。

- **首屏排版**　问题页和单条回答在右栏加载前即可确定阅读栏宽度，减少刷新时先窄后宽的现象。首页和专栏也提前预留布局空间。
- **目录与图片**　有目录标记的回答预留行内目录位置。开启折叠时，尽早将大图显示为缩略图。
- **设置加载**　在等待偏好时暂缓显示相关区域，读取完成后立即显示。读取失败或超过 120 毫秒的保护时间时放行原页面，偏好迟到时仍可能重新排版。
- **延续已有功能**　可独立选择 GitHub 风格、字号、正文宽度、分页面侧栏、阅读位置保持和极简办公模式。

### English

First public release, tested in Ego on desktop. It sets the reading width earlier on question and answer pages, reserves space for outlines and applies thumbnail folding earlier. A 120 ms fallback allows the original page to appear if preferences are slow. Late preferences and dynamic site content can still change the layout.

The release includes optional GitHub-inspired styling, text size and width controls, per-page sidebar settings, reading position retention and focus mode.
