/**
 * SnapScribe MainApp.jsx (with browser-side caching, editable results, and improved export/social features)
 * - Drop-in replacement for original MainApp.jsx
 * - Uses SnapScribeCache.js for result caching, editing, and management.
 * - Preserves all original logic and UI, but adds:
 *   - Caching of generated results (by image, mode, and prompt)
 *   - Settings option to clear cache
 *   - Edit generated result and save changes (with cache update)
 *   - Export and share include both image and text
 */

import React, { useState, useEffect } from "react";
import { Upload, Input, Modal, Tooltip, Typography, Card, Empty, Avatar, Popover, Button, message, Spin } from "antd";
import { DeleteOutlined } from "@ant-design/icons";
import {
  CloudUploadOutlined,
  LogoutOutlined,
  SettingOutlined,
  CopyOutlined,
  DownloadOutlined,
  ShareAltOutlined,
  FileTextOutlined,
  MessageOutlined,
  HighlightOutlined,
  FileImageOutlined,
  SmileOutlined,
  UserOutlined,
  TwitterOutlined,
  FacebookOutlined,
  LinkedinOutlined,
  InfoCircleOutlined,
  StarOutlined,
  StarFilled,
  PictureOutlined,
  EditOutlined,
  TranslationOutlined,
  RetweetOutlined,
  CompressOutlined,
  CustomerServiceOutlined,
  AudioOutlined,
  ReadOutlined
} from "@ant-design/icons";
import SnapScribeLogo from "./SnapScribeLogo";
import "../utils/SnapScribeCache"; // ensure tree-shaking and ES module import
import {
  saveResult,
  getCachedResult,
  editCachedResult,
  clearCache,
} from "../utils/SnapScribeCache";
import "../main.css";
import "../landing.css";
import 'bootstrap/dist/css/bootstrap.min.css';

// ========== CONFIG ==========
const API_URL = "https://snapscribe.live/api";
const FORMATS_ROUTE = "/snapscribe/formats";
const UPLOAD_ROUTE = "/snapscribe/upload";

// Icon mapping for dynamic API-driven modes
const MODE_ICONS = {
  "Describe": <FileTextOutlined />,
  "Caption": <MessageOutlined />,
  "Poetry": <HighlightOutlined />,
  "Short Story": <FileImageOutlined />,
  "Meme": <SmileOutlined />,
  "Translate": <TranslationOutlined />,
  "Paraphrase": <RetweetOutlined />,
  "Summarize": <CompressOutlined />,
  "Haiku": <ReadOutlined />,
  "Limerick": <CustomerServiceOutlined />,
  "Rap Verse": <AudioOutlined />,
  "Dialogue": <EditOutlined />,
  "Custom": <CloudUploadOutlined />,
  "Hashtags": <SmileOutlined />,
  "Emojis": <SmileOutlined />,
  "Acrostic": <ReadOutlined />
};

const TRANSLATE_LANGUAGES = [
  "Spanish", "French", "German", "Hindi", "Chinese", "Japanese", "Portuguese"
];

const socialMedias = [
  {
    name: "Twitter",
    icon: <TwitterOutlined />,
    color: "#1da1f2",
    shareUrl: (text, imageUrl) =>
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}${imageUrl ? `%0A${encodeURIComponent(imageUrl)}` : ""}`
  },
  {
    name: "Facebook",
    icon: <FacebookOutlined />,
    color: "#1877f3",
    shareUrl: (text, imageUrl) =>
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(imageUrl || "")}&quote=${encodeURIComponent(text)}`
  },
  {
    name: "LinkedIn",
    icon: <LinkedinOutlined />,
    color: "#0077b5",
    shareUrl: (text, imageUrl) =>
      `https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(imageUrl || "")}&title=${encodeURIComponent(text)}`
  }
];

// --- DUMMY_IMAGES: all must match your mockdata.js!
const DUMMY_IMAGES = [
  {
    url: "https://images.unsplash.com/photo-1518717758536-85ae29035b6d?auto=format&fit=crop&w=500&q=80",
    name: "cat meme.jpg"
  },
  {
    url: "https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?auto=format&fit=crop&w=500&q=80",
    name: "handwritten note.jpg"
  },
  {
    url: "https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=crop&w=500&q=80",
    name: "stop sign.jpg"
  },
  { url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=100&q=80", name: "river.jpg" },
  { url: "https://images.unsplash.com/photo-1465101046530-73398c7f28ca?w=100&q=80", name: "mountains.jpg" },
  { url: "https://images.unsplash.com/photo-1519125323398-675f0ddb6308?w=100&q=80", name: "night sky.jpg" },
  { url: "https://images.unsplash.com/photo-1519985176271-adb1088fa94c?w=100&q=80", name: "forest.jpg" },
  { url: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=100&q=80", name: "sunset.jpg" },
];

function UserInfo({ user }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 7, marginRight: 7
    }}>
      <Avatar style={{ background: "#3356ff" }} icon={<UserOutlined />} size={28} />
      <span style={{
        color: "#fff",
        fontWeight: 700,
        fontSize: 14,
        maxWidth: 110,
        overflow: "hidden",
        textOverflow: "ellipsis"
      }}>
        {user?.name || user?.email || "Guest"}
      </span>
    </div>
  );
}

function SettingsModal({ open, onClose, onThemeChange, onClearImages, onAbout, isDark, onClearCache }) {
  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      title={
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          fontWeight: 900,
          fontSize: 21,
          color: "#202552"
        }}>
          <SettingOutlined /> Settings
        </div>
      }
      centered
      width={380}
      bodyStyle={{
        background: "linear-gradient(94deg,#e4f0ff 0%,#f5fcff 100%)",
        borderRadius: 18,
        padding: "30px 28px"
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <button
          className="mj-btn mj-glass"
          style={{
            width: "100%",
            fontSize: 16,
            padding: 12,
            borderRadius: 12,
            fontWeight: 800,
            marginBottom: 2,
            marginTop: 0
          }}
          onClick={onThemeChange}
        >
          {isDark ? "Switch to Light Theme" : "Switch to Dark Theme"}
        </button>
        <button
          className="mj-btn mj-glass"
          style={{
            width: "100%",
            fontSize: 16,
            padding: 12,
            borderRadius: 12,
            fontWeight: 800,
            marginBottom: 2,
            marginTop: 0
          }}
          onClick={onClearImages}
        >
          Clear All Uploaded Images
        </button>
        <button
          className="mj-btn mj-glass"
          style={{
            width: "100%",
            fontSize: 16,
            padding: 12,
            borderRadius: 12,
            fontWeight: 800,
            marginBottom: 2,
            marginTop: 0
          }}
          onClick={onClearCache}
        >
          Clear Result Cache
        </button>
        <button
          className="mj-btn mj-glass"
          style={{
            width: "100%",
            fontSize: 16,
            padding: 12,
            borderRadius: 12,
            fontWeight: 800,
            marginBottom: 2,
            marginTop: 0
          }}
          onClick={onAbout}
        >
          About / Help
        </button>
      </div>
    </Modal>
  );
}

