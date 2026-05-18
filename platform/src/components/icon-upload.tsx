"use client";

import { useState, useRef } from "react";
import { Label } from "@/components/ui/label";

interface IconUploadProps {
  currentIcon?: string;
  currentIconUrl?: string;
  slug?: string;
  onIconFileSelect: (file: File | null) => void;
  onEmojiChange: (emoji: string) => void;
  iconFile: File | null;
  emoji: string;
}

export function IconUpload({
  currentIconUrl,
  slug,
  onIconFileSelect,
  onEmojiChange,
  iconFile,
  emoji,
}: IconUploadProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [mode, setMode] = useState<"image" | "emoji">(
    currentIconUrl ? "image" : "emoji"
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const existingImageUrl =
    currentIconUrl && slug ? `/api/apps/${slug}/icon?t=${Date.now()}` : null;

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] || null;
    if (file) {
      onIconFileSelect(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setMode("image");
    }
  }

  function handleRemoveImage() {
    onIconFileSelect(null);
    setPreviewUrl(null);
    setMode("emoji");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  const displayImage = previewUrl || existingImageUrl;

  return (
    <div className="space-y-2">
      <Label>App Icon</Label>
      <div className="flex items-center gap-4">
        {/* Preview */}
        <div
          className="w-16 h-16 rounded-2xl border-2 border-dashed border-border flex items-center justify-center overflow-hidden bg-muted/30 shrink-0 cursor-pointer hover:border-primary/50 transition-colors"
          onClick={() => fileInputRef.current?.click()}
        >
          {mode === "image" && displayImage ? (
            <img
              src={displayImage}
              alt="App icon"
              className="w-full h-full object-cover rounded-xl"
            />
          ) : (
            <span className="text-3xl">{emoji || "📱"}</span>
          )}
        </div>

        <div className="flex-1 space-y-2">
          {/* Upload button */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/gif,image/svg+xml,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="text-sm font-medium text-primary hover:underline"
            >
              Upload image
            </button>
            {mode === "image" && displayImage && (
              <>
                <span className="text-muted-foreground text-xs">|</span>
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="text-sm text-muted-foreground hover:text-destructive"
                >
                  Remove
                </button>
              </>
            )}
          </div>

          {/* Emoji fallback */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">or use emoji:</span>
            <input
              type="text"
              value={emoji}
              onChange={(e) => {
                onEmojiChange(e.target.value);
                if (e.target.value && !iconFile && !existingImageUrl) {
                  setMode("emoji");
                }
              }}
              placeholder="📱"
              className="w-14 h-8 text-center text-lg border rounded-lg bg-background focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>
          <p className="text-xs text-muted-foreground">PNG, JPG, SVG, or WebP. Max 2MB.</p>
        </div>
      </div>
    </div>
  );
}
