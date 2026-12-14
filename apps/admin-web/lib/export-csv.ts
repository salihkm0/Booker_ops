import type {
  ClientComplianceReportModel,
  ClientComplianceReportSections,
  ComplianceTone,
} from "./compliance-report";

export function exportToCsv(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>,
) {
  const escapeCell = (value: string | number) => {
    const str = String(value ?? "");
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const csv = [
    headers.map(escapeCell).join(","),
    ...rows.map((row) => row.map(escapeCell).join(",")),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function escapeXml(value: string | number): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function exportToExcel(
  filename: string,
  sheetName: string,
  headers: string[],
  rows: Array<Array<string | number>>,
) {
  const safeSheet = escapeXml(sheetName.slice(0, 31) || "Report");
  const headerXml = headers
    .map((h) => `<Cell><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`)
    .join("");
  const rowsXml = rows
    .map((row) => {
      const cells = row
        .map((cell) => {
          const isNum = typeof cell === "number" && Number.isFinite(cell);
          return `<Cell><Data ss:Type="${isNum ? "Number" : "String"}">${escapeXml(cell)}</Data></Cell>`;
        })
        .join("");
      return `<Row>${cells}</Row>`;
    })
    .join("");

  const xml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Worksheet ss:Name="${safeSheet}">
  <Table>
   <Row>${headerXml}</Row>
   ${rowsXml}
  </Table>
 </Worksheet>
</Workbook>`;

  const blob = new Blob([xml], { type: "application/vnd.ms-excel;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".xls") ? filename : `${filename}.xls`;
  link.click();
  URL.revokeObjectURL(url);
}

function escapePdfText(value: string): string {
  return value
    .replace(/\u2022/g, "-")
    .replace(/[\u2013\u2014\u00b7]/g, "-")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapCellText(value: string | number, maxCharsPerLine: number): string[] {
  const normalized = String(value ?? "")
    .replace(/\s+/g, " ")
    .trim();
  if (!normalized) return ["-"];
  const limit = Math.max(8, maxCharsPerLine);
  const words = normalized.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    if (word.length > limit) {
      if (current) {
        lines.push(current);
        current = "";
      }
      for (let i = 0; i < word.length; i += limit) {
        lines.push(word.slice(i, i + limit));
      }
      continue;
    }
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= limit) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : ["-"];
}

function computeColumnWidths(
  headers: string[],
  rows: Array<Array<string | number>>,
  usableWidth: number,
): number[] {
  const weights = headers.map((h, colIdx) => {
    const sampleLens = rows.slice(0, 25).map((r) => String(r[colIdx] ?? "").length);
    const avgSample = sampleLens.length
      ? sampleLens.reduce((a, b) => a + b, 0) / sampleLens.length
      : h.length;
    const maxSample = Math.max(h.length, ...sampleLens);
    const isRefCol = /(id|ref|reference)$/i.test(h.trim());
    if (isRefCol) {
      return Math.max(18, Math.min(26, maxSample + 3));
    }
    const raw = Math.max(h.length + 2, Math.min(44, Math.round(avgSample * 0.9)));
    return Math.max(12, raw);
  });
  const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;
  const rawWidths = weights.map((w) => (w / totalWeight) * usableWidth);
  const minColWidth = Math.min(72, usableWidth / Math.max(1, headers.length));
  const clamped = rawWidths.map((w, idx) =>
    /(id|ref|reference)$/i.test(headers[idx]?.trim() ?? "")
      ? Math.max(96, w)
      : Math.max(minColWidth, w),
  );
  const clampedSum = clamped.reduce((a, b) => a + b, 0) || 1;
  return clamped.map((w) => (w / clampedSum) * usableWidth);
}

type RgbPair = { bg: string; fg: string };

const PDF_TONES: Record<ComplianceTone, RgbPair> = {
  green: { bg: "1 1 1", fg: "0.067 0.094 0.153" },
  blue: { bg: "1 1 1", fg: "0.067 0.094 0.153" },
  amber: { bg: "1 1 1", fg: "0.067 0.094 0.153" },
  orange: { bg: "1 1 1", fg: "0.067 0.094 0.153" },
  red: { bg: "1 1 1", fg: "0.067 0.094 0.153" },
  gray: { bg: "1 1 1", fg: "0.216 0.255 0.318" },
};

const NAVY_PRIMARY = "0.067 0.094 0.153"; // #111827 monochrome
const PROGRESS_NAVY = "0.420 0.451 0.502"; // #6B7280 neutral gray bar
const HEADING_DARK = "0.067 0.094 0.153"; // #111827
const BODY_CHARCOAL = "0.216 0.255 0.318"; // #374151
const TEXT_MUTED = "0.420 0.451 0.502"; // #6B7280
const TABLE_HEADER_BG = "0.953 0.957 0.965"; // #F3F4F6
const BORDER_LIGHT = "0.886 0.902 0.922"; // #E2E6EB

function estimatePdfTextWidth(text: string, size: number, bold = false): number {
  let units = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if ("ilI1.,|:;' ".includes(ch)) units += 0.28;
    else if ("mwMWGOCDQ@".includes(ch)) units += 0.78;
    else if (ch >= "A" && ch <= "Z") units += 0.66;
    else units += 0.52;
  }
  return units * size * (bold ? 1.06 : 1);
}

function drawPdfTextCmd(
  x: number,
  yPos: number,
  text: string,
  size: number,
  bold: boolean,
  rgb: string,
): string {
  const font = bold ? "/F2" : "/F1";
  return `BT ${font} ${size} Tf ${rgb} rg ${x.toFixed(1)} ${yPos.toFixed(1)} Td (${escapePdfText(text)}) Tj ET`;
}

function drawPdfRectCmd(
  x: number,
  yBottom: number,
  w: number,
  h: number,
  fillRgb?: string,
  strokeRgb?: string,
  lineWidth = 0.6,
): string {
  const ops: string[] = [];
  if (fillRgb && strokeRgb) {
    ops.push(
      `${fillRgb} rg ${strokeRgb} RG ${lineWidth} w ${x.toFixed(1)} ${yBottom.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re B`,
    );
  } else if (fillRgb) {
    ops.push(
      `${fillRgb} rg ${x.toFixed(1)} ${yBottom.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re f`,
    );
  } else if (strokeRgb) {
    ops.push(
      `${strokeRgb} RG ${lineWidth} w ${x.toFixed(1)} ${yBottom.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re S`,
    );
  }
  return ops.join("\n");
}

function drawPdfPillCmd(
  x: number,
  yCenter: number,
  label: string,
  tone: ComplianceTone,
  maxWidth = 112,
): { cmd: string; width: number } {
  const palette = PDF_TONES[tone];
  const fontSize = 8.5;
  const textWidth = estimatePdfTextWidth(label, fontSize, tone !== "gray");
  const pillW = Math.min(maxWidth, textWidth + 14);
  const textX = x + 7;
  const textY = yCenter - 3;
  return {
    cmd: drawPdfTextCmd(textX, textY, label, fontSize, tone !== "gray", palette.fg),
    width: pillW,
  };
}

function finalizePdfDocument(
  filename: string,
  pageWidth: number,
  pageHeight: number,
  pageStreams: string[],
  footerTopLeft: string,
  footerBottomLeft: string,
  footerTimestamp: string,
  margin = 44,
) {
  const totalPages = pageStreams.length;
  const finalStreams = pageStreams.map((stream, idx) => {
    const pageText = `Page ${idx + 1} of ${totalPages}`;
    const pageX = pageWidth - margin - estimatePdfTextWidth(pageText, 8.5, true);
    const tsX = pageWidth - margin - estimatePdfTextWidth(footerTimestamp, 8.5, false);
    const footerCmds = [
      `${BORDER_LIGHT} RG 0.6 w ${margin} 47 m ${pageWidth - margin} 47 l S`,
      drawPdfTextCmd(margin, 33, footerTopLeft, 8.5, false, TEXT_MUTED),
      drawPdfTextCmd(pageX, 33, pageText, 8.5, true, BODY_CHARCOAL),
      drawPdfTextCmd(margin, 19, footerBottomLeft, 8.5, false, TEXT_MUTED),
      drawPdfTextCmd(tsX, 19, footerTimestamp, 8.5, false, TEXT_MUTED),
    ].join("\n");
    return `${stream}\n${footerCmds}`;
  });

  const objects: string[] = [];
  const addObj = (body: string): number => {
    objects.push(body);
    return objects.length;
  };

  const fontRegularId = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  const fontBoldId = addObj(
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
  );
  const pagesId = addObj("");
  const pageIds: number[] = [];

  finalStreams.forEach((stream) => {
    const contentId = addObj(
      `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    );
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentId} 0 R >>`,
    );
    pageIds.push(pageId);
  });

  objects[pagesId - 1] =
    `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;
  const catalogId = addObj(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  objects.forEach((obj, idx) => {
    offsets.push(pdf.length);
    pdf += `${idx + 1} 0 obj\n${obj}\nendobj\n`;
  });

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.forEach((off) => {
    pdf += `${String(off).padStart(10, "0")} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const blob = new Blob([pdf], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".pdf") ? filename : `${filename}.pdf`;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportClientCompliancePdf(
  filename: string,
  model: ClientComplianceReportModel,
  sections: ClientComplianceReportSections,
) {
  const pageWidth = 595; // A4 Portrait
  const pageHeight = 842;
  const margin = 44; // ~15.5mm clean margins
  const bottomLimit = 62; // Reserve ~22mm for 2-line footer
  const usableWidth = pageWidth - margin * 2; // 507pt

  const pages: string[] = [];
  let cmds: string[] = [];
  let y = pageHeight - margin;

  const newPage = (continuationHeading?: string) => {
    pages.push(cmds.join("\n"));
    cmds = [];
    y = pageHeight - margin;
    // Restrained navy top rule on Page 2+
    cmds.push(drawPdfRectCmd(margin, y - 1.5, usableWidth, 1.5, NAVY_PRIMARY));
    y -= 15;
    cmds.push(
      drawPdfTextCmd(
        margin,
        y,
        `${model.branding.firmName}  |  ${model.clientName} (${model.clientId})`,
        9,
        false,
        TEXT_MUTED,
      ),
    );
    const idX = pageWidth - margin - estimatePdfTextWidth(model.reportId, 9, true);
    cmds.push(drawPdfTextCmd(idX, y, model.reportId, 9, true, NAVY_PRIMARY));
    y -= 20;
    if (continuationHeading) {
      cmds.push(drawPdfTextCmd(margin, y, continuationHeading, 13.5, true, HEADING_DARK));
      y -= 8;
      cmds.push(
        `${BORDER_LIGHT} RG 0.6 w ${margin} ${y.toFixed(1)} m ${(margin + usableWidth).toFixed(1)} ${y.toFixed(1)} l S`,
      );
      y -= 14;
    }
  };

  const ensureSpace = (needed: number, continuationTitle?: string) => {
    if (y - needed < bottomLimit) {
      newPage(continuationTitle);
    }
  };

  const drawSectionHeading = (heading: string, minFollowingContent = 64) => {
    ensureSpace(28 + minFollowingContent);
    cmds.push(drawPdfTextCmd(margin, y, heading, 13.5, true, HEADING_DARK));
    y -= 7;
    cmds.push(
      `${BORDER_LIGHT} RG 0.7 w ${margin} ${y.toFixed(1)} m ${(margin + usableWidth).toFixed(1)} ${y.toFixed(1)} l S`,
    );
    y -= 11;
  };

  const drawStyledTable = (
    headers: string[],
    colWidths: number[],
    rowsData: Array<{
      cells: string[];
      pillColIdx?: number;
      pillTone?: ComplianceTone;
      compact?: boolean;
    }>,
    continuationHeading: string,
    sectionHeading?: string,
  ) => {
    const colX: number[] = [];
    let cx = margin;
    colWidths.forEach((w) => {
      colX.push(cx);
      cx += w;
    });
    const lineH = 13;
    const padX = 7;
    const padY = 6;

    // Pre-calculate exact row layouts & heights so tables never leave a lone orphan row on next page
    const preparedRows = rowsData.map((rowObj) => {
      const wrapped = headers.map((_, colIdx) => {
        if (rowObj.pillColIdx === colIdx) return [rowObj.cells[colIdx] ?? ""];
        const chars = Math.floor((colWidths[colIdx]! - padX * 2) / 5.1);
        return wrapCellText(rowObj.cells[colIdx] ?? "", chars);
      });
      const maxLines = Math.max(1, ...wrapped.map((l) => l.length));
      const baseH = rowObj.compact ? 21 : 24;
      const rowH = Math.max(baseH, maxLines * lineH + padY * 2);
      return { rowObj, wrapped, rowH };
    });

    const headerH = 24;
    const totalNeeded =
      (sectionHeading ? 30 : 0) +
      headerH +
      preparedRows.reduce((sum, r) => sum + r.rowH, 0);
    const minTwoRowsH =
      (sectionHeading ? 30 : 0) +
      headerH +
      (preparedRows[0]?.rowH ?? 24) +
      (preparedRows.length > 1 ? preparedRows[1]!.rowH : 0);

    // If entire small table fits cleanly on next page when it wouldn't finish here, move cleanly together
    if (
      y - totalNeeded < bottomLimit &&
      totalNeeded < pageHeight - margin - bottomLimit - 40 &&
      y - minTwoRowsH < bottomLimit + 180
    ) {
      newPage();
    } else if (y - minTwoRowsH < bottomLimit) {
      newPage();
    }

    if (sectionHeading) {
      cmds.push(drawPdfTextCmd(margin, y, sectionHeading, 13.5, true, HEADING_DARK));
      y -= 7;
      cmds.push(
        `${BORDER_LIGHT} RG 0.7 w ${margin} ${y.toFixed(1)} m ${(margin + usableWidth).toFixed(1)} ${y.toFixed(1)} l S`,
      );
      y -= 11;
    }

    const drawHeaderRow = () => {
      cmds.push(
        drawPdfRectCmd(
          margin,
          y - headerH,
          usableWidth,
          headerH,
          TABLE_HEADER_BG,
          BORDER_LIGHT,
          0.6,
        ),
      );
      headers.forEach((h, idx) => {
        cmds.push(drawPdfTextCmd(colX[idx]! + padX, y - 15.5, h, 10, true, HEADING_DARK));
      });
      y -= headerH;
    };

    drawHeaderRow();

    preparedRows.forEach((item, idx) => {
      const { rowObj, wrapped, rowH } = item;
      if (y - rowH < bottomLimit) {
        newPage(continuationHeading);
        drawHeaderRow();
      }

      const rowBottom = y - rowH;
      const fill = idx % 2 === 1 ? "0.988 0.990 0.994" : "1 1 1";
      cmds.push(
        drawPdfRectCmd(margin, rowBottom, usableWidth, rowH, fill, BORDER_LIGHT, 0.5),
      );

      wrapped.forEach((lines, colIdx) => {
        if (rowObj.pillColIdx === colIdx && rowObj.pillTone) {
          const pill = drawPdfPillCmd(
            colX[colIdx]! + padX,
            y - rowH / 2,
            lines[0] ?? "",
            rowObj.pillTone,
            colWidths[colIdx]! - padX * 2,
          );
          cmds.push(pill.cmd);
        } else {
          lines.forEach((line, lineIdx) => {
            cmds.push(
              drawPdfTextCmd(
                colX[colIdx]! + padX,
                y - padY - 9.5 - lineIdx * lineH,
                line,
                10,
                colIdx === 0 && !rowObj.compact,
                colIdx === 0 ? HEADING_DARK : BODY_CHARCOAL,
              ),
            );
          });
        }
      });

      y = rowBottom;
    });

    y -= 16;
  };

  // ================= PAGE 1: BRAND BANNER & HEADER =================
  cmds.push(drawPdfRectCmd(margin, y - 2, usableWidth, 2, NAVY_PRIMARY));
  y -= 16;
  cmds.push(
    drawPdfTextCmd(
      margin,
      y,
      model.branding.firmName.toUpperCase(),
      9,
      true,
      NAVY_PRIMARY,
    ),
  );
  const subtitleWidth = estimatePdfTextWidth(model.branding.subtitle, 8.5, false);
  cmds.push(
    drawPdfTextCmd(
      pageWidth - margin - subtitleWidth,
      y,
      model.branding.subtitle,
      8.5,
      false,
      TEXT_MUTED,
    ),
  );
  y -= 23;
  cmds.push(
    drawPdfTextCmd(margin, y, "Client Compliance Report", 21, true, HEADING_DARK),
  );
  y -= 16;
  cmds.push(drawPdfTextCmd(margin, y, model.reportSubtitle, 10.5, false, BODY_CHARCOAL));
  y -= 14;

  // Report Information Panel (clean white card with light border)
  const infoPanelH = 66;
  const infoBottom = y - infoPanelH;
  cmds.push(
    drawPdfRectCmd(
      margin,
      infoBottom,
      usableWidth,
      infoPanelH,
      "1 1 1",
      BORDER_LIGHT,
      0.7,
    ),
  );
  const leftMeta = [
    ["Report ID", model.reportId],
    ["Client ID", model.clientId],
    ["Account manager", model.accountManager],
  ];
  leftMeta.forEach(([k, v], i) => {
    const ly = y - 16 - i * 18;
    cmds.push(drawPdfTextCmd(margin + 12, ly, `${k}:`, 9.5, false, TEXT_MUTED));
    cmds.push(drawPdfTextCmd(margin + 106, ly, v ?? "", 10, i === 0, BODY_CHARCOAL));
  });

  const rightX = margin + 258;
  cmds.push(drawPdfTextCmd(rightX, y - 16, "Reporting date:", 9.5, false, TEXT_MUTED));
  cmds.push(
    drawPdfTextCmd(rightX + 98, y - 16, model.reportingDate, 10, true, HEADING_DARK),
  );
  cmds.push(drawPdfTextCmd(rightX, y - 34, "Report status:", 9.5, false, TEXT_MUTED));
  cmds.push(
    drawPdfTextCmd(rightX + 98, y - 34, model.reportStatus, 10, true, NAVY_PRIMARY),
  );
  cmds.push(drawPdfTextCmd(rightX, y - 52, "Compliance:", 9.5, false, TEXT_MUTED));
  cmds.push(
    drawPdfPillCmd(rightX + 98, y - 49, model.complianceStatus, model.complianceTone, 145)
      .cmd,
  );

  y = infoBottom - 16;

  // ================= EXECUTIVE SUMMARY KPI CARDS (White + Charcoal numbers) =================
  if (sections.executiveSummary) {
    drawSectionHeading("Executive summary", 56);
    const kpiGap = 10;
    const cardW = (usableWidth - kpiGap * 3) / 4;
    const cardH = 50;
    const cardBottom = y - cardH;
    const cards = [
      { label: "Documents verified", value: model.kpis.verifiedDocs, critical: false },
      {
        label: model.kpis.secondLabel,
        value: String(model.kpis.secondValue),
        critical: model.kpis.secondCritical,
      },
      {
        label: model.kpis.thirdLabel,
        value: String(model.kpis.thirdValue),
        critical: false,
      },
      {
        label: "Active work items",
        value: String(model.kpis.activeWork),
        critical: false,
      },
    ];
    cards.forEach((c, idx) => {
      const cx = margin + idx * (cardW + kpiGap);
      cmds.push(drawPdfRectCmd(cx, cardBottom, cardW, cardH, "1 1 1", BORDER_LIGHT, 0.7));
      cmds.push(
        drawPdfTextCmd(
          cx + 10,
          y - 21,
          c.value,
          17,
          true,
          c.critical ? PDF_TONES.red.fg : HEADING_DARK,
        ),
      );
      cmds.push(drawPdfTextCmd(cx + 10, y - 38, c.label, 9, false, TEXT_MUTED));
    });
    y = cardBottom - 16;
  }

  // ================= ATTENTION REQUIRED =================
  if (sections.attentionRequired && model.attentionItems.length > 0) {
    drawStyledTable(
      ["Priority", "Action", "Deadline"],
      [74, 293, 140],
      model.attentionItems.map((item) => ({
        cells: [item.priority, item.action, item.deadline],
        pillColIdx: 0,
        pillTone: item.priority === "Medium" ? "gray" : item.tone,
      })),
      "Attention required (continued)",
      "Attention required",
    );
  }

  // ================= CLIENT INFORMATION =================
  if (sections.clientInfo) {
    drawStyledTable(
      ["Field", "Details"],
      [148, 359],
      model.clientInfo.map((row) => ({ cells: [row.field, row.value], compact: true })),
      "Client information (continued)",
      "Client information",
    );
  }

  // ================= DOCUMENT COMPLIANCE =================
  if (sections.documentCompliance && model.documents.length > 0) {
    drawStyledTable(
      ["Document", "Requirement", "Status", "Next action / Expiry"],
      [166, 74, 108, 159],
      model.documents.map((doc) => {
        const statusText =
          doc.availability === "Missing"
            ? "Missing"
            : doc.verification === "Expired"
              ? "Expired"
              : doc.tone === "orange"
                ? "Expiring soon"
                : doc.verification === "Verified"
                  ? "Verified"
                  : doc.verification === "Pending review"
                    ? "Pending review"
                    : "On file";
        const detail =
          doc.expiry !== "—" && doc.nextAction === "No action required"
            ? `Expires ${doc.expiry}`
            : doc.nextAction;
        return {
          cells: [doc.document, doc.requirement, statusText, detail],
          pillColIdx: 2,
          pillTone: doc.tone,
        };
      }),
      "Document compliance (continued)",
      "Document compliance",
    );
  }

  // ================= WORK PROGRESS & CHECKLISTS (Intelligent Pagination) =================
  if (sections.workProgress && model.workCards.length > 0) {
    const computeWorkBlockH = (wc: ClientComplianceReportModel["workCards"][number]) => {
      const metaCount = 4 + (wc.taxLiability ? 1 : 0) + (wc.docExpiry ? 1 : 0);
      const cardH = 40 + metaCount * 15 + (wc.conflictWarning ? 22 : 0);
      const chkH = wc.checklist.length > 0 ? 22 + wc.checklist.length * 20 + 12 : 0;
      return { cardH, totalH: cardH + chkH };
    };

    const firstBlock = computeWorkBlockH(model.workCards[0]!);
    if (y - (32 + firstBlock.cardH + 64) < bottomLimit) {
      newPage();
    }
    drawSectionHeading("Tax Filing & Work Progress", firstBlock.cardH + 40);

    model.workCards.forEach((wc, wcIdx) => {
      const { cardH, totalH } = computeWorkBlockH(wc);
      // Keep card + checklist together on one page whenever the full deliverable block fits comfortably
      if (totalH < pageHeight - margin - bottomLimit - 30) {
        ensureSpace(totalH, "Tax Filing & Work Progress");
      } else {
        ensureSpace(cardH + 46, "Tax Filing & Work Progress");
      }

      const cardMetaRows: Array<[string, string, boolean]> = [
        ["Reference", wc.reference, false],
        ["Assigned lead", wc.assignee, false],
        ...(wc.taxLiability
          ? ([["Tax liability", wc.taxLiability, true]] as Array<
              [string, string, boolean]
            >)
          : []),
        ["Scheduled deadline", wc.dueDate, true],
        ...(wc.docExpiry
          ? ([["Licence expiry", wc.docExpiry, true]] as Array<[string, string, boolean]>)
          : []),
        ["Next action", wc.nextAction, true],
      ];

      const cardBottom = y - cardH;
      cmds.push(
        drawPdfRectCmd(
          margin,
          cardBottom,
          usableWidth,
          cardH,
          "1 1 1",
          BORDER_LIGHT,
          0.7,
        ),
      );

      // Title + Status pill
      cmds.push(drawPdfTextCmd(margin + 12, y - 17, wc.title, 11.5, true, HEADING_DARK));
      const pill = drawPdfPillCmd(
        pageWidth - margin - 106,
        y - 13,
        wc.status,
        wc.statusTone,
        94,
      );
      cmds.push(pill.cmd);

      // Meta grid (normal weight for Ref IDs & staff; bold for deadlines & next action)
      let fy = y - 34;
      cardMetaRows.forEach(([label, val, isBold]) => {
        cmds.push(drawPdfTextCmd(margin + 12, fy, label, 9.5, false, TEXT_MUTED));
        cmds.push(
          drawPdfTextCmd(
            margin + 140,
            fy,
            val,
            10,
            isBold,
            isBold ? HEADING_DARK : BODY_CHARCOAL,
          ),
        );
        fy -= 15;
      });

      // Horizontal progress bar (4.5pt neutral monochrome grey; dark charcoal %)
      const barX = margin + 12;
      const barW = usableWidth - 138;
      const barY = fy - 2;
      const pctText = `${wc.pct}% (${wc.completedSteps}/${wc.totalSteps} steps)`;
      cmds.push(drawPdfTextCmd(barX + barW + 10, barY, pctText, 9.5, true, HEADING_DARK));
      cmds.push(drawPdfRectCmd(barX, barY, barW, 4.5, BORDER_LIGHT));
      if (wc.pct > 0) {
        cmds.push(drawPdfRectCmd(barX, barY, (barW * wc.pct) / 100, 4.5, PROGRESS_NAVY));
      }

      if (wc.conflictWarning) {
        const warnY = cardBottom + 6;
        cmds.push(
          drawPdfRectCmd(
            margin + 12,
            warnY,
            usableWidth - 24,
            17,
            TABLE_HEADER_BG,
            BORDER_LIGHT,
            0.6,
          ),
        );
        cmds.push(
          drawPdfTextCmd(
            margin + 18,
            warnY + 4.5,
            `RISK FLAG: ${wc.conflictWarning}`,
            9,
            true,
            HEADING_DARK,
          ),
        );
      }

      y = cardBottom - 6;

      // Clean monochrome Checklist Table (aligned directly under Task header)
      if (wc.checklist.length > 0) {
        const chkHeaderH = 21;
        ensureSpace(chkHeaderH + 22, `${wc.title} (Checklist)`);
        cmds.push(
          drawPdfRectCmd(
            margin,
            y - chkHeaderH,
            usableWidth,
            chkHeaderH,
            TABLE_HEADER_BG,
            BORDER_LIGHT,
            0.5,
          ),
        );
        cmds.push(drawPdfTextCmd(margin + 10, y - 14, "Task", 9.5, true, HEADING_DARK));
        cmds.push(
          drawPdfTextCmd(
            margin + usableWidth - 88,
            y - 14,
            "Status",
            9.5,
            true,
            HEADING_DARK,
          ),
        );
        y -= chkHeaderH;

        wc.checklist.forEach((task, tIdx) => {
          const tRowH = 20;
          if (y - tRowH < bottomLimit) {
            newPage(`${wc.title} — Checklist (continued)`);
          }
          const tBottom = y - tRowH;
          const tFill = tIdx % 2 === 1 ? "0.988 0.990 0.994" : "1 1 1";
          cmds.push(
            drawPdfRectCmd(margin, tBottom, usableWidth, tRowH, tFill, BORDER_LIGHT, 0.4),
          );
          cmds.push(
            drawPdfTextCmd(margin + 10, y - 13.5, task.label, 10, false, BODY_CHARCOAL),
          );
          const statusColor =
            task.status === "Pending"
              ? HEADING_DARK
              : task.status === "Completed"
                ? BODY_CHARCOAL
                : TEXT_MUTED;
          cmds.push(
            drawPdfTextCmd(
              margin + usableWidth - 88,
              y - 13.5,
              task.status,
              9.5,
              task.status === "Pending",
              statusColor,
            ),
          );
          y = tBottom;
        });
        y -= wcIdx < model.workCards.length - 1 ? 16 : 14;
      }
    });
  }

  // ================= PENDING CLIENT ACTIONS =================
  if (sections.pendingActions && model.pendingActions.length > 0) {
    drawStyledTable(
      ["Action required", "Reference", "Status"],
      [285, 108, 114],
      model.pendingActions.map((pa) => ({
        cells: [pa.action, pa.reference, pa.status],
        pillColIdx: 2,
        pillTone: pa.tone,
      })),
      "Pending client actions (continued)",
      "Pending client actions",
    );
  }

  if (cmds.length > 0) {
    pages.push(cmds.join("\n"));
  }

  finalizePdfDocument(
    filename,
    pageWidth,
    pageHeight,
    pages,
    model.branding.contactLine,
    model.branding.confidentialNotice,
    `Generated ${model.generatedTimestamp}`,
    margin,
  );
}

export function exportToPdf(
  filename: string,
  title: string,
  metaLines: string[],
  headers: string[],
  rows: Array<Array<string | number>>,
) {
  const pageWidth = 842; // Landscape for wide internal tables
  const pageHeight = 595;
  const margin = 38;
  const bottomMargin = 48;
  const usableWidth = pageWidth - margin * 2;
  const colWidths = computeColumnWidths(headers, rows, usableWidth);
  const colOffsets: number[] = [];
  let accX = margin;
  colWidths.forEach((w) => {
    colOffsets.push(accX);
    accX += w;
  });

  const bodyFontSize = 10;
  const headerFontSize = 10;
  const lineHeight = 13.5;
  const cellPadX = 6;
  const rowPadY = 7;

  const pageStreams: string[] = [];
  let cmds: string[] = [];
  let y = pageHeight - margin;

  const drawTableHeader = () => {
    const headerLinesPerCol = headers.map((h, i) =>
      wrapCellText(h, Math.floor((colWidths[i]! - cellPadX * 2) / 5.4)),
    );
    const maxHeaderLines = Math.max(1, ...headerLinesPerCol.map((l) => l.length));
    const headerHeight = maxHeaderLines * lineHeight + rowPadY * 2;
    const headerBottom = y - headerHeight;
    cmds.push(
      drawPdfRectCmd(
        margin,
        headerBottom,
        usableWidth,
        headerHeight,
        "0.94 0.95 0.97",
        "0.84 0.86 0.90",
        0.6,
      ),
    );

    headers.forEach((_, idx) => {
      const lines = headerLinesPerCol[idx]!;
      lines.forEach((line, lineIdx) => {
        cmds.push(
          drawPdfTextCmd(
            colOffsets[idx]! + cellPadX,
            y - rowPadY - 10 - lineIdx * lineHeight,
            line,
            headerFontSize,
            true,
            "0.12 0.14 0.18",
          ),
        );
      });
    });
    y = headerBottom;
  };

  cmds.push(drawPdfRectCmd(margin, y - 2, usableWidth, 2, HEADING_DARK));
  y -= 18;
  cmds.push(
    drawPdfTextCmd(
      margin,
      y,
      "BOOKER OPS INTERNAL MANAGEMENT REPORT",
      8.5,
      true,
      HEADING_DARK,
    ),
  );
  y -= 20;
  cmds.push(drawPdfTextCmd(margin, y, title, 18, true, "0.08 0.09 0.10"));
  y -= 14;

  if (metaLines.length > 0) {
    const boxHeight = metaLines.length * 15 + 12;
    const boxBottom = y - boxHeight;
    cmds.push(
      drawPdfRectCmd(
        margin,
        boxBottom,
        usableWidth,
        boxHeight,
        "0.97 0.97 0.98",
        "0.88 0.90 0.93",
        0.6,
      ),
    );
    metaLines.forEach((line, idx) => {
      cmds.push(
        drawPdfTextCmd(margin + 12, y - 16 - idx * 15, line, 10, false, "0.28 0.30 0.35"),
      );
    });
    y = boxBottom - 14;
  } else {
    y -= 6;
  }

  drawTableHeader();

  rows.forEach((row, rowIdx) => {
    const wrappedCells = headers.map((_, colIdx) => {
      const cellWidth = colWidths[colIdx]!;
      const charsPerLine = Math.floor((cellWidth - cellPadX * 2) / 5.1);
      return wrapCellText(row[colIdx] ?? "", charsPerLine);
    });
    const maxLines = Math.max(1, ...wrappedCells.map((lines) => lines.length));
    const rowHeight = maxLines * lineHeight + rowPadY * 2;

    if (y - rowHeight < bottomMargin) {
      pageStreams.push(cmds.join("\n"));
      cmds = [];
      y = pageHeight - margin;
      cmds.push(
        drawPdfTextCmd(margin, y - 4, `${title} (continued)`, 13, true, "0.25 0.27 0.32"),
      );
      y -= 18;
      drawTableHeader();
    }

    const rowBottom = y - rowHeight;
    const fill = rowIdx % 2 === 1 ? "0.98 0.985 0.99" : "1 1 1";
    cmds.push(
      drawPdfRectCmd(
        margin,
        rowBottom,
        usableWidth,
        rowHeight,
        fill,
        "0.89 0.90 0.93",
        0.5,
      ),
    );

    wrappedCells.forEach((lines, colIdx) => {
      lines.forEach((line, lineIdx) => {
        cmds.push(
          drawPdfTextCmd(
            colOffsets[colIdx]! + cellPadX,
            y - rowPadY - 10 - lineIdx * lineHeight,
            line,
            bodyFontSize,
            colIdx === 0,
            colIdx === 0 ? "0.10 0.11 0.14" : "0.22 0.25 0.30",
          ),
        );
      });
    });

    y = rowBottom;
  });

  if (cmds.length > 0) {
    pageStreams.push(cmds.join("\n"));
  }

  finalizePdfDocument(
    filename,
    pageWidth,
    pageHeight,
    pageStreams,
    "Booker Ops Practice Management",
    "Internal firm register",
    "Generated 07 Dec 2026",
    margin,
  );
}
