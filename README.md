# 风景园林学术汇报助手

[English](README.en.md) · [更新日志](CHANGELOG.md) · [版本管理](docs/RELEASING.md)

**landscape-academic-ppt · v0.1.0 初始测试版**

面向风景园林、城乡规划、建筑学、生态学及相关专业学生和研究人员的 Codex Skill。把论文、场地资料、项目图件和科研数据组织成有证据支撑、可编辑的 PowerPoint 汇报，适用于案例分析、论文与组会汇报、规划设计、课程专项研究和数据可视化。

## 功能

- 按汇报对象、语言、页数和时长梳理研究问题、证据、结论和局限。可沿用既有演示稿的可用模板和源文件。
- 本地构建脚本生成 16:9 PPTX，提供原生文字、表格、柱状图、条形图、折线图和流程图。照片及复杂原图作为独立图片插入。
- 页内呈现来源短引，讲者备注保存完整引用。构建时检查几何越界、内容块重叠和已引用来源，支持保留 JSON、素材、构建脚本和逐页渲染结果。

## 安装

1. 下载并解压 `landscape-academic-ppt-v0.1.0.zip`，或切换到 Git 仓库的 `v0.1.0` 标签。
2. 将 `skills/landscape-academic-ppt/` 整个目录复制到用户级 `~/.agents/skills/`，或目标项目的 `.agents/skills/`。确保路径以 `landscape-academic-ppt/SKILL.md` 结尾。若目的位置已有同名 Skill，可用单独项目测试。
3. 在目标项目中启动或重开 Codex 会话，输入 `$landscape-academic-ppt`。安装路径参见 [Codex 官方说明](https://developers.openai.com/api/reference/cli)。

在发布仓库或 ZIP 解压目录运行以下 PowerShell 命令，可安装到**当前项目**。若希望安装到其他项目，先将 `$target` 指向相应工作区的 `.agents/skills/landscape-academic-ppt`。

```powershell
$target = '.agents/skills/landscape-academic-ppt'
if (Test-Path -LiteralPath $target) { throw 'A skill already exists at the target path.' }
New-Item -ItemType Directory -Force -Path (Split-Path $target) | Out-Null
Copy-Item -Recurse -LiteralPath 'skills/landscape-academic-ppt' -Destination $target
```

## 使用

```text
$landscape-academic-ppt 根据我提供的论文、补充材料和图表数据，制作 8 页中文组会 PPTX。
用可编辑图表展示核心结果，每页标注来源，把 DOI、图号和完整引用放进讲者备注。
请逐页渲染复查，并附 outline.json、素材和可重建脚本。
```

可提供已有 PPTX 或模板、场地或论文资料、期望页数、汇报时长及受众。Skill 可按用户需求只做提纲、资料梳理或评审。

## 运行示例

[社区雨水花园案例](examples/rain-garden/README.md) 使用原创图示与模拟输入，演示可编辑文字、表格、图表和流程，以及图片引用。[下载示例 PPTX](examples/rain-garden/rain-garden.pptx)

从仓库或 ZIP 解压后的根目录运行。用独立文件名输出，便于与附带的示例对照。

```sh
pnpm --dir skills/landscape-academic-ppt install --frozen-lockfile --ignore-scripts
node skills/landscape-academic-ppt/scripts/build.cjs examples/rain-garden/outline.json rain-garden.pptx
```

如需让安装到 `.agents/skills/` 的副本运行本地构建，在该副本目录执行同样的 `pnpm install --frozen-lockfile --ignore-scripts`。Windows 安装 PowerPoint 后，可在 PowerShell 对生成稿逐页导出 PNG。

```powershell
& ./skills/landscape-academic-ppt/scripts/render-powerpoint.ps1 -Pptx ./rain-garden.pptx -OutputDir ./rendered
```

## 依赖与局限

| 用途 | 依赖 |
| --- | --- |
| 在对话中调用 Skill | 支持 Skills 的 Codex 会话 |
| 本地构建 | Node.js 24 或以上，pnpm 11（锁文件由 11.25.0 生成），PptxGenJS 4.0.1、image-size 1.2.1、JSZip 3.10.1 |
| 逐页渲染 | Windows 上可用 PowerShell 与桌面版 PowerPoint。其他环境可用可用的 PPTX 渲染器，例如 LibreOffice 与 Poppler |
| 字体 | 轻量构建器使用 Microsoft YaHei，缺字或替换字体时需检查实际渲染 |

直接运行本地构建脚本无需 Codex 或 API Key。首次安装 npm 依赖需要访问注册表，已备妥依赖时可离线生成 PPTX。

- 轻量构建器将结构化 JSON 生成新的 16:9 PPTX。既有模板编辑、复杂专题地图和精细版式需要配合其他 PPTX 工具。
- 图片支持提纲同目录或其子目录下的本地 PNG/JPEG。内嵌图片保持为独立图片对象。
- 来源与几何检查覆盖部分可测问题。文字换行、实际渲染溢出、学术事实核验和素材授权仍需逐页复查。
- v0.1.0 的安装、生成及 PowerPoint 渲染实测覆盖 Windows。[测试记录](docs/VALIDATION.md)

许可采用 [MIT](LICENSE)。上游致谢、依赖许可证及示例素材权利见 [第三方声明](THIRD_PARTY_NOTICES.md)。
