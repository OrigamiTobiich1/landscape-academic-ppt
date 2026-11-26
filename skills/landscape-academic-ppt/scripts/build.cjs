const fs = require('node:fs');
const path = require('node:path');
const PptxGenJS = require('pptxgenjs');
const { imageSize } = require('image-size');
const JSZip = require('jszip');

const width = 40 / 3;
const height = 7.5;
const left = 0.6;
const right = width - left;
const fontFace = 'Microsoft YaHei';
const palette = {
  paper: 'FAF9F4', ink: '242E27', green: '435B4C',
  muted: '59665C', rule: 'CBD3C7', soft: 'E6EBE1',
};

function fail(message) {
  throw new Error(message);
}

function overlaps(a, b) {
  const [x1, y1, w1, h1] = a;
  const [x2, y2, w2, h2] = b;
  return Math.min(x1 + w1, x2 + w2) - Math.max(x1, x2) > 0.005 &&
    Math.min(y1 + h1, y2 + h2) - Math.max(y1, y2) > 0.005;
}

function localImage(sourceDir, file) {
  if (typeof file !== 'string' || path.isAbsolute(file) || !/\.(png|jpe?g)$/i.test(file)) {
    fail('Image file must be a local, relative PNG or JPEG path');
  }
  const fullPath = fs.realpathSync(path.resolve(sourceDir, file));
  const relativePath = path.relative(sourceDir, fullPath);
  if (path.isAbsolute(relativePath) || relativePath.split(path.sep)[0] === '..') {
    fail('Image must stay inside the outline directory');
  }
  return fullPath;
}

function addText(slide, text, box, options = {}) {
  slide.addText(text, { ...box, fontFace, fontSize: 18, color: palette.ink,
    margin: 0, valign: 'mid', ...options });
}

