import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Masonry from "react-masonry-css";
import { Modal, message } from "antd";
import { UserOutlined, TagOutlined } from "@ant-design/icons";
import { FaThumbsUp, FaStar, FaShareAlt } from "react-icons/fa";
import AnimatedBG from "./AnimatedBG";
import SnapScribeLogo from "./SnapScribeLogo"; // <-- Add this line
import "./../masanory.css";

// SnapScribe Matrix/Midjourney animation, supports re-animation on trigger
function MatrixAssembleText({ text, animateSeed }) {
  const [display, setDisplay] = useState(
    Array.from(text, (c) => (c === " " ? " " : ""))
  );
  useEffect(() => {
    let timeouts = [];
    const charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&@";
    for (let idx = 0; idx < text.length; ++idx) {
      if (text[idx] === " ") continue;
      let frame = 0;
      function revealChar() {
        setDisplay((d) => {
          const arr = [...d];
          arr[idx] =
            frame < 8
              ? charset[Math.floor(Math.random() * charset.length)]
              : text[idx];
          return arr;
        });
        if (frame++ < 8) {
          timeouts[idx] = setTimeout(revealChar, 22 + Math.random() * 18);
        }
      }
      timeouts[idx] = setTimeout(revealChar, 70 * idx);
    }
    return () => timeouts.forEach(clearTimeout);
  }, [text, animateSeed]);
  return (
    <span className="matrix-assemble matrix-gradient-text">
      {display.map((c, i) => (
        <span key={i}>{c}</span>
      ))}
    </span>
  );
}

