import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Masonry from "react-masonry-css";
import { Modal, message } from "antd";
import { FaThumbsUp, FaStar, FaShareAlt } from "react-icons/fa";
import AnimatedBG from "./AnimatedBG";
import SnapScribeLogo from "./SnapScribeLogo"; // <-- Add this line
import "./../masanory.css";

// SnapScribe Matrix/Midjourney animation, supports re-animation on trigger
function MatrixAssembleText({ text, animateSeed }) {
  const [display, setDisplay] = useState(
    Array.from(text, c => (c === " " ? " " : ""))
  );
  useEffect(() => {
    let timeouts = [];
    const charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&@";
    for (let idx = 0; idx < text.length; ++idx) {
      if (text[idx] === " ") continue;
      let frame = 0;
      function revealChar() {
        setDisplay(d => {
          const arr = [...d];
          arr[idx] = frame < 8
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
  const [likes, setLikes] = useState({});
  const [favorites, setFavorites] = useState({});
  const [shares, setShares] = useState({});
  const navigate = useNavigate();

  const [userInteractions, setUserInteractions] = useState({});
  const storedUser = sessionStorage.getItem("snap-user");
  const isLoggedIn = !!storedUser;

  // After user logs in or component mounts
  useEffect(() => {
    if (!storedUser) return;

    const userObj = JSON.parse(storedUser);
    fetch(`/api/snapscribe/content/user-interactions/${userObj.user_id}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) setUserInteractions(data.interactions);
      })
      .catch(console.error);
  }, []);

  //Handle Interaction
  const handleInteract = async (id, type) => {
    const user = JSON.parse(sessionStorage.getItem("snap-user"));
    if (!user) {
      message.error("Please login.");
      return;
    }

    setUserInteractions(prev => {
      const current = prev[id] || {};

      return {
        ...prev,
        [id]: {
          ...current,
          [type]: !current[type], // toggle like, favorite, etc.
        },
      };
    });

    if (type === "like") setLikes(prev => ({ ...prev, [id]: true }));
    if (type === "favorite") setFavorites(prev => ({ ...prev, [id]: true }));
    if (type === "share") setShares(prev => ({ ...prev, [id]: true }));

    try {
      const res = await fetch("/api/snapscribe/content/interact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: user.user_id, key: id, type }),
      });
      const data = await res.json();
      if (data.success) {
        if (type === "like") setLikes(prev => ({ ...prev, [id]: true }));
        if (type === "favorite") setFavorites(prev => ({ ...prev, [id]: true }));
        if (type === "share") setShares(prev => ({ ...prev, [id]: true }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const exploreBtn = () => {    
    // then navigate
    navigate("/panel");
  };

  const loginBtn = () => {    
    // then navigate
    navigate("/login");
  };

  const signupBtn = () => {    
    // then navigate
    navigate("/signup");
  };

  useEffect(() => {
    fetch("/api/snapscribe/content")
      .then((res) => res.json())
      .then((data) => {
        const arr = Object.entries(data).map(([key, value]) => ({
          id: key,
          ...value,
        }));
        setItems(arr);
        console.log("Fetched items:", arr);

    })
      .catch((err) => console.error("Error fetching content:", err));
  }, []);

  const showModal = (content, title, image, id) => {
    setModalContent(content);
    setModalImage(image);
    setModalId(id);
    console.log(id);
    console.log("Modal image URL:", image);
    setModalTitle(title);
    setIsModalVisible(true);
  };

  const handleClose = () => {
    setIsModalVisible(false);
    setModalContent("");
    setModalTitle("");
  };

  //Setting up the value
  const handleLike = id => handleInteract(id, "like");
  const handleFavorite = id => handleInteract(id, "favorite");
  //const handleShare = id => handleInteract(id, "share");

  const handleShare = () => {
    message.error("Unavailable");
  };

  const maxLines = 3;
  const title = "Details";

  const keyMap = {
    du1001: "Description",
    du1002: "Dialogue",
    du1003: "Paraphrase",
    du1004: "Haiku",
    du1005: "Hashtags",
    du1006: "Hashtags",
    du1007: "Acrostic",
    du1008: "Summary",
  };

  const THUMBNAILS = {
    du1001: "https://images.unsplash.com/photo-1518717758536-85ae29035b6d?auto=format&fit=crop&w=150&q=80",
    du1002: "https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?auto=format&fit=crop&w=150&q=80",
    du1003: "https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=crop&w=150&q=80",
    du1004: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=150&q=80",
    du1005: "https://images.unsplash.com/photo-1465101046530-73398c7f28ca?w=150&q=80",
    du1006: "https://images.unsplash.com/photo-1519125323398-675f0ddb6308?w=150&q=80",
    du1007: "https://images.unsplash.com/photo-1519985176271-adb1088fa94c?w=150&q=80",
    du1008: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=150&q=80",
  };

  const breakpointColumnsObj = {
    default: 3,
    1100: 2,
    700: 1,
  };

  const [animateSeed, setAnimateSeed] = useState(0);
  const [animationMode, setAnimationMode] = useState(4); // Start with "words" animation (text rain)

  const [modalImage, setModalImage] = useState(null);
  const [modalId, setModalId] = useState(null);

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
            <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"></path>
            </svg>
            Sign Up
          </button>
          <button className="mj-btn mj-login" onClick={loginBtn}>
            <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"></path>
            </svg>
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
      <Masonry
        style={{ margin: "0% 20%" }}
        breakpointCols={breakpointColumnsObj}
        className="my-masonry-grid"
        columnClassName="my-masonry-grid_column"
      >
        {items.map((item) => {
          let content = "";
          let label = "";

          switch (item.id) {
            case "du1001":
              content = item.describe;
              label = keyMap.du1001;
              break;
            case "du1002":
              content = item.dialogue;
              label = keyMap.du1002;
              break;
            case "du1003":
              content = item.paraphrase;
              label = keyMap.du1003;
              break;
            case "du1004":
              content = item.haiku;
              label = keyMap.du1004;
              break;
            case "du1005":
              content = item.joke;
              label = keyMap.du1005;
              break;
            case "du1006":
              content = item.hashtags;
              label = keyMap.du1005;
              break;
            case "du1007":
              content = item.acrostic;
              label = keyMap.du1007;
              break;
            case "du1008":
              content = item.summarize;
              label = keyMap.du1008;
              break;
            default:
              content = "";
              label = "";
          }

          // Format \n to <br> for display
          const formattedContent = content
            ? content.split("\n").map((line, index) => (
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
              {THUMBNAILS[item.id] && (
                <img
                  src={THUMBNAILS[item.id]}
                  alt={item.caption}
                  style={{
                    height: "150px",
                    width: "100%",
                    borderRadius: "8px",
                    marginBottom: "10px",
                  }}
                />
              )}

              {/* Specific content */}
              {content && (
                <div>
                  <h4>{label}</h4>
                  <p
                    style={{
                      display: "-webkit-box",
                      WebkitLineClamp: maxLines,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      cursor: "pointer",
                      marginBottom: 0,
                    }}
                    onClick={() => showModal(content, label, THUMBNAILS[item.id], item.id)}
                  >
                    {formattedContent}
                  </p>

                  <span
                    onClick={() => showModal(content, label, THUMBNAILS[item.id], item.id)}
                    style={{ color: "#1890ff", cursor: "pointer", fontSize: 14 }}
                  >
                    Read more
                  </span>
                </div>
              )}

              {/* Buttons */}
              {/* <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: "10px",
                  fontSize: "12px"
                }}
              >
                <button
                  onClick={() => handleLike(item.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "5px",
                    border: "none",
                    background: "transparent",
                    cursor: "pointer",
                    color: likes[item.id] ? "#1e88e5" : "#555",
                  }}
                >
                  <FaThumbsUp /> Like
                </button>

                <button
                  onClick={() => handleFavorite(item.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "5px",
                    border: "none",
                    background: "transparent",
                    cursor: "pointer",
                    color: favorites[item.id] ? "#fbc02d" : "#555",
                  }}
                >
                  <FaStar /> Favorite
                </button>

                <button
                  onClick={() => handleShare(item.id)}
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
              </div> */}
            </div>
          );
        })}
      </Masonry>

      {/* Modal */}
      {/* <Modal title={modalTitle} open={isModalVisible} onCancel={handleClose} footer={null}>
        {modalContent.split("\n").map((line, index) => (
          <React.Fragment key={index}>
            {line}
            <br />
          </React.Fragment>
        ))}
      </Modal> */}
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
            marginBottom: "10px"
          }}
        />
      )}
        <div style={{ marginBottom: 15 }}>
          {modalContent.split("\n").map((line, index) => (
            <React.Fragment key={index}>
              {line}
              <br />
            </React.Fragment>
          ))}
        </div>

        <div style={{ display: "flex", justifyContent: "space-around", marginTop: 10 }}>
          <button
            onClick={() => handleLike(modalTitle)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "5px",
              border: "none",
              background: "transparent",
              cursor: "pointer",
              color: userInteractions[keyMap[modalId]]?.like ? "#1e88e5" : "#555",
            }}
          >
            <FaThumbsUp /> Like
          </button>

          <button
            onClick={() => handleFavorite(modalTitle)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "5px",
              border: "none",
              background: "transparent",
              cursor: "pointer",
              color: userInteractions[keyMap[modalId]]?.favorite ? "#fbc02d" : "#555",
            }}
          >
            <FaStar /> Favorite
          </button>

          <button
            onClick={() => handleShare(modalTitle)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "5px",
              border: "none",
              background: "transparent",
              cursor: "pointer",
              color: shares[modalTitle] ? "#555" : "#555",
            }}
          >
            <FaShareAlt /> Share
          </button>
        </div>
      </Modal>
    </div>
  );
}
