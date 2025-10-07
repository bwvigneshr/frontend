import React, { useState, useEffect } from "react";
import { Button, Input, Form, Typography, Card, Divider, message, Tooltip } from "antd";
import { LeftOutlined, UnlockOutlined, InfoCircleOutlined } from "@ant-design/icons";
import "../app.css";
import { useNavigate } from "react-router-dom";

export default function PasswordReset({ onBack }) {
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const [captcha, setCaptcha] = useState({ num1: 0, num2: 0 });
  const [captchaAnswer, setCaptchaAnswer] = useState("");

  const generateCaptcha = () => {
    const num1 = Math.floor(Math.random() * 10) + 1;
    const num2 = Math.floor(Math.random() * 10) + 1;
    setCaptcha({ num1, num2 });
    setCaptchaAnswer("");
  };

  const backBtn = () => {    
    // then navigate
    navigate("/");
  };

  useEffect(() => {
    generateCaptcha();
  }, []);

  const handleFinish = async (values) => {
    if (parseInt(captchaAnswer, 10) !== captcha.num1 + captcha.num2) {
      message.error("Invalid captcha answer");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/snapscribe/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: values.email,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to request password reset");
      }

      form.resetFields();
      generateCaptcha();

      message.success(
        <div>
          If the email exists in our system, a password reset link has been sent.
          <br />
          Please check your inbox.
        </div>
      );
    } catch (err) {
      generateCaptcha();
      console.error(err.message);
      message.error(err.message || "Error while requesting reset. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const emailRules = [
    { required: true, message: "Email required" },
    {
      type: "email",
      message: "Enter a valid email",
    },
  ];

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
          Reset your password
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
            name="email"
            label="Email"
            rules={emailRules}
            style={{ marginBottom: 16 }}
          >
            <Input
              placeholder="Enter your registered email"
              size="large"
              autoComplete="email"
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
            icon={<UnlockOutlined />}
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
            Reset Password
          </Button>
        </Form>
        <Divider style={{ margin: "24px 0 0 0", color: "#ccc" }} />
      </Card>
    </div>
  );
}
