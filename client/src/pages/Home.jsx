import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-16">
      <div className="max-w-2xl">
        <span className="inline-block px-3 py-1 rounded-full bg-crimson-50 text-crimson-600 text-xs font-semibold tracking-wide uppercase">
          Blood donation network
        </span>
        <h1 className="mt-5 font-display font-700 text-4xl md:text-5xl text-ink leading-tight">
          One request can find the right donor in minutes.
        </h1>
        <p className="mt-4 text-gray-600 text-lg">
          LifeLink connects patients who need blood urgently with nearby donors
          willing to help. Post a request, or browse requests near you and step in.
        </p>

        <div className="mt-8 flex gap-4">
          <Link
            to="/create-request"
            className="px-6 py-3 rounded-lg bg-crimson-500 text-white font-medium hover:bg-crimson-600 transition"
          >
            Post a Request
          </Link>
          <Link
            to="/requests"
            className="px-6 py-3 rounded-lg border border-gray-200 text-ink font-medium hover:border-crimson-300 transition"
          >
            View Requests
          </Link>
        </div>
      </div>

      <div className="mt-20 grid md:grid-cols-3 gap-6">
        {[
          { title: "Register once", desc: "Save your blood group and city so requests reach you faster." },
          { title: "Post a request", desc: "Add patient details, hospital and units needed in under a minute." },
          { title: "Get matched", desc: "Donors nearby can see your request and call you directly." },
        ].map((step, i) => (
          <div key={i} className="p-6 rounded-xl bg-white border border-gray-100">
            <span className="text-crimson-500 font-display font-700">0{i + 1}</span>
            <h3 className="mt-2 font-display font-600 text-ink">{step.title}</h3>
            <p className="mt-1 text-sm text-gray-500">{step.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
