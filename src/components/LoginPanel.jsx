import React, { useState, useRef, useEffect } from "react";
import { Button, Input, Typography, Form, message, Card, Divider } from "antd";
import { LoginOutlined, GoogleOutlined, LeftOutlined } from "@ant-design/icons";
import "../app.css";
import { useNavigate } from "react-router-dom";

export default function LoginPanel({ onLogin, onBack }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const emailRef = useRef(null);
  const [user, setUser] = useState(null);
  const [route, setRoute] = useState("landing");
  const navigate = useNavigate();

  useEffect(() => {
    if (emailRef.current) {
      emailRef.current.focus();
    }
  }, []);

  const handleFinish = async ({ email, password }) => {
    setError("");
    setLoading(true);
    try {
      const result = await Promise.resolve(onLogin({ email, password }));
      if (result && typeof result === "string") {
        setError(result);
        message.error(result);
      } else {
        message.success("Welcome to Snapscribe!");
      }
    } catch (err) {
      const errMsg = err?.message || "Login failed";
      setError(errMsg);
      message.error(errMsg);
    }
    setLoading(false);
  };

  // Custom validator for the email field
  const emailRules = [
    { required: true, message: "Email required" },
    () => ({
      validator(_, value) {
        if (
          value === "guest" ||
          value === "guest@gmail.com" ||
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
        ) {
          return Promise.resolve();
        }
        return Promise.reject(new Error("Enter a valid email"));
      },
    }),
  ];

  const backBtn = () => {    
    // then navigate
    navigate("/");
  };

  const forgotBtn = () => {    
    // then navigate
    navigate("/reset-password");
  };

  return (
    <Card
      style={{
        width: 370,
        maxWidth: "95vw",
        boxShadow: "0 6px 32px 0 rgba(51,86,255,0.10)",
        borderRadius: 18,
        padding: "32px 24px 16px 24px",
        background: "#fff",
      }}
      bodyStyle={{ padding: 0 }}
    >
      <Button
        icon={<LeftOutlined />}
        onClick={backBtn}
        type="link"
        style={{
          marginBottom: 8,
          padding: 0,
          color: "#3356ff",
          fontWeight: 500,
          fontSize: 15,
        }}
        tabIndex={0}
      >
        Back
      </Button>
      <Typography.Title
        level={3}
        style={{
          textAlign: "center",
          fontWeight: 700,
          marginBottom: 24,
          marginTop: 0,
          letterSpacing: 0.5,
          color: "#202552",
        }}
      >
        Log in to Snapscribe
      </Typography.Title>
      <Form
        layout="vertical"
        onFinish={handleFinish}
        autoComplete="on"
        disabled={loading}
        style={{ width: "100%" }}
      >
        <Form.Item
          label="Email"
          name="email"
          rules={emailRules}
          style={{ marginBottom: 16 }}
        >
          <Input
            ref={emailRef}
            placeholder="hello@email.com"
            size="large"
            autoComplete="email"
            style={{
              borderRadius: 8,
              background: "#f5f8ff",
              borderColor: "#cddcff",
            }}
          />
        </Form.Item>
        <Form.Item
          label="Password"
          name="password"
          rules={[{ required: true, message: "Password required" }]}
          style={{ marginBottom: 8 }}
        >
          <Input.Password
            placeholder="Password"
            size="large"
            autoComplete="current-password"
            style={{
              borderRadius: 8,
              background: "#f5f8ff",
              borderColor: "#cddcff",
            }}
          />
        </Form.Item>
        <Button
          type="primary"
          htmlType="submit"
          loading={loading}
          icon={<LoginOutlined />}
          block
          size="large"
          style={{
            fontWeight: 600,
            letterSpacing: 0.5,
            borderRadius: 8,
            marginTop: 8,
            background: "linear-gradient(90deg,#3356ff 60%,#34e6b0 100%)",
            border: "none",
          }}
          disabled={loading}
        >
          Log in
        </Button>
        <a style={{ textDecoration: "underline", fontSize: "16px" ,color: "#f30404ff", textAlign: "center", marginTop: "5px", display: "block" }} onClick={forgotBtn} >Forgot Password</a>
        <Divider style={{ margin: "24px 0 12px 0", color: "#ccc" }}>or</Divider>
        <Button
          icon={<GoogleOutlined />}
          block
          size="large"
          className="ss-hero-btn ss-hero-google"
          disabled
          style={{
            background: "#fff",
            color: "#333",
            fontWeight: 600,
            borderRadius: 8,
            border: "1px solid #e6e6e6",
          }}
        >
          Sign in with Google (coming soon)
        </Button>
      </Form>
      {error && (
        <Typography.Text type="danger" style={{ display: "block", marginTop: 18, textAlign: "center" }}>
          {error}
        </Typography.Text>
      )}
      {/* <div
        className="ss-hero-guest-tip"
        style={{
          textAlign: "center",
          color: "#8fa7cd",
          marginTop: 22,
          fontSize: 15,
          fontWeight: 500,
          letterSpacing: 0.2,
        }}
      >
        Try <span style={{ color: "#3356ff" }}>guest</span> / <span style={{ color: "#3356ff" }}>guest</span>
      </div> */}
    </Card>
  );
}