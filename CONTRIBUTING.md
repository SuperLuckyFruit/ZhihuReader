# 参与素读开发

[English](#english)

## 本地调试

1. 在扩展管理页开启开发者模式，加载 [`extension/`](extension/)。扩展使用原生 JavaScript 和 CSS，运行时无需构建。
2. 修改文件后，重新加载扩展并刷新已打开的测试页面。测试之前请暂停同一浏览器配置中的其他素读副本。
3. 修改设置时，同时核对 [默认值](extension/settings.js)、[面板](extension/popup.html)、[依赖关系](extension/popup.js) 和两份 README。

## 检查与打包

在仓库根目录运行。需要 Python 3.9 或更新版本和带有 `node --check` 的现代 Node.js，无需额外安装依赖。

```sh
python3 scripts/check.py
python3 scripts/check.py --package
```

第一条命令检查脚本语法、资源引用、图标尺寸、权限和注入范围。第二条还会把清单列出的运行文件和仓库的 MIT 许可证写入 `dist/` 中的 ZIP，并输出 SHA-256。手动安装时选择解压后含有 `manifest.json` 的目录。新增扩展文件时请同步更新 [打包清单](scripts/check.py)。

## 建议的回归检查

- 在首页、搜索、问题、单条回答和专栏页分别切换左右栏。关闭总开关，检查页面恢复情况。
- 在 1024、1280 和 1710 px 窗口中调整字号、居中和宽度。刷新页面，检查标题与正文左缘、操作栏内边距及横向滚动。
- 在自带目录的回答中跳转并返回，再检查没有目录的回答。展开图片、向下滚动、收起图片，确认下一段和评论入口可用。
- 开关极简办公模式，确认原设置、标签页标题和输入关键词后的搜索联想仍可用。
- 提交前检查暂存区和作者信息。请用虚构内容复现，移除账号、私密链接、本地路径、浏览器配置和访问凭据。

## English

Load [`extension/`](extension/) unpacked. Reload the extension and refresh test tabs after edits. The extension runs without a build step. From the repository root, run `python3 scripts/check.py` with Python 3.9+ and a modern Node.js. Add `--package` to create the installable ZIP under `dist/` and print its SHA-256. New assets must be included in the packaging list.

Check sidebar controls on home, search, question, answer and article pages. At viewport widths of 1024, 1280 and 1710 px, verify refresh stability, heading alignment, action buttons, outline navigation, image collapse and focus-mode restoration. Keep both READMEs in sync. Use synthetic examples and remove private data before submitting.
