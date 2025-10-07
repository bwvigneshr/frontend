export async function getModes() {
  const res = await fetch("/snapscribe/formats");
  if (!res.ok) return [];
  return await res.json();
}

export async function uploadImage(file, mode, customPrompt) {
  const data = new FormData();
  data.append("image", file);
  data.append("mode", mode);
  if (mode === "Custom Prompt") {
    data.append("customPrompt", customPrompt);
  }
  const res = await fetch("/snapscribe/upload", {
    method: "POST",
    body: data
  });
  return await res.json();
}