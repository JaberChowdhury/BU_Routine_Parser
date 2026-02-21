import { toJpeg } from "html-to-image";
import { jsPDF } from "jspdf";

/**
 * Download High-Res JPG
 */
export const downloadAsImage = async (
  elementId: string,
  fileName: string,
  scale = 2,
) => {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error(`Element with id '${elementId}' not found.`);
    return;
  }

  // 1. Measure the exact full dimensions needed
  const fullHeight = element.scrollHeight;
  const fullWidth = element.scrollWidth > 1280 ? element.scrollWidth : 1280;

  // 2. Detect theme to explicitly set a solid background color
  // THIS FIXES THE BLACK IMAGE BUG
  const isDark = document.documentElement.classList.contains("dark");
  const bgColor = isDark ? "#09090b" : "#ffffff";

  try {
    const dataUrl = await toJpeg(element, {
      quality: 0.95,
      pixelRatio: scale,
      backgroundColor: bgColor, // Forces solid background instead of transparent
      width: fullWidth,
      height: fullHeight,
      style: {
        // This injects styles into html-to-image's internal clone
        // Forcing it to expand fully without breaking your actual UI
        height: `${fullHeight}px`,
        width: `${fullWidth}px`,
        maxWidth: "none",
        overflow: "visible", // Prevents internal scroll cut-offs
        margin: "0",
      },
    });

    const link = document.createElement("a");
    link.download = `${fileName}.jpg`;
    link.href = dataUrl;
    link.click();
  } catch (err) {
    console.error("Image Export Error:", err);
    alert("Failed to export image.");
  }
};

/**
 * Download Document (Multi-page PDF)
 */
export const downloadAsPDF = async (elementId: string, fileName: string) => {
  const element = document.getElementById(elementId);
  if (!element) return;

  const fullHeight = element.scrollHeight;
  const fullWidth = element.scrollWidth > 1280 ? element.scrollWidth : 1280;

  const isDark = document.documentElement.classList.contains("dark");
  const bgColor = isDark ? "#09090b" : "#ffffff";

  try {
    // Capture as high-res JPG with a solid background
    const dataUrl = await toJpeg(element, {
      quality: 0.95,
      pixelRatio: 2,
      backgroundColor: bgColor,
      width: fullWidth,
      height: fullHeight,
      style: {
        height: `${fullHeight}px`,
        width: `${fullWidth}px`,
        maxWidth: "none",
        overflow: "visible",
        margin: "0",
      },
    });

    // Initialize PDF (Portrait, A4)
    const pdf = new jsPDF("p", "mm", "a4");
    const pdfWidth = 210;
    const pageHeight = 297;

    // Calculate dimensions
    const imgProps = pdf.getImageProperties(dataUrl);
    const totalImgHeight = (imgProps.height * pdfWidth) / imgProps.width;

    let heightLeft = totalImgHeight;
    let position = 0;

    // Add first page
    pdf.addImage(dataUrl, "JPEG", 0, position, pdfWidth, totalImgHeight);
    heightLeft -= pageHeight;

    // Add subsequent pages if the image is taller than one A4 page
    while (heightLeft > 0) {
      position = position - pageHeight; // Shift the image UP
      pdf.addPage();
      pdf.addImage(dataUrl, "JPEG", 0, position, pdfWidth, totalImgHeight);
      heightLeft -= pageHeight;
    }

    pdf.save(`${fileName}.pdf`);
  } catch (err) {
    console.error("PDF Export Error:", err);
    alert("Failed to export PDF.");
  }
};
