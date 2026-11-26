# Landscape Academic Presentation Assistant

[简体中文](README.md) · [Changelog](CHANGELOG.md) · [Release workflow](docs/RELEASING.md)

**landscape-academic-ppt · v0.1.0 initial test release**

A Codex skill for students and researchers in landscape architecture, urban and rural planning, architecture, ecology, and adjacent fields. It turns papers, site records, project drawings, and research datasets into editable, source-grounded PowerPoint presentations for case studies, journal clubs, planning and design, coursework, and research visualization.

## Features

- Organizes research questions, evidence, findings, and limitations for the requested audience, language, slide count, and talk length. The skill can work from the available source files and template when revising a deck.
- The local builder produces widescreen 16:9 files with native text, tables, column, bar and line charts, and flow diagrams. Photographs and detailed figures are placed as separate images.
- Short citations appear on slides and full references go in speaker notes. The builder checks block bounds, overlaps, and the cited source records. JSON, assets, a build script, and slide renders can be retained for review and rebuilding.

## Installation

1. Extract `landscape-academic-ppt-v0.1.0.zip` or check out the repository at tag `v0.1.0`.
2. Copy the entire `skills/landscape-academic-ppt/` directory into `~/.agents/skills/` for user scope or `.agents/skills/` in your target project. Verify the resulting path ends in `landscape-academic-ppt/SKILL.md`. A separate project can host a test copy if a skill of the same name is already installed.
3. Start or reopen Codex in the target project and invoke `$landscape-academic-ppt`. See the [official Codex installation notes](https://developers.openai.com/api/reference/cli).

From the release checkout or extracted ZIP root, this PowerShell example installs the skill into the **current project**. To install in a different project, point `$target` at its `.agents/skills/landscape-academic-ppt` directory.

```powershell
$target = '.agents/skills/landscape-academic-ppt'
if (Test-Path -LiteralPath $target) { throw 'A skill already exists at the target path.' }
New-Item -ItemType Directory -Force -Path (Split-Path $target) | Out-Null
Copy-Item -Recurse -LiteralPath 'skills/landscape-academic-ppt' -Destination $target
```

## Usage

```text
$landscape-academic-ppt Make an eight-slide journal club deck from my paper, supplement, and chart data.
Use editable charts for the main results, cite sources on each slide, and add the DOI and figure references to the notes.
Render each slide for review and include the outline.json, assets, and rebuild script.
```

Attach any existing deck or template, site records or papers, the audience, and the desired slide count and talk length. You can also ask for an outline, evidence review, or deck critique.

## Run the example

The [fictional community rain garden](examples/rain-garden/README.md) uses a project-created diagram and synthetic inputs. It demonstrates editable text, tables, charts, a flow diagram, and image attribution. [Download the example PPTX](examples/rain-garden/rain-garden.pptx)

Run from the root of the checkout or extracted ZIP. The command writes a separate deck for comparison with the included example.

```sh
pnpm --dir skills/landscape-academic-ppt install --frozen-lockfile --ignore-scripts
node skills/landscape-academic-ppt/scripts/build.cjs examples/rain-garden/outline.json rain-garden.pptx
```

To build from a copy installed under `.agents/skills/`, run `pnpm install --frozen-lockfile --ignore-scripts` inside that installed skill directory. On Windows with desktop PowerPoint, export the generated slides to PNGs from PowerShell.

```powershell
& ./skills/landscape-academic-ppt/scripts/render-powerpoint.ps1 -Pptx ./rain-garden.pptx -OutputDir ./rendered
```

## Dependencies and limits

| Task | Requirements |
| --- | --- |
| Invoke the skill in a chat | Codex with Skills support |
| Build locally | Node.js 24 or newer, pnpm 11 (lockfile generated with 11.25.0), PptxGenJS 4.0.1, image-size 1.2.1, and JSZip 3.10.1 |
| Render slides | PowerShell and desktop PowerPoint on Windows. Other environments can use an available PPTX renderer, such as LibreOffice with Poppler |
| Fonts | The builder uses Microsoft YaHei. Inspect the rendered slides if the viewer substitutes a font |

The direct build command runs without Codex or an API key. The first dependency installation requires access to the npm registry. Once dependencies are installed, local PPTX generation can run offline.

- The lightweight builder generates new 16:9 PPTX files from JSON. Editing existing templates, creating detailed thematic maps, or producing more elaborate layouts calls for other presentation tooling.
- Images must be local PNG or JPEG files inside the outline's directory or its subdirectories. They are embedded as separate picture objects.
- Source and geometry checks cover measurable issues. Review rendered slides for wrapping and visual overflow, and verify factual claims and material rights.
- v0.1.0 installation, generation, and PowerPoint rendering were tested on Windows. [Validation notes](docs/VALIDATION.md)

The project uses the [MIT license](LICENSE). See the [third-party notices](THIRD_PARTY_NOTICES.md) for upstream credits, dependency licenses, and example material rights.
