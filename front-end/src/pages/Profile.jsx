useEffect(() => {
  const fetchProfile = async () => {
    const userId = localStorage.getItem("userId");

    const response = await fetch(`http://localhost:5000/api/profile/${userId}`);
    const data = await response.json();

    setUser(data);
  };

  fetchProfile();
}, []);
