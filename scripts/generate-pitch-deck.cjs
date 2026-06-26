const fs = require("node:fs");
const path = require("node:path");
const pptxgen = require("pptxgenjs");
const { PDFDocument, StandardFonts, rgb } = require("pdf-lib");

const root = path.resolve(__dirname, "..");
const assetDir = path.join(root, "public", "pitch", "assets");
const outputDir = path.join(root, "deliverables");

const assets = {
  problem: path.join(assetDir, "problem-chaos.png"),
  validation: path.join(assetDir, "validation-session.png"),
  architecture: path.join(assetDir, "agnes-architecture.png"),
};

const slides = [
  {
    image: assets.problem,
    panel: { x: 0.64, y: 0.82, w: 5.18, h: 5.08 },
    kicker: "Problem",
    title: "Students do not lack content. They lack a path.",
    lead:
      "Online learning is scattered across videos, PDFs, notes, and AI chats without a curriculum.",
    cards: [
      ["YouTube", "Endless videos, no sequence."],
      ["MOOCs", "Structured, but fixed and slow."],
      ["Chatbots", "Answers, not a course you can take."],
    ],
    foot: "Goal: turn messy intent into a guided learning journey.",
  },
  {
    image: assets.validation,
    panel: { x: 7.08, y: 0.68, w: 5.58, h: 5.95 },
    kicker: "Solution + Validation",
    title: "Coursify turns any goal into a course.",
    lead:
      "Agnes plans the curriculum, YouTube supplies learning sources, and Coursify wraps it into videos, summaries, quizzes, progress, cover art, and a public library.",
    metrics: [
      ["17", "students"],
      ["5", "days"],
    ],
    suggestions: [
      ["Suggestion", "Do not make me edit YouTube queries.", "Final: editable lesson titles only."],
      ["Suggestion", "Course generation should be faster.", "Final: Agnes + YouTube work runs in parallel."],
    ],
  },
  {
    image: assets.architecture,
    panel: { x: 0.62, y: 0.68, w: 5.86, h: 5.98 },
    kicker: "Agnes AI Core",
    title: "Agnes is the engine, not the wrapper.",
    lead:
      "Coursify uses Agnes before, during, and after generation: planning, recommendation, content creation, validation, and fallback handling.",
    agnes: [
      "Structured JSON curriculum",
      "Semantic video selection",
      "Summaries + quiz generation",
      "ImageGen course covers",
      "Validation, repair, fallbacks",
    ],
    stack: ["React", "Vite", "Hono", "Agnes API", "YouTube API", "Supabase", "Netlify"],
    future: "$5/month student SaaS: saved courses, private libraries, transcript mode, class workspaces.",
  },
];

const colors = {
  white: "FFFFFF",
  paper: "FBF7F0",
  surface: "F5EEE4",
  text: "111111",
  muted: "6D6259",
  brown: "4A2F22",
  orange: "D85F24",
};

function ensureFiles() {
  fs.mkdirSync(outputDir, { recursive: true });
  for (const asset of Object.values(assets)) {
    if (!fs.existsSync(asset)) {
      throw new Error(`Missing image asset: ${asset}`);
    }
  }
}

function addPanel(pptx, slide, panel) {
  slide.addShape(pptx.ShapeType.roundRect, {
    ...panel,
    rectRadius: 0.18,
    fill: { color: colors.white, transparency: 7 },
    line: { color: "FFFFFF", transparency: 100 },
    shadow: { type: "outer", color: "000000", opacity: 0.14, blur: 2, angle: 45, distance: 1 },
  });
}

function addKicker(slide, text, x, y, w) {
  slide.addText(text.toUpperCase(), {
    x,
    y,
    w,
    h: 0.24,
    fontFace: "Aptos",
    fontSize: 10,
    bold: true,
    charSpace: 1.2,
    color: colors.orange,
    margin: 0,
    breakLine: false,
  });
}

