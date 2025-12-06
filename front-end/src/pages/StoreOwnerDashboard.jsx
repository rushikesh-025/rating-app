import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { AuthContext } from "../context/AuthContext";

function StoreOwnerDashboard() {
  const navigate = useNavigate();
  const { logout, user } = useContext(AuthContext);
  const [ratings, setRatings] = useState([]);

  useEffect(() => {
    const fetchRatings = async () => {
      try {
        const res = await api.get(`/owner/${user.id}/ratings`);
        setRatings(res.data.ratings);
      } catch (err) {
        console.log(err);
      }
    };
    if (user) fetchRatings();
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div>
      <h2>Store Owner Dashboard</h2>
      <button onClick={handleLogout}>Logout</button>
      <table border="1">
        <thead><tr><th>User Name</th><th>Rating</th></tr></thead>
        <tbody>
          {ratings.map(r => (
            <tr key={r.userId}>
              <td>{r.userName}</td>
              <td>{r.rating}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default StoreOwnerDashboard;