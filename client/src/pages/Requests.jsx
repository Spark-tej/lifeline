import { useEffect, useState } from "react";
import api from "../api";
import Card from "../components/Card";

const bloodGroups = ["All", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function Requests() {
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const res = await api.get("/requests");
        setRequests(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchRequests();
  }, []);

  const filtered =
    filter === "All" ? requests : requests.filter((r) => r.bloodGroup === filter);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="font-display font-700 text-2xl text-ink">Active blood requests</h1>
      <p className="text-gray-500 text-sm mt-1">Filter by blood group to find where you can help.</p>

      <div className="mt-5 flex gap-2 flex-wrap">
        {bloodGroups.map((bg) => (
          <button
            key={bg}
            onClick={() => setFilter(bg)}
            className={`px-3.5 py-1.5 rounded-full text-sm font-medium border transition ${
              filter === bg
                ? "bg-crimson-500 text-white border-crimson-500"
                : "bg-white text-gray-600 border-gray-200 hover:border-crimson-300"
            }`}
          >
            {bg}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="mt-8 text-gray-500 text-sm">Loading requests...</p>
      ) : filtered.length === 0 ? (
        <p className="mt-8 text-gray-500 text-sm">No requests found for this blood group.</p>
      ) : (
        <div className="mt-6 grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((r) => (
            <Card key={r._id} request={r} />
          ))}
        </div>
      )}
    </div>
  );
}
