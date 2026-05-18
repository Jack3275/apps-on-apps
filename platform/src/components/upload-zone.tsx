"use client";

import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
  file: File | null;
}

export function UploadZone({ onFileSelect, file }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragOut = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const files = e.dataTransfer.files;
      if (files.length > 0 && files[0].name.endsWith(".zip")) {
        onFileSelect(files[0]);
      }
    },
    [onFileSelect]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        onFileSelect(files[0]);
      }
    },
    [onFileSelect]
  );

  return (
    <div
      className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
        isDragging
          ? "border-primary bg-primary/5"
          : file
          ? "border-green-500 bg-green-500/5"
          : "border-muted-foreground/25 hover:border-muted-foreground/50"
      }`}
      onDragEnter={handleDragIn}
      onDragLeave={handleDragOut}
      onDragOver={handleDrag}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".zip"
        onChange={handleChange}
        className="hidden"
      />

      {file ? (
        <div className="space-y-2">
          <div className="text-3xl">📦</div>
          <p className="font-medium">{file.name}</p>
          <p className="text-muted-foreground text-sm">
            {(file.size / 1024 / 1024).toFixed(2)} MB
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => inputRef.current?.click()}
          >
            Choose different file
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="text-3xl">📁</div>
          <p className="font-medium">
            {isDragging ? "Drop your zip file here" : "Drag & drop a .zip file here"}
          </p>
          <p className="text-muted-foreground text-sm">or</p>
          <Button variant="outline" onClick={() => inputRef.current?.click()}>
            Browse files
          </Button>
          <p className="text-muted-foreground text-xs mt-2">
            Must contain an index.html file. Max 50MB.
          </p>
        </div>
      )}
    </div>
  );
}
