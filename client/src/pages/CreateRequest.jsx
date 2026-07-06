import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function CreateRequest() {
  const [form, setForm] = useState({
    patientName: "",
    bloodGroup: "O+",
    unitsNeeded: 1,
    hospital: "",
    city: "",
    contactNumber: "",
    notes: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/requests", form);
      navigate("/requests");
    } catch (err) {
      setError(err.response?.data?.message || "Could not create request");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <h1 className="font-display font-700 text-2xl text-ink">Post a blood request</h1>
      <p className="text-gray-500 text-sm mt-1">Fill in the details, donors nearby will see this.</p>

      {error && (
        <div className="mt-4 bg-crimson-50 text-crimson-600 text-sm px-4 py-2 rounded-lg">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <input
          name="patientName" placeholder="Patient name" value={form.patientName} onChange={handleChange} required
          className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-crimson-500"
        />

        <div className="flex gap-3">
          <select
            name="bloodGroup" value={form.bloodGroup} onChange={handleChange}
            className="w-1/2 px-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-crimson-500"
          >
            {bloodGroups.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
          </select>
          <input
            name="unitsNeeded" type="number" min="1" placeholder="Units needed"
            value={form.unitsNeeded} onChange={handleChange} required
            className="w-1/2 px-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-crimson-500"
          />
        </div>

        <input
          name="hospital" placeholder="Hospital name" value={form.hospital} onChange={handleChange} required
          className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-crimson-500"
        />
        <input
          name="city" placeholder="City" value={form.city} onChange={handleChange} required
          className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-crimson-500"
        />
        <input
          name="contactNumber" placeholder="Contact number" value={form.contactNumber} onChange={handleChange} required
          className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-crimson-500"
        />
        <textarea
          name="notes" placeholder="Additional notes (optional)" value={form.notes} onChange={handleChange}
          rows={3}
          className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-crimson-500"
        />

        <button
          type="submit" disabled={loading}
          className="w-full py-2.5 rounded-lg bg-crimson-500 text-white font-medium hover:bg-crimson-600 transition disabled:opacity-60"
        >
          {loading ? "Posting..." : "Post Request"}
        </button>
      </form>
    </div>
  );
}
