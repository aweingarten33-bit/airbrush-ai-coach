import { type Story, storyParts } from "./history";

/** The visitor's answers as a plain PDF they can hand to a doctor. Made on their device; nothing is uploaded. */
export async function storyPdf(h: Story): Promise<File> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const left = 56;
  const width = doc.internal.pageSize.getWidth() - left * 2;
  const bottom = doc.internal.pageSize.getHeight() - 60;
  let y = 70;
  const write = (text: string, size: number, bold = false, gap = 6) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    for (const line of doc.splitTextToSize(plain(text), width) as string[]) {
      if (y > bottom) {
        doc.addPage();
        y = 64;
      }
      doc.text(line, left, y);
      y += size * 1.4;
    }
    y += gap;
  };
  write("What happened", 24, true, 2);
  write(`Written ${new Date().toLocaleDateString("en-US", { dateStyle: "long" })}`, 11, false, 16);
  for (const part of storyParts(h)) {
    // A heading never sits alone at the foot of a page.
    if (y > bottom - 40) {
      doc.addPage();
      y = 64;
    }
    write(part.title, 13, true, 0);
    write(part.text, 13, false, 14);
  }
  return new File([doc.output("blob")], "what-happened.pdf", { type: "application/pdf" });
}

/** The PDF's built-in font knows Western letters only. */
const plain = (s: string) =>
  s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/…/g, "...");

/** Letters the PDF cannot draw. Printing from the page still shows them. */
export const pdfCanShow = (h: Story) =>
  storyParts(h).every((p) => /^[\x20-\x7e\n\r\t\xa0-\xff]*$/.test(plain(p.text)));
