const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

async function generateLetterPDF(letterText, fileName) {

    return new Promise((resolve, reject) => {

        try {

            // ================================
            // 1. SAFE OUTPUT DIRECTORY
            // ================================
            const outputDir = path.join(__dirname, '../temp');

            if (!fs.existsSync(outputDir)) {
                fs.mkdirSync(outputDir, { recursive: true });
            }

            // ================================
            // 2. SANITIZE FILE NAME
            // ================================
            const safeFileName = fileName.replace(/[^a-zA-Z0-9-_]/g, '_');

            const filePath = path.join(outputDir, `${safeFileName}.pdf`);

            // ================================
            // 3. CREATE PDF
            // ================================
            const doc = new PDFDocument();

            const stream = fs.createWriteStream(filePath);
            doc.pipe(stream);

            // ================================
            // HEADER
            // ================================
            doc.fontSize(16).text("LEGACYPASS LEGAL DOCUMENT", {
                align: "center"
            });

            doc.moveDown();

            // ================================
            // BODY
            // ================================
            doc.fontSize(11).text(letterText, {
                align: "left"
            });

            doc.moveDown(2);

            // ================================
            // FOOTER (IMPORTANT FOR TRUST)
            // ================================
            doc.fontSize(9).text(
                "This document was generated automatically by LegacyPass System.",
                { align: "center" }
            );

            doc.end();

            // ================================
            // SUCCESS HANDLER
            // ================================
            stream.on("finish", () => resolve(filePath));

            // ================================
            // ERROR HANDLER (IMPORTANT FIX)
            // ================================
            stream.on("error", (err) => reject(err));

        } catch (err) {
            reject(err);
        }
    });
}

module.exports = { generateLetterPDF };