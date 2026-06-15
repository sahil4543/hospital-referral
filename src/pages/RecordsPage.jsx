import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAll } from "../api/referralApi";
import { doPrint } from "../utils/printPDF";
import "../styles/RecordsPage.css";

export default function RecordsPage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    getAll(search || undefined, filter !== "All" ? filter : undefined)
      .then((res) => { if (active) { setRecords(res.data); setLoading(false); } })
      .catch(() => { if (active) { setRecords([]); setLoading(false); } });
    return () => { active = false; };
  }, [search, filter]);

  const urgBadge = (u) => {
    const cls = u === "Emergency" ? "badge-emergency" : u === "Urgent" ? "badge-urgent" : "badge-routine";
    return <span className={`badge ${cls}`}>{u || "Routine"}</span>;
  };

  const fullName = (r) => [r.salutation, r.firstName, r.middleName, r.lastName].filter(Boolean).join(" ");

  return (
    <div className="records-page">
      <div className="records-container">
        <div className="records-header">
          <div>
            <h1>Referral Records</h1>
            <p>{records.length} records found</p>
          </div>
          <button onClick={() => navigate("/")} className="btn-new">+ New Referral</button>
        </div>

        <div className="search-card">
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patient first name, last name…"
            className="search-input" />
          <div className="filter-buttons">
            {["All","Routine","Urgent","Emergency"].map((f) => (
              <button key={f} onClick={() => setFilter(f)}
                className={`filter-btn ${filter === f ? "active" : "inactive"}`}>
                {f}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="records-loading">Loading…</p>
        ) : records.length === 0 ? (
          <div className="records-empty">
            <div className="records-empty-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1.5" style={{ width: 24, height: 24 }}>
                <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p>No referrals found.</p>
            <button onClick={() => navigate("/")} className="btn-first">Create First Referral</button>
          </div>
        ) : (
          <div className="records-list">
            {records.map((r) => (
              <div key={r.id} onClick={() => navigate(`/records/${r.id}`)} className="record-card">
                <div className="record-card-top">
                  <div>
                    <p className="record-card-name">{fullName(r)}</p>
                    <p className="record-card-ref">{r.refNo}</p>
                  </div>
                  {urgBadge(r.urgency)}
                </div>
                <p className="record-card-meta">{r.date} · {r.age} {r.ageUnit}, {r.gender}</p>
                <p className="record-card-referred">→ {r.referredHospital}{r.referredDept ? " · " + r.referredDept : ""}</p>
                {r.diagnosis && <p className="record-card-diagnosis">{r.diagnosis}</p>}
                <div className="record-card-actions" onClick={(e) => e.stopPropagation()}>
                  <button onClick={() => navigate(`/records/${r.id}`)} className="btn-open">Open</button>
                  <button onClick={() => doPrint(r)} className="btn-print">Print PDF</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}