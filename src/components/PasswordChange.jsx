import React, { useState, useEffect } from "react";
import { Form, Input, DatePicker, Checkbox, Button, message, Card } from "antd";
import { UserAddOutlined } from "@ant-design/icons";
import moment from "moment";
import CryptoJS from "crypto-js";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { useNavigate } from "react-router-dom";

export default function PasswordChange({ onBack, onSubmit }) {

  const [form] = Form.useForm(); // <-- create form instance
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const backBtn = () => {    
    // then navigate
    navigate("/");
  };

  const handleSubmit = async (values) => {
    setLoading(true);

    try {
      const response = await fetch("/api/snapscribe/passwordchange", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: values.email,          // readonly or decrypted email
          password: values.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to change the password");
      }

      message.success(data.message);
      console.log("Password changed:", data.user);
      form.resetFields(); 
      setTimeout(() => {
        window.location.href="/";
      }, 1000);

    } catch (err) {
      console.error(err);
      message.error(err.message || "Password change failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Read encrypted value from URL
    const params = new URLSearchParams(window.location.search);
    const encrypted = params.get("ref"); // ?ref=...

    if (encrypted) {
      const bytes = CryptoJS.AES.decrypt(encrypted, "zKLp8gDhnaxR5gfE");
      const decryptedEmail = bytes.toString(CryptoJS.enc.Utf8);
      console.log(decryptedEmail);
      setEmail(decryptedEmail);
      form.setFieldsValue({ email: decryptedEmail });
    }
  }, []);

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
    <h2 style={{ textAlign: "center", margin: "2px" }} >Password Change</h2>  
    <Form layout="vertical" onFinish={handleSubmit} disabled={loading} form={form}>
      {/* Email (readonly) */}
      <Form.Item
        name="email"
        label="Email"
        rules={[{ required: true, message: "Email required" }]}
      >
        <Input size="large" style={{ borderRadius: 8 }} readOnly />
      </Form.Item>

      {/* Password */}
      <Form.Item
        name="password"
        label="Password"
        rules={[
          { required: true, message: "Password required" },
          { min: 6, message: "Password must be at least 6 characters" },
        ]}
      >
        <Input.Password placeholder="Password" size="large" style={{ borderRadius: 8 }} />
      </Form.Item>

      {/* Confirm Password */}
      <Form.Item
        name="confirmPassword"
        label="Confirm Password"
        dependencies={['password']}
        hasFeedback
        rules={[
          { required: true, message: "Please confirm your password" },
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (!value || getFieldValue('password') === value) {
                return Promise.resolve();
              }
              return Promise.reject(new Error("Passwords do not match"));
            },
          }),
        ]}
      >
        <Input.Password placeholder="Confirm Password" size="large" style={{ borderRadius: 8 }} />
      </Form.Item>

      <Button
        type="primary"
        htmlType="submit"
        icon={<UserAddOutlined />}
        loading={loading}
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
      >
        Change Password
      </Button>

      <Button type="link" onClick={backBtn} style={{ marginTop: 16 }}>
        Back
      </Button>
    </Form>
    </Card>
    </div>
  );
}