function addBlock(pptx, slide, block, sourceDir) {
  const [x, y, w, totalHeight] = block.box;
  const marker = (block.sourceIds ?? []).map(id => `[${id}]`).join(' ');
  const h = totalHeight - (marker ? 0.25 : 0);
  if (h < 0.15) fail('Insufficient height for content and its source marker');
  const box = { x, y, w, h };

  switch (block.type) {
    case 'text':
      if (typeof block.text !== 'string' || !block.text.trim()) fail('Text is empty');
      addText(slide, block.text, box, {
        fontSize: block.fontSize ?? 18, bold: block.bold ?? false,
        color: block.color ?? palette.ink, valign: 'top',
      });
      break;
    case 'image': {
      const file = localImage(sourceDir, block.file);
      const size = imageSize(fs.readFileSync(file));
      const rotated = [5, 6, 7, 8].includes(size.orientation);
      const ratio = rotated ? size.height / size.width : size.width / size.height;
      const imageWidth = Math.min(w, h * ratio);
      const imageHeight = imageWidth / ratio;
      slide.addImage({
        path: file, x: x + (w - imageWidth) / 2, y: y + (h - imageHeight) / 2,
        w: imageWidth, h: imageHeight, altText: block.alt ?? '',
      });
      break;
    }
    case 'chart': {
      const kinds = { bar: 'bar', column: 'bar', line: 'line' };
      const kind = block.kind ?? 'column';
      if (!Object.hasOwn(kinds, kind)) fail('Unsupported chart kind');
      const { labels, series } = block;
      if (!Array.isArray(labels) || !labels.length || !Array.isArray(series) ||
          !series.length || !series.every(s => s.name && Array.isArray(s.values) &&
            s.values.length === labels.length && s.values.every(Number.isFinite))) {
        fail('Chart labels and numeric data series must have matching lengths');
      }
      const nonNegativeBars = kind !== 'line' && series.every(s => s.values.every(v => v >= 0));
      slide.addChart(kinds[kind], series.map(({ name, values }) => ({ name, labels, values })), {
        ...box, barDir: kind === 'bar' ? 'bar' : 'col', barGrouping: 'clustered',
        chartColors: series.length === 1
          ? [palette.green] : [palette.green, '84937A', '607D8B', '92856F', '6D665C'],
        showLegend: series.length > 1, legendFontFace: fontFace, legendFontSize: 12,
        legendPos: 'b', showValue: kind !== 'line', dataLabelPosition: 'outEnd',
        dataLabelFormatCode: block.numberFormat ?? 'General', dataLabelColor: palette.ink,
        dataLabelFontFace: fontFace, dataLabelFontSize: 13,
        showValAxisTitle: Boolean(block.unit), valAxisTitle: block.unit,
        valAxisTitleFontFace: fontFace, valAxisTitleFontSize: 12,
        valAxisMinVal: nonNegativeBars ? 0 : undefined,
        catAxisLabelFontFace: fontFace, catAxisLabelFontSize: 12,
        valAxisLabelFontFace: fontFace, valAxisLabelFontSize: 10,
        valGridLine: { color: palette.rule, size: 0.5 },
      });
      break;
    }
    case 'table': {
      if (!Array.isArray(block.rows) || block.rows.length < 2 ||
          !Array.isArray(block.rows[0]) || !block.rows[0].length ||
          !block.rows.every(row => Array.isArray(row) && row.length === block.rows[0].length)) {
        fail('Table must have a header and rectangular rows of data');
      }
      if (block.colWidths && (block.colWidths.length !== block.rows[0].length ||
          block.colWidths.some(n => !Number.isFinite(n) || n <= 0) ||
          Math.abs(block.colWidths.reduce((total, n) => total + n, 0) - w) > 0.01)) {
        fail('Table column widths must match its column count and box width');
      }
      const rows = block.rows.map((row, index) => row.map(value => ({
        text: String(value), options: index === 0
          ? { bold: true, fill: { color: palette.soft }, color: palette.green } : {},
      })));
      slide.addTable(rows, {
        ...box, autoPage: false, rowH: h / rows.length, colW: block.colWidths,
        fontFace, fontSize: block.fontSize ?? 15, color: palette.ink,
        margin: [5, 8, 5, 8], valign: 'ctr',
        border: { type: 'solid', pt: 0.5, color: palette.rule },
      });
      break;
    }
    case 'flow': {
      if (!Array.isArray(block.steps) || block.steps.length < 2 || block.steps.length > 5 ||
          !block.steps.every(step => typeof step === 'string' && step.trim())) {
        fail('Flow needs 2–5 short text steps');
      }
      const gap = 0.44;
      const stepWidth = (w - gap * (block.steps.length - 1)) / block.steps.length;
      if (stepWidth < 0.75) fail('Flow nodes need more width');
      block.steps.forEach((step, index) => {
        const stepX = x + index * (stepWidth + gap);
        addText(slide, step, { x: stepX, y, w: stepWidth, h }, {
          fontSize: 17, bold: true, color: palette.green, margin: 7,
          align: 'center', fill: { color: palette.soft },
        });
        if (index < block.steps.length - 1) {
          slide.addShape(pptx.ShapeType.line, {
            x: stepX + stepWidth + 0.07, y: y + h / 2, w: gap - 0.14, h: 0,
            line: { color: palette.green, width: 1.2, endArrowType: 'triangle' },
          });
        }
      });
      break;
    }
    default:
      fail(`Unsupported block type: ${block.type}`);
  }

  if (marker) {
    addText(slide, marker, { x, y: y + h, w, h: 0.22 },
      { fontSize: 10, color: palette.muted, align: 'right' });
  }
}