function addTitle(slide, text, x, y, w, h, size = 39) {
  slide.addText(text, {
    x,
    y,
    w,
    h,
    fontFace: "Aptos Display",
    fontSize: size,
    bold: true,
    color: colors.text,
    margin: 0,
    fit: "shrink",
    breakLine: false,
  });
}

function addLead(slide, text, x, y, w, h) {
  slide.addText(text, {
    x,
    y,
    w,
    h,
    fontFace: "Aptos",
    fontSize: 14.2,
    color: colors.muted,
    margin: 0,
    fit: "shrink",
    valign: "top",
    breakLine: false,
  });
}

function addMiniCard(pptx, slide, x, y, w, label, body) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x,
    y,
    w,
    h: 0.58,
    rectRadius: 0.11,
    fill: { color: colors.paper, transparency: 0 },
    line: { color: "000000", transparency: 92 },
  });
  slide.addShape(pptx.ShapeType.rect, {
    x,
    y,
    w: 0.05,
    h: 0.58,
    fill: { color: colors.orange },
    line: { transparency: 100 },
  });
  slide.addText(label.toUpperCase(), {
    x: x + 0.17,
    y: y + 0.1,
    w: 1.04,
    h: 0.16,
    fontFace: "Aptos",
    fontSize: 6.6,
    bold: true,
    charSpace: 0.6,
    color: colors.orange,
    margin: 0,
    fit: "shrink",
  });
  slide.addText(body, {
    x: x + 0.17,
    y: y + 0.27,
    w: w - 0.32,
    h: 0.2,
    fontFace: "Aptos",
    fontSize: 8.9,
    bold: true,
    color: colors.brown,
    margin: 0,
    fit: "shrink",
  });
}

