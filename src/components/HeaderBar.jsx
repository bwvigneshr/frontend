import React from "react";
import { Layout, Button } from "antd";
import { LogoutOutlined } from "@ant-design/icons";
import SnapScribeLogo from "./SnapScribeLogo";

const { Header } = Layout;

export default function HeaderBar({ user, onLogout }) {
  return (
    <Header
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        // background: "#fff",
        marginBottom: "10px",
        //boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
      }}
    >
      {/* Left: Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <SnapScribeLogo />
      </div>

      {/* Right: User + Logout */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        {user && <span style={{ fontWeight: 500 }}>{user.username}</span>}
        <Button
          type="primary"
          danger
          icon={<LogoutOutlined />}
          onClick={onLogout}
        >
          Logout
        </Button>
      </div>
    </Header>
  );
}