import React, { useEffect, useState, useRef } from "react";
import { List, Avatar, Button, Card, message } from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import SnapScribeLogo from "./SnapScribeLogo";

// Static avatar for all users
const STATIC_AVATAR = "https://cdn-icons-png.freepik.com/512/6858/6858504.png";

export default function UsersList({ user }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5; // Number of users per page
  const navigate = useNavigate();

  const hasFetched = useRef(false);
  
  // Fetch all users except the current user
  useEffect(() => {
    if (!user) return;
    if (hasFetched.current) return;
    hasFetched.current = true;

    fetch(`/api/snapscribe/followusers?exclude=${user.user_id}`)
      .then((res) => res.json())
      .then((data) => {
        setUsers(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
      
  }, [user]);

  // Follow / Unfollow handler
  const handleFollow = async (userId, isFollowing) => {
    try {
      const res = await fetch(
        `/api/snapscribe/followusers/${userId}/${isFollowing ? "unfollow" : "follow"}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ follower_id: user.user_id }),
        }
      );
      const data = await res.json();
      if (data.success) {
        setUsers((prev) =>
          prev.map((u) =>
            u.user_id === userId ? { ...u, is_following: !isFollowing } : u
          )
        );
        message.success(`${isFollowing ? "Unfollowed" : "Followed"} successfully!`);
      }
    } catch (err) {
      console.error(err);
      message.error("Action failed");
    }
  };

  const onHome = () => {
    navigate("/panel");
  }

  return (
    <div style={{ display: "block", minHeight: "auto" }} className="mj-app-root">
      <div style={{ padding: "25px" }} className="row">
      <Card
      title={
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <SnapScribeLogo style={{ width: "50px" }} />
          <span>Users</span>
          </div>
      }
      style={{ marginTop: 24 }}
        extra={
        <>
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
        <List
          loading={loading}
          itemLayout="horizontal"
          dataSource={Array.isArray(users) ? users.slice((currentPage - 1) * pageSize, currentPage * pageSize) : []}
          pagination={{
            current: currentPage,
            pageSize,
            total: Array.isArray(users) ? users.length : 0,
            onChange: (page) => setCurrentPage(page),
            showSizeChanger: false,
          }}
          renderItem={(user) => (
            <List.Item
              key={user.user_id}
              actions={[
                <Button
                  style={{ width: "150px" }}
                  type={user.is_following ? "default" : "primary"}
                  onClick={() => handleFollow(user.user_id, user.is_following)}
                >
                  {user.is_following ? "Unfollow" : "Follow"}
                </Button>,
              ]}
            >
              <List.Item.Meta
                avatar={<Avatar src={STATIC_AVATAR} size={48} />}
                title={user.username}
                description={user.full_name}
              />
            </List.Item>
          )}
        />
      </Card>
      </div>
    </div>
  );
}
