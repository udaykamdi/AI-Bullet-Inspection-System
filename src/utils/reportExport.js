
import stampImage from '../../public/stamp.png';

export const handleExportReport = async (report) => {
  try {
    const { default: jsPDF } = await import("jspdf");
    const autoTable = (await import("jspdf-autotable")).default;
    const QRCode = (await import("qrcode")).default;

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    /* HEADER */

    // Gradient background (Teal → Dark)
    for (let i = 0; i < 30; i++) {
      doc.setFillColor(
        20 - i * 0.2,   // R
        90 - i * 0.5,   // G
        85 - i * 0.3    // B
      );
      doc.rect(0, i, pageWidth, 1, "F");
    }

    // ===== MAIN TITLE SHADOW =====
    doc.setFont("helvetica", "bold");
    doc.setFontSize(26);

    // Shadow (slight offset)
    doc.setTextColor(0, 0, 0);
    doc.text(
      "AI-BASED VISUAL QUALITY INSPECTION",
      pageWidth / 2 + 0.8,
      10.8,
      { align: "center" }
    );

    // Main white title
    doc.setTextColor(255, 255, 255);
    doc.text(
      "AI-BASED VISUAL QUALITY INSPECTION",
      pageWidth / 2,
      11,
      { align: "center" }
    );

    // ===== Divider Line =====
    doc.setDrawColor(255, 255, 255);
    doc.setLineWidth(1.2);
    doc.line(20, 16, pageWidth - 20, 16);

    // ===== Subtitle =====
    doc.setFont("times", "normal"); // Serif feel
    doc.setFontSize(16);
    doc.setTextColor(230, 230, 230);

    doc.text(
      "FOR DEFENSE & AMMUNITION MANUFACTURING",
      pageWidth / 2,
      24,
      { align: "center" }
    );

    // Add INSPECTION REPORT title
    doc.setFont("times", "bold");
    doc.setFontSize(20);
    doc.setTextColor(0, 0, 0);
    doc.text("INSPECTION REPORT", pageWidth / 2, 40, { align: "center" });

    /*BASIC INFO*/

    doc.setFont("times", "normal");
    doc.setFontSize(11);
    doc.setTextColor(0);
    doc.text(`Report ID: ${report.id}`, 20, 50);
    doc.text(`Inspection Date: ${report.date}`, 20, 57);
    doc.text(`Item Type: ${report.item}`, 20, 64);
    doc.text(`Inspected By: ${report.employeeName} (ID: ${report.employeeId})`, 20, 71);
    doc.text(`Confidence Level: ${(report.confidence * 100).toFixed(1)}%`, 20, 78);

    /* STATUS BADGE */

    // Normalize status
    const status = report.status?.toUpperCase();

    // Decide color based on status
    let statusColor;

    if (status === "PASSED") {
      statusColor = [0, 128, 0]; // Strong green
    } else if (status === "FAILED") {
      statusColor = [178, 34, 34]; // Strong red
    } else {
      statusColor = [108, 117, 125]; // Neutral gray (for unknown)
    }

    // Draw badge
    doc.setFillColor(...statusColor);
    doc.roundedRect(pageWidth - 60, 48, 40, 15, 3, 3, "F");

    // White text
    doc.setFont("times", "bold");
    doc.setTextColor(255);
    doc.setFontSize(16);
    doc.text(status || "UNKNOWN", pageWidth - 40, 58, { align: "center" });

    // Reset text color
    doc.setTextColor(0);

    /*SUMMARY TABLE*/

    // Format defects for display with counts
    let defectsDisplay = "None";
    if (Array.isArray(report.defects) && report.defects.length > 0) {
      // Group defects by type and count occurrences
      const defectCounts = report.defects.reduce((acc, d) => {
        const type = typeof d === "string" ? d : (d.type || d.defectType || "Unknown defect");
        acc[type] = (acc[type] || 0) + 1;
        return acc;
      }, {});

      // Format as "Type (count), Type (count)"
      defectsDisplay = Object.entries(defectCounts)
        .map(([type, count]) => `${type} (${count})`)
        .join(", ");
    }

    autoTable(doc, {
      startY: 85,
    });

    let currentY = doc.lastAutoTable.finalY + 10;

    /* IMAGE CONTAINER BOX */

    if (report.image) {
      doc.setFontSize(12);
      doc.text("VISUAL EVIDENCE", 20, currentY);

      const boxY = currentY + 5;
      const boxHeight = 70;
      const boxWidth = pageWidth - 40;

      // Draw container box
      doc.setDrawColor(0, 100, 100); // Dark teal color
      doc.rect(20, boxY, boxWidth, boxHeight);

      try {
        let imageData = report.image;
        
        // If image is a URL (not base64), fetch it
        if (!report.image.startsWith('data:')) {
          const baseUrl = window.API_BASE_URL || 'http://localhost:5000';
          const imageUrl = report.image.startsWith('http') 
            ? report.image 
            : `${baseUrl}${report.image}`;
          
          const response = await fetch(imageUrl);
          const blob = await response.blob();
          imageData = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.readAsDataURL(blob);
          });
        }

        const imgProps = doc.getImageProperties(imageData);

        const imgRatio = imgProps.width / imgProps.height;
        let imgWidth = boxWidth - 4;
        let imgHeight = imgWidth / imgRatio;

        if (imgHeight > boxHeight - 4) {
          imgHeight = boxHeight - 4;
          imgWidth = imgHeight * imgRatio;
        }

        const imgX = 20 + (boxWidth - imgWidth) / 2;
        const imgY = boxY + (boxHeight - imgHeight) / 2;

        doc.addImage(imageData, "JPEG", imgX, imgY, imgWidth, imgHeight);
      } catch (err) {
        console.error("Image error:", err);
      }

      currentY = boxY + boxHeight + 10;
    }

    /* ANALYSIS BREAKDOWN */

    // Detected Defects Table
    if (report.defectDetails && Array.isArray(report.defectDetails) && report.defectDetails.length > 0) {
      doc.setFontSize(12);
      doc.text("DETECTED DEFECTS", 20, currentY);
      currentY += 5;

      const defectsTableBody = report.defectDetails.map(defect => [
        defect.type || 'Unknown',
        defect.severity || 'Medium',
        defect.description || 'No description'
      ]);

      autoTable(doc, {
        startY: currentY,
        theme: 'grid',
        head: [['TYPE', 'SEVERITY', 'DESCRIPTION']],
        body: defectsTableBody,
        headStyles: {
          fillColor: [220, 38, 38], // Red header for defects
          textColor: 255,
        },
        styles: { fontSize: 9 },
      });

      currentY = doc.lastAutoTable.finalY + 10;
    } else if (report.defectDetails && !Array.isArray(report.defectDetails)) {
      // Handle case where defectDetails is not an array
      doc.setFontSize(12);
      doc.text("DETECTED DEFECTS", 20, currentY);
      currentY += 5;
      
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text("No defect data available", 20, currentY);
      currentY += 10;
      doc.setTextColor(0);
    }

    // AI Classification Results Table
    if (report.details && typeof report.details === 'object' && report.details.classPredictions && 
        Array.isArray(report.details.classPredictions) && report.details.classPredictions.length > 0) {
      doc.setFontSize(12);
      doc.text("AI CLASSIFICATION RESULTS", 20, currentY);
      currentY += 5;

      const classificationTableBody = report.details.classPredictions.map(prediction => [
        prediction.className || 'Unknown',
        `${(prediction.probability * 100).toFixed(1)}%`,
        prediction.probability >= 0.8 ? 'High' : prediction.probability >= 0.5 ? 'Medium' : 'Low'
      ]);

      autoTable(doc, {
        startY: currentY,
        theme: 'grid',
        head: [['CLASS', 'PROBABILITY', 'CONFIDENCE']],
        body: classificationTableBody,
        headStyles: {
          fillColor: [37, 99, 235], // Blue header for classification
          textColor: 255,
        },
        styles: { fontSize: 9 },
      });

      currentY = doc.lastAutoTable.finalY + 10;
    } else if (report.details && typeof report.details === 'object' && !report.details.classPredictions) {
      // Show a placeholder if there are no classification results
      doc.setFontSize(12);
      doc.text("AI CLASSIFICATION RESULTS", 20, currentY);
      currentY += 5;
      
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text("No classification data available", 20, currentY);
      currentY += 10;
      doc.setTextColor(0);
    }

    /* QR CODE */

    const qrData = `
      Report ID: ${report.id}
      Inspector: ${report.employeeName}
      Status: ${report.status}
      Date: ${report.date}
      Confidence: ${(report.confidence * 100).toFixed(1)}%
    `;

    const qrImage = await QRCode.toDataURL(qrData);

    doc.addImage(qrImage, "PNG", 15, currentY + 5, 45, 40);

    /* STAMP */

    // Auto stamp circle - positioned with same spacing from right edge as QR code from left edge
    // and same spacing from bottom edge as QR code
    doc.addImage(
      stampImage,
      "PNG",
      pageWidth - 60,
      currentY + 5,
      45,
      40
    );

    /*FOOTER*/

    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(9);
      doc.setTextColor(120);

      doc.text(
        `© 2026 AI Inspection System. All rights reserved.`,
        pageWidth / 2,
        pageHeight - 10,
        { align: "center" }
      );
    }

    doc.save(`ai-inspection-${report.id}.pdf`);
  } catch (error) {
    console.error("Error exporting report:", error);
    alert("Failed to export report: " + error.message);
  }
};