// ... AboutModal, InfoModesModal, getShareText (unchanged) ...

function AboutModal({ open, onClose }) {
  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      title={
        <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <InfoCircleOutlined /> About SnapScribe
        </span>
      }
      centered
      width={400}
    >
      <div style={{ fontSize: 15, color: "#222" }}>
        <b>SnapScribe</b> lets you turn your images into creative writing, captions, memes, translations, and more with a single click.<br /><br />
        <b>How to use:</b>
        <ul style={{ paddingInlineStart: 22 }}>
          <li>Upload or select an image</li>
          <li>Pick an action mode (Describe, Caption, Paraphrase, etc.)</li>
          <li>Click <b>Generate</b> for AI-powered results</li>
          <li>Download, copy, share, favorite/star, or set as cover for your images</li>
        </ul>
        <div>
          <a href="mailto:support@snapscribe.app" style={{ color: "#3356ff" }}>Contact support</a> &nbsp;|&nbsp;
          <a href="https://github.com/javaspace71/SnapScribe" target="_blank" rel="noreferrer" style={{ color: "#3356ff" }}>GitHub</a>
        </div>
      </div>
    </Modal>
  );
}

function InfoModesModal({ open, onClose, formats }) {
  const MODE_DESCS = {
    "Describe": "Generate a detailed, objective description of the image.",
    "Caption": "Create a short, catchy caption for social media.",
    "Poetry": "Compose a poetic interpretation inspired by the image.",
    "Short Story": "Write a brief, creative story based on the image.",
    "Meme": "Suggest a humorous or witty meme-style text.",
    "Translate": "Translate content into Spanish, French, German, Hindi, Chinese, Japanese, Portuguese.",
    "Paraphrase": "Rewrite content with different wording.",
    "Summarize": "Generate a concise summary of the image or story.",
    "Haiku": "Generate a classic 3-line Japanese haiku about the image.",
    "Limerick": "Create a playful five-line poem with a specific rhythm and rhyme.",
    "Rap Verse": "Compose a short rap verse inspired by the image.",
    "Dialogue": "Write a short conversation between two or more characters about the image.",
    "Custom": "Type your own prompt for unique results.",
    "Hashtags": "Suggest relevant hashtags for the image.",
    "Emojis": "Describe the image using only emojis.",
    "Acrostic": "Create an acrostic poem from a word in the image."
  };

  const MODE_DESCS1 = {
    "Describe": "Generate a comprehensive, objective, and detailed description of the image. The description should focus exclusively on visual elements such as subjects, objects, setting, colors, composition, and notable details. The response must consist of only the description itself, without any commentary, interpretation, or additional text before or after.",
    "Caption": "Generate a concise and engaging caption suitable for social media. The caption should be short, attention-grabbing, and creative, adapted to resonate with diverse audiences. The response must consist of only the caption itself, without any commentary, explanation, or additional text before or after.",
    "Poetry": "Compose a poem inspired by the image. Ensure the poem has a minimum of four stanzas and a minimum of four lines per stanzas. List each line separately and leave one line empty space between stanzas. The poem has to follow a specific rhyming pattern that cannot be free flow and cannot be unstructured. The lines of the poem cannot be too long.   The response must consist of only the poem itself, without any commentary, explanation, or additional text before or after.",
    "Short Story": "Write a brief, original, and creative story inspired by the image. The story should be engaging, coherent, and imaginative, with clear narrative flow. It may be lighthearted, dramatic, or whimsical, depending on interpretation. The response must consist of only the story text itself, without any commentary, explanation, or additional text before or after.",
    "Meme": "Suggest an original, humorous, and witty meme-style text inspired by the image. The text should be concise, attention-grabbing, and suitable for use in a social media or meme context. The response must consist of only the meme text itself, without any commentary, explanation, or additional text before or after.",
    "Translate": "Generate a clear and objective description of the image, focusing only on its visible elements such as subjects, objects, setting, colors, and composition. Provide this description only in Spanish, French, German, Hindi, Chinese, Japanese, and Portuguese. The response must consist of only the descriptions in these seven languages, with each language clearly separated and labeled, and without any English version, commentary, explanation, or additional text such as 'original description'.",
    "Paraphrase": "Rewrite the provided image content using different wording while fully preserving its original meaning. The paraphrased version should be clear, coherent, and may be adapted to a specified style if required (e.g., formal, simplified, or elaborated). The response must consist of only the paraphrased text itself, without any commentary, explanation, or additional text before or after.",
    "Summarize": "Generate a concise and objective summary of the provided image or story. The summary should capture the essential elements clearly and coherently, and may be adapted to a specified style if required (e.g., formal, simplified, or detailed). The response must consist of only the summary text itself, without any commentary, explanation, or additional text before or after.",
    "Haiku": "Generate a classic three-line haiku inspired by the image. The haiku should follow the traditional 5-7-5 syllable structure and capture a vivid moment, scene, or feeling from the image. Put each sentence of the haiku in its own line and visually format it so that we can see three separate lines in the output. The response must consist of only the haiku text itself, without any commentary, explanation, or additional text before or after.",
    "Limerick": "Create a playful five-line limerick inspired by the image. The limerick should follow the traditional AABBA rhyme scheme and a light, rhythmic flow that emphasizes humor or whimsy. The response must consist of only the limerick text itself, without any commentary, explanation, or additional text before or after.",
    "Rap Verse": "Compose a short rap verse inspired by the image. The verse should be original, rhythmic, and lyrical, with strong wordplay or flow characteristic of rap. It may use rhyme, rhythm, or punchy phrasing but must remain concise. The response must consist of only the rap verse text itself, without any commentary, explanation, or additional text before or after.",
    "Dialogue": "Write a short conversation between two or more characters about the image. The dialogue should be natural, engaging, and coherent, reflecting distinct voices or perspectives of the characters. It may be light, dramatic, or humorous depending on the context, but must remain concise. The response must consist of only the dialogue text itself, without any commentary, explanation, or additional text before or after.",
    "Custom": "Enter a custom prompt to generate unique results. The response should directly reflect the instructions given in the custom prompt, allowing for full creative or functional flexibility. The output must consist of only the generated result itself, without any commentary, explanation, or additional text before or after.",
    "Hashtags": "Suggest relevant and engaging hashtags for the image. The hashtags should be concise, audience-appropriate, and suitable for social media visibility. The response must consist of only the hashtags themselves, without any commentary, explanation, or additional text before or after.",
    "Emojis": "Describe the image entirely through emojis. The emojis should accurately represent key subjects, objects, or themes in the image while remaining clear and expressive. The response must consist of only the emoji sequence itself, without any commentary, explanation, or additional text before or after.",
    "Acrostic": "Create an acrostic poem from a word in the image. Each line should begin with the successive letters of the chosen word and express imagery, mood, or themes inspired by the image. The response must consist of only the acrostic poem itself, without any commentary, explanation, or additional text before or after."
  };


  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      title={<span style={{display:"flex",alignItems:"center",gap:10}}><InfoCircleOutlined /> SnapScribe Modes & Features</span>}
      width={530}
    >
      <ul style={{ lineHeight: 1.8, fontSize: "1.05em", paddingLeft: 0 }}>
        {(formats || []).map(f =>
          <li key={f}><b>{f}:</b> {MODE_DESCS[f] || "This is a custom or advanced mode provided by the backend."}</li>
        )}
      </ul>
      <div style={{marginTop:16, fontSize:"0.98em", color:"#222"}}>
        <b>Advanced (with LLaVA):</b>
        <ul style={{paddingLeft:18}}>
          <li><b>Visual Q&A:</b> Ask the AI any question about the image and get an answer.</li>
          <li><b>Object Listing:</b> List all objects or creatures visible in the image.</li>
          <li><b>Scene Type:</b> Identify the type of scene (nature, city, etc.).</li>
          <li><b>Alt Text:</b> Create accessible image descriptions for visually impaired users.</li>
          {/* <li><b>Visual Q&A:</b> Ask a generic question about the image and provide a direct, relevant answer. The answer should be clear, concise, and directly tied to visual elements in the image. The response must consist of only the answer text itself, without any commentary, explanation, or additional text before or after.</li>
          <li><b>Object Listing:</b> List all objects or creatures visible in the image. The list should comprehensively cover distinct, identifiable items without interpretation. The response must consist of only the list itself, without any commentary, explanation, or additional text before or after.</li>
          <li><b>Scene Type:</b> Identify the type of scene represented in the image (e.g., nature, cityscape, indoor, seascape). The response should provide only the scene type itself, concise and clear, without any commentary, explanation, or additional text before or after.</li>
          <li><b>Alt Text:</b> Create accessible alt text for the image, suitable for visually impaired users. The alt text should follow accessibility standards (e.g., WCAG or common screen reader guidelines), providing a concise but descriptive summary of the essential visual content. The response must consist of only the alt text itself, without any commentary, explanation, or additional text before or after.</li> */}
        </ul>
      </div>
    </Modal>
  );
}

