import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { AuthContext } from "../context/AuthContext";

function ChangePassword() {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [form, setForm] = useState({ oldPassword: "", newPassword: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (form.newPassword !== form.confirmPassword) {
      setError("Passwords don't match");
      return;
    }

    try {
      await api.put("/auth/change-password", {
        userId: user.id,
        oldPassword: form.oldPassword,
        newPassword: form.newPassword
      });
      setSuccess("Password changed successfully!");
      setForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
      setTimeout(() => navigate("/stores"), 2000);
    } catch (err) {
      setError(err.response?.data?.message || "Error changing password");
    }
  };

  return (
    <div>
      <h2>Change Password</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      {success && <p style={{ color: "green" }}>{success}</p>}
      <form onSubmit={handleSubmit}>
        <input type="password" placeholder="Old Password" value={form.oldPassword} onChange={(e) => setForm({ ...form, oldPassword: e.target.value })} required /><br />
        <input type="password" placeholder="New Password" value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} required /><br />
        <input type="password" placeholder="Confirm Password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} required /><br />
        <button type="submit">Change Password</button>
      </form>
      <button onClick={() => navigate("/stores")}>Back</button>
    </div>
  );
}

export default ChangePassword;