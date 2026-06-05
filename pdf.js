function generatePDF() {

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
  
    const audit = JSON.parse(localStorage.getItem("audit")) || {};
    const meta = audit.meta || {};
    const res = audit.responses || {};
  
    let y = 20;
  
    doc.setFillColor(46, 125, 90);
    doc.rect(0, 0, 210, 30, "F");
  
    doc.setTextColor(255);
    doc.setFontSize(14);
    doc.text("HACCP AUDIT REPORT", 105, 18, { align: "center" });
  
    doc.setTextColor(0);
    y = 40;
  
    doc.setFontSize(10);
    doc.text(`Auditor: ${meta.auditor || "-"}`, 10, y); y += 6;
    doc.text(`Store: ${meta.store || "-"}`, 10, y); y += 6;
    doc.text(`Manager: ${meta.mod || "-"}`, 10, y); y += 6;
    doc.text(`Date: ${meta.datetime || "-"}`, 10, y); y += 10;
  
    Object.entries(res).forEach(([id, r]) => {
  
      if (y > 260) {
        doc.addPage();
        y = 20;
      }
  
      doc.text(`${id} - ${r.status}`, 10, y);
      y += 6;
  
      Object.entries(r.followups || {}).forEach(([fid, f]) => {
  
        if (f.checked) {
          doc.text(`- ${fid}`, 15, y);
          y += 5;
  
          if (f.photo) {
            doc.addImage(f.photo, "JPEG", 15, y, 40, 25);
            y += 30;
          }
        }
      });
  
      y += 5;
    });
  
    doc.save("HACCP_AUDIT_REPORT.pdf");
  }
  
  window.generatePDF = generatePDF;