import React from "react";

const SnapchatShareButton = ({ text, imageUrl }) => {
  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Share on Snapchat",
          text,
          url: imageUrl // this should be a public image URL (not a local file)
        });
        alert("Share dialog opened!");
      } catch (err) {
        // User cancelled or error
      }
    } else {
      alert("Sharing is not supported in this browser. Try on a mobile device!");
    }
  };

  return (
    <button 
      onClick={handleShare} 
      style={{
        background: "#FFFC00",
        color: "#000",
        border: "none",
        padding: "12px 20px",
        borderRadius: 8,
        fontWeight: "bold"
      }}
    >
      Share on Snapchat
    </button>
  );
};

export default SnapchatShareButton;