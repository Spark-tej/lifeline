export default function Card({ request, onFulfill, showActions }) {
  const statusStyles = {
    pending: "bg-crimson-50 text-crimson-600",
    fulfilled: "bg-green-50 text-green-600",
    cancelled: "bg-gray-100 text-gray-500",
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-display font-600 text-lg text-ink">{request.patientName}</h3>
          <p className="text-sm text-gray-500">{request.hospital}, {request.city}</p>
        </div>
        <span className="w-12 h-12 rounded-full bg-crimson-500 text-white flex items-center justify-center font-display font-700 text-sm">
          {request.bloodGroup}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
        <span>{request.unitsNeeded} unit(s) needed</span>
        <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusStyles[request.status]}`}>
          {request.status}
        </span>
      </div>

      {request.notes && (
        <p className="mt-3 text-sm text-gray-500 italic">"{request.notes}"</p>
      )}

      <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between text-sm">
        <a href={`tel:${request.contactNumber}`} className="text-crimson-600 font-medium hover:underline">
          Call {request.contactNumber}
        </a>
        {showActions && request.status === "pending" && (
          <button
            onClick={() => onFulfill(request._id)}
            className="text-gray-500 hover:text-crimson-600 font-medium"
          >
            Mark fulfilled
          </button>
        )}
      </div>
    </div>
  );
}
