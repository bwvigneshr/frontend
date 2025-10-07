import React, { useState, useEffect } from "react";
import { Card, Button, Typography, Avatar, message } from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { useNavigate, useParams } from "react-router-dom";
import SnapScribeLogo from "./SnapScribeLogo";

const { Paragraph } = Typography;

export default function Post() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  const onBack = () => {
    navigate("/panel"); // Or "/" if you want guests to go home
  };

  useEffect(() => {
    setLoading(true);

    // Fetch the post based on slug (public API endpoint)
    fetch(`/api/snapscribe/posts/${slug}`)
      .then((res) => {
        if (!res.ok) throw new Error("Post not found");
        return res.json();
      })
      .then((data) => setPost(data))
      .catch((err) => {
        console.error(err);
        message.error("Post not found");
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div>Loading...</div>;
  if (!post) return <div>Post not found</div>;

  return (
    <div style={{ padding: "25px" }} className="">
      <Card
        title={
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <SnapScribeLogo style={{ width: "50px" }} />
            <span>{post.title}</span>
            </div>
        }
      >
        <div className="text-center">
        {post.img && (
            <Avatar
            shape="square"
            src={post.img}
            style={{
                width: "80%",
                height: "auto",
                marginBottom: "16px",
            }}
            />
        )}

        <Paragraph ellipsis={{ rows: 5, expandable: true, symbol: "Read more" }}>
          {post.content}
        </Paragraph>
        </div>

        <div style={{ marginTop: 12, color: "#888" }}>
          {new Date(post.created_at).toLocaleString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
          })}
        </div>
      </Card>
    </div>
  );
}
