# 本地 PPTX 构建

这一轻量实现参考 [siril9/presentation-skill v0.14.0](https://github.com/siril9/presentation-skill/tree/efd899c5ddf866af2ce0001c4c9340af775d4d55) 的结构化源文件、原生 PowerPoint 对象和渲染后修源思路。这里的脚本为独立实现。

## 构建

优先用现有 Node.js、PptxGenJS、image-size 和 JSZip。若安装的是本项目发布版且本地依赖尚未就绪，可在 Skill 根目录用 Node.js 24 和 pnpm 11 执行 `pnpm install --frozen-lockfile --ignore-scripts`。直接执行 `node scripts/build.cjs <源文件> <输出文件>` 可复用该目录的依赖。Codex 桌面可用 `load_workspace_dependencies` 获取当前 Node 与模块目录。模块未在默认查找路径时，把工具返回的 Node 模块目录传给当前进程的 `NODE_PATH`。可用 `node -e "require('pptxgenjs'); require('image-size'); require('jszip')"` 核对现有依赖。将 [build.cjs](../scripts/build.cjs) 复制到稿件源目录并随稿保存，然后运行命令。

```text
node build.cjs outline.json deck.pptx
```

如果用其他现有 PPTX 工具，保留对应生成脚本、结构化源和重建方式。

## 结构化源

```json
{
  "title": "汇报题目",
  "sources": {
    "S1": {"label": "作者或机构，短标题", "detail": "全文引用或可复查的位置"}
  },
  "slides": [
    {
      "title": "本页主旨",
      "sourceIds": ["S1"],
      "notes": "讲者备注",
      "blocks": [
        {"type": "text", "box": [0.65, 1.75, 5.5, 0.75], "text": "有来源支持的摘要"}
      ]
    }
  ]
}
```

画布为 13.333… × 7.5 英寸。页眉、来源脚注和页码自动生成。块的 `box` 按 `[x,y,w,h]` 排列，默认安全区从左上 `(0.6, 1.46)` 到右下 `(12.74, 6.77)`。采用 12 列对齐或共用边距切分主次栏，可按证据自由分配宽度。标题可带 `section`。页面 `sourceIds` 对应整页文字及共有证据，块 `sourceIds` 对应独立证据，块有对应编号时另在块角标显示。图像署名、数据的页码或编号填入来源详情。

| 块类型 | 必填字段 | 可选字段 |
| --- | --- | --- |
| `text` | `text` | `fontSize`, `bold`, `color`（六位 RGB） |
| `image` | `file`（相对于源文件目录的 PNG 或 JPEG 路径）, `sourceIds` | `alt`。等比完整放置。可另加文字块作图注 |
| `chart` | `labels`（类别数组）, `series`（由 `name`、`values` 对象组成）, `sourceIds` | `unit`, `kind`（`bar`、`column` 或 `line`，默认 `column`）, `numberFormat`（图上数值标签的格式） |
| `table` | `rows`（二维数组，首行为表头） | `colWidths`（英寸，合计与块宽一致）, `fontSize` |
| `flow` | `steps`（短文字数组，2–5 项） | 每个节点和连接图形都可编辑 |

块之间默认为非重叠。确有意图的叠层在参与叠放的块上设置相同的 `overlayGroup`，并在渲染图中检查。原生对象源文件仍可用代码扩展。复杂专题地图和需要超出五种块类型的构图，可直接复用库的原生对象 API。

## 渲染与复核

在 Windows 上优先用已有 PowerPoint 渲染，打开最终文件或使用同目录下的 [render-powerpoint.ps1](../scripts/render-powerpoint.ps1) 输出逐页 PNG。PowerPoint COM 若不可用，可用已有的 LibreOffice 转 PDF 后用 Poppler 输出 PNG，或用当前可用的演示文稿渲染工具读取最终 PPTX。检查每一页，修正源文件后覆盖生成稿并复查。对短稿可用一次合并预览定位问题，再查看存在疑问的单页。

```powershell
& ./render-powerpoint.ps1 -Pptx ./deck.pptx -OutputDir ./rendered
```
