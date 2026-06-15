import { BrowserRouter, Routes, Route, Link, useLocation } from "react-router-dom";
import FormPage from "./pages/FormPage";
import RecordsPage from "./pages/RecordsPage";
import DetailPage from "./pages/DetailPage";
import "./styles/Nav.css";

function Nav() {
  const loc = useLocation();
  const isActive = (path) =>
    loc.pathname === path || (path !== "/" && loc.pathname.startsWith(path));

  return (
    <header className="nav-header">
      <div className="nav-inner">
        <div className="nav-logo">
          <div className="nav-logo-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <span className="nav-logo-text">HMS · Referral</span>
        </div>
        <div className="nav-links">
          <Link to="/" className={`nav-link ${isActive("/") && loc.pathname === "/" ? "active" : "inactive"}`}>
            New Referral
          </Link>
          <Link to="/records" className={`nav-link ${isActive("/records") ? "active" : "inactive"}`}>
            Records
          </Link>
        </div>
      </div>
    </header>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div style={{ minHeight: "100vh", backgroundColor: "#f9fafb", display: "flex", flexDirection: "column" }}>
        <Nav />
        <Routes>
          <Route path="/" element={<FormPage />} />
          <Route path="/records" element={<RecordsPage />} />
          <Route path="/records/:id" element={<DetailPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}