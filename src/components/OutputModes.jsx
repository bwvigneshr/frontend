import React from "react";
import { Select, Input, Tooltip } from "antd";
import { RobotOutlined, EditOutlined, InfoCircleOutlined } from "@ant-design/icons";

const MODES = [
  { value: "poetry", label: "Poetry", desc: "Generate a poem or haiku" },
  { value: "caption", label: "Caption", desc: "Witty or descriptive caption" },
  { value: "meme", label: "Meme", desc: "Funny meme text" },
  { value: "summary", label: "Summary", desc: "Detailed description" },
  { value: "custom", label: "Custom Prompt", desc: "Enter your own prompt" }
];

export default function OutputModes({
  mode,
  setMode,
  loading,
  customPrompt,
  setCustomPrompt
}) {
  return (
    <div className="ss-output-modes" style={{ marginBottom: 14 }}>
      <label
        htmlFor="output-mode-select"
        style={{
          fontWeight: 600,
          marginBottom: 4,
          display: "block",
          fontSize: 16
        }}
      >
        <RobotOutlined style={{ color: "#00bfff", marginRight: 6 }} />
        Choose output mode:{" "}
        <Tooltip title="AI will generate creative content based on your choice!">
          <InfoCircleOutlined style={{ color: "#bbb", marginLeft: 3 }} />
        </Tooltip>
      </label>
      <Select
        id="output-mode-select"
        value={mode}
        onChange={value => {
          setMode(value);
          if (value !== "custom") setCustomPrompt("");
        }}
        options={MODES}
        disabled={loading}
        style={{ width: "100%", fontSize: 17, marginTop: 4 }}
        placeholder="Select output type"
        size="large"
      />
      {mode === "custom" && (
        <div style={{ marginTop: 14 }}>
          <label style={{ fontWeight: 500, fontSize: 15 }}>
            <EditOutlined style={{ marginRight: 6, color: "#00bfff" }} />
            Enter your custom prompt:
          </label>
          <Input
            value={customPrompt}
            onChange={e => setCustomPrompt(e.target.value)}
            placeholder="e.g. Write a haiku about this picture"
            disabled={loading}
            size="large"
            style={{
              marginTop: 7,
              borderRadius: 10,
              border: "1.4px solid #b6b6c5",
              background: "#f7fafc"
            }}
          />
        </div>
      )}
    </div>
  );
}