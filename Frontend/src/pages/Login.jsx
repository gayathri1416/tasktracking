
import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import "../login.css";

import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";

import { requestNotificationPermission } from "../notifications";

const API_URL = "https://tasktracking-i6et.onrender.com/api";

function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (loading) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(loginData.email)) {
      alert("Please enter a valid email address.");
      return;
    }

    if (!loginData.password) {
      alert("Please enter your password.");
      return;
    }

    setLoading(true);

    try {
      // STEP 1: LOGIN
      const res = await axios.post(
        `${API_URL}/auth/login`,
        loginData
      );

      // STEP 2: CHECK TOKEN
      if (!res.data.token) {
        alert("Login successful, but no token received.");
        return;
      }

      // STEP 3: SAVE TOKEN
      localStorage.setItem("token", res.data.token);

      // STEP 4: SAVE USER DETAILS
      localStorage.setItem(
        "user",
        JSON.stringify(res.data.user)
      );

      localStorage.setItem(
        "userName",
        res.data.user?.name || ""
      );

      // STEP 5: REDIRECT TO DASHBOARD
      navigate("/dashboard", { replace: true });

      // STEP 6: REGISTER NOTIFICATION
      // Notification failure must NOT affect login.

      try {
        const fcmToken =
          await requestNotificationPermission();

        if (fcmToken) {
          await axios.post(
            `${API_URL}/notifications/token`,
            {
              token: fcmToken,
            },
            {
              headers: {
                Authorization: `Bearer ${res.data.token}`,
              },
            }
          );

          console.log("Notification token registered.");
        }
      } catch (notificationError) {
        console.error(
          "Notification registration failed:",
          notificationError.response?.data ||
            notificationError.message
        );
      }

    } catch (error) {
      console.error("Login error:", error);

      const message =
        error.response?.data?.message ||
        "Login failed. Please try again.";

      alert(message);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">

        <h1>TaskHub</h1>

        <p className="subtitle">
          Welcome. Sign in to continue.
        </p>

        <form onSubmit={handleLogin}>

          <input
            type="email"
            placeholder="Enter your email"
            value={loginData.email}
            onChange={(e) =>
              setLoginData({
                ...loginData,
                email: e.target.value,
              })
            }
            required
          />

          <div className="password-box">

            <input
              type={
                showPassword ? "text" : "password"
              }
              placeholder="Enter your password"
              value={loginData.password}
              onChange={(e) =>
                setLoginData({
                  ...loginData,
                  password: e.target.value,
                })
              }
              required
            />

            <button
              type="button"
              className="eye-btn"
              onClick={() =>
                setShowPassword(!showPassword)
              }
            >
              {showPassword ? (
                <VisibilityOffIcon />
              ) : (
                <VisibilityIcon />
              )}
            </button>

          </div>

          <button
            type="submit"
            className="login-btn"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        <p className="register-text">
          Don't have an account?{" "}

          <span
            className="register-link"
            onClick={() => navigate("/register")}
          >
            Register Here
          </span>

        </p>

      </div>
    </div>
  );
}

export default Login;
