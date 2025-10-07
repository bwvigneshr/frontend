import React, { useState, useEffect, useRef } from "react";
import { Card, Button, Form, Input, List, Typography, Modal, Avatar, Upload, message } from "antd";
import { LockOutlined, FileTextOutlined, LikeOutlined, ArrowLeftOutlined, UploadOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import SnapScribeLogo from "./SnapScribeLogo";

const { Paragraph } = Typography;

export default function Profile({ user }) {
  const [posts, setPosts] = useState([]);
  const [interactions, setInteractions] = useState([]);
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [preview, setPreview] = useState(user?.profilePic || null);
  const hasFetched = useRef(false);

  useEffect(() => {
    if (!user) return;
    if (hasFetched.current) return;
    hasFetched.current = true;

    // Fetch user's posts
    fetch(`/api/snapscribe/users/${user.user_id}/posts`)
      .then(res => res.json())
      .then(setPosts);

    // Fetch user's interactions
    fetch(`/api/snapscribe/users/${user.user_id}/interactions`)
      .then((res) => res.json())
      .then((data) => {
        setInteractions(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [user]);

  const handleUpload = async ({ file }) => {
    const formData = new FormData();
    formData.append("profilePic", file);
    formData.append("userId", user.user_id);
    formData.append("picName", btoa(user.email));

    try {
      const res = await fetch("/api/snapscribe/upload-profile-pic", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        message.success("Profile picture updated!");
        // Update preview immediately
        const reader = new FileReader();
        reader.onloadend = () => setPreview(reader.result);
        reader.readAsDataURL(file);
        const updatedUser = { ...user, pic: data.path };
        localStorage.setItem("snap-user", JSON.stringify(updatedUser));
      } else {
        message.error("Upload failed");
      }
    } catch (err) {
      console.error(err);
      message.error("Something went wrong");
    }
  };

  const handlePasswordChange = (values) => {
    fetch(`/api/snapscribe/users/${user.user_id}/change-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    })
      .then(res => res.json())
      .then(data => {
        Modal.success({ title: "Password changed successfully!" });
        setPasswordModalVisible(false);
      })
      .catch(() => {
        Modal.error({ title: "Failed to change password" });
      });
  };

  const onHome = () => {
    navigate("/panel");
  }

  return (
    <div style={{ display: "block", minHeight: "auto" }} className="mj-app-root">
      <div style={{ padding: "25px" }} className="row">
      {/* User Info */}
      <Card
        title={
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <SnapScribeLogo style={{ width: "50px" }} />
            <span>My Profile</span>
            </div>
        }
        extra={
        <>
          <Button
            type="primary"
            icon={<LockOutlined />}
            onClick={() => setPasswordModalVisible(true)}
          >
            Change Password
          </Button>
          <Button
            type="primary"
            icon={<ArrowLeftOutlined />}
            onClick={onHome}
            style={{ marginLeft: "5px", background: "red" }}
          >
            Back
          </Button>
        </>
        }
      >
        <div style={{ display: "flex", alignItems: "center", marginBottom: 20 }}>
          <Avatar
            size={100}
            src={preview || user.pic || null}
            style={{ marginRight: 20, background: "#ccc" }}
          />
          <Upload
            showUploadList={false}
            beforeUpload={(file) => {
              handleUpload({ file });
              return false; // prevent default upload behavior
            }}
          >
            <Button icon={<UploadOutlined />}>Upload Profile Picture</Button>
          </Upload>
        </div>
        <p><strong>Email:</strong> {user?.email}</p>
        <p><strong>Full Name:</strong> {user?.first_name} {user?.last_name}</p>
      </Card>

      {/* Posts Section */}
      <Card
        title="My Posts"
        style={{ marginTop: 24 }}
        bodyStyle={{ padding: 0 }}
      >
      <List
        itemLayout="horizontal"
        dataSource={posts}
        loading={loading}
        pagination={{
          pageSize: 5,
          showSizeChanger: false,
        }}
        renderItem={(post) => (
          <List.Item key={post.id}>
            <List.Item.Meta
              avatar={
                post.img && (
                  <Avatar
                    shape="square"
                    size={64}
                    src={post.img}
                    style={{ marginRight: 16 }}
                  />
                )
              }
              title={
                <div style={{ fontSize: "18px", fontWeight: 600 }}>
                  {post.title}
                </div>
              }
              description={
                <Paragraph ellipsis={{ rows: 3, expandable: true, symbol: "Read more" }}>
                  {post.content}
                </Paragraph>
              }
            />
            <div style={{ marginLeft: "10px" }}>
              {new Date(post.created_at).toLocaleString("en-US", {
                month: "short",       // Oct
                day: "numeric",       // 6
                year: "numeric",      // 2025
                hour: "numeric",      // 3
                minute: "2-digit",    // 15
                hour12: true          // 12-hour format
              })}
            </div>
          </List.Item>
        )}
      />
      </Card>

      {/* Interactions Section */}
      <Card
        title="My Interactions"
        style={{ marginTop: 24 }}
        bodyStyle={{ padding: 0 }}
      >
      <List
        itemLayout="horizontal"
        dataSource={interactions}
        loading={loading}
        pagination={{
          pageSize: 5,
          showSizeChanger: false,
        }}
        renderItem={(item) => (
          <List.Item key={item.id}>
            <List.Item.Meta
              avatar={<Avatar shape="square" size={64} src={item.thumb_url} />}
              title={`Type: ${item.type}`}
              description={
                <Paragraph ellipsis={{ rows: 2, expandable: true, symbol: "Read more" }}>
                  {item.output}
                </Paragraph>
              }
            />
            <div style={{ marginLeft: "10px" }}>
            {new Date(item.logged_at).toLocaleString("en-US", {
                month: "short",       // Oct
                day: "numeric",       // 6
                year: "numeric",      // 2025
                hour: "numeric",      // 3
                minute: "2-digit",    // 15
                hour12: true          // 12-hour format
            })}
            </div>
            <div style={{ marginLeft: "10px" }}>
            <Button
                type="primary"
                onClick={() => window.open(`./posts/${post.slug}`, "_blank")}
            >
                View
            </Button>
            </div>
          </List.Item>
        )}
      />
      </Card>

      {/* Change Password Modal */}
      <Modal
        open={passwordModalVisible}
        title="Change Password"
        onCancel={() => setPasswordModalVisible(false)}
        footer={null}
      >
        <Form layout="vertical" onFinish={handlePasswordChange}>
          <Form.Item
            name="currentPassword"
            label="Current Password"
            rules={[{ required: true, message: "Please enter your current password" }]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item
            name="newPassword"
            label="New Password"
            rules={[{ required: true, message: "Please enter a new password" }]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              Update Password
            </Button>
          </Form.Item>
        </Form>
      </Modal>
        </div>
    </div>
  );
}
