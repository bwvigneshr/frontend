import React, { useState } from "react";
import { Typography, Upload, Button, Modal, Tooltip, Input, Radio } from "antd";
import {
  CloudUploadOutlined,
  LogoutOutlined,
  EyeOutlined,
  DeleteOutlined,
  CopyOutlined,
  DownloadOutlined,
  ShareAltOutlined,
  LoadingOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;

const outputModes = [
  { label: "Description", value: "Description" },
  { label: "Caption", value: "Caption" },
  { label: "Poetry", value: "Poetry" },
  { label: "Short Story", value: "Short Story" },
  { label: "Meme", value: "Meme" },
  { label: "Custom", value: "Custom" },
];

// Some dummy images for "Explore" mode
const DUMMY_IMAGES = [
  { url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=300&q=80", name: "River" },
  { url: "https://images.unsplash.com/photo-1465101046530-73398c7f28ca?w=300&q=80", name: "Mountains" },
  { url: "https://images.unsplash.com/photo-1519125323398-675f0ddb6308?w=300&q=80", name: "Night Sky" },
  { url: "https://images.unsplash.com/photo-1519985176271-adb1088fa94c?w=300&q=80", name: "Forest" },
  { url: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=300&q=80", name: "Sunset" }
];

export default function Gallery({ user, onLogout }) {
  const [images, setImages] = useState([...DUMMY_IMAGES]);
  const [viewUrl, setViewUrl] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);

  // For result panel
  const [mode, setMode] = useState("Description");
  const [customPrompt, setCustomPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  const beforeUpload = file => {
    const url = URL.createObjectURL(file);
    setImages(imgs => [{ url, name: file.name, file }, ...imgs]);
    return false;
  };

  const handleDelete = url => {
    setImages(imgs => imgs.filter(img => img.url !== url));
    if (selectedImage && selectedImage.url === url) setSelectedImage(null);
  };

  const handleProcess = async () => {
    setLoading(true);
    setResult("");
    setError("");
    setTimeout(() => {
      setResult("This is a demo response for the selected image and mode: " + mode + (mode === "Custom" ? ` (${customPrompt})` : ""));
      setLoading(false);
    }, 1000);
    // Uncomment and adjust for real backend:
    // try {
    //   const form = new FormData();
    //   form.append("image", selectedImage.file);
    //   form.append("mode", mode);
    //   if (mode === "Custom" && customPrompt) form.append("prompt", customPrompt);
    //   const resp = await fetch("http://localhost:9070/snapscribe/upload", { method: "POST", body: form });
    //   if (!resp.ok) throw new Error("Failed to generate output.");
    //   const data = await resp.json();
    //   setResult(data.output || data.text || "No result returned.");
    // } catch (err) {
    //   setError(err.message || "An error occurred.");
    // }
    // setLoading(false);
  };

  const handleCopy = () => {
    if (result) {
      navigator.clipboard.writeText(result);
    }
  };

  const handleExport = () => {
    if (result) {
      const blob = new Blob([result], { type: "text/plain" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "snapscribe-result.txt";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    }
  };

  const handleShare = async () => {
    if (navigator.share && result) {
      try {
        await navigator.share({ title: "SnapScribe Result", text: result });
      } catch {}
    } else {
      handleCopy();
    }
  };

  const handleReset = () => {
    setResult("");
    setError("");
    setCustomPrompt("");
    setMode("Description");
  };

  return (
    <div className="ss-gallery-panel">
      <div className="ss-gallery-header">
        <Title level={3} style={{ color: "#fff", margin: 0, fontWeight: 800 }}>SnapScribe</Title>
        <Button icon={<LogoutOutlined />} onClick={onLogout} ghost>
          Logout
        </Button>
      </div>
      <div className="ss-gallery-toolbar">
        <Upload
          accept="image/*"
          showUploadList={false}
          beforeUpload={beforeUpload}
          className="ss-gallery-upload"
        >
          <Button icon={<CloudUploadOutlined />} size="large" className="ss-gallery-upload-btn">
            Upload Image
          </Button>
        </Upload>
      </div>
      <div className="ss-gallery-grid">
        {images.length === 0 && (
          <div className="ss-gallery-empty">No images yet. Upload something!</div>
        )}
        {images.map(img => (
          <div
            className={`ss-gallery-thumb${selectedImage && selectedImage.url === img.url ? " selected" : ""}`}
            key={img.url}
            onClick={() => setSelectedImage(img)}
          >
            <img
              src={img.url}
              alt={img.name}
              className="ss-gallery-img"
            />
            <div className="ss-gallery-thumb-actions">
              <Button icon={<EyeOutlined />} size="small" onClick={e => { e.stopPropagation(); setViewUrl(img.url); }} />
              <Button icon={<DeleteOutlined />} size="small" danger onClick={e => { e.stopPropagation(); handleDelete(img.url); }} />
            </div>
          </div>
        ))}
      </div>
      <Modal
        open={!!viewUrl}
        onCancel={() => setViewUrl(null)}
        footer={null}
        centered
        width={480}
        className="ss-gallery-modal"
      >
        <img src={viewUrl} alt="full" style={{ width: "100%", borderRadius: 12 }} />
      </Modal>

      {selectedImage && (
        <div className="ss-gallery-process-area">
          <div className="ss-gallery-process-header">
            <img src={selectedImage.url} alt="selected" className="ss-gallery-process-thumb" />
            <div className="ss-gallery-process-mode">
              <Radio.Group
                options={outputModes}
                onChange={e => setMode(e.target.value)}
                value={mode}
                optionType="button"
                buttonStyle="solid"
                size="middle"
              />
              {mode === "Custom" && (
                <Input
                  placeholder="Custom prompt..."
                  value={customPrompt}
                  onChange={e => setCustomPrompt(e.target.value)}
                  style={{ marginTop: 6, width: 180 }}
                  size="small"
                />
              )}
            </div>
            <Button
              type="primary"
              size="middle"
              loading={loading}
              disabled={loading || (mode === "Custom" && !customPrompt)}
              onClick={handleProcess}
              icon={loading ? <LoadingOutlined /> : null}
              style={{ marginLeft: 10, fontWeight: 700 }}
            >
              {loading ? "Processing..." : "Generate"}
            </Button>
            <Button type="link" onClick={handleReset} style={{ marginLeft: 8 }}>
              Clear
            </Button>
          </div>
          <div className="ss-gallery-result-area">
            {(result || error) && (
              <div className="ss-gallery-result-panel">
                <div className="ss-gallery-result-toolbar">
                  <Tooltip title="Copy"><Button icon={<CopyOutlined />} onClick={handleCopy} /></Tooltip>
                  <Tooltip title="Export as text"><Button icon={<DownloadOutlined />} onClick={handleExport} /></Tooltip>
                  <Tooltip title="Share">
                    {navigator.share ? <Button icon={<ShareAltOutlined />} onClick={handleShare} /> : null}
                  </Tooltip>
                </div>
                <div className="ss-gallery-result-text">
                  {error ? (
                    <Text type="danger">{error}</Text>
                  ) : (
                    <Text style={{ whiteSpace: "pre-line", fontSize: 17 }}>{result}</Text>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}