function addPptxSlides(pptx) {
  pptx.layout = "LAYOUT_WIDE";
  pptx.author = "Coursify";
  pptx.subject = "Agnes AI Hackathon pitch deck";
  pptx.title = "Coursify Pitch Deck";
  pptx.company = "Coursify";
  pptx.lang = "en-US";
  pptx.theme = {
    headFontFace: "Aptos Display",
    bodyFontFace: "Aptos",
    lang: "en-US",
  };

  slides.forEach((data, index) => {
    const slide = pptx.addSlide();
    slide.background = { color: colors.white };
    slide.addImage({ path: data.image, x: 0, y: 0, w: 13.333, h: 7.5 });
    addPanel(pptx, slide, data.panel);

    const x = data.panel.x + 0.34;
    let y = data.panel.y + 0.36;
    const w = data.panel.w - 0.68;

    addKicker(slide, data.kicker, x, y, w);
    y += 0.35;
    addTitle(slide, data.title, x, y, w, index === 1 ? 1.36 : 1.82, index === 0 ? 36 : 34);
    y += index === 1 ? 1.35 : 1.78;
    addLead(slide, data.lead, x, y, w, index === 1 ? 0.9 : 0.72);
    y += index === 1 ? 0.98 : 0.86;

    if (data.cards) {
      data.cards.forEach(([label, body], cardIndex) => {
        addMiniCard(pptx, slide, x, y + cardIndex * 0.72, w, label, body);
      });
      slide.addText(data.foot, {
        x,
        y: y + data.cards.length * 0.72 + 0.2,
        w,
        h: 0.22,
        fontFace: "Aptos",
        fontSize: 10.8,
        bold: true,
        color: colors.brown,
        margin: 0,
        fit: "shrink",
      });
    }

    if (data.metrics) {
      const metricY = y + 0.04;
      data.metrics.forEach(([value, label], metricIndex) => {
        const mx = x + metricIndex * 1.02;
        slide.addShape(pptx.ShapeType.roundRect, {
          x: mx,
          y: metricY,
          w: 0.86,
          h: 0.76,
          rectRadius: 0.11,
          fill: { color: colors.orange },
          line: { transparency: 100 },
        });
        slide.addText(value, {
          x: mx,
          y: metricY + 0.08,
          w: 0.86,
          h: 0.3,
          fontFace: "Aptos Display",
          fontSize: 20,
          bold: true,
          color: colors.white,
          align: "center",
          margin: 0,
        });
        slide.addText(label.toUpperCase(), {
          x: mx,
          y: metricY + 0.44,
          w: 0.86,
          h: 0.16,
          fontFace: "Aptos",
          fontSize: 5.7,
          bold: true,
          color: colors.white,
          charSpace: 0.45,
          align: "center",
          margin: 0,
        });
      });
      slide.addText("Validated with students, then refined into the final build.", {
        x: x + 2.12,
        y: metricY + 0.1,
        w: w - 2.12,
        h: 0.44,
        fontFace: "Aptos",
        fontSize: 11,
        bold: true,
        color: colors.brown,
        fit: "shrink",
        margin: 0,
      });

      y = metricY + 0.98;
      data.suggestions.forEach(([label, quote, result], sIndex) => {
        addMiniCard(pptx, slide, x, y + sIndex * 0.8, w, label, `${quote} ${result}`);
      });
    }

    if (data.agnes) {
      data.agnes.forEach((item, itemIndex) => {
        const row = itemIndex % 2;
        const col = Math.floor(itemIndex / 2);
        const bx = x + row * ((w - 0.14) / 2 + 0.14);
        const by = y + col * 0.56;
        const bw = itemIndex === 4 ? w : (w - 0.14) / 2;
        slide.addShape(pptx.ShapeType.roundRect, {
          x: bx,
          y: by,
          w: bw,
          h: 0.42,
          rectRadius: 0.1,
          fill: { color: colors.paper },
          line: { color: "000000", transparency: 90 },
        });
        slide.addShape(pptx.ShapeType.ellipse, {
          x: bx + 0.06,
          y: by + 0.095,
          w: 0.23,
          h: 0.23,
          fill: { color: colors.orange },
          line: { transparency: 100 },
        });
        slide.addText(String(itemIndex + 1), {
          x: bx + 0.09,
          y: by + 0.095,
          w: 0.22,
          h: 0.14,
          fontFace: "Aptos",
          fontSize: 7.2,
          bold: true,
          color: colors.white,
          margin: 0,
        });
        slide.addText(item, {
          x: bx + 0.38,
          y: by + 0.12,
          w: bw - 0.48,
          h: 0.18,
          fontFace: "Aptos",
          fontSize: 8.5,
          bold: true,
          color: colors.brown,
          margin: 0,
          fit: "shrink",
        });
      });

      slide.addText(data.stack.join("  /  "), {
        x,
        y: data.panel.y + data.panel.h - 1.08,
        w,
        h: 0.2,
        fontFace: "Aptos",
        fontSize: 8.5,
        bold: true,
        color: colors.muted,
        margin: 0,
        fit: "shrink",
      });
      slide.addShape(pptx.ShapeType.roundRect, {
        x,
        y: data.panel.y + data.panel.h - 0.72,
        w,
        h: 0.44,
        rectRadius: 0.1,
        fill: { color: colors.text },
        line: { transparency: 100 },
      });
      slide.addText(data.future, {
        x: x + 0.18,
        y: data.panel.y + data.panel.h - 0.59,
        w: w - 0.36,
        h: 0.17,
        fontFace: "Aptos",
        fontSize: 8.4,
        bold: true,
        color: colors.white,
        margin: 0,
        fit: "shrink",
      });
    }

    slide.addText(`0${index + 1}`, {
      x: 12.62,
      y: 6.95,
      w: 0.35,
      h: 0.14,
      fontFace: "Aptos",
      fontSize: 7.2,
      bold: true,
      color: colors.white,
      margin: 0,
      transparency: 10,
    });
  });
}

function hexToRgb(hex) {
  const int = Number.parseInt(hex, 16);
  return rgb(((int >> 16) & 255) / 255, ((int >> 8) & 255) / 255, (int & 255) / 255);
}

function pdfY(yTop, h = 0, pageH = 900) {
  return pageH - yTop - h;
}

