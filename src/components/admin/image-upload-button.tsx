"use client";

import { useRef, useState } from "react";
import { Upload, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface ImageUploadButtonProps {
  onUrl: (url: string) => void;
  className?: string;
}

export function ImageUploadButton({ onUrl, className = "" }: ImageUploadButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(file: File) {
    setUploading(true);
    try {
      // Step 1: get presigned URL
      const res = await fetch("/api/upload/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename:    file.name,
          contentType: file.type,
          sizeBytes:   file.size,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Xato");
        return;
      }

      // Step 2: upload directly to S3
      const uploadRes = await fetch(data.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!uploadRes.ok) {
        toast.error("S3 ga yuklashda xato");
        return;
      }

      onUrl(data.publicUrl);
      toast.success("Rasm yuklandi");
    } catch {
      toast.error("Yuklashda xato");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp,image/gif,image/avif"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      >
        {uploading ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
        {uploading ? "Yuklanmoqda..." : "Yuklash"}
      </button>
    </>
  );
}
