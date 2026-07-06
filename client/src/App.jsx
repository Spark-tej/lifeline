import { useEffect } from "react";
import { createBrowserRouter, RouterProvider, Navigate, Outlet, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import VerifyOtp from "./pages/VerifyOtp";
import Dashboard from "./pages/Dashboard";
import CreateRequest from "./pages/CreateRequest";
import Requests from "./pages/Requests";
import Profile from "./pages/Profile";
import ForgotPassword from "./pages/ForgotPassword";
import api from "./api";
import { clearCredentials, setCredentials } from "./redux/authSlice";

// Simple inline guard — keeps things flat, no extra folder needed
function PrivateRoute({ children }) {
  const { token } = useSelector((state) => state.auth);
  return token ? children : <Navigate to="/login" />;
}

function AppLayout() {
  const dispatch = useDispatch();
  const { token } = useSelector((state) => state.auth);
  const location = useLocation();

  useEffect(() => {
    const validateToken = async () => {
      const storedToken = localStorage.getItem("lifelink_token");
      if (!storedToken) return;
      try {
        const res = await api.get("/auth/me");
        dispatch(setCredentials({ token: storedToken, user: res.data }));
      } catch (err) {
        localStorage.removeItem("lifelink_token");
        localStorage.removeItem("lifelink_user");
        dispatch(clearCredentials());
      }
    };
    validateToken();
  }, [dispatch]);

  useEffect(() => {
    if (!token || ["/login", "/register", "/forgot-password"].includes(location.pathname)) return;
    api
      .get("/auth/me")
      .then((res) => dispatch(setCredentials({ token, user: res.data })))
      .catch(() => dispatch(clearCredentials()));
  }, [dispatch, token, location.pathname]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

const router = createBrowserRouter(
  [
    {
      path: "/",
      element: <AppLayout />,
      children: [
        { index: true, element: <Home /> },
        { path: "login", element: <Login /> },
        { path: "register", element: <Register /> },
        { path: "verify-otp", element: <VerifyOtp /> },
        { path: "forgot-password", element: <ForgotPassword /> },
        { path: "requests", element: <Requests /> },
        { path: "dashboard", element: <PrivateRoute><Dashboard /></PrivateRoute> },
        { path: "create-request", element: <PrivateRoute><CreateRequest /></PrivateRoute> },
        { path: "profile", element: <PrivateRoute><Profile /></PrivateRoute> },
      ],
    },
  ],
  {
    future: {
      v7_startTransition: true,
      v7_relativeSplatPath: true,
    },
  }
);

export default function App() {
  return <RouterProvider router={router} />;
}
