# Issue 18 排查结论（2026-10-16）

未确认远端当前版本有需要新增修复的入口或网址兼容性缺陷。原图直接支持浏览器权限未满足；后来“脚本不存在／URL 不匹配”的说法缺少对应截图和实际网址，仍不能确定根因。关闭状态不代表已验证恢复。

## 环境与边界

- 原生 Codex Desktop 本地会话，本次 turn_context：`gpt-6.1-sol`，`xhigh`；不是依据 config 默认值推测。
- 已读项目 AGENTS、远端 AGENTS、README、@debug 及 ultra 模式内部约束；没有 `.codegraph/`、依赖清单、锁文件或项目运行包装器。使用现有 Node v20.19.2 内置 HTTP 模块，无依赖安装。
- 同项目只有当前本地任务获授权实施；桥接任务只读。开始时工作区干净。
- 本地 main 仍为 5.2.14，比 origin/main 落后 1；没有拉取、覆盖或修改产品文件。最终仅新增本地 `work-products/` 排查材料；没有提交、push、tag、release 或 GitHub 评论。
- 测试只访问回环地址。未修改浏览器权限、访问真实课程、点击开始学习或提交按钮；临时服务器与测试页均已关闭。#20 等待反馈的边界未改变。

## 原图与问题状态

来源：[Issue 18](https://github.com/uxudjs/UnipusAIAutoPlayer/issues/18)。原图已实际下载并查看：[截图](issue-18-original.png)。

- 可见“新视野大学英语（第四版）读写教程2 → Less is more → Reading the text”、Vocabulary learning / Quiz，已经是具体章节内容，不能解释成“只停留在首页”。
- 篡改猴弹窗中可见「U校园AI自动刷时长工具」及绿色开关；顶部提示原文：`请启用“允许用户脚本”扩展设置。点击这里了解如何操作。`
- 没有浏览器地址栏，实际域名、路径、浏览器版本、扩展版本和脚本版本均无法从原图读出；不能声称原图网址匹配或不匹配。
- 核验时 API 为 closed / completed，2026-10-16 10:00:55 UTC 关闭，仍只有 3 条评论，没有恢复成功的文字确认。
- 官方 [Q209](https://www.tampermonkey.net/faq.php?q=Q209) 说明 Tampermonkey 5.3+ 在 Chrome 系浏览器需要 Allow User Scripts（Chrome 138+）或 Developer Mode。原图的警告与这一权限门槛一致，但无法证明反馈者后续环境是否仍处于相同状态。

## 网址、安装与初始化证据

已成功只读查询远端 main；它与现有 origin/main 一致，最新提交为 `05401fd`「新增视频倍速设置并修复悬浮球初始化」，版本 5.2.15。经 Git 对象校验，本次下载安装 URL 返回的脚本与该远端对象完全一致，快照：[remote-main.user.js](remote-main.user.js)。

- 远端元数据 6–7 行：仅匹配 `https://ucontent.unipus.cn/*` 和 `https://ipub.unipus.cn/*`；`uai.unipus.cn` 首页不匹配，与当前 README 的入口说明一致。没有反馈者实际 URL，不能判断是否需要新增域名。
- 远端 555–707 行：iframe 或 ipub 分支处理课件通信，随后 return；主框架才进入悬浮球逻辑。因此 ipub 上没有主面板是当前设计，不能单凭该现象判为缺陷。
- 远端 1294–1322 行：悬浮球去重，点击后才创建面板；后续点击切换显示。配置页不会自动弹出。
- 本地旧版 1758–1763 行只监听 window.load；远端 1957–1969 行已经处理 readyState=complete 的晚注入情况，并使用一次性 load 监听。
- README 三种语言的 GitHub 安装链接、@updateURL、@downloadURL 均指向同一 `.user.js` 路径。实际请求 HTTP 200，重定向到 raw.githubusercontent.com，Content-Type 为 text/plain; charset=utf-8，脚本头与面板版本都为 5.2.15。未测试蓝奏云镜像和反馈者本机的 GitHub 可达性。
- [官方 @match 文档](https://www.tampermonkey.net/documentation.php?q=include) 与 [@run-at 文档](https://www.tampermonkey.net/documentation.php?q=run_at) 支持上述匹配／注入时机分析。官方还描述了沙箱事件缓存，故下述普通浏览器注入复现不能等同于所有 Tampermonkey 版本的执行行为。

## 验证

夹具：[../tests/issue-18-fixture.mjs](../tests/issue-18-fixture.mjs)。从其最终位置使用相对路径读取仓库源文件和远端快照；通过普通 script 标签执行完整脚本，只增加 readyState 观测。浏览器结果：[browser-results.json](browser-results.json)。

| 场景 | 结果 |
| --- | --- |
| 本地 5.2.14，interactive 时注入、随后 load | 1 个悬浮球 |
| 本地 5.2.14，complete 后注入 | 0 个悬浮球，复现历史入口缺陷 |
| 远端 5.2.15，interactive 时注入 | 1 个悬浮球 |
| 远端 5.2.15，complete 后注入 | 1 个悬浮球 |
| 远端 5.2.15，重复注入两次 | 仅 1 个悬浮球 |
| 远端 5.2.15，顶层加 iframe | 顶层 1 个，iframe 0 个 |
| 远端点击入口 | 面板可见，标题 v5.2.15 |
| 再次点击 | 面板隐藏 |
| 再次点击 | 面板恢复，仍仅 1 个 |

9 项观测均符合预期；本地旧版的预期失败不算成当前版本通过。两份产品脚本及测试夹具均通过 Node `--check`。夹具状态显示改为持续更新后，另复核并截图：`ball=1; panel=1`。

截图：[旧版晚注入](local-5.2.14-late.png)、[远端晚注入面板](remote-5.2.15-panel.png)。该证据覆盖入口初始化与显示，未覆盖真实 Tampermonkey 安装／权限链路、真实课件 DOM、账号环境、学习记录或反馈者后续错误。

## 交上游的单条补问（未发送）

原图中脚本已列出，但顶部仍提示缺少“允许用户脚本”授权；请反馈开启该权限并刷新同一课程页后，提示是否消失、右下角悬浮球是否出现。
