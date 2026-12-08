import { PDFDocument } from "pdf-lib";

export const config = {
  api: {
    bodyParser: false,
  },
};

async function readRawBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks);
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  try {
    const contentType = req.headers["content-type"] || "";
    const rawBody = await readRawBody(req);
    const webRequest = new Request("http://localhost/api/images-to-pdf", {
      method: "POST",
      headers: { "content-type": contentType },
      body: rawBody,
    });

    const formData = await webRequest.formData();
    const images = formData.getAll("images");

    if (!images.length) {
      return res.status(400).json({ error: "No images provided" });
    }

    const pdfDoc = await PDFDocument.create();

    for (const image of images) {
      const arrayBuffer = await image.arrayBuffer();
      const img =
        image.type === "image/png"
          ? await pdfDoc.embedPng(arrayBuffer)
          : await pdfDoc.embedJpg(arrayBuffer);

      const page = pdfDoc.addPage([img.width, img.height]);
      page.drawImage(img, {
        x: 0,
        y: 0,
        width: img.width,
        height: img.height,
      });
    }

    const pdfBytes = await pdfDoc.save();
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", 'attachment; filename="images.pdf"');
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).send(Buffer.from(pdfBytes));
  } catch (error) {
    return res.status(500).json({ error: error.message || "PDF creation failed" });
  }
}
