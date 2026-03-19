import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const Dashboard = ({ setIsLoggedIn }) => {
  const [user, setUser] = useState(null);
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("add");

  // add money
  const [addAmount, setAddAmount] = useState("");
  const [addLoading, setAddLoading] = useState(false);

  // send money
  const [receiverEmail, setReceiverEmail] = useState("");
  const [sendAmount, setSendAmount] = useState("");
  const [pin, setPin] = useState("");
  const [sendLoading, setSendLoading] = useState(false);

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const fetchProfile = async () => {
    try {
      const res = await axios.get("https://rpaybackend.onrender.com/api/v1/profile", {
        headers: { token: `Bearer ${token}` },
      });
      setUser(res.data);
      setBalance(res.data.balance);
    } catch (error) {
      console.log(error.response?.data);
    }
  };

  const fetchTransactions = async () => {
    try {
      const res = await axios.get("https://rpaybackend.onrender.com/api/v1/transactions", {
        headers: { token: `Bearer ${token}` },
      });

      const data = res.data;
      let txs = [];

      if (Array.isArray(data)) {
        txs = data;
      } else if (data && typeof data === "object") {
        const addedPayments = Array.isArray(data.addedPayments) ? data.addedPayments : [];
        const sentPayments = Array.isArray(data.sentPayments) ? data.sentPayments : [];
        const receivedPayments = Array.isArray(data.receivedPayments) ? data.receivedPayments : [];

        txs = [
          ...addedPayments.map((tx) => ({ ...tx, action: "add" })),
          ...sentPayments.map((tx) => ({ ...tx, action: "send" })),
          ...receivedPayments.map((tx) => ({ ...tx, action: "receive" })),
        ];

        txs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      }

      setTransactions(txs);
    } catch (error) {
      console.log(error.response?.data);
      setTransactions([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (!token) {
      toast.error("Session expired. Please log in again.");
      navigate("/login");
      return;
    }

    fetchProfile();
    fetchTransactions();
  }, [token, navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    toast.success("Logged out!");
    navigate("/login");
  };

  const handleAddMoney = async (e) => {
    e.preventDefault();
    if (!addAmount || addAmount <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    setAddLoading(true);
    try {
      const res = await axios.post(
        "https://rpaybackend.onrender.com/api/v1/add-money",
        { amount: addAmount },
        { headers: { token: `Bearer ${token}` } }
      );
      toast.success(res.data.message);
      setBalance(res.data.balance);
      setAddAmount("");
      fetchTransactions();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed");
    }
    setAddLoading(false);
  };

  const handleSendMoney = async (e) => {
    e.preventDefault();
    if (!receiverEmail || !sendAmount || !pin) {
      toast.error("All fields are required");
      return;
    }
    setSendLoading(true);
    try {
      const res = await axios.post(
        "https://rpaybackend.onrender.com/api/v1/send-money",
        { receiverEmail, amount: sendAmount, pin },
        { headers: { token: `Bearer ${token}` } }
      );
      toast.success(res.data.message);
      setBalance(res.data.balance);
      setReceiverEmail("");
      setSendAmount("");
      setPin("");
      fetchTransactions();
    } catch (error) {
      toast.error(error.response?.data?.message || "Transfer failed");
    }
    setSendLoading(false);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) return "-";
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // download PDF
  const downloadPDF = () => {
    if (!transactions || transactions.length === 0) {
      toast.error("No transactions to download");
      return;
    }

    const doc = new jsPDF();

    // header
    doc.setFillColor(124, 58, 237);
    doc.rect(0, 0, 210, 35, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text("RPay - Payment Statement", 14, 16);

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(221, 214, 254);
    doc.text(`Generated on: ${new Date().toLocaleString("en-IN")}`, 14, 26);

    // user info
    doc.setTextColor(33, 37, 41);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text(`Name: ${user?.name || ""}`, 14, 46);
    doc.setFont("helvetica", "normal");
    doc.text(`Email: ${user?.email || ""}`, 14, 54);
    doc.setTextColor(124, 58, 237);
    doc.setFontSize(11);
    doc.text(`Current Balance: Rs. ${balance.toLocaleString("en-IN")}`, 14, 64);

    // table
    const rows = transactions.map((tx, i) => {
      const action =
        tx.action ||
        (tx.type === "add"
          ? "add"
          : tx.type === "transfer"
          ? tx.sender
            ? "send"
            : "receive"
          : tx.type || "unknown");

      const desc =
        action === "add"
          ? "Added Money"
          : action === "send"
          ? `Sent to ${tx.receiver?.name || "User"} (${tx.receiver?.email || ""})`
          : `Received from ${tx.sender?.name || "User"} (${tx.sender?.email || ""})`;

      const amount =
        action === "send"
          ? `- Rs. ${Number(tx.amount || 0).toLocaleString("en-IN")}`
          : `+ Rs. ${Number(tx.amount || 0).toLocaleString("en-IN")}`;

      return [
        i + 1,
        desc,
        action.toUpperCase(),
        amount,
        formatDate(tx.createdAt),
      ];
    });

    autoTable(doc, {
      startY: 72,
      head: [["#", "Description", "Type", "Amount", "Date"]],
      body: rows,
      headStyles: {
        fillColor: [124, 58, 237],
        textColor: [255, 255, 255],
        fontStyle: "bold",
        fontSize: 9,
      },
      bodyStyles: {
        fontSize: 8,
        textColor: [80, 80, 80],
      },
      alternateRowStyles: {
        fillColor: [245, 243, 255],
      },
      margin: { left: 14, right: 14 },
    });

    // footer
    const pageH =
      doc.internal?.pageSize?.height ||
      doc.internal?.pageSize?.getHeight?.() ||
      doc.getPageHeight?.() ||
      297;
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text("RPay Digital Wallet | System Generated Statement", 14, pageH - 8);

    doc.save(`RPay_Statement_${user?.name?.replace(" ", "_")}.pdf`);
    toast.success("PDF downloaded!");
  };

  return (
    <div>
      {/* navbar */}
      <nav className="navbar-purple">
        <div className="container d-flex justify-content-between align-items-center">
          <span className="text-white fw-bold fs-5">💜 RPay</span>
          <div className="d-flex align-items-center gap-2">
            <span className="text-white opacity-75 small">{user?.name}</span>
            <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="container py-4">

        {/* balance card */}
        <div className="balance-card mb-4">
          <p className="mb-1 small" style={{ color: "#ddd6fe" }}>Current Balance</p>
          <h2 className="fw-bold text-white mb-1">
            ₹{Number(balance || 0).toLocaleString("en-IN")}
          </h2>
          {user && (
            <p className="mb-0 small" style={{ color: "#ddd6fe" }}>
              {user.name} — {user.email}
            </p>
          )}
        </div>

        {/* tabs */}
        <ul className="nav nav-tabs mb-4">
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === "add" ? "active" : ""}`}
              onClick={() => setActiveTab("add")}
            >
              ➕ Add Money
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === "send" ? "active" : ""}`}
              onClick={() => setActiveTab("send")}
            >
              💸 Send Money
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === "history" ? "active" : ""}`}
              onClick={() => setActiveTab("history")}
            >
              📊 History
            </button>
          </li>
        </ul>

        {/* add money */}
        {activeTab === "add" && (
          <div className="card p-4 shadow-sm" style={{ maxWidth: 480, borderTop: "3px solid #7c3aed" }}>
            <h5 className="fw-bold mb-3">Add Money to Wallet</h5>
            <form onSubmit={handleAddMoney}>
              <div className="mb-3">
                <label className="form-label">Amount (₹)</label>
                <input
                  type="number"
                  className="form-control"
                  placeholder="Enter amount"
                  value={addAmount}
                  onChange={(e) => setAddAmount(e.target.value)}
                  min="1"
                  required
                />
              </div>

              <div className="d-flex gap-2 mb-3">
                {[100, 500, 1000, 5000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    className="btn btn-outline-purple btn-sm"
                    onClick={() => setAddAmount(amt)}
                  >
                    ₹{amt}
                  </button>
                ))}
              </div>

              <button type="submit" className="btn btn-purple w-100" disabled={addLoading}>
                {addLoading ? "Adding..." : "Add Money"}
              </button>
            </form>
          </div>
        )}

        {/* send money */}
        {activeTab === "send" && (
          <div className="card p-4 shadow-sm" style={{ maxWidth: 480, borderTop: "3px solid #7c3aed" }}>
            <h5 className="fw-bold mb-3">Send Money</h5>
            <form onSubmit={handleSendMoney}>
              <div className="mb-3">
                <label className="form-label">Receiver Email</label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="receiver@email.com"
                  value={receiverEmail}
                  onChange={(e) => setReceiverEmail(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Amount (₹)</label>
                <input
                  type="number"
                  className="form-control"
                  placeholder="Enter amount"
                  value={sendAmount}
                  onChange={(e) => setSendAmount(e.target.value)}
                  min="1"
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Your 4-Digit PIN</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="••••"
                  maxLength={4}
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                  required
                />
                <small className="text-muted">Enter PIN to confirm transfer</small>
              </div>

              {/* balance preview */}
              {sendAmount && (
                <div className="alert py-2 mb-3" style={{ background: "#ede9fe", border: "1px solid #c4b5fd" }}>
                  <small>
                    Balance after transfer:{" "}
                    <strong
                      className={balance - Number(sendAmount) < 0 ? "text-danger" : ""}
                      style={balance - Number(sendAmount) >= 0 ? { color: "#7c3aed" } : {}}
                    >
                      ₹{Math.max(0, balance - Number(sendAmount)).toLocaleString("en-IN")}
                    </strong>
                  </small>
                </div>
              )}

              <button type="submit" className="btn btn-purple w-100" disabled={sendLoading}>
                {sendLoading ? "Sending..." : "Send Money"}
              </button>
            </form>
          </div>
        )}

        {/* history */}
        {activeTab === "history" && (
          <div className="card p-4 shadow-sm" style={{ borderTop: "3px solid #7c3aed" }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">Transaction History</h5>
              <button
                className="btn btn-purple btn-sm"
                onClick={downloadPDF}
              >
                ⬇️ Download PDF
              </button>
            </div>

            <hr />

            {loading && (
              <div className="text-center py-4">
                <div className="spinner-border" style={{ color: "#7c3aed" }} />
              </div>
            )}

            {!loading && transactions.length === 0 && (
              <p className="text-muted text-center py-3">No transactions yet!</p>
            )}

            {transactions.map((tx) => (
              <div
                key={tx._id}
                className="d-flex justify-content-between align-items-center py-2 border-bottom"
              >
                <div className="d-flex align-items-center gap-3">
                  <span style={{ fontSize: "1.4rem" }}>
                    {tx.type === "add" ? "💳" : tx.type === "send" ? "⬆️" : "⬇️"}
                  </span>
                  <div>
                    <div className="fw-semibold" style={{ fontSize: "0.9rem" }}>
                      {tx.type === "add" && "Added Money"}
                      {tx.type === "send" && `Sent to ${tx.receiver?.name || "User"}`}
                      {tx.type === "receive" && `Received from ${tx.sender?.name || "User"}`}
                    </div>
                    <div className="text-muted" style={{ fontSize: "0.78rem" }}>
                      {tx.type === "send" && tx.receiver?.email}
                      {tx.type === "receive" && tx.sender?.email}
                      {tx.type === "add" && "Wallet top-up"}
                      {"  "}{formatDate(tx.createdAt)}
                    </div>
                  </div>
                </div>

                <span className={tx.type === "send" ? "amount-red" : "amount-green"}>
                  {tx.type === "send" ? "-" : "+"}₹{tx.amount.toLocaleString("en-IN")}
                </span>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default Dashboard;
