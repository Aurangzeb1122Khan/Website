import { NextResponse } from "next/server";
import { getPublicCv } from "@/lib/public-cv";


function escapePdfText(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

export async function GET() {
  const cv = await getPublicCv();
  const lines: string[] = [];
  lines.push(cv.profile.name);
  lines.push(cv.profile.headline);
  if (cv.profile.summary) lines.push(cv.profile.summary);
  lines.push("");
  lines.push("Projects");
  for (const p of cv.projects) {
    lines.push(`- ${p.title}${p.category ? ` (${p.category})` : ""}`);
    if (p.description) lines.push(`  ${p.description}`);
    if (p.tech.length) lines.push(`  Tech: ${p.tech.join(", ")}`);
  }

  // Build a minimal single-column PDF with selectable text (Helvetica).
  const content = lines
    .map((l, i) => `BT /F1 11 Tf 72 ${720 - i * 14} Td (${escapePdfText(l)}) Tj ET`)
    .join("\n");
  const objects: string[] = [];
  objects.push("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
  objects.push("2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");
  objects.push(
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n"
  );
  objects.push("4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n");
  objects.push(`5 0 obj\n<< /Length ${content.length} >>\nstream\n${content}\nendstream\nendobj\n`);

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  for (const o of objects) {
    offsets.push(pdf.length);
    pdf += o;
  }
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const off of offsets) pdf += `${String(off).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  return new NextResponse(pdf, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'inline; filename="cv.pdf"',
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