function drawRoundedRectTop(page, x, yTop, w, h, radius, color, opacity = 1) {
  const r = Math.min(radius, w / 2, h / 2);
  const y = pdfY(yTop, h);
  page.drawRectangle({
    x: x + r,
    y,
    width: w - 2 * r,
    height: h,
    color,
    opacity,
  });
  page.drawRectangle({
    x,
    y: y + r,
    width: w,
    height: h - 2 * r,
    color,
    opacity,
  });
  page.drawEllipse({
    x: x + r,
    y: y + r,
    xScale: r,
    yScale: r,
    color,
    opacity,
  });
  page.drawEllipse({
    x: x + w - r,
    y: y + r,
    xScale: r,
    yScale: r,
    color,
    opacity,
  });
  page.drawEllipse({
    x: x + r,
    y: y + h - r,
    xScale: r,
    yScale: r,
    color,
    opacity,
  });
  page.drawEllipse({
    x: x + w - r,
    y: y + h - r,
    xScale: r,
    yScale: r,
    color,
    opacity,
  });
}

function drawWrapped(page, text, opts) {
  const { x, y, w, font, size, color, lineHeight = size * 1.18, maxLines = 5 } = opts;
  const words = text.split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) <= w || !line) {
      line = next;
    } else {
      lines.push(line);
      line = word;
      if (lines.length >= maxLines) break;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  lines.forEach((value, index) => {
    page.drawText(value, {
      x,
      y: pdfY(y + index * lineHeight, size),
      size,
      font,
      color,
    });
  });
  return lines.length * lineHeight;
}

