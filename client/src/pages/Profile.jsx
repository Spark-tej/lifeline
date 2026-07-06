import { useSelector } from "react-redux";

export default function Profile() {
  const { user } = useSelector((state) => state.auth);

  if (!user) return null;

  const rows = [
    { label: "Name", value: user.name },
    { label: "Email", value: user.email },
    { label: "Phone", value: user.phone || user.mobile },
    { label: "Blood group", value: user.bloodGroup },
    { label: "City", value: user.city },
  ];

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-crimson-500 text-white flex items-center justify-center font-display font-700 text-2xl">
          {user.name?.charAt(0)}
        </div>
        <div>
          <h1 className="font-display font-700 text-xl text-ink">{user.name}</h1>
          <p className="text-gray-500 text-sm">{user.email}</p>
        </div>
      </div>

      <div className="mt-8 bg-white rounded-xl border border-gray-100 divide-y divide-gray-100">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between px-5 py-3.5">
            <span className="text-sm text-gray-500">{row.label}</span>
            <span className="text-sm font-medium text-ink">{row.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
