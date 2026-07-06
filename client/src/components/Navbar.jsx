import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../redux/authSlice";

export default function Navbar() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-display font-700 text-xl text-crimson-600">
          <span className="w-2.5 h-2.5 rounded-full bg-crimson-500 inline-block" />
          LifeLink
        </Link>

        <div className="flex items-center gap-6 text-sm font-medium text-gray-600">
          <Link to="/requests" className="hover:text-crimson-600">Requests</Link>

          {user ? (
            <>
              <Link to="/dashboard" className="hover:text-crimson-600">Dashboard</Link>
              <Link to="/create-request" className="hover:text-crimson-600">New Request</Link>
              <Link to="/profile" className="hover:text-crimson-600">Profile</Link>
              <button
                onClick={handleLogout}
                className="px-4 py-2 rounded-lg bg-crimson-500 text-white hover:bg-crimson-600 transition"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-crimson-600">Login</Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-lg bg-crimson-500 text-white hover:bg-crimson-600 transition"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
