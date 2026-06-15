import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createReferral } from "../api/referralApi";
import { doPrint } from "../utils/printPDF";
import "../styles/FormPage.css";

const DEPTS = [
  "Cardiology","Neurology","Orthopedics","Oncology","Pediatrics",
  "Gynecology & Obstetrics","Nephrology","Gastroenterology","Pulmonology",
  "Dermatology","Psychiatry","Ophthalmology","ENT","Urology","Endocrinology",
  "Hematology","Radiology","Emergency Medicine","General Surgery",
  "Internal Medicine","Other",
];

const SALUTATIONS = ["Mr.","Mrs.","Ms.","Dr.","Master","Baby"];
const AGE_UNITS = ["Years","Months","Days"];

function newRef() {
  const d = new Date();
  return `REF/${d.getFullYear()}/${String(d.getMonth()+1).padStart(2,"0")}${String(d.getDate()).padStart(2,"0")}/${Math.floor(1000+Math.random()*9000)}`;
}

function F({ label, name, value, onChange, type = "text", placeholder, span2, options, readOnly }) {
  return (
    <div className={`form-field ${span2 ? "span2" : ""}`}>
      <label className="form-label">{label}</label>
      {options ? (
        <select name={name} value={value} onChange={onChange} className="form-select" disabled={readOnly}>
          <option value="">Select…</option>
          {options.map((o) => <option key={o}>{o}</option>)}
        </select>
      ) : type === "textarea" ? (
        <textarea name={name} value={value} onChange={onChange}
          rows={3} placeholder={placeholder} className="form-textarea" readOnly={readOnly} />
      ) : (
        <input type={type} name={name} value={value}
          onChange={onChange} placeholder={placeholder}
          className="form-input" readOnly={readOnly} />
      )}
    </div>
  );
}

function Divider({ label }) {
  return (
    <div className="form-divider">
      <span className="form-divider-label">{label}</span>
      <div className="form-divider-line" />
    </div>
  );
}

const EMPTY = {
  refNo: "", date: new Date().toISOString().split("T")[0], urgency: "Routine",
  uhid: "", salutation: "", firstName: "", middleName: "", lastName: "",
  age: "", ageUnit: "Years", gender: "", mobileNumber: "", adharCardId: "",
  dateOfBirth: "", address: "", cityDistrict: "", state: "", pinCode: "",
  doctorName: "", registrationNo: "", specialisationName: "", degree: "", title: "", doctorMobile: "",
  referredHospital: "", referredDoctor: "", referredDept: "",
  referredAddress: "", referredPhone: "",
  chiefComplaint: "", diagnosis: "", history: "", investigations: "",
  treatment: "", reason: "", notes: "",
};

