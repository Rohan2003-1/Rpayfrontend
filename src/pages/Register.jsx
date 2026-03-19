import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    if (pin.length !== 4) {
      toast.error("PIN must be 4 digits");
      return;
    }

    setLoading(true);

    try {
      await axios.post("https://rpaybackend.onrender.com/api/v1/register", {
        name,
        email,
        password,
        pin,
      });

      toast.success("Account created! Please login");
      navigate("/login");

    } catch (error) {
      toast.error(error.response?.data?.message || "Register failed");
    }

    setLoading(false);
  };

  return (
    <div className="d-flex justify-content-center align-items-center vh-100" style={{ background: "#f5f3ff" }}>
      <div className="card p-4 shadow" style={{ width: "100%", maxWidth: 420, borderTop: "4px solid #7c3aed" }}>

        <h4 className="fw-bold text-center mb-1" style={{ color: "#7c3aed" }}>❤️ RPay</h4>
        <p className="text-muted text-center mb-4">Create your account</p>

        <form onSubmit={handleRegister}>
          <div className="mb-3">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-control"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="mb-4">
            <label className="form-label">4-Digit PIN</label>
            <input
              type="password"
              className="form-control"
              placeholder="Enter your 4-digit PIN"
              maxLength={4}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
              required
            />
            <small className="text-muted">This PIN is required when you send money</small>
          </div>

          <button type="submit" className="btn btn-purple w-100" disabled={loading}>
            {loading ? "Creating..." : "Create Account"}
          </button>
        </form>

        <p className="text-center mt-3 mb-0 text-muted" style={{ fontSize: "0.9rem" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: "#7c3aed", fontWeight: 600, textDecoration: "none" }}>
            Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
