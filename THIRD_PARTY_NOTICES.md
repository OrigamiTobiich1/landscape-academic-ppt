# 第三方声明 / Third-party notices

## 工作流参考 / Workflow reference

原 Skill 的本地构建说明引用了 Siril Sengolraj 的 `siril9/presentation-skill` v0.14.0，参考结构化源文件、PowerPoint 原生对象和渲染后修订源文件的工作方式。已对照该提交的 Skill 说明、PPTX 生成、渲染和模板入口。现有发布脚本为独立实现，保留原有署名及上游 MIT 文本。

The original build notes acknowledge Siril Sengolraj's `siril9/presentation-skill` v0.14.0 for its structured source, native PowerPoint objects, and revision-after-render workflow. The audit compared the pinned skill instructions, build, rendering, and template entry points. The locally maintained scripts are independent implementations. The upstream credit and MIT license text are retained. [Pinned upstream source](https://github.com/siril9/presentation-skill/tree/efd899c5ddf866af2ce0001c4c9340af775d4d55) · [Upstream MIT text](docs/licenses/presentation-skill-MIT.txt)

## 安装依赖 / Installed dependencies

依赖由 pnpm 按锁文件获取。Git 仓库与发布 ZIP 提供依赖清单和锁文件。再分发已安装的依赖时，应随对应代码保留包内要求的许可、版权及其他声明。

pnpm fetches dependencies using the lockfile. The Git repository and release ZIP include the dependency manifest and lockfile. If redistributing installed packages, retain their applicable license, copyright, and other required notices.

| 依赖 / Package | 许可 / License | 上游许可证 / Upstream license |
| --- | --- | --- |
| PptxGenJS 4.0.1 | MIT | [Brent Ely](https://github.com/gitbrent/PptxGenJS/blob/v4.0.1/LICENSE) |
| image-size 1.2.1 | MIT | [Aditya Yadav](https://github.com/image-size/image-size/blob/v1.2.1/LICENSE) |
| JSZip 3.10.1 | 双许可 / dual licensed, MIT or GPL-3.0-or-later | [JSZip authors](https://github.com/Stuk/jszip/blob/v3.10.1/LICENSE.markdown) |

本项目对 JSZip 选择 MIT 条款。锁文件内传递依赖的包元数据标识为 MIT、ISC 或同时适用 MIT 与 Zlib，文档许可以安装包内相应声明为准。本项目 MIT 许可证适用于项目自身内容。

The project uses the MIT option for JSZip. Locked transitive packages declare MIT, ISC, or combined MIT and Zlib terms in their package metadata. See the installed package notices for their respective terms. The project's MIT license covers its own material.

## 示例与字体 / Example and font

雨水花园示意图、模拟输入和示例演示稿随项目采用 MIT。构建器按名称使用系统中的 Microsoft YaHei。

The rain garden diagram, synthetic inputs, and example presentation are distributed under MIT. The builder references Microsoft YaHei by name and uses the system's installed font. [Example material and assumptions](examples/rain-garden/README.md)
