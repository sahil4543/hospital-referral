export function doPrint(r) {
  const urg = r.urgency || "Routine";
  const urgClr =
    urg === "Emergency" ? "#dc2626" :
    urg === "Urgent"    ? "#d97706" : "#1d4ed8";

  const fullName = [r.salutation, r.firstName, r.middleName, r.lastName].filter(Boolean).join(" ");
  const doctorLabel = (r.title ? r.title + " " : "Dr. ") + (r.doctorName || "");
  const patientAddress = [r.address, r.cityDistrict, r.state, r.pinCode].filter(Boolean).join(", ");

  const row = (l, v) =>
    v ? `<div class="row"><span class="lbl">${l}</span><span>${v}</span></div>` : "";

  const blk = (t, v) =>
    v ? `<div class="blk"><div class="blk-title">${t}</div><div class="blk-body">${v}</div></div>` : "";

  const logoSVG = `
    <svg width="52" height="52" viewBox="0 0 52 52" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="52" height="52" rx="8" fill="#1e3a5f"/>
      <rect x="23" y="10" width="6" height="32" rx="2" fill="white"/>
      <rect x="10" y="23" width="32" height="6" rx="2" fill="white"/>
      <rect x="14" y="38" width="10" height="8" rx="1" fill="#93c5fd"/>
      <rect x="28" y="38" width="10" height="8" rx="1" fill="#93c5fd"/>
    </svg>`;

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Inter', sans-serif;
      font-size: 11px;
      color: #0f172a;
      background: #fff;
      padding: 36px 44px;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    @media print {
      body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
    }
    .watermark {
      position: fixed; top: 50%; left: 50%;
      transform: translate(-50%, -50%) rotate(-30deg);
      font-size: 80px; font-weight: 700;
      color: rgba(0,0,0,0.03);
      pointer-events: none; white-space: nowrap; letter-spacing: 8px;
    }
    .header {
      display: flex; justify-content: space-between;
      align-items: center;
      padding-bottom: 14px;
      border-bottom: 2.5px solid #1e3a5f;
      margin-bottom: 6px;
    }
    .hosp-left { display: flex; align-items: center; gap: 12px; }
    .hosp-name { font-size: 20px; font-weight: 700; color: #1e3a5f; }
    .hosp-sub { font-size: 9.5px; color: #64748b; margin-top: 3px; }
    .letter-title { text-align: right; }
    .letter-title h2 {
      font-size: 15px; font-weight: 700; color: #1e3a5f;
      text-transform: uppercase; letter-spacing: 0.5px;
    }
    .letter-title p { font-size: 9.5px; color: #64748b; margin-top: 3px; }
    .sub-rule { height: 1px; background: #dbeafe; margin-bottom: 16px; }
    .urg-tag {
      display: inline-block; background: ${urgClr}; color: #fff;
      font-size: 8.5px; font-weight: 700; letter-spacing: 1.5px;
      text-transform: uppercase; padding: 3px 10px;
      border-radius: 2px; margin-bottom: 16px;
    }
    .card {
      border: 1px solid #e2e8f0; border-radius: 5px;
      padding: 12px; margin-bottom: 16px;
    }
    .card-title {
      font-size: 8.5px; font-weight: 700; text-transform: uppercase;
      letter-spacing: 1.2px; color: #1d4ed8;
      border-bottom: 1px solid #dbeafe;
      padding-bottom: 5px; margin-bottom: 9px;
    }
    .card-grid {
      display: grid; grid-template-columns: 1fr 1fr; gap: 4px;
    }
    .row { display: flex; gap: 8px; margin-bottom: 4px; align-items: flex-start; }
    .lbl { color: #64748b; font-weight: 500; min-width: 90px; flex-shrink: 0; }
    .ref-box {
      background: #eff6ff; border: 1px solid #bfdbfe;
      border-left: 3.5px solid #1d4ed8; border-radius: 4px;
      padding: 12px; margin-bottom: 16px;
    }
    .ref-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
    .blk { margin-bottom: 12px; }
    .blk-title {
      font-size: 8.5px; font-weight: 700; text-transform: uppercase;
      letter-spacing: 1.2px; color: #1d4ed8;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 4px; margin-bottom: 7px;
    }
    .blk-body { line-height: 1.7; white-space: pre-wrap; color: #1e293b; }
    .main-content { flex: 1; }
    .footer {
      margin-top: 28px; padding-top: 14px;
      border-top: 1.5px solid #e2e8f0;
      display: flex; justify-content: space-between; align-items: flex-end;
    }
    .footer-left { font-size: 9.5px; color: #64748b; line-height: 1.7; }
    .footer-right { text-align: right; }
    .stamp {
      width: 72px; height: 72px; border: 1.5px dashed #cbd5e1;
      border-radius: 50%; display: flex; align-items: center;
      justify-content: center; font-size: 8px; color: #94a3b8;
      text-align: center; margin: 0 0 8px auto;
    }
    .sig-name { font-size: 15px; font-weight: 700; color: #1e3a5f; }
    .sig-sub { font-size: 9.5px; color: #64748b; margin-top: 2px; }
    .sig-reg { font-size: 9.5px; color: #1d4ed8; font-weight: 600; margin-top: 2px; }
    .page-footer {
      margin-top: 14px; padding-top: 8px;
      border-top: 1px solid #f1f5f9;
      display: flex; justify-content: space-between;
      font-size: 8.5px; color: #94a3b8;
    }
  </style>
</head>
<body>
  <div class="watermark">CONFIDENTIAL</div>

  <!-- Header -->
  <div class="header">
    <div class="hosp-left">
      ${logoSVG}
      <div>
        <div class="hosp-name">Medical Referral Centre</div>
        <div class="hosp-sub">
          Referral Management System
        </div>
      </div>
    </div>
    <div class="letter-title">
      <h2>Medical Referral Letter</h2>
      <p>Ref: ${r.refNo} &nbsp;|&nbsp; Date: ${r.date}</p>
    </div>
  </div>

  <div class="sub-rule"></div>
  <div class="urg-tag">${urg} Referral</div>

  <!-- Patient Details -->
  <div class="card">
    <div class="card-title">Patient Details</div>
    <div class="card-grid">
      ${row("Full Name", fullName)}
      ${row("UHID", r.uhid)}
      ${row("Date of Birth", r.dateOfBirth)}
      ${row("Age", r.age && r.ageUnit ? r.age + " " + r.ageUnit : "")}
      ${row("Gender", r.gender)}
      ${row("Mobile", r.mobileNumber)}
      ${row("Aadhar No.", r.adharCardId)}
      ${row("Address", patientAddress)}
    </div>
  </div>

  <!-- Referring Physician -->
  <div class="card">
    <div class="card-title">Referring Physician</div>
    <div class="card-grid">
      ${row("Doctor", doctorLabel)}
      ${row("Degree", r.degree)}
      ${row("Specialisation", r.specialisationName)}
      ${row("Reg. No.", r.registrationNo)}
      ${row("Mobile", r.doctorMobile)}
     
    </div>
  </div>

  <!-- Referred To -->
  <div class="ref-box">
    <div class="card-title" style="margin-bottom:9px;">Referred To</div>
    <div class="ref-grid">
      ${row("Hospital / Centre", r.referredHospital)}
      ${row("Department", r.referredDept)}
      ${row("Consultant", r.referredDoctor ? "Dr. " + r.referredDoctor : "")}
      ${row("Phone", r.referredPhone)}
      ${row("Address", r.referredAddress)}
    </div>
  </div>

  <!-- Clinical -->
  <div class="main-content">
    ${blk("Chief Complaint", r.chiefComplaint)}
    ${blk("Diagnosis / Provisional Diagnosis", r.diagnosis)}
    ${blk("Clinical History & Examination Findings", r.history)}
    ${blk("Investigations Performed", r.investigations)}
    ${blk("Treatment Administered", r.treatment)}
    ${blk("Reason for Referral", r.reason)}
    ${blk("Additional Notes & Instructions", r.notes)}
  </div>

  <!-- Footer -->
  <div class="footer">
    <div class="footer-left">
      <div>Date: ${r.date}</div>
      <div>Ref: ${r.refNo}</div>
      <div style="margin-top:6px;font-style:italic;">This is a confidential medical document.</div>
    </div>
    <div class="footer-right">
      <div class="stamp">Stamp<br/>/ Seal</div>
      <div class="sig-name">${doctorLabel}</div>
      <div class="sig-sub">${r.degree || ""}</div>
      <div class="sig-sub">${r.specialisationName || ""}</div>
      <div class="sig-reg">Reg. No: ${r.registrationNo || "—"}</div>
      <div class="sig-sub" style="color:#1d4ed8;font-weight:600;">${r.hospitalName || ""}</div>
    </div>
  </div>

  <!-- Bottom bar -->
  <div class="page-footer">
    <span>Medical Referral Centre · Referral Management System</span>
    <span>Generated: ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}</span>
  </div>

</body>
</html>`;

  const w = window.open("", "_blank");
  if (!w) return;
  w.document.write(html);
  w.document.close();
  setTimeout(() => w.print(), 700);
}