export default function Home() {
  const [items, setItems] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalContent, setModalContent] = useState("");
  const [modalTitle, setModalTitle] = useState("");
  const [modalImage, setModalImage] = useState(null);
  const [modalId, setModalId] = useState(null);
  const [userName, setuserName] = useState(null);
  const [interactionType, setinteractionType] = useState(null);

  const [userInteractions, setUserInteractions] = useState({});
  const navigate = useNavigate();

  const storedUser = localStorage.getItem("snap-user");
  const isLoggedIn = !!storedUser;

  const hasFetched = useRef(false);

  // Load existing interactions after login
  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    if (storedUser){

      const userObj = JSON.parse(storedUser);
      fetch(`/api/snapscribe/content/user-interactions/${userObj.user_id}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success) setUserInteractions(data.interactions);
        })
        .catch(console.error);

    }

    //Fetch posts from API (your getAllPosts())
    fetch("/api/snapscribe/content")
    .then((res) => res.json())
    .then((data) => {
      setItems(data); // rows from DB
    })
    .catch((err) => console.error("Error fetching posts:", err));

  }, []);

  // Handle interactions (like, favorite, share)
  const handleInteract = async (id, type) => {
    const user = JSON.parse(localStorage.getItem("snap-user"));
    if (!user) {
      message.error("Please login.");
      return;
    }

    setUserInteractions((prev) => {
      const current = prev[id] || {};
      return {
        ...prev,
        [id]: {
          ...current,
          [type]: !current[type], // toggle
        },
      };
    });

    try {
      await fetch("/api/snapscribe/content/interact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: user.user_id, key: id, type }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  // Navigation buttons
  const exploreBtn = () => navigate("/panel");
  const loginBtn = () => navigate("/login");
  const signupBtn = () => navigate("/signup");

  // Show modal
  const showModal = (content, title, image, id, item) => {
    setModalContent(content);
    setModalImage(image);
    setModalId(id);
    setModalTitle(title);
    setinteractionType(item.interaction_type);
    setuserName(item.username);
    setIsModalVisible(true);
  };

  const handleClose = () => {
    setIsModalVisible(false);
    setModalContent("");
    setModalTitle("");
    setinteractionType("");
    setuserName("");
    setModalImage(null);
    setModalId(null);
  };

  // Interaction handlers
  const handleLike = (id) => handleInteract(id, "like");
  const handleFavorite = (id) => handleInteract(id, "favorite");
  const handleShare = () => message.error("We will have this available for you shortly.");

  const maxLines = 3;
  const breakpointColumnsObj = {
    default: 3,
    1100: 2,
    700: 1,
  };

  const [animateSeed] = useState(0);
  const [animationMode] = useState(4);

  return (
    <div style={{ padding: "15px 60px" }}>
      <AnimatedBG animationMode={animationMode} />
      <div className="mj-landing-logo-wrap">
        <SnapScribeLogo />
        <MatrixAssembleText text="Snapscribe" animateSeed={animateSeed} />
      </div>
      <div className="mj-landing-tagline" style={{ marginBottom: "1rem" }}>
        Turn <span className="mj-landing-tag-gradient">images</span> into imagination.
      </div>

      {!isLoggedIn ? (
        <div style={{ display: "flex", justifyContent: "center", marginBottom: "10px" }}>
          <button className="mj-btn mj-signup" onClick={signupBtn}>
            Sign Up
          </button>
          <button className="mj-btn mj-login" onClick={loginBtn}>
            Log In
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", justifyContent: "center", marginBottom: "10px" }}>
          <button className="mj-btn mj-explore" onClick={exploreBtn}>
            Explore
          </button>
        </div>
      )}

      {/* Posts grid */}
      <Masonry
        style={{ margin: "0% 17%", zIndex: "999", position: "relative" }}
        breakpointCols={breakpointColumnsObj}
        className="my-masonry-grid"
        columnClassName="my-masonry-grid_column"
      >
        {
        items?.length > 0 &&
        items.map((item) => {
          const formattedContent = item.content
            ? item.content.split("\n").map((line, index) => (
                <React.Fragment key={index}>
                  {line}
                  <br />
                </React.Fragment>
              ))
            : null;

          return (
            <div
              key={item.id}
              className="masonry-item"
              style={{
                background: "#fff",
                borderRadius: "10px",
                padding: "10px",
                boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
                marginBottom: "15px",
              }}
            >
              {/* Thumbnail */}
              {item.img && (
                <img
                  src={item.img}
                  alt={item.title}
                  style={{
                    height: "150px",
                    width: "100%",
                    borderRadius: "8px",
                    marginBottom: "10px",
                  }}
                />
              )}

              {/* Title + Content */}
              <div>
                <h4 style={{ marginBottom: "5px"}}>{item.title}</h4>
                <span style={{ background: "#3557f9", color: "#fff", fontSize: "14px", fontWeight: "bold", borderRadius: "5px", padding: "2px 4px" }}><TagOutlined /> {item.interaction_type}</span>
                <span style={{ color: "#3557f9", fontSize: "14px", fontWeight: "bold", marginLeft: "5px", float: "right" }}><UserOutlined /> @{item.username}</span>
                <p
                  style={{
                    display: "-webkit-box",
                    WebkitLineClamp: maxLines,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    cursor: "pointer",
                    marginBottom: 0,
                    marginTop: "5px"
                  }}
                  onClick={() =>
                    showModal(item.content, item.title, item.img, item.id, item)
                  }
                >
                  {formattedContent}
                </p>

                <span
                  onClick={() =>
                    showModal(item.content, item.title, item.img, item.id, item)
                  }
                  style={{ color: "#3557f9", cursor: "pointer", fontSize: 14 }}
                >
                  Read more
                </span>
              </div>
            </div>
          );
        })}
      </Masonry>

      {/* Modal */}
      <Modal
        title={modalTitle}
        open={isModalVisible}
        onCancel={handleClose}
        footer={null}
        width={300}
      >
        {/* Image */}
        {modalImage && (
          <img
            src={modalImage}
            alt={modalTitle}
            style={{
              width: "100%",
              height: "150px",
              borderRadius: "8px",
              marginBottom: "10px",
            }}
          />
        )}
        <span style={{ background: "#3557f9", color: "#fff", fontSize: "14px", fontWeight: "bold", borderRadius: "5px", padding: "2px 4px" }}><TagOutlined /> {interactionType}</span>
        <span style={{ color: "#3557f9", fontSize: "14px", fontWeight: "bold", marginLeft: "5px", float: "right" }}><UserOutlined /> @{userName}</span>
        <div style={{ marginBottom: 15, marginTop: 5 }}>
          {modalContent.split("\n").map((line, index) => (
            <React.Fragment key={index}>
              {line}
              <br />
            </React.Fragment>
          ))}
        </div>

        {/* Buttons */}
        <div style={{ display: "flex", justifyContent: "space-around", marginTop: 10 }}>
          <button
            onClick={() => handleLike(modalId)}
            disabled={userInteractions[modalId]?.like}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "5px",
              border: "none",
              background: "transparent",
              cursor: "pointer",
              color: userInteractions[modalId]?.like ? "#1e88e5" : "#555",
            }}
          >
            <FaThumbsUp /> Like
          </button>

          <button
            onClick={() => handleFavorite(modalId)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "5px",
              border: "none",
              background: "transparent",
              cursor: "pointer",
              color: userInteractions[modalId]?.favorite ? "#fbc02d" : "#555",
            }}
          >
            <FaStar /> Favorite
          </button>

          <button
            onClick={() => handleShare(modalId)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "5px",
              border: "none",
              background: "transparent",
              cursor: "pointer",
              color: "#555",
            }}
          >
            <FaShareAlt /> Share
          </button>
        </div>
      </Modal>
    </div>
  );
}
