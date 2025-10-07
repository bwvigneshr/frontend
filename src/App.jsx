import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import Landing from "./components/Landing";
import SignUp from "./components/SignUp";
import LoginPanel from "./components/LoginPanel";
import MainApp from "./components/MainApp";
import AnimatedBG from "./components/AnimatedBG";
import Activation from "./components/Activation";
import PasswordReset from "./components/PasswordReset";
import PasswordChange from "./components/PasswordChange";
import Recent from "./components/Recent";
import Profile from "./components/Profile";
import UsersList from "./components/UsersList";
import Home from "./components/Home";
import Feeds from "./components/Feeds";
import Post from "./components/Post";
import { message } from "antd";
import "./app.css";

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // 👈 add loading state

  useEffect(() => {
    const storedUser = localStorage.getItem("snap-user");
    if (storedUser) {
      const userObj = JSON.parse(storedUser);
      setUser({
        email: userObj.email,
        first_name: userObj.first_name,
        last_name: userObj.last_name,
        user_id: userObj.user_id,
        pic: userObj.pic,
      });
    }
    setLoading(false); // 👈 finish init
  }, []);

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("snap-user");
  };

  const handleLogin = async ({ email, password }) => {
    setLoading(true);
    try {
      const response = await fetch("/api/snapscribe/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        message.error(data.error || "Login failed");
        return "Invalid login";
      }

      message.success("Login Success!");
      localStorage.setItem("snap-user", JSON.stringify(data.user));

      setUser({
        email: data.user.email,
        user_id: data.user.user_id,
        first_name: data.user.first_name,
        last_name: data.user.last_name,
        pic: data.user.pic,
      });

      return null;
    } catch (err) {
      console.error(err);
      message.error("Server error. Try again.");
      return "Invalid login";
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>; // prevent flicker

  return (
    <Router basename="/snapscribe/"> {/* 👈 base path if you deploy under subdir */}
      <div className="ss-bg-root">
        <AnimatedBG />
        <div className="ss-bg-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/explore" element={user ? <Navigate to="/panel" replace /> : <Landing />} />
            <Route path="/signup" element={user ? <Navigate to="/panel" replace /> : <SignUp />} />
            <Route path="/login" element={user ? <Navigate to="/panel" replace /> : <LoginPanel onLogin={handleLogin} />} />
            <Route path="/activation" element={user ? <Navigate to="/panel" replace /> : <Activation />} />
            <Route path="/reset-password" element={user ? <Navigate to="/panel" replace /> : <PasswordReset />} />
            <Route path="/change-password" element={user ? <Navigate to="/panel" replace /> : <PasswordChange />} />
            <Route path="/posts/:slug" element={<Post />} />

            {/* Protected route for MainApp */}
            <Route element={<ProtectedRoute user={user} />}>
              <Route path="/panel" element={<MainApp user={user} onLogout={handleLogout} />} />
              <Route path="/profile" element={<Profile user={user} onLogout={handleLogout} />} />
              <Route path="/users" element={<UsersList user={user} onLogout={handleLogout} />} />
              <Route path="/feeds" element={<Feeds user={user} onLogout={handleLogout} />} />
            </Route>
            {/* <Route
              path="/dashboard"
              element={
                user ? (
                  <MainApp
                    user={user}
                    onLogout={() => {
                      setUser(null);
                      localStorage.removeItem("snap-user");
                    }}
                  />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            /> */}
          </Routes>
        </div>
      </div>
    </Router>
  );
}
