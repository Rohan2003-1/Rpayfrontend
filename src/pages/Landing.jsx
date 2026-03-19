import { Link } from "react-router-dom";

const Landing = () => {
  return (
    <div>
      {/* navbar */}
      <nav className="navbar-purple">
        <div className="container d-flex justify-content-between align-items-center">
          <span className="text-white fw-bold fs-4">❤️ RPay</span>
          <div className="d-flex gap-2">
            <Link to="/login" className="btn btn-outline-light btn-sm">Login</Link>
            <Link to="/register" className="btn btn-light btn-sm" style={{ color: "#7c3aed", fontWeight: 600 }}>
              Register
            </Link>
          </div>
        </div>
      </nav>

      {/* hero */}
      <div style={{ background: "#7c3aed" }} className="text-white text-center py-5">
        <h1 className="fw-bold display-5">Welcome to RPay 💸</h1>
        <p className="mt-2 mb-4" style={{ color: "#ddd6fe" }}>
          Send money, add funds, track transactions — all in one place.
        </p>
        <div className="d-flex justify-content-center gap-3">
          <Link to="/register" className="btn btn-light fw-bold px-4" style={{ color: "#7c3aed" }}>
            Get Started
          </Link>
          <Link to="/login" className="btn btn-outline-light px-4">Login</Link>
        </div>
      </div>

      {/* features */}
      <div className="container py-5">
        <div className="row g-4 text-center">
          <div className="col-md-4">
            <div className="card p-4 shadow-sm h-100" style={{ borderTop: "3px solid #7c3aed" }}>
              <div className="fs-1 mb-3">➕</div>
              <h5 className="fw-bold">Add Money</h5>
              <p className="text-muted">Top up your wallet anytime easily.</p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card p-4 shadow-sm h-100" style={{ borderTop: "3px solid #7c3aed" }}>
              <div className="fs-1 mb-3">💸</div>
              <h5 className="fw-bold">Send Money</h5>
              <p className="text-muted">Send money to any RPay user using email.</p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card p-4 shadow-sm h-100" style={{ borderTop: "3px solid #7c3aed" }}>
              <div className="fs-1 mb-3">📊</div>
              <h5 className="fw-bold">Track History</h5>
              <p className="text-muted">View all transactions and download PDF.</p>
            </div>
          </div>
        </div>
      </div>

      {/* footer */}
      <div style={{ background: "#7c3aed" }} className="text-center py-3">
        <small className="text-white">© {new Date().getFullYear()} RPay - Digital Wallet</small>
      </div>
    </div>
  );
};

export default Landing;
