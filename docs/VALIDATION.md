# v0.1.0 测试记录 / Validation

2026-11-26 · Windows · Node.js 24.22.3 · pnpm 11.25.0 · PowerPoint 16.0

| 检查 / Check | 结果 / Result |
| --- | --- |
| 原有功能 / Existing functionality | `SKILL.md` 及两个运行脚本与已安装版本逐字节一致。发布副本补充依赖安装说明和界面显示名。 / The manifest and both runtime scripts matched the installed originals byte for byte. Packaging updates added dependency instructions and the display name. |
| 安装 / Installation | 通过 Skill 格式校验及锁文件安装。把发布文件复制到独立项目作用域的 `.agents/skills/` 后，从 pnpm 缓存离线重新安装并构建。 / The skill manifest validated and locked dependencies installed. A separate project-scoped copy installed offline from the pnpm store and rebuilt the deck. |
| Codex 调用 / Codex invocation | Codex App Server 发现并启用了项目作用域副本。显式调用请求进入运行状态，独立 CLI 连接模型端点超时，模型回复未验证。 / Codex App Server discovered the enabled project-scoped copy. Its explicit invocation started, but the standalone CLI timed out reaching the model endpoint. A model response was not verified. |
| PPTX / PowerPoint | 生成 3 页并在桌面版 PowerPoint 中逐页渲染、人工复查。自动检查验证了图片、原生表格和流程线、原生图表、图表内嵌工作簿、数据及逐页讲者备注。 / The three slides were generated, rendered in desktop PowerPoint, and visually reviewed. Structure checks confirmed a picture, native table and flow shapes, native chart with embedded workbook, data, and per-slide notes. |
| 错误输入 / Negative cases | 缺少图片来源、意外重叠及越界的输入被拒绝。 / Inputs with missing image attribution, unintended overlap, or out-of-bounds geometry were rejected. |

从仓库根目录复现构建及 PowerPoint 渲染的方法见 [中文 README](../README.md) 与 [English README](../README.en.md)。
