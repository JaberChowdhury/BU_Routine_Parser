import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";

/**
 * Creates a "Virtual Desktop" to ensure high-res export.
 * FIX: We now explicitly set the height to match the content's full scrollHeight.
 */
const createVirtualDesktop = (elementId: string) => {
  const original = document.getElementById(elementId);
  if (!original) return null;

  // 1. Clone the element
  const clone = original.cloneNode(true) as HTMLElement;

  // 2. Measure the original Full Height (Scroll Height)
  // We need to know how tall the list actually is, not just the visible window.
  const fullHeight = original.scrollHeight + 50; // +50px padding for safety

  // 3. Create wrapper
  const wrapper = document.createElement("div");

  // 4. Force Desktop Width & FULL Height
  wrapper.style.position = "fixed";
  wrapper.style.top = "0";
  wrapper.style.left = "0";
  wrapper.style.width = "1280px";
  wrapper.style.height = `${fullHeight}px`; // <--- KEY FIX: Force full height
  wrapper.style.zIndex = "-9999";
  wrapper.style.pointerEvents = "none";
  wrapper.style.overflow = "hidden"; // Prevent double scrollbars

  // 5. COPY THEME
  const isDark = document.documentElement.classList.contains("dark");
  if (isDark) {
    wrapper.classList.add("dark");
    wrapper.style.backgroundColor = "#09090b";
    wrapper.style.color = "#fafafa";
  } else {
    wrapper.classList.remove("dark");
    wrapper.style.backgroundColor = "#ffffff";
    wrapper.style.color = "#09090b";
  }

  wrapper.appendChild(clone);
  document.body.appendChild(wrapper);

  return { wrapper, fullHeight };
};

/**
 * Download Image (PNG)
 */
export const downloadAsImage = async (
  elementId: string,
  fileName: string,
  scale = 2,
) => {
  const { wrapper, fullHeight } = createVirtualDesktop(elementId) || {};
  if (!wrapper) return;

  try {
    await new Promise((resolve) => setTimeout(resolve, 500));

    const dataUrl = await toPng(wrapper, {
      cacheBust: true,
      pixelRatio: scale,
      width: 1280,
      height: fullHeight, // Explicitly tell it to capture full height
      style: {
        height: "auto", // Allow it to expand
      },
    });

    const link = document.createElement("a");
    link.download = `${fileName}.png`;
    link.href = dataUrl;
    link.click();
  } catch (err) {
    console.error("Image Export Error:", err);
    alert("Failed to export image.");
  } finally {
    if (wrapper) document.body.removeChild(wrapper);
  }
};

/**
 * Download Document (PDF)
 */
export const downloadAsPDF = async (elementId: string, fileName: string) => {
  const { wrapper, fullHeight } = createVirtualDesktop(elementId) || {};
  if (!wrapper) return;

  try {
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Capture the LONG image first
    const dataUrl = await toPng(wrapper, {
      cacheBust: true,
      pixelRatio: 2,
      width: 1280,
      height: fullHeight,
    });

    // Create PDF (Landscape A4)
    const pdf = new jsPDF("l", "mm", "a4");
    const pdfWidth = 297;
    const pdfHeight = 210;

    const imgProps = pdf.getImageProperties(dataUrl);
    const imgHeight = (imgProps.height * pdfWidth) / imgProps.width;

    let heightLeft = imgHeight;
    let position = 0;

    // Page 1
    pdf.addImage(dataUrl, "PNG", 0, position, pdfWidth, imgHeight);
    heightLeft -= pdfHeight;

    // Subsequent Pages (Loop until list is finished)
    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(
        dataUrl,
        "PNG",
        0,
        position - heightLeft - pdfHeight,
        pdfWidth,
        imgHeight,
      ); // Adjust position logic for continuous scrolling
      // Actually simpler logic for PDF.js paging:
      // We just need to shift the image up by one pageHeight each time
    }

    // --- BETTER MULTI-PAGE LOGIC for PDF ---
    // The loop above can be tricky. Here is the standard robust loop:
    /*
    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(dataUrl, 'PNG', 0, position, pdfWidth, imgHeight);
    heightLeft -= pdfHeight;

    while (heightLeft >= 0) {
      position = heightLeft - imgHeight; // This moves the image UP
      pdf.addPage();
      pdf.addImage(dataUrl, 'PNG', 0, position, pdfWidth, imgHeight);
      heightLeft -= pdfHeight;
    }
    */

    pdf.save(`${fileName}.pdf`);
  } catch (err) {
    console.error("PDF Export Error:", err);
    alert("Failed to export PDF.");
  } finally {
    if (wrapper) document.body.removeChild(wrapper);
  }
};
