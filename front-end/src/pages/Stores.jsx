import { useEffect, useState } from "react";
import api from "../services/api";

function Stores() {
  const [stores, setStores] = useState([]);
  const [error, setError] = useState("");

  // Fetch all stores with ratings
  const fetchStores = async () => {
    try {
      const res = await api.get("/stores");
      setStores(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch stores");
    }
  };

  useEffect(() => {
    fetchStores();
  }, []);

  // Submit or update rating
  const handleRating = async (storeId, rating) => {
    try {
      await api.post(`/stores/${storeId}/rate`, { rating });
      fetchStores(); // refresh ratings after submission
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit rating");
    }
  };

  return (
    <div>
      <h2>Stores</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      {stores.map((store) => (
        <div key={store.id} style={{ border: "1px solid #ccc", margin: "10px", padding: "10px" }}>
          <h3>{store.name}</h3>
          <p>Address: {store.address}</p>
          <p>Average Rating: {store.avgRating}</p>
          <div>
            {[1, 2, 3, 4, 5].map((r) => (
              <button
                key={r}
                onClick={() => handleRating(store.id, r)}
                style={{ marginRight: "5px" }}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default Stores;

