import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import api from "../api";
import Card from "../components/Card";

export default function Dashboard() {
  const { user } = useSelector((state) => state.auth);
  const [myRequests, setMyRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyRequests = async () => {
      try {
        const res = await api.get("/requests/mine");
        setMyRequests(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMyRequests();
  }, []);

  const handleFulfill = async (id) => {
    try {
      await api.patch(`/requests/${id}`, { status: "fulfilled" });
      setMyRequests((prev) =>
        prev.map((r) => (r._id === id ? { ...r, status: "fulfilled" } : r))
      );
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-700 text-2xl text-ink">
            Welcome, {user?.name?.split(" ")[0]}
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Blood group <span className="font-semibold text-crimson-600">{user?.bloodGroup}</span> · {user?.city}
          </p>
        </div>
        <Link
          to="/create-request"
          className="px-5 py-2.5 rounded-lg bg-crimson-500 text-white font-medium hover:bg-crimson-600 transition"
        >
          + New Request
        </Link>
      </div>

      <h2 className="mt-10 font-display font-600 text-lg text-ink">Your requests</h2>

      {loading ? (
        <p className="mt-4 text-gray-500 text-sm">Loading...</p>
      ) : myRequests.length === 0 ? (
        <p className="mt-4 text-gray-500 text-sm">You haven't posted any requests yet.</p>
      ) : (
        <div className="mt-4 grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {myRequests.map((r) => (
            <Card key={r._id} request={r} showActions onFulfill={handleFulfill} />
          ))}
        </div>
      )}
    </div>
  );
}
