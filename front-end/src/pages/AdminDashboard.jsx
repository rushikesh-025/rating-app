import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { AuthContext } from "../context/AuthContext";

function AdminDashboard() {
  const navigate = useNavigate();
  const { logout } = useContext(AuthContext);
  const [stats, setStats] = useState({ users: 0, stores: 0, ratings: 0 });
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [newStore, setNewStore] = useState({ name: "", email: "", address: "", ownerId: "" });
  const [newUser, setNewUser] = useState({ name: "", email: "", password: "", address: "", role: "user" });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const statsRes = await api.get("/admin/stats");
        setStats(statsRes.data);

        const usersRes = await api.get("/admin/users");
        setUsers(usersRes.data);

        const storesRes = await api.get("/admin/stores");
        setStores(storesRes.data);
      } catch (err) {
        console.log(err);
      }
    };
    fetchData();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleAddStore = async (e) => {
    e.preventDefault();
    try {
      await api.post("/admin/stores", newStore);
      alert("Store added!");
      setNewStore({ name: "", email: "", address: "", ownerId: "" });
      const storesRes = await api.get("/admin/stores");
      setStores(storesRes.data);
    } catch (err) {
      alert("Error adding store: " + err.response?.data?.message);
    }
  };

  const handleDeleteStore = async (id) => {
    if (window.confirm("Delete this store?")) {
      try {
        await api.delete(`/admin/stores/${id}`);
        alert("Store deleted!");
        setStores(stores.filter(s => s.id !== id));
      } catch (err) {
        alert("Error deleting store: " + err.response?.data?.message);
      }
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      await api.post("/admin/users", newUser);
      alert("User added!");
      setNewUser({ name: "", email: "", password: "", address: "", role: "user" });
      const usersRes = await api.get("/admin/users");
      setUsers(usersRes.data);
    } catch (err) {
      alert("Error adding user: " + err.response?.data?.message);
    }
  };

  return (
    <div>
      <h2>Admin Dashboard</h2>
      <button onClick={handleLogout}>Logout</button>
      
      <div>
        <h3>Stats:</h3>
        <p>Total Users: {stats.users}</p>
        <p>Total Stores: {stats.stores}</p>
        <p>Total Ratings: {stats.ratings}</p>
      </div>

      <div>
        <h3>Add User</h3>
        <form onSubmit={handleAddUser}>
          <input type="text" placeholder="Name" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} required /><br />
          <input type="email" placeholder="Email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} required /><br />
          <input type="password" placeholder="Password" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} required /><br />
          <input type="text" placeholder="Address" value={newUser.address} onChange={(e) => setNewUser({ ...newUser, address: e.target.value })} required /><br />
          <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}>
            <option value="user">Normal User</option>
            <option value="admin">Admin</option>
            <option value="store_owner">Store Owner</option>
          </select><br />
          <button type="submit">Add User</button>
        </form>
      </div>

      <div>
        <h3>Add Store</h3>
        <form onSubmit={handleAddStore}>
          <input type="text" placeholder="Store Name" value={newStore.name} onChange={(e) => setNewStore({ ...newStore, name: e.target.value })} required /><br />
          <input type="email" placeholder="Store Email" value={newStore.email} onChange={(e) => setNewStore({ ...newStore, email: e.target.value })} required /><br />
          <input type="text" placeholder="Address" value={newStore.address} onChange={(e) => setNewStore({ ...newStore, address: e.target.value })} required /><br />
          <input type="number" placeholder="Owner ID (optional)" value={newStore.ownerId} onChange={(e) => setNewStore({ ...newStore, ownerId: e.target.value || "" })} /><br />
          <button type="submit">Add Store</button>
        </form>
      </div>

      <div>
        <h3>Users</h3>
        <table border="1">
          <thead><tr><th>Name</th><th>Email</th><th>Address</th><th>Role</th></tr></thead>
          <tbody>{users.map(u => <tr key={u.id}><td>{u.name}</td><td>{u.email}</td><td>{u.address}</td><td>{u.role}</td></tr>)}</tbody>
        </table>
      </div>

      <div>
        <h3>Stores</h3>
        <table border="1">
          <thead><tr><th>Name</th><th>Email</th><th>Address</th><th>Rating</th><th>Action</th></tr></thead>
          <tbody>{stores.map(s => (
            <tr key={s.id}>
              <td>{s.name}</td>
              <td>{s.email}</td>
              <td>{s.address}</td>
              <td>{s.rating}</td>
              <td><button onClick={() => handleDeleteStore(s.id)}>Delete</button></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminDashboard;