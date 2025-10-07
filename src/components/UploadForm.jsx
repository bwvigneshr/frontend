import React, { useRef } from "react";
import { Upload, Button, message, Avatar, Tooltip } from "antd";
import { LoadingOutlined, PlusOutlined, DeleteOutlined, PictureOutlined } from "@ant-design/icons";

// Accept image types and max size
const ACCEPTED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/bmp"
];
const MAX_SIZE_MB = 5;

export default function UploadForm({ image, setImage, loading, disabled }) {
  const inputRef = useRef();

  function beforeUpload(file) {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      message.error("Unsupported file type.");
      return Upload.LIST_IGNORE;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      message.error("File is too large (max 5MB).");
      return Upload.LIST_IGNORE;
    }
    setImage(file);
    return false; // prevent auto-upload
  }

  function handleRemove() {
    setImage(null);
  }

  return (
    <div style={{ marginBottom: 24 }}>
      <Upload.Dragger
        name="image"
        multiple={false}
        beforeUpload={beforeUpload}
        showUploadList={false}
        accept={ACCEPTED_TYPES.join(",")}
        disabled={disabled || loading}
        style={{
          borderRadius: 12,
          background: image ? "#e6f7ff44" : "#fafaff",
          border: image ? "2px solid #00bfff" : "2px dashed #00bfff",
          minHeight: 150
        }}
      >
        {image ? (
          <div style={{ textAlign: "center" }}>
            <Avatar
              shape="square"
              src={URL.createObjectURL(image)}
              size={120}
              style={{
                marginBottom: 10,
                boxShadow: "0 2px 12px #00bfff22",
                border: "2px solid #00bfff"
              }}
              alt="Preview"
            />
            <div style={{ fontWeight: 500 }}>{image.name}</div>
            <div style={{ fontSize: 12, color: "#555" }}>
              {Math.round(image.size / 1024)} KB
            </div>
            <Button
              type="link"
              icon={<DeleteOutlined />}
              onClick={handleRemove}
              style={{ color: "#e43c3c", marginTop: 8 }}
              disabled={disabled || loading}
              tabIndex={0}
            >
              Remove
            </Button>
          </div>
        ) : (
          <div style={{ color: "#0085b6", fontWeight: 500, padding: 12 }}>
            <PictureOutlined style={{ fontSize: 28 }} /> <br />
            Drag & drop or <u>click</u> to select an image
          </div>
        )}
      </Upload.Dragger>
    </div>
  );
}