export default function FormPage() {
  const [form, setForm] = useState({ ...EMPTY, refNo: newRef() });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const [patientId, setPatientId] = useState("");
  const [fetching, setFetching] = useState(false);
  const [fetchErr, setFetchErr] = useState("");
  const [fetched, setFetched] = useState(false);
  const [lockedFields, setLockedFields] = useState({});
  const navigate = useNavigate();

  const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const fetchPatient = async () => {
    if (!patientId.trim()) { setFetchErr("Please enter a Patient ID."); return; }
    setFetching(true); setFetchErr(""); setFetched(false);
    try {
      const res = await fetch(`/hms/api/out-patient/${patientId.trim()}`);
      if (!res.ok) { setFetchErr(`Patient not found. Status: ${res.status}`); return; }
      const data = await res.json();
      const p = data.patient || {};
      const d = data.addDoctor || {};

      setForm((f) => ({
        ...f,
        uhid:               p.uhid         || "",
        salutation:         p.salutation   || "",
        firstName:          p.firstName    || "",
        middleName:         p.middleName   || "",
        lastName:           p.lastName     || "",
        age:                p.age ? String(p.age) : "",
        ageUnit:            p.ageUnit      || "Years",
        gender:             p.gender       || "",
        mobileNumber:       p.mobileNumber || "",
        adharCardId:        p.adharCardId  || "",
        dateOfBirth:        p.dateOfBirth  || "",
        address:            p.address      || "",
        cityDistrict:       p.cityDistrict || "",
        state:              p.state        || "",
        pinCode:            p.pinCode      || "",
        doctorName:         d.doctorName   || "",
        registrationNo:     d.registrationNo || "",
        specialisationName: d.specialisationName || (d.specialisationId?.specialisationName || ""),
        degree:             d.degree       || "",
        title:              d.title        || "",
        doctorMobile:       d.mobileNumber || "",
      }));

      setLockedFields({
        uhid:               !!p.uhid,
        salutation:         !!p.salutation,
        firstName:          !!p.firstName,
        middleName:         !!p.middleName,
        lastName:           !!p.lastName,
        age:                !!p.age,
        ageUnit:            !!p.ageUnit,
        gender:             !!p.gender,
        mobileNumber:       !!p.mobileNumber,
        adharCardId:        !!p.adharCardId,
        dateOfBirth:        !!p.dateOfBirth,
        address:            !!p.address,
        cityDistrict:       !!p.cityDistrict,
        state:              !!p.state,
        pinCode:            !!p.pinCode,
        doctorName:         !!d.doctorName,
        registrationNo:     !!d.registrationNo,
        specialisationName: !!(d.specialisationName || d.specialisationId?.specialisationName),
        degree:             !!d.degree,
        title:              !!d.title,
        doctorMobile:       !!d.mobileNumber,
      });
      setFetched(true);
    } catch {
      setFetchErr("Failed to fetch. Check if the HMS server is reachable.");
    } finally {
      setFetching(false);
    }
  };

  const handleSave = async () => {
    setErr(""); setSaving(true);
    try {
      await createReferral(form);
      navigate("/records");
    } catch {
      setErr("Failed to save. Please check if the backend is running.");
    } finally { setSaving(false); }
  };

  return (
    <div className="form-page">
      <div className="form-container">
        <div className="form-heading">
          <h1>Patient Referral Letter</h1>
          <p>Enter Patient ID to auto-fill details or fill the form manually.</p>
        </div>

        {/* Auto-fetch box */}
        <div className="fetch-box">
          <p className="fetch-box-title">Auto-fill from HMS</p>
          <div className="fetch-row">
            <div className="fetch-input-wrap">
              <input
                type="text"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && fetchPatient()}
                placeholder="Enter Out Patient ID (e.g. 1)"
                className="form-input"
              />
              {fetchErr && <p className="fetch-error">{fetchErr}</p>}
              {fetched && <p className="fetch-success">✓ Patient and doctor details loaded successfully.</p>}
            </div>
            <button
              type="button"
              onClick={fetchPatient}
              disabled={fetching}
              className="btn-fetch"
            >
              {fetching ? "Fetching…" : "Fetch Details"}
            </button>
          </div>
        </div>

        <div className="form-card">
          <div className="form-grid">

            <Divider label="Referral Details" />
            <F label="Date" name="date" value={form.date} onChange={set} type="date" />
            <F label="Reference No." name="refNo" value={form.refNo} onChange={set} placeholder="Auto-generated" />

            <div className="form-field span2 urgency-group">
              <label className="form-label">Urgency Level</label>
              <div className="urgency-buttons">
                {["Routine","Urgent","Emergency"].map((u) => (
                  <button key={u} type="button"
                    onClick={() => setForm((f) => ({ ...f, urgency: u }))}
                    className={`urgency-btn ${form.urgency === u ? u.toLowerCase() : ""}`}>
                    {u}
                  </button>
                ))}
              </div>
            </div>

            <Divider label="Patient Information" />
            <F label="Salutation" name="salutation" value={form.salutation} onChange={set} options={SALUTATIONS} readOnly={!!lockedFields.salutation} />
            <F label="UHID" name="uhid" value={form.uhid} onChange={set} placeholder="UHID-2" readOnly={!!lockedFields.uhid} />
            <F label="First Name" name="firstName" value={form.firstName} onChange={set} placeholder="e.g. Ramesh" readOnly={!!lockedFields.firstName} />
            <F label="Middle Name" name="middleName" value={form.middleName} onChange={set} placeholder="e.g. Kumar" readOnly={!!lockedFields.middleName} />
            <F label="Last Name" name="lastName" value={form.lastName} onChange={set} placeholder="e.g. Sharma" readOnly={!!lockedFields.lastName} />
            <F label="Date of Birth" name="dateOfBirth" value={form.dateOfBirth} onChange={set} type="date" readOnly={!!lockedFields.dateOfBirth} />
            <F label="Age" name="age" value={form.age} onChange={set} type="number" placeholder="45" readOnly={!!lockedFields.age} />
            <F label="Age Unit" name="ageUnit" value={form.ageUnit} onChange={set} options={AGE_UNITS} readOnly={!!lockedFields.ageUnit} />
            <F label="Gender" name="gender" value={form.gender} onChange={set} options={["Male","Female","Other"]} readOnly={!!lockedFields.gender} />
            <F label="Mobile Number" name="mobileNumber" value={form.mobileNumber} onChange={set} placeholder="+91 98765 43210" readOnly={!!lockedFields.mobileNumber} />
            <F label="Aadhar Card No." name="adharCardId" value={form.adharCardId} onChange={set} placeholder="XXXX XXXX XXXX" readOnly={!!lockedFields.adharCardId} />
            <F label="Address" name="address" value={form.address} onChange={set} placeholder="Street address" readOnly={!!lockedFields.address} />
            <F label="City / District" name="cityDistrict" value={form.cityDistrict} onChange={set} placeholder="City or District" readOnly={!!lockedFields.cityDistrict} />
            <F label="State" name="state" value={form.state} onChange={set} placeholder="State" readOnly={!!lockedFields.state} />
            <F label="Pin Code" name="pinCode" value={form.pinCode} onChange={set} placeholder="PIN" readOnly={!!lockedFields.pinCode} />

            <Divider label="Referring Physician" />
            <F label="Title" name="title" value={form.title} onChange={set} placeholder="e.g. Dr." readOnly={!!lockedFields.title} />
            <F label="Doctor Name" name="doctorName" value={form.doctorName} onChange={set} placeholder="e.g. Pratap" readOnly={!!lockedFields.doctorName} />
            <F label="Degree" name="degree" value={form.degree} onChange={set} placeholder="e.g. MBBS, MD" readOnly={!!lockedFields.degree} />
            <F label="Specialisation" name="specialisationName" value={form.specialisationName} onChange={set} options={DEPTS} readOnly={!!lockedFields.specialisationName} />
            <F label="Registration No." name="registrationNo" value={form.registrationNo} onChange={set} placeholder="e.g. REG1234" readOnly={!!lockedFields.registrationNo} />
            <F label="Doctor Mobile" name="doctorMobile" value={form.doctorMobile} onChange={set} placeholder="+91 99999 99999" readOnly={!!lockedFields.doctorMobile} />

            <Divider label="Referred To" />
            <F label="Hospital / Centre" name="referredHospital" value={form.referredHospital} onChange={set} span2 placeholder="e.g. Apollo Hospitals, Pune" />
            <F label="Department" name="referredDept" value={form.referredDept} onChange={set} options={DEPTS} />
            <F label="Consultant / Doctor" name="referredDoctor" value={form.referredDoctor} onChange={set} placeholder="e.g. Dr. Anand Patel" />
            <F label="Address" name="referredAddress" value={form.referredAddress} onChange={set} placeholder="Hospital address" />
            <F label="Phone / OPD Contact" name="referredPhone" value={form.referredPhone} onChange={set} placeholder="Contact number" />

            <Divider label="Clinical Information" />
            <F label="Chief Complaint" name="chiefComplaint" value={form.chiefComplaint} onChange={set} type="textarea" span2 placeholder="Primary presenting complaint(s)…" />
            <F label="Diagnosis / Provisional Diagnosis" name="diagnosis" value={form.diagnosis} onChange={set} type="textarea" span2 placeholder="ICD codes or clinical diagnosis…" />
            <F label="Clinical History & Examination Findings" name="history" value={form.history} onChange={set} type="textarea" span2 placeholder="Brief history, vitals, key examination findings…" />
            <F label="Investigations Performed" name="investigations" value={form.investigations} onChange={set} type="textarea" span2 placeholder="Lab results, imaging, ECG findings…" />
            <F label="Treatment Administered" name="treatment" value={form.treatment} onChange={set} type="textarea" span2 placeholder="Medications given, procedures performed…" />
            <F label="Reason for Referral" name="reason" value={form.reason} onChange={set} type="textarea" span2 placeholder="Specific reason for this referral…" />
            <F label="Additional Notes & Instructions" name="notes" value={form.notes} onChange={set} type="textarea" span2 placeholder="Special instructions, follow-up guidance…" />

          </div>

          <div className="form-footer">
            {err && <p className="form-footer-error">{err}</p>}
            <div className="form-footer-actions">
              <button type="button" onClick={() => doPrint(form)} className="btn-preview">
                Preview PDF
              </button>
              <button type="button" onClick={handleSave} disabled={saving} className="btn-save">
                {saving ? "Saving…" : "Save Referral"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}