function getShareText(mode, result, selectedImage) {
  let label = mode;
  if (mode === "Describe") label = "Description";
  if (mode === "Short Story") label = "Short Story";
  if (mode === "Rap Verse") label = "Rap Verse";
  return `SnapScribe – ${label}${selectedImage ? `\n[Image: ${selectedImage.name}]` : ""}\n\n${result}`;
}

export default function MainApp({ user, onLogout }) {
  const [images, setImages] = useState([...DUMMY_IMAGES]);
  const [selectedImage, setSelectedImage] = useState(images[0] || null);
  const [coverImageUrl, setCoverImageUrl] = useState(images[0]?.url || "");
  const [previewUrl, setPreviewUrl] = useState(null);

  const [formats, setFormats] = useState([]);
  const [mode, setMode] = useState(""); // e.g. "Describe"
  const [customPrompt, setCustomPrompt] = useState("");
  const [translateLang, setTranslateLang] = useState(TRANSLATE_LANGUAGES[0]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [showShare, setShowShare] = useState(false);
  const [isSettings, setIsSettings] = useState(false);
  const [isAbout, setIsAbout] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [starred, setStarred] = useState({});
  const [renameModal, setRenameModal] = useState({ open: false, url: "", name: "" });
  const [infoModal, setInfoModal] = useState({ open: false, image: null });
  const [sharePopoverVisible, setSharePopoverVisible] = useState(false);
  const [infoModesOpen, setInfoModesOpen] = useState(false);

  // New for editing result
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState("");

  // Fetch modes/formats from API
  useEffect(() => {
    fetch(API_URL + FORMATS_ROUTE)
      .then(res => res.json())
      .then(list => {
        setFormats(list);
        if (!mode && list.length) setMode(list[0]);
      })
      .catch(() => setFormats([]));
    // eslint-disable-next-line
  }, []);

  const beforeUpload = file => {
    const url = URL.createObjectURL(file);
    const newImg = { url, name: file.name, file, size: file.size };
    setImages(imgs => [newImg, ...imgs]);
    setSelectedImage(newImg);
    setResult("");
    setError("");
    return false;
  };

  const handleDelete = url => {
    setImages(imgs => imgs.filter(img => img.url !== url));
    if (selectedImage && selectedImage.url === url) {
      const filtered = images.filter(img => img.url !== url);
      setSelectedImage(filtered.length ? filtered[0] : null);
      setResult("");
    }
    setStarred(prev => {
      const { [url]: _, ...rest } = prev;
      return rest;
    });
    if (coverImageUrl === url) setCoverImageUrl("");
  };

  const handleStar = url => {
    setStarred(prev => ({ ...prev, [url]: !prev[url] }));
  };

  const handleClearImages = () => {
    setImages([]);
    setSelectedImage(null);
    setStarred({});
    setCoverImageUrl("");
    setIsSettings(false);
    setResult("");
  };

  // ----------- Content Generation (API-only, robust error handling, NOW WITH CACHING) -----------
  const handleProcess = async () => {
    setLoading(true);
    setResult("");
    setError("");
    try {
      if (!selectedImage) throw new Error("No image selected.");
      // Try cache first
      const cacheHit = getCachedResult({
        imageUrl: selectedImage.url,
        mode,
        prompt: mode === "Custom" ? customPrompt : translateLang,
        customPrompt: mode === "Custom" ? customPrompt : ""
      });
      if (cacheHit) {
        setResult(cacheHit);
        setError("");
        setLoading(false);
        return;
      }
      // Get File object for upload: try .file for uploads, else fetch blob for DUMMY_IMAGES
      let fileObj = selectedImage.file;
      if (!fileObj) {
        const blob = await fetch(selectedImage.url).then(r => r.blob());
        fileObj = new File([blob], selectedImage.name || "image.jpg", { type: blob.type });
      }

      const formData = new FormData();
      // Send the file with a normalized name for best matching in mock mode
      let normName = selectedImage.name.replace(/[\s_]+/g, "-").replace(/[^a-zA-Z0-9\-\.]/g, "").toLowerCase();
      if (!normName.endsWith(".jpg") && !normName.endsWith(".jpeg") && !normName.endsWith(".png")) {
        normName += ".jpg";
      }
      formData.append("image", fileObj, normName);
      formData.append("mode", mode);

      // Translate mode: send language as prompt
      if (/translate/i.test(mode) && translateLang) {
        formData.append("prompt", translateLang.toLowerCase());
      }
      // Custom mode: send customPrompt
      if (/custom/i.test(mode) && customPrompt) {
        formData.append("prompt", customPrompt.toLowerCase());
        formData.append("customPrompt", customPrompt.toLowerCase());
      }
      // Hashtags, Emojis, Acrostic modes (flat keys in mockdata)
      if (/hashtags/i.test(mode)) {
        formData.append("prompt", "hashtags");
      }
      if (/emojis?/i.test(mode)) {
        formData.append("prompt", "emojify");
      }
      if (/acrostic/i.test(mode)) {
        formData.append("prompt", "acrostic");
      }

      const resp = await fetch(API_URL + UPLOAD_ROUTE, { method: "POST", body: formData });
      let data = {};
      try {
        data = await resp.json();
      } catch (e) {
        setError("Server sent invalid response.");
        setLoading(false);
        return;
      }
      if (resp.ok) {
        setResult(data.output || "");
        setError("");
        // Save to cache
        saveResult({
          imageUrl: selectedImage.url,
          mode,
          prompt: mode === "Custom" ? customPrompt : translateLang,
          customPrompt: mode === "Custom" ? customPrompt : "",
          result: data.output || ""
        });
      } else {
        setResult("");
        setError(data.error || "API error.");
      }
    } catch (e) {
      setResult("");
      setError(e.message || "API error.");
    }
    setLoading(false);
  };

  const handleCopy = () => {
    if (result) {
      navigator.clipboard.writeText(result);
      message.success("Copied!");
    }
  };

  const handleExport = () => {
    if (result) {
      const blob = new Blob([result], { type: "text/plain" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `snapscribe-${mode ? mode.toLowerCase().replace(/\s/g, "-") : "result"}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      message.success("Exported!");
    }
  };

  const handleSharePopover = (visible) => {
    setSharePopoverVisible(visible);
  };

  const handleSocialShare = (site) => {
    if (!result) return;
    const shareText = getShareText(mode, result, selectedImage);
    const imageUrl = selectedImage ? selectedImage.url : "";
    window.open(site.shareUrl(shareText, imageUrl), "_blank", "noopener,noreferrer");
    setSharePopoverVisible(false);
    setShowShare(false);
  };

  const handleShareCopy = () => {
    if (result && selectedImage) {
      const shareText = getShareText(mode, result, selectedImage) + "\n" + selectedImage.url;
      navigator.clipboard.writeText(shareText);
      message.success("Share content copied!");
      setSharePopoverVisible(false);
    }
  };

  const handleReset = () => {
    setResult("");
    setError("");
    setCustomPrompt("");
    setMode(formats[0] || "");
  };

  const handleSetCover = (url) => {
    setCoverImageUrl(url);
  };

  const openRename = (img) => {
    setRenameModal({ open: true, url: img.url, name: img.name });
  };

  const handleRenameOk = () => {
    setImages(imgs => imgs.map(img =>
      img.url === renameModal.url ? { ...img, name: renameModal.name } : img
    ));
    setRenameModal({ open: false, url: "", name: "" });
  };

  const openInfo = (img) => {
    setInfoModal({ open: true, image: img });
  };

  // ===== New: Cache clearing from Settings =====
  const handleClearCache = () => {
    clearCache();
    message.success("Result cache cleared!");
    setResult("");
  };

  // ===== New: Editing generated result =====
  const handleEditResult = () => {
    setEditText(result);
    setIsEditing(true);
  };

  const handleEditSave = () => {
    setResult(editText);
    setIsEditing(false);
    // Save edit to cache:
    editCachedResult({
      imageUrl: selectedImage.url,
      mode,
      prompt: mode === "Custom" ? customPrompt : translateLang,
      customPrompt: mode === "Custom" ? customPrompt : "",
      newResult: editText
    });
    message.success("Result updated!");
  };

  useEffect(() => {
    document.body.style.background = isDark
      ? "#040409"
      : "";
    document.body.style.color = isDark
      ? "#e0e6ff"
      : "";
  }, [isDark]);

  return (
    <div className="mj-app-root">
      <div className="row">
        <div className="col-md-5">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: 42, marginTop: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <SnapScribeLogo size={30} />
              <UserInfo user={user} />
            </div>
            <div style={{ display: "flex", gap: 2, alignItems: "center" }}>
              <Tooltip title="About the modes">
                <InfoCircleOutlined
                  style={{ fontSize: 20, color: "#34e6b0", cursor: "pointer", marginRight: 8 }}
                  onClick={() => setInfoModesOpen(true)}
                />
              </Tooltip>
              <Tooltip title="Settings">
                <button
                  className="mj-btn mj-glass"
                  style={{
                    minWidth: 0, width: 36, height: 36, padding: 0, borderRadius: "50%",
                    display: "flex", alignItems: "center", justifyContent: "center"
                  }}
                  onClick={() => setIsSettings(true)}
                >
                  <SettingOutlined style={{ fontSize: 19 }} />
                </button>
              </Tooltip>
              <Tooltip title="Log out">
                <button
                  className="mj-btn mj-glass"
                  style={{
                    minWidth: 0, width: 36, height: 36, padding: 0, borderRadius: "50%",
                    marginLeft: 4,
                    display: "flex", alignItems: "center", justifyContent: "center"
                  }}
                  onClick={onLogout}
                >
                  <LogoutOutlined style={{ fontSize: 19 }} />
                </button>
              </Tooltip>
            </div>
          </div>
          {/* Upload & Thumbnails */}
          <div style={{ width: "100%", display: "flex", alignItems: "center", marginBottom: 14, marginTop: 8, gap: 10 }}>
            <Upload accept="image/*" showUploadList={false} beforeUpload={beforeUpload}>
              <button className="mj-btn mj-glass mj-mini"
                style={{
                  height: 34,
                  fontSize: 14,
                  minWidth: 0,
                  width: 92,
                  padding: "0 14px",
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  gap: 7
                }}>
                <CloudUploadOutlined style={{ fontSize: 16 }} />
                Upload
              </button>
            </Upload>
            {/* Thumbnail strip */}
            <div
              className="mj-thumb-gallery"
              style={{
                display: "flex",
                flexDirection: "row",
                gap: 7,
                alignItems: "center",
                background: "rgba(80,100,255,0.03)",
                borderRadius: 8,
                padding: "5px 4px",
                minHeight: 38,
                minWidth: 0,
                maxWidth: 200,
                overflowX: "auto",
                overflowY: "hidden",
                width: "100%",
                scrollbarWidth: "thin"
              }}
            >
              {images.length === 0 ? (
                <Empty description="" image={Empty.PRESENTED_IMAGE_SIMPLE} style={{ margin: "auto" }} />
              ) : (
                images.map(img => (
                  <div
                    key={img.url}
                    className={`mj-app-thumb${selectedImage && selectedImage.url === img.url ? " selected" : ""}`}
                    onClick={() => setSelectedImage(img)}
                    tabIndex={0}
                    title={img.name}
                    style={{
                      width: 34, height: 34, borderRadius: 7, overflow: "hidden",
                      border: selectedImage && selectedImage.url === img.url ? "2px solid #3ae6b0" : "2px solid transparent",
                      boxShadow: selectedImage && selectedImage.url === img.url ? "0 3px 9px #3ae6b033" : "0 1px 4px #3356ff17",
                      position: "relative", cursor: "pointer", background: "#fff2", display: "flex", alignItems: "center", justifyContent: "center"
                    }}
                  >
                    <img
                      src={img.url}
                      alt={img.name}
                      className="mj-app-thumb-img"
                      style={{
                        width: 24, height: 24, borderRadius: 4, objectFit: "cover", pointerEvents: "none"
                      }}
                      draggable={false}
                    />
                    {/* Show tiny solid star if starred */}
                    {starred[img.url] && (
                      <span
                        style={{
                          position: "absolute", left: 1, top: 1, color: "#ffd700",
                          fontSize: 12, zIndex: 3, background: "#fff", borderRadius: "50%", padding: 1, boxShadow: "0 0 6px #ffd70088"
                        }}
                        title="Starred"
                      >
                        <StarFilled />
                      </span>
                    )}
                    {coverImageUrl === img.url && (
                      <PictureOutlined style={{
                        position: "absolute", bottom: 2, right: 2,
                        fontSize: 10, color: "#34e6b0",
                        background: "#fff", borderRadius: "50%", padding: 1, zIndex: 4
                      }} title="Cover" />
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
          {/* MODES - API-driven */}
          <div style={{ marginTop: 2, width: "100%" }}>
            <div className="mj-app-modes" style={{
              display: "grid",
              gridTemplateColumns: "repeat(3,1fr)",
              gap: 6,
              marginBottom: 10
            }}>
              {formats.length === 0 && (
                <div style={{ gridColumn: "1/-1", textAlign: "center", color: "#bbb" }}>Loading modes...</div>
              )}
              {formats.map(f => (
                <button
                  key={f}
                  className={`mj-btn mj-glass mj-mini${mode === f ? " selected" : ""}`}
                  style={{
                    width: "100%", minWidth: 0, minHeight: 29, maxHeight: 29,
                    padding: "0 3px", fontSize: 11, gap: 4,
                    fontWeight: 700,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    transition: "all 0.12s"
                  }}
                  //onClick={() => setMode(f)}
                  onClick={() => {
                    handleReset();
                    setMode(f);
                  }}
                >
                  <span style={{ fontSize: 12 }}>{MODE_ICONS[f] || <CloudUploadOutlined />}</span>
                  {f}
                </button>
              ))}
            </div>
            {mode === "Custom" && (
              <Input
                placeholder="Custom prompt…"
                value={customPrompt}
                onChange={e => setCustomPrompt(e.target.value)}
                className="mj-app-prompt"
                maxLength={120}
                size="small"
                style={{
                  margin: "3px 0",
                  borderRadius: 14,
                  background: "rgba(255,255,255,0.16)",
                  border: "1.2px solid #34d399",
                  color: "#14b8a6",
                  fontSize: 12,
                  height: 26
                }}
              />
            )}
            {mode === "Translate" && (
              <select
                value={translateLang}
                onChange={e => setTranslateLang(e.target.value)}
                style={{
                  width: "100%",
                  marginTop: 6,
                  marginBottom: 4,
                  borderRadius: 7,
                  border: "1.2px solid #34e6b0",
                  color: "#14b8a6",
                  background: "#f5fcff",
                  fontWeight: 600,
                  fontSize: 12,
                  padding: "3px 7px"
                }}
              >
                {TRANSLATE_LANGUAGES.map(lang => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
            )}
          </div>
          {/* Generate Button */}
          <button
            className="mj-btn mj-glass mj-generate-main"
            disabled={loading || !selectedImage || !mode || (mode === "Custom" && !customPrompt)}
            onClick={handleProcess}
          >
            <CloudUploadOutlined spin={loading} style={{ fontSize: 15 }} />
            {loading ? "Generating..." : "Generate"}
          </button>

        </div>
        <div className="col-md-7">
          <Card
            className="mj-app-result-panel"
            style={{
              width: "100%",
              maxWidth: 540,
              minHeight: 520,
              margin: "0 auto",
              borderRadius: "1.3rem",
              background: "none",
              boxShadow: "none"
            }}
            bodyStyle={{
              padding: 0,
              background: "none",
              borderRadius: "1.3rem"
            }}
          >
            {!selectedImage ? (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", minHeight: 280, justifyContent: "center" }}>
                <Empty description="Select or upload an image to see results" image={Empty.PRESENTED_IMAGE_SIMPLE} />
              </div>
            ) : (
              <>
                {/* PHOTO AREA */}
                <div className="mj-photo-area" style={{ paddingTop: 22, paddingBottom: 18 }}>
                  <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
                    <Tooltip title="Click to view full size">
                      <img
                        src={selectedImage.url}
                        alt={selectedImage.name}
                        className="mj-photo-image"
                        onClick={() => setPreviewUrl(selectedImage.url)}
                        style={{
                          width: 120,
                          height: 120,
                          borderRadius: "1.1rem",
                          boxShadow: "0 3px 18px #0003, 0 1.5px 7px #34e6b033",
                          background: "#111",
                          cursor: "zoom-in",
                          objectFit: "cover",
                          transition: "box-shadow 0.13s"
                        }}
                      />
                    </Tooltip>
                  </div>
                  {/* Toolbar */}
                  <div className="mj-toolbar-row">
                    <Tooltip title="Copy text">
                      <button className="mj-toolbar-btn copy" onClick={handleCopy}>
                        <CopyOutlined />
                      </button>
                    </Tooltip>
                    <Tooltip title="Export">
                      <button className="mj-toolbar-btn download" onClick={handleExport}>
                        <DownloadOutlined />
                      </button>
                    </Tooltip>
                    <Popover
                      content={
                        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                          {socialMedias.map(site => (
                            <Button
                              key={site.name}
                              icon={site.icon}
                              size="small"
                              style={{ color: site.color, fontWeight: 700, textAlign: "left" }}
                              onClick={() => handleSocialShare(site)}
                            >
                              Share on {site.name}
                            </Button>
                          ))}
                          <Button
                            icon={<CopyOutlined />}
                            size="small"
                            style={{ color: "#34e6b0", fontWeight: 700, textAlign: "left" }}
                            onClick={handleShareCopy}
                          >
                            Copy Text + Image Link
                          </Button>
                        </div>
                      }
                      title="Share"
                      trigger="click"
                      open={sharePopoverVisible}
                      onOpenChange={handleSharePopover}
                      placement="top"
                    >
                      <button className="mj-toolbar-btn share" onClick={() => setSharePopoverVisible(!sharePopoverVisible)}>
                        <ShareAltOutlined />
                      </button>
                    </Popover>
                    <Tooltip title={starred[selectedImage.url] ? "Unstar" : "Star"}>
                      <button className="mj-toolbar-btn star" onClick={() => handleStar(selectedImage.url)}>
                        {starred[selectedImage.url] ? <StarFilled /> : <StarOutlined />}
                      </button>
                    </Tooltip>
                    <Tooltip title="Set as cover image">
                      <button className="mj-toolbar-btn cover" onClick={() => handleSetCover(selectedImage.url)}>
                        <PictureOutlined />
                      </button>
                    </Tooltip>
                    <Tooltip title="Rename">
                      <button className="mj-toolbar-btn edit" onClick={() => openRename(selectedImage)}>
                        <EditOutlined />
                      </button>
                    </Tooltip>
                    <Tooltip title="Image info">
                      <button className="mj-toolbar-btn info" onClick={() => openInfo(selectedImage)}>
                        <InfoCircleOutlined />
                      </button>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <button className="mj-toolbar-btn delete" onClick={() => handleDelete(selectedImage.url)}>
                        <DeleteOutlined />
                      </button>
                    </Tooltip>
                    <Tooltip title="Clear">
                      <button className="mj-toolbar-btn clear" onClick={handleReset}>
                        <span style={{ fontWeight: 'bold', fontSize: 17 }}>×</span>
                      </button>
                    </Tooltip>
                    <Tooltip title="Edit result">
                      <button className="mj-toolbar-btn edit" onClick={handleEditResult} disabled={!result || loading}>
                        <EditOutlined />
                      </button>
                    </Tooltip>
                  </div>
                </div>
                {/* OUTPUT AREA */}
                <div
                  className="mj-output-area"
                  style={{
                    margin: "30px auto 0 auto",
                    minHeight: 120,
                    maxHeight: 280,
                    overflowY: "auto",
                    background: "rgba(38,48,78,0.19)",
                    borderRadius: "1.15rem",
                    boxShadow: "0 3px 17px #3356ff0a",
                    padding: "28px 18px 22px 18px",
                    color: "#e3f9ff",
                    fontSize: "1.18rem",
                    lineHeight: 1.66,
                    fontWeight: 500,
                    textAlign: "center",
                    position: "relative",
                    zIndex: 2,
                    scrollbarWidth: "thin"
                  }}
                >
                  <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 8, letterSpacing: "0.01em", color: "#34e6b0" }}>
                    {mode}
                  </div>
                  {loading ? <Spin style={{ margin: "30px 0" }} /> : null}
                  {error ? (
                    <Typography.Text type="danger">{error}</Typography.Text>
                  ) : (
                    <Typography.Paragraph style={{
                      whiteSpace: "pre-line",
                      fontSize: 17,
                      textAlign: "center",
                      margin: 0,
                      lineHeight: 1.65
                    }}>
                      {result}
                    </Typography.Paragraph>
                  )}
                </div>
              </>
            )}
          </Card>
          
        </div>       
      </div>
      {/* LEFT PANEL */}
      <div className="mj-app-left" style={{ display: "none", paddingRight: 0, paddingLeft: 24, minWidth: 0, width: 355 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: 42, marginTop: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <SnapScribeLogo size={30} />
            <UserInfo user={user} />
          </div>
          <div style={{ display: "flex", gap: 2, alignItems: "center" }}>
            <Tooltip title="About the modes">
              <InfoCircleOutlined
                style={{ fontSize: 20, color: "#34e6b0", cursor: "pointer", marginRight: 8 }}
                onClick={() => setInfoModesOpen(true)}
              />
            </Tooltip>
            <Tooltip title="Settings">
              <button
                className="mj-btn mj-glass"
                style={{
                  minWidth: 0, width: 36, height: 36, padding: 0, borderRadius: "50%",
                  display: "flex", alignItems: "center", justifyContent: "center"
                }}
                onClick={() => setIsSettings(true)}
              >
                <SettingOutlined style={{ fontSize: 19 }} />
              </button>
            </Tooltip>
            <Tooltip title="Log out">
              <button
                className="mj-btn mj-glass"
                style={{
                  minWidth: 0, width: 36, height: 36, padding: 0, borderRadius: "50%",
                  marginLeft: 4,
                  display: "flex", alignItems: "center", justifyContent: "center"
                }}
                onClick={onLogout}
              >
                <LogoutOutlined style={{ fontSize: 19 }} />
              </button>
            </Tooltip>
          </div>
        </div>
        {/* Upload & Thumbnails */}
        <div style={{ width: "100%", display: "flex", alignItems: "center", marginBottom: 14, marginTop: 8, gap: 10 }}>
          <Upload accept="image/*" showUploadList={false} beforeUpload={beforeUpload}>
            <button className="mj-btn mj-glass mj-mini"
              style={{
                height: 34,
                fontSize: 14,
                minWidth: 0,
                width: 92,
                padding: "0 14px",
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                gap: 7
              }}>
              <CloudUploadOutlined style={{ fontSize: 16 }} />
              Upload
            </button>
          </Upload>
          {/* Thumbnail strip */}
          <div
            className="mj-thumb-gallery"
            style={{
              display: "flex",
              flexDirection: "row",
              gap: 7,
              alignItems: "center",
              background: "rgba(80,100,255,0.03)",
              borderRadius: 8,
              padding: "5px 4px",
              minHeight: 38,
              minWidth: 0,
              maxWidth: 200,
              overflowX: "auto",
              overflowY: "hidden",
              width: "100%",
              scrollbarWidth: "thin"
            }}
          >
            {images.length === 0 ? (
              <Empty description="" image={Empty.PRESENTED_IMAGE_SIMPLE} style={{ margin: "auto" }} />
            ) : (
              images.map(img => (
                <div
                  key={img.url}
                  className={`mj-app-thumb${selectedImage && selectedImage.url === img.url ? " selected" : ""}`}
                  onClick={() => setSelectedImage(img)}
                  tabIndex={0}
                  title={img.name}
                  style={{
                    width: 34, height: 34, borderRadius: 7, overflow: "hidden",
                    border: selectedImage && selectedImage.url === img.url ? "2px solid #3ae6b0" : "2px solid transparent",
                    boxShadow: selectedImage && selectedImage.url === img.url ? "0 3px 9px #3ae6b033" : "0 1px 4px #3356ff17",
                    position: "relative", cursor: "pointer", background: "#fff2", display: "flex", alignItems: "center", justifyContent: "center"
                  }}
                >
                  <img
                    src={img.url}
                    alt={img.name}
                    className="mj-app-thumb-img"
                    style={{
                      width: 24, height: 24, borderRadius: 4, objectFit: "cover", pointerEvents: "none"
                    }}
                    draggable={false}
                  />
                  {/* Show tiny solid star if starred */}
                  {starred[img.url] && (
                    <span
                      style={{
                        position: "absolute", left: 1, top: 1, color: "#ffd700",
                        fontSize: 12, zIndex: 3, background: "#fff", borderRadius: "50%", padding: 1, boxShadow: "0 0 6px #ffd70088"
                      }}
                      title="Starred"
                    >
                      <StarFilled />
                    </span>
                  )}
                  {coverImageUrl === img.url && (
                    <PictureOutlined style={{
                      position: "absolute", bottom: 2, right: 2,
                      fontSize: 10, color: "#34e6b0",
                      background: "#fff", borderRadius: "50%", padding: 1, zIndex: 4
                    }} title="Cover" />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
        {/* MODES - API-driven */}
        <div style={{ marginTop: 2, width: "100%" }}>
          <div className="mj-app-modes" style={{
            display: "grid",
            gridTemplateColumns: "repeat(3,1fr)",
            gap: 6,
            marginBottom: 10
          }}>
            {formats.length === 0 && (
              <div style={{ gridColumn: "1/-1", textAlign: "center", color: "#bbb" }}>Loading modes...</div>
            )}
            {formats.map(f => (
              <button
                key={f}
                className={`mj-btn mj-glass mj-mini${mode === f ? " selected" : ""}`}
                style={{
                  width: "100%", minWidth: 0, minHeight: 29, maxHeight: 29,
                  padding: "0 3px", fontSize: 11, gap: 4,
                  fontWeight: 700,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all 0.12s"
                }}
                //onClick={() => setMode(f)}
                onClick={() => {
                  handleReset();
                  setMode(f);
                }}
              >
                <span style={{ fontSize: 12 }}>{MODE_ICONS[f] || <CloudUploadOutlined />}</span>
                {f}
              </button>
            ))}
          </div>
          {mode === "Custom" && (
            <Input
              placeholder="Custom prompt…"
              value={customPrompt}
              onChange={e => setCustomPrompt(e.target.value)}
              className="mj-app-prompt"
              maxLength={120}
              size="small"
              style={{
                margin: "3px 0",
                borderRadius: 14,
                background: "rgba(255,255,255,0.16)",
                border: "1.2px solid #34d399",
                color: "#14b8a6",
                fontSize: 12,
                height: 26
              }}
            />
          )}
          {mode === "Translate" && (
            <select
              value={translateLang}
              onChange={e => setTranslateLang(e.target.value)}
              style={{
                width: "100%",
                marginTop: 6,
                marginBottom: 4,
                borderRadius: 7,
                border: "1.2px solid #34e6b0",
                color: "#14b8a6",
                background: "#f5fcff",
                fontWeight: 600,
                fontSize: 12,
                padding: "3px 7px"
              }}
            >
              {TRANSLATE_LANGUAGES.map(lang => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
          )}
        </div>
        {/* Generate Button */}
        <button
          className="mj-btn mj-glass mj-generate-main"
          disabled={loading || !selectedImage || !mode || (mode === "Custom" && !customPrompt)}
          onClick={handleProcess}
        >
          <CloudUploadOutlined spin={loading} style={{ fontSize: 15 }} />
          {loading ? "Generating..." : "Generate"}
        </button>
      </div>
      {/* RIGHT PANEL */}
      <div style={{ display: "none" }} className="mj-app-right">
        <Card
          className="mj-app-result-panel"
          style={{
            width: "100%",
            maxWidth: 540,
            minHeight: 520,
            margin: "0 auto",
            borderRadius: "1.3rem",
            background: "none",
            boxShadow: "none"
          }}
          bodyStyle={{
            padding: 0,
            background: "none",
            borderRadius: "1.3rem"
          }}
        >
          {!selectedImage ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", minHeight: 280, justifyContent: "center" }}>
              <Empty description="Select or upload an image to see results" image={Empty.PRESENTED_IMAGE_SIMPLE} />
            </div>
          ) : (
            <>
              {/* PHOTO AREA */}
              <div className="mj-photo-area" style={{ paddingTop: 22, paddingBottom: 18 }}>
                <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
                  <Tooltip title="Click to view full size">
                    <img
                      src={selectedImage.url}
                      alt={selectedImage.name}
                      className="mj-photo-image"
                      onClick={() => setPreviewUrl(selectedImage.url)}
                      style={{
                        width: 120,
                        height: 120,
                        borderRadius: "1.1rem",
                        boxShadow: "0 3px 18px #0003, 0 1.5px 7px #34e6b033",
                        background: "#111",
                        cursor: "zoom-in",
                        objectFit: "cover",
                        transition: "box-shadow 0.13s"
                      }}
                    />
                  </Tooltip>
                </div>
                {/* Toolbar */}
                <div className="mj-toolbar-row">
                  <Tooltip title="Copy text">
                    <button className="mj-toolbar-btn copy" onClick={handleCopy}>
                      <CopyOutlined />
                    </button>
                  </Tooltip>
                  <Tooltip title="Export">
                    <button className="mj-toolbar-btn download" onClick={handleExport}>
                      <DownloadOutlined />
                    </button>
                  </Tooltip>
                  <Popover
                    content={
                      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                        {socialMedias.map(site => (
                          <Button
                            key={site.name}
                            icon={site.icon}
                            size="small"
                            style={{ color: site.color, fontWeight: 700, textAlign: "left" }}
                            onClick={() => handleSocialShare(site)}
                          >
                            Share on {site.name}
                          </Button>
                        ))}
                        <Button
                          icon={<CopyOutlined />}
                          size="small"
                          style={{ color: "#34e6b0", fontWeight: 700, textAlign: "left" }}
                          onClick={handleShareCopy}
                        >
                          Copy Text + Image Link
                        </Button>
                      </div>
                    }
                    title="Share"
                    trigger="click"
                    open={sharePopoverVisible}
                    onOpenChange={handleSharePopover}
                    placement="top"
                  >
                    <button className="mj-toolbar-btn share" onClick={() => setSharePopoverVisible(!sharePopoverVisible)}>
                      <ShareAltOutlined />
                    </button>
                  </Popover>
                  <Tooltip title={starred[selectedImage.url] ? "Unstar" : "Star"}>
                    <button className="mj-toolbar-btn star" onClick={() => handleStar(selectedImage.url)}>
                      {starred[selectedImage.url] ? <StarFilled /> : <StarOutlined />}
                    </button>
                  </Tooltip>
                  <Tooltip title="Set as cover image">
                    <button className="mj-toolbar-btn cover" onClick={() => handleSetCover(selectedImage.url)}>
                      <PictureOutlined />
                    </button>
                  </Tooltip>
                  <Tooltip title="Rename">
                    <button className="mj-toolbar-btn edit" onClick={() => openRename(selectedImage)}>
                      <EditOutlined />
                    </button>
                  </Tooltip>
                  <Tooltip title="Image info">
                    <button className="mj-toolbar-btn info" onClick={() => openInfo(selectedImage)}>
                      <InfoCircleOutlined />
                    </button>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <button className="mj-toolbar-btn delete" onClick={() => handleDelete(selectedImage.url)}>
                      <DeleteOutlined />
                    </button>
                  </Tooltip>
                  <Tooltip title="Clear">
                    <button className="mj-toolbar-btn clear" onClick={handleReset}>
                      <span style={{ fontWeight: 'bold', fontSize: 17 }}>×</span>
                    </button>
                  </Tooltip>
                  <Tooltip title="Edit result">
                    <button className="mj-toolbar-btn edit" onClick={handleEditResult} disabled={!result || loading}>
                      <EditOutlined />
                    </button>
                  </Tooltip>
                </div>
              </div>
              {/* OUTPUT AREA */}
              <div
                className="mj-output-area"
                style={{
                  margin: "30px auto 0 auto",
                  minHeight: 120,
                  maxHeight: 280,
                  overflowY: "auto",
                  background: "rgba(38,48,78,0.19)",
                  borderRadius: "1.15rem",
                  boxShadow: "0 3px 17px #3356ff0a",
                  padding: "28px 18px 22px 18px",
                  color: "#e3f9ff",
                  fontSize: "1.18rem",
                  lineHeight: 1.66,
                  fontWeight: 500,
                  textAlign: "center",
                  position: "relative",
                  zIndex: 2,
                  scrollbarWidth: "thin"
                }}
              >
                <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 8, letterSpacing: "0.01em", color: "#34e6b0" }}>
                  {mode}
                </div>
                {loading ? <Spin style={{ margin: "30px 0" }} /> : null}
                {error ? (
                  <Typography.Text type="danger">{error}</Typography.Text>
                ) : (
                  <Typography.Paragraph style={{
                    whiteSpace: "pre-line",
                    fontSize: 17,
                    textAlign: "center",
                    margin: 0,
                    lineHeight: 1.65
                  }}>
                    {result}
                  </Typography.Paragraph>
                )}
              </div>
            </>
          )}
        </Card>
      </div>
      {/* Modals */}
      <Modal
        open={!!previewUrl}
        onCancel={() => setPreviewUrl(null)}
        footer={null}
        centered
        width={800}
        className="mj-gallery-modal"
        bodyStyle={{ background: "rgba(0,0,0,0.92)", padding: 0, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center" }}
      >
        <img src={previewUrl} alt="full" style={{ width: "100%", maxHeight: "78vh", borderRadius: 18, objectFit: "contain" }} />
      </Modal>
      <SettingsModal
        open={isSettings}
        onClose={() => setIsSettings(false)}
        onThemeChange={() => setIsDark(d => !d)}
        onClearImages={handleClearImages}
        onAbout={() => { setIsAbout(true); setIsSettings(false); }}
        isDark={isDark}
        onClearCache={handleClearCache}
      />
      <AboutModal
        open={isAbout}
        onClose={() => setIsAbout(false)}
      />
      <InfoModesModal open={infoModesOpen} onClose={() => setInfoModesOpen(false)} formats={formats} />
      <Modal
        open={renameModal.open}
        onCancel={() => setRenameModal({ open: false, url: "", name: "" })}
        onOk={handleRenameOk}
        title="Rename Image"
        okText="Rename"
        cancelText="Cancel"
        centered
      >
        <Input
          value={renameModal.name}
          onChange={e => setRenameModal({ ...renameModal, name: e.target.value })}
          maxLength={50}
        />
      </Modal>
      <Modal
        open={infoModal.open}
        onCancel={() => setInfoModal({ open: false, image: null })}
        footer={null}
        title="Image Details"
        centered
      >
        {infoModal.image && (
          <div style={{ fontSize: 15, color: "#222" }}>
            <b>Name:</b> {infoModal.image.name}<br />
            <b>Size:</b> {infoModal.image.file?.size ? (infoModal.image.file.size / 1024).toFixed(1) + " KB" : "Unknown"}<br />
            <b>URL:</b> <span style={{ wordBreak: "break-all" }}>{infoModal.image.url}</span>
          </div>
        )}
      </Modal>
      {/* Modal for editing result */}
      <Modal
        open={isEditing}
        onCancel={() => setIsEditing(false)}
        onOk={handleEditSave}
        title="Edit Generated Result"
        okText="Save"
        cancelText="Cancel"
        centered
      >
        <Input.TextArea
          value={editText}
          onChange={e => setEditText(e.target.value)}
          autoSize={{ minRows: 6 }}
          maxLength={5000}
        />
      </Modal>
    </div>
  );
}
