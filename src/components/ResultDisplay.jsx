import React, { useState } from "react";
import { Card, Button, Tooltip, message, Typography } from "antd";
import { CopyOutlined, ReloadOutlined } from "@ant-design/icons";

const { Paragraph } = Typography;

export default function ResultDisplay({ result, loading, onRetry }) {
  const [copied, setCopied] = useState(false);

  if (loading)
    return (
      <div
        style={{
          minHeight: 60,
          display: "flex",
          justifyContent: "center",
          alignItems: "center"
        }}
        aria-busy="true"
      >
        <span className="ai-magic-loader">✨ Generating...</span>
      </div>
    );
  if (!result) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      message.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 1200);
    } catch {
      setCopied(false);
      message.error("Copy failed.");
    }
  };

  return (
    <Card
      bordered
      style={{
        background: "rgba(240,248,255,0.95)",
        borderRadius: 16,
        boxShadow: "0 2px 22px #00bfff33"
      }}
      bodyStyle={{ padding: 18 }}
      className="ss-result-bubble"
    >
      <div style={{ fontWeight: 600, fontSize: 17, marginBottom: 4 }}>
        <span role="img" aria-label="AI">🤖</span> Result
      </div>
      <Paragraph
        copyable={false}
        style={{
          marginTop: 8,
          fontSize: 16,
          whiteSpace: "pre-wrap",
          wordBreak: "break-word"
        }}
      >
        {result}
      </Paragraph>
      <div style={{ display: "flex", gap: 14, marginTop: 12 }}>
        <Tooltip title={copied ? "Copied!" : "Copy result to clipboard"}>
          <Button
            icon={<CopyOutlined />}
            onClick={handleCopy}
            disabled={copied}
          >
            {copied ? "Copied!" : "Copy"}
          </Button>
        </Tooltip>
        <Tooltip title="Regenerate output">
          <Button
            icon={<ReloadOutlined />}
            onClick={onRetry}
            type="default"
          >
            Regenerate
          </Button>
        </Tooltip>
      </div>
    </Card>
  );
}