import React, { useState, useRef, useEffect } from "react";
import { Button, Input, Form, Typography, Card, Divider, message, Tooltip } from "antd";
import { LeftOutlined, UserAddOutlined, InfoCircleOutlined } from "@ant-design/icons";
import "../app.css";
import { useNavigate } from "react-router-dom";

export default function SignUp({ onSignUp, onBack }) {
  const [loading, setLoading] = useState(false);
  const nameRef = useRef(null);
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const [captcha, setCaptcha] = useState({ num1: 0, num2: 0 });
  const [captchaAnswer, setCaptchaAnswer] = useState(null);

  const generateCaptcha = () => {
    const num1 = Math.floor(Math.random() * 10) + 1;
    const num2 = Math.floor(Math.random() * 10) + 1;
    setCaptcha({ num1, num2 });
  };

  useEffect(() => {
    generateCaptcha();
  }, []);

  const [formData, setFormData] = useState({
    username: "",
    first_name: "",
    last_name: "",
    email: "",
    invitecode: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  useEffect(() => {
    if (nameRef.current) {
      nameRef.current.focus();
    }
  }, []);

  // const handleFinish = values => {
  //   setLoading(true);
  //   setTimeout(() => {
  //     onSignUp(values);
  //     message.success("Account created! Welcome to SnapScribe!");
  //     setLoading(false);
  //   }, 800);
  // };

  const handleFinish = async (values) => {

    // Check captcha
    if (parseInt(captchaAnswer, 10) !== captcha.num1 + captcha.num2) {
      message.error("Invalid captcha answer");
      return;
    }

    setLoading(true);

    try {
      // Optional invite code
      const inviteCodeValue = values.invitecode || null;

      // POST request using fetch
      const response = await fetch("/api/snapscribe/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: values.username,
          first_name: values.first_name,
          last_name: values.last_name,
          email: values.email,
          invitecode: inviteCodeValue,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create account");
      }
      form.resetFields();
      generateCaptcha();
      if(inviteCodeValue == null)
      {
        message.success(
        <div>
          Thank you for your interest in joining Snapscribe!<br />
          We are thrilled by the overwhelming response and are currently sending out invitations in batches.<br /><br />
          You will be onboarded very soon. Keep an eye on your inbox for your activation link. We can’t wait to welcome you to the Snapscribe community!
        </div>
        );
      }
      else
      {
        message.success(
        <div>
          Thank you for your interest in joining Snapscribe.<br />
          Please watch for your activation link in your email shortly.
        </div>
        );
      }
    } catch (err) {
      generateCaptcha();
      console.log(err.message);
      message.error(err.message || "Failed to create account. Try again.");
    } finally {
      setLoading(false);
    }

  };

  // Custom email validator: allow "guest" or any valid email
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

  //To allow only text
  const handleKeyDown = (e) => {
    // Regex to test if the key is a letter
    const isLetter = /^[a-zA-Z]$/.test(e.key);

    // Allow special keys like Backspace, Delete, Tab, Arrow keys, etc.
    //const isSpecialKey = ['Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key);
    const isSpecialKey = ['Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight'].includes(e.key);

    // If the key is not a letter and not a special key, prevent default behavior
    if (!isLetter && !isSpecialKey) {
      e.preventDefault();
    }
  };

  const backBtn = () => {    
    // then navigate
    navigate("/");
  };

  return (
    <div className="ss-bg-content">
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
          Create your free account
        </Typography.Title>
        <Form
          layout="vertical"
          onFinish={handleFinish}
          className="ss-hero-form"
          style={{ width: "100%" }}
          disabled={loading}
          form={form}
        >
          <Form.Item
            name="username"
            label="Username"
            rules={[
              { required: true, message: "Username required" },
              { min: 6, message: "Username must be at least 6 characters" },
              { pattern: /^[A-Za-z0-9]+$/, message: "Username can only contain letters and numbers" },
            ]}
            style={{ marginBottom: 16 }}
          >
            <Input
              ref={nameRef}
              placeholder="Username"
              size="large"
              onChange={handleChange}
              style={{
                borderRadius: 8,
                background: "#f5f8ff",
                borderColor: "#cddcff",
              }}
            />
          </Form.Item>
          <Form.Item
            name="first_name"
            label="First Name"
            rules={[
              { required: true, message: "First Name required" },
              { min: 1, max: 30, message: "First Name must max 30 characters" }
            ]}
            style={{ marginBottom: 16 }}
          >
            <Input
              ref={nameRef}
              placeholder="First name"
              size="large"
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              style={{
                borderRadius: 8,
                background: "#f5f8ff",
                borderColor: "#cddcff",
              }}
            />
          </Form.Item>
          <Form.Item
            name="last_name"
            label="Last Name"
            rules={[
              { required: true, message: "Last Name required" },
              { min: 1, max: 30, message: "Last Name must max 30 characters" }
            ]}
            style={{ marginBottom: 16 }}
          >
            <Input
              ref={nameRef}
              placeholder="Last name"
              size="large"
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              style={{
                borderRadius: 8,
                background: "#f5f8ff",
                borderColor: "#cddcff",
              }}
            />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email"
            onChange={handleChange}
            rules={emailRules}
            style={{ marginBottom: 16 }}
          >
            <Input
              placeholder="Email"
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
            label="Invite Code"
            name="invitecode"
            rules={[
              { min: 6, message: "Invite code must be at least 6 characters" },
            ]}
            style={{ marginBottom: 16 }}
          >
            <Input
              placeholder="Enter your invite code (optional)"
              size="large"
              //onChange={handleChange}
              onChange={(e) => setFormData({ ...formData, invitecode: e.target.value })}
              autoComplete="off"
              style={{
                borderRadius: 8,
                background: "#f5f8ff",
                borderColor: "#cddcff",
              }}
            />
          </Form.Item>
          {/* Numeric Captcha */}
          <Form.Item
            name="captcha"
            style={{ marginBottom: 8 }}
            label={
              <span>
                Captcha : {captcha.num1} + {captcha.num2} : ?&nbsp;
                <Tooltip title="Solve this to verify you are not a bot">
                  <InfoCircleOutlined style={{ color: "#1890ff" }} />
                </Tooltip>
              </span>
            }
            required
          >
            <Input
              value={captchaAnswer}
              onChange={(e) => setCaptchaAnswer(e.target.value)}
              placeholder="Enter answer"
            />
          </Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            icon={<UserAddOutlined />}
            loading={loading}
            block
            size="large"
            className="ss-hero-btn"
            style={{
              fontWeight: 600,
              letterSpacing: 0.5,
              borderRadius: 8,
              marginTop: 8,
              background: "linear-gradient(90deg,#3356ff 60%,#34e6b0 100%)",
              border: "none",
            }}
          >
            Sign Up
          </Button>
        </Form>
        <Divider style={{ margin: "24px 0 0 0", color: "#ccc" }} />
        {/* <div
          className="ss-hero-guest-tip"
          style={{
            textAlign: "center",
            color: "#8fa7cd",
            marginTop: 16,
            fontSize: 15,
            fontWeight: 500,
            letterSpacing: 0.2,
          }}
        >
          You can use <span style={{ color: "#3356ff" }}>guest</span> as email for a demo account!
        </div> */}
      </Card>
    </div>
  );
}
