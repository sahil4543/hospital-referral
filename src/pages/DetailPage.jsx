import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getById } from "../api/referralApi";
import { doPrint } from "../utils/printPDF";
import "../styles/DetailPage.css";

const Row = ({ l, v }) => v ? (
  <div className="detail-row">
    <span className="detail-row-label">{l}</span>
    <span className="detail-row-value">{v}</span>
  </div>
) : null;

const Block = ({ title, val }) => val ? (
  <div className="detail-block">
    <p className="detail-block-title">{title}</p>
    <p className="detail-block-value">{val}</p>
  </div>
) : null;

export default function DetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [r, setR] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getById(id)
      .then((res) => setR(res.data))
      .catch(() => navigate("/records"))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  if (loading) return <p className="records-loading">Loading…</p>;
  if (!r) return null;

  const fullName = [r.salutation, r.firstName, r.middleName, r.lastName].filter(Boolean).join(" ");
  const heroClass = { Emergency: "emergency", Urgent: "urgent", Routine: "routine" }[r.urgency] || "routine";

  return (
    <div className="detail-page">
      <div className="detail-container">

        <button onClick={() => navigate("/records")} className="btn-back">
          ← Back to Records
        </button>

        <div className={`detail-hero ${heroClass}`}>
          <div className="detail-hero-top">
            <div>
              <p className="detail-hero-urgency">{r.urgency} Referral</p>
              <h2 className="detail-hero-name">{fullName}</h2>
              <p className="detail-hero-sub">
                {r.age} {r.ageUnit} · {r.gender}{r.uhid ? " · " + r.uhid : ""}
              </p>
            </div>
            <div>
              <p className="detail-hero-ref-label">Ref. No.</p>
              <p className="detail-hero-ref-no">{r.refNo}</p>
              <p className="detail-hero-date">{r.date}</p>
            </div>
          </div>
          <div className="detail-hero-referred">
            <span>→ </span>
            {r.referredHospital}
            {r.referredDept ? " · " + r.referredDept : ""}
            {r.referredDoctor ? " · Dr. " + r.referredDoctor : ""}
          </div>
        </div>

        <div className="detail-card">
          <div className="detail-section">
            <p className="detail-section-title">Patient Details</p>
            <Row l="Full Name" v={fullName} />
            <Row l="UHID" v={r.uhid} />
            <Row l="Date of Birth" v={r.dateOfBirth} />
            <Row l="Age" v={r.age && r.ageUnit ? `${r.age} ${r.ageUnit}` : ""} />
            <Row l="Gender" v={r.gender} />
            <Row l="Mobile" v={r.mobileNumber} />
            <Row l="Aadhar No." v={r.adharCardId} />
            <Row l="Address" v={[r.address, r.cityDistrict, r.state, r.pinCode].filter(Boolean).join(", ")} />
          </div>
          <div className="detail-section">
            <p className="detail-section-title">Referring Physician</p>
            <Row l="Doctor" v={r.doctorName ? (r.title ? r.title + " " : "Dr. ") + r.doctorName : ""} />
            <Row l="Degree" v={r.degree} />
            <Row l="Specialisation" v={r.specialisationName} />
            <Row l="Reg. No." v={r.registrationNo} />
            <Row l="Mobile" v={r.doctorMobile} />
            
          </div>
          <div className="detail-section">
            <p className="detail-section-title">Referred To</p>
            <Row l="Hospital / Centre" v={r.referredHospital} />
            <Row l="Department" v={r.referredDept} />
            <Row l="Consultant" v={r.referredDoctor ? "Dr. " + r.referredDoctor : ""} />
            <Row l="Phone" v={r.referredPhone} />
            <Row l="Address" v={r.referredAddress} />
          </div>
        </div>

        <div className="detail-clinical">
          <p className="detail-clinical-title">Clinical Information</p>
          <Block title="Chief Complaint" val={r.chiefComplaint} />
          <Block title="Diagnosis" val={r.diagnosis} />
          <Block title="Clinical History & Findings" val={r.history} />
          <Block title="Investigations Performed" val={r.investigations} />
          <Block title="Treatment Administered" val={r.treatment} />
          <Block title="Reason for Referral" val={r.reason} />
          <Block title="Additional Notes" val={r.notes} />
        </div>

        <button onClick={() => doPrint(r)} className="btn-print-full">
          Print / Download PDF
        </button>

      </div>
    </div>
  );
}