async function addPdfSlides() {
  const pdf = await PDFDocument.create();
  const fonts = {
    title: await pdf.embedFont(StandardFonts.HelveticaBold),
    body: await pdf.embedFont(StandardFonts.Helvetica),
    bold: await pdf.embedFont(StandardFonts.HelveticaBold),
  };

  for (const data of slides) {
    const page = pdf.addPage([1600, 900]);
    const imageBytes = fs.readFileSync(data.image);
    const image = await pdf.embedPng(imageBytes);
    page.drawImage(image, { x: 0, y: 0, width: 1600, height: 900 });

    const p = {
      x: data.panel.x * 120,
      y: data.panel.y * 120,
      w: data.panel.w * 120,
      h: data.panel.h * 120,
    };
    drawRoundedRectTop(page, p.x, p.y, p.w, p.h, 22, hexToRgb(colors.white));

    const x = p.x + 42;
    let y = p.y + 46;
    const w = p.w - 84;

    page.drawText(data.kicker.toUpperCase(), {
      x,
      y: pdfY(y, 12),
      size: 12,
      font: fonts.bold,
      color: hexToRgb(colors.orange),
    });
    y += 42;
    y += drawWrapped(page, data.title, {
      x,
      y,
      w,
      font: fonts.title,
      size: 46,
      color: hexToRgb(colors.text),
      lineHeight: 48,
      maxLines: 3,
    });
    y += 18;
    y += drawWrapped(page, data.lead, {
      x,
      y,
      w,
      font: fonts.body,
      size: 19,
      color: hexToRgb(colors.muted),
      lineHeight: 27,
      maxLines: 5,
    });
    y += 24;

    if (data.cards) {
      data.cards.forEach(([label, body], index) => {
        const cy = y + index * 82;
        drawRoundedRectTop(page, x, cy, w, 60, 12, hexToRgb(colors.paper));
        page.drawRectangle({
          x,
          y: pdfY(cy, 60),
          width: 7,
          height: 60,
          color: hexToRgb(colors.orange),
        });
        page.drawText(label.toUpperCase(), {
          x: x + 22,
          y: pdfY(cy + 15, 8),
          size: 8,
          font: fonts.bold,
          color: hexToRgb(colors.orange),
        });
        page.drawText(body, {
          x: x + 22,
          y: pdfY(cy + 34, 12),
          size: 13,
          font: fonts.bold,
          color: hexToRgb(colors.brown),
        });
      });
      page.drawText(data.foot, {
        x,
        y: pdfY(y + data.cards.length * 82 - 4, 14),
        size: 14,
        font: fonts.bold,
        color: hexToRgb(colors.brown),
      });
    }

    if (data.metrics) {
      data.metrics.forEach(([value, label], index) => {
        const mx = x + index * 116;
        drawRoundedRectTop(page, mx, y, 94, 86, 12, hexToRgb(colors.orange));
        page.drawText(value, {
          x: mx + 30,
          y: pdfY(y + 20, 28),
          size: 34,
          font: fonts.bold,
          color: hexToRgb(colors.white),
        });
        page.drawText(label.toUpperCase(), {
          x: mx + 20,
          y: pdfY(y + 58, 8),
          size: 8,
          font: fonts.bold,
          color: hexToRgb(colors.white),
        });
      });
      drawWrapped(page, "Validated with students, then refined into the final build.", {
        x: x + 260,
        y: y + 14,
        w: w - 260,
        font: fonts.bold,
        size: 15,
        color: hexToRgb(colors.brown),
        lineHeight: 21,
        maxLines: 2,
      });
      y += 112;
      data.suggestions.forEach(([label, quote, result], index) => {
        const cy = y + index * 88;
        drawRoundedRectTop(page, x, cy, w, 72, 12, hexToRgb(colors.paper));
        page.drawRectangle({
          x,
          y: pdfY(cy, 72),
          width: 7,
          height: 72,
          color: hexToRgb(colors.orange),
        });
        page.drawText(label.toUpperCase(), {
          x: x + 22,
          y: pdfY(cy + 14, 8),
          size: 8,
          font: fonts.bold,
          color: hexToRgb(colors.orange),
        });
        drawWrapped(page, `${quote} ${result}`, {
          x: x + 22,
          y: cy + 32,
          w: w - 44,
          font: fonts.bold,
          size: 13,
          color: hexToRgb(colors.brown),
          lineHeight: 18,
          maxLines: 2,
        });
      });
    }

    if (data.agnes) {
      data.agnes.forEach((item, index) => {
        const col = index % 2;
        const row = Math.floor(index / 2);
        const bw = index === 4 ? w : (w - 16) / 2;
        const bx = x + col * ((w - 16) / 2 + 16);
        const by = y + row * 62;
        drawRoundedRectTop(page, bx, by, bw, 48, 10, hexToRgb(colors.paper));
        drawRoundedRectTop(page, bx + 14, by + 14, 22, 22, 11, hexToRgb(colors.orange));
        page.drawText(String(index + 1), {
          x: bx + 21,
          y: pdfY(by + 19, 9),
          size: 9,
          font: fonts.bold,
          color: hexToRgb(colors.white),
        });
        page.drawText(item, {
          x: bx + 48,
          y: pdfY(by + 18, 12),
          size: 12,
          font: fonts.bold,
          color: hexToRgb(colors.brown),
        });
      });
      page.drawText(data.stack.join(" / "), {
        x,
        y: pdfY(p.y + p.h - 98, 12),
        size: 11,
        font: fonts.bold,
        color: hexToRgb(colors.muted),
      });
      drawRoundedRectTop(page, x, p.y + p.h - 64, w, 44, 12, hexToRgb(colors.text));
      drawWrapped(page, data.future, {
        x: x + 20,
        y: p.y + p.h - 48,
        w: w - 40,
        font: fonts.bold,
        size: 12,
        color: hexToRgb(colors.white),
        lineHeight: 16,
        maxLines: 2,
      });
    }
  }

  return pdf.save();
}

async function main() {
  ensureFiles();
  const pptx = new pptxgen();
  addPptxSlides(pptx);

  const pptxPath = path.join(outputDir, "Coursify_Pitch_Deck.pptx");
  const pdfPath = path.join(outputDir, "Coursify_Pitch_Deck.pdf");

  await pptx.writeFile({ fileName: pptxPath });
  fs.writeFileSync(pdfPath, await addPdfSlides());

  console.log(JSON.stringify({ pptxPath, pdfPath }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