async function writeDeck(pptx, output) {
  const zip = await JSZip.loadAsync(await pptx.write({ outputType: 'nodebuffer' }));
  const part = '[Content_Types].xml';
  const manifest = await zip.file(part).async('string');
  // PptxGenJS 4.0.1 declares one master per slide but emits a single master.
  const repaired = manifest.replace(
    /<Override PartName="\/(ppt\/slideMasters\/slideMaster\d+\.xml)"[^>]*\/>/g,
    (entry, name) => zip.file(name) ? entry : '',
  );
  if (repaired !== manifest) zip.file(part, repaired);
  fs.writeFileSync(output, await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
}

async function main() {
  const [input, output] = process.argv.slice(2);
  if (!input || !output || !/\.pptx$/i.test(output)) fail('Usage: node build.cjs outline.json deck.pptx');
  const sourceFile = fs.realpathSync(input);
  const deck = JSON.parse(fs.readFileSync(sourceFile, 'utf8').replace(/^\uFEFF/, ''));
  if (!deck.title || !deck.sources || !Array.isArray(deck.slides) || !deck.slides.length) {
    fail('Outline needs a title, a source map and at least one slide');
  }
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE';
  pptx.title = deck.title;
  pptx.lang = 'zh-CN';
  pptx.theme = { headFontFace: fontFace, bodyFontFace: fontFace, lang: 'zh-CN' };

  deck.slides.forEach((item, index) => {
    const slideNumber = index + 1;
    if (!item.title || !Array.isArray(item.blocks) || !item.blocks.length) {
      fail(`Slide ${slideNumber} needs a title and content`);
    }
    const allIds = [...new Set([
      ...(item.sourceIds ?? []), ...item.blocks.flatMap(block => block.sourceIds ?? []),
    ])];
    for (const id of allIds) {
      if (!Object.hasOwn(deck.sources, id) || !deck.sources[id].label || !deck.sources[id].detail) {
        fail(`Slide ${slideNumber} has an incomplete source reference: ${id}`);
      }
    }
    const slide = pptx.addSlide();
    slide.background = { color: palette.paper };
    if (item.section) {
      addText(slide, item.section, { x: left, y: 0.37, w: 12, h: 0.25 },
        { fontSize: 12, bold: true, color: palette.green });
    }
    addText(slide, item.title, { x: left, y: 0.67, w: right - left, h: 0.7 },
      { fontSize: 31, bold: true });

    item.blocks.forEach((block, blockIndex) => {
      const box = block.box;
      const [x, y, w, h] = Array.isArray(box) ? box : [];
      const location = `Slide ${slideNumber}, block ${blockIndex + 1}`;
      if (!Array.isArray(box) || box.length !== 4 || !box.every(Number.isFinite) ||
          w <= 0 || h <= 0 || x < left || y < 1.46 || x + w > right + 0.001 || y + h > 6.771) {
        fail(`${location} exceeds the content area`);
      }
      if ((block.type === 'image' || block.type === 'chart') && !block.sourceIds?.length) {
        fail(`${location} needs its own source reference`);
      }
      for (const prior of item.blocks.slice(0, blockIndex)) {
        if (block.overlayGroup && block.overlayGroup === prior.overlayGroup) continue;
        if (overlaps(box, prior.box)) fail(`${location} overlaps an earlier block`);
      }
      try {
        addBlock(pptx, slide, block, path.dirname(sourceFile));
      } catch (error) {
        fail(`${location}: ${error.message}`);
      }
    });

    slide.addShape(pptx.ShapeType.line, {
      x: left, y: 6.92, w: right - left, h: 0, line: { color: palette.rule, width: 0.8 },
    });
    if (allIds.length) {
      const shortSources = allIds.map(id => `[${id}] ${deck.sources[id].label}`).join('    ');
      addText(slide, shortSources, { x: left, y: 6.98, w: 11.65, h: 0.34 },
        { fontSize: 10, color: palette.muted });
    }
    addText(slide, String(slideNumber), { x: right - 0.4, y: 6.98, w: 0.4, h: 0.34 },
      { fontSize: 10, color: palette.muted, align: 'right' });
    const details = allIds.map(id => `[${id}] ${deck.sources[id].detail}`);
    slide.addNotes([item.notes, ...details].filter(Boolean).join('\n'));
  });

  await writeDeck(pptx, output);
  console.log(`Built ${deck.slides.length} slides: ${output}`);
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
