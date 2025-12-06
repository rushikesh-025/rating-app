import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { AuthContext } from "../context/AuthContext";

function UserStoreList() {
  const navigate = useNavigate();
  const { logout, user } = useContext(AuthContext);
  const [stores, setStores] = useState([]);
  const [searchName, setSearchName] = useState("");
  const [searchAddress, setSearchAddress] = useState("");
  const [userRatings, setUserRatings] = useState({});

  useEffect(() => {
    const fetchStores = async () => {
      try {
        const res = await api.get("/stores");
        setStores(res.data);
        
        // Fetch user's ratings
        const ratingsMap = {};
        for (let store of res.data) {
          const ratingRes = await api.get(`/stores/${store.id}/user-rating`);
          ratingsMap[store.id] = ratingRes.data.rating;
        }
        setUserRatings(ratingsMap);
      } catch (err) {
        console.log(err);
      }
    };
    fetchStores();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleRate = async (storeId, rating) => {
    try {
      await api.post(`/stores/${storeId}/rate`, { rating });
      alert("Rating submitted!");
      setUserRatings({ ...userRatings, [storeId]: rating });
    } catch (err) {
      console.log(err);
    }
  };

  // Filter stores by name and address
  const filteredStores = stores.filter(s =>
    s.name.toLowerCase().includes(searchName.toLowerCase()) &&
    s.address.toLowerCase().includes(searchAddress.toLowerCase())
  );

  return (
    <div>
      <h2>Stores</h2>
      <button onClick={handleLogout}>Logout</button>
      <button onClick={() => navigate("/change-password")}>Change Password</button>
      
      <div>
        <h3>Search Stores</h3>
        <input 
          type="text" 
          placeholder="Search by Store Name" 
          value={searchName} 
          onChange={(e) => setSearchName(e.target.value)} 
        /><br />
        <input 
          type="text" 
          placeholder="Search by Address" 
          value={searchAddress} 
          onChange={(e) => setSearchAddress(e.target.value)} 
        /><br />
      </div>

      <table border="1">
        <thead>
          <tr>
            <th>Name</th>
            <th>Address</th>
            <th>Overall Rating</th>
            <th>Your Rating</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {filteredStores.map(s => (
            <tr key={s.id}>
              <td>{s.name}</td>
              <td>{s.address}</td>
              <td>{s.avgRating}</td>
              <td>{userRatings[s.id] || "Not rated"}</td>
              <td>
                <select onChange={(e) => handleRate(s.id, e.target.value)} defaultValue={userRatings[s.id] || ""}>
                  <option value="">Select Rating</option>
                  <option value="1">1 Star</option>
                  <option value="2">2 Stars</option>
                  <option value="3">3 Stars</option>
                  <option value="4">4 Stars</option>
                  <option value="5">5 Stars</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default UserStoreList;