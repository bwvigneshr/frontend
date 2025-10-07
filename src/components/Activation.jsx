import React, { useState, useEffect } from "react";
import { Form, Input, DatePicker, Checkbox, Button, message, Card } from "antd";
import { UserAddOutlined } from "@ant-design/icons";
import moment from "moment";
import CryptoJS from "crypto-js";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { useNavigate } from "react-router-dom";

export default function Activation({ onBack, onSubmit }) {

  const [form] = Form.useForm(); // <-- create form instance
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (values) => {
    setLoading(true);

    try {
      const response = await fetch("/api/snapscribe/activateuser", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: values.email,          // readonly or decrypted email
          password: values.password,
          dob: values.dob.format("YYYY-MM-DD"), // DatePicker value
          phone: values.phone || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to activate user");
      }

      message.success(data.message);
      console.log("Activated user:", data.user);
      form.resetFields(); 
      setTimeout(() => {
        navigate("/login");
      }, 1000);

    } catch (err) {
      console.error(err);
      message.error(err.message || "Activation failed");
    } finally {
      setLoading(false);
    }
  };

  // DOB validation: user must be at least 13 years old
  const dobRules = [
    { required: true, message: "Date of Birth required" },
    () => ({
      validator(_, value) {
        if (!value) return Promise.reject("Date of Birth required");

        const dob = new Date(value.format("YYYY-MM-DD")); // AntD DatePicker still gives a Moment object
        if (isNaN(dob.getTime())) return Promise.reject("Invalid Date of Birth");

        const today = new Date();
        let age = today.getFullYear() - dob.getFullYear();
        const monthDiff = today.getMonth() - dob.getMonth();
        const dayDiff = today.getDate() - dob.getDate();

        if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
          age--; // birthday not reached yet this year
        }

        if (age < 13) return Promise.reject("You must be at least 13 years old");

        return Promise.resolve();
      },
    }),
  ];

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

      const checkUserStatus = async () => {
        try {
          const response = await fetch("/api/snapscribe/user-status", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ email: decryptedEmail }),
          });

          if (response.status === 400) {
            const data = await response.json();
            message.error(data.error || "Invalid/Expired Activation Link");
            setTimeout(() => {
              navigate("/login");
            }, 2000);
            return;
          }

        } catch (err) {
          console.error("Error fetching user status:", err);
          message.error("Invalid link.");
        }
      };

      checkUserStatus();  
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
    <h2 style={{ textAlign: "center", margin: "2px" }} >Account Activation</h2>  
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

      {/* Date of Birth */}
      <Form.Item name="dob" label="Date of Birth" rules={dobRules}>
        <DatePicker style={{ width: "100%", borderRadius: 8 }} disabledDate={(current) => current && current > moment().endOf("day")} />
      </Form.Item>

      {/* Phone (optional) */}
      {/* <Form.Item name="phone" label="Phone (optional)">
        <Input placeholder="Phone" size="large" style={{ borderRadius: 8 }} />
      </Form.Item> */}
      <Form.Item name="phone" label="Phone (optional)">
        <PhoneInput
          country={"us"}           // default country
          enableAreaCodes={true}    // allow area codes
          placeholder="Phone"
          inputStyle={{ borderRadius: 8, width: "100%" }}
        />
      </Form.Item>

      {/* Terms & Conditions */}
      <Form.Item
        name="terms"
        valuePropName="checked"
        rules={[
          {
            validator: (_, value) =>
              value ? Promise.resolve() : Promise.reject(new Error("You must accept the terms")),
          },
        ]}
      >
        <Checkbox>I agree to the Terms and Conditions</Checkbox>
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
        Activate Account
      </Button>

      <Button type="link" onClick={onBack} style={{ marginTop: 16 }}>
        Back
      </Button>
    </Form>
    </Card>
    </div>
  );
}
