# 素读隐私说明

适用版本为 1.6.2。[English](#english)

## 页面访问

[扩展清单](extension/manifest.json) 将内容脚本限定在以下 HTTPS 地址。匹配范围包括这些站点下的所有路径，具体功能按页面类型启用。

- `https://zhihu.com/*`
- `https://www.zhihu.com/*`
- `https://zhuanlan.zhihu.com/*`

素读在本地读取页面结构、界面文字、章节标题、图片尺寸和滚动位置，据此调整排版。启用极简办公的搜索选项后，脚本会判断搜索框是否为空，以控制热词和历史提示。隐藏历史提示不会删除历史记录。

## 存储与传输

- `storage` 是唯一声明的扩展 API 权限。[设置面板](extension/popup.js) 只将用户选择的开关、字号、宽度和侧栏模式写入 `chrome.storage.local`，不通过浏览器同步。
- 阅读位置只在当前文档中临时使用。插件不保存文章、搜索词、账号、浏览记录或跨会话阅读进度。
- 插件不包含遥测、广告 SDK、远程脚本或数据上传接口。知乎本身仍会加载页面和图片，并处理用户在网站上的操作。
- 隐藏图标或标识不会匿名化访问。页面地址、标题、浏览器历史和网络请求仍可能表明访问了知乎。

关闭总开关可暂停页面调整并保留偏好。卸载扩展会移除其本地设置。反馈问题时请勿公开 Cookie、令牌、登录信息或未脱敏的截图。

## English

Sudu Reader 1.6.2 runs on all HTTPS paths of `zhihu.com`, `www.zhihu.com` and `zhuanlan.zhihu.com`. It reads the DOM, interface labels, headings, image dimensions and scroll positions locally. The optional focus-mode search filter checks if the search field is empty. It does not erase search history.

The sole API permission, `storage`, saves preferences in `chrome.storage.local`. There is no sync, analytics, advertising SDK, remote code or upload endpoint. The extension keeps reading anchors in the current document only. It does not store articles, search terms, account details, browsing history or reading progress across sessions.

Zhihu still loads content and processes site interactions. Visual changes do not anonymize the URL, title, browser history or network activity. Pausing preserves preferences. Removing the extension clears its settings. Please keep credentials, cookies, tokens and identifying screenshots out of public issues.
