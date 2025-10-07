import React, { useState, useEffect, useRef } from "react";
import { Card, Button, Form, Input, List, Typography, Modal, Avatar, Upload, message } from "antd";
import { LockOutlined, FileTextOutlined, LikeOutlined, ArrowLeftOutlined, UploadOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import SnapScribeLogo from "./SnapScribeLogo";
import HeaderBar from "./HeaderBar";

const { Paragraph } = Typography;

export default function Feeds({ user }) {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const hasFetched = useRef(false);

    useEffect(() => {
        if (!user) return;
        if (hasFetched.current) return;
        hasFetched.current = true;

        // Fetch user's posts
        fetch(`/api/snapscribe/followers/${user.user_id}/posts`)
        .then(res => res.json())
        .then(setPosts);
        setLoading(false);
    });

    const onHome = () => {
        navigate("/panel");
    }

    return (
        <div style={{ display: "block", minHeight: "auto" }} className="mj-app-root">
        <div style={{ padding: "25px" }} className="row">
            {/* <HeaderBar /> */}
            <Card
                title={
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <SnapScribeLogo style={{ width: "50px" }} />
                    <span>Feeds</span>
                    </div>
                }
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
            </div>
        </div>
    );
}
