"use client";

import { useCallback, useState, useRef } from "react";
import { Upload, FileJson, AlertCircle } from "lucide-react";

interface FileDropzoneProps {
  onFileContent: (content: string, fileName: string) => void;
  disabled?: boolean;
}

export function FileDropzone({ onFileContent, disabled }: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(
    (file: File) => {
      setError(null);

      const validTypes = [
        "application/json",
        "text/yaml",
        "text/x-yaml",
        "application/x-yaml",
        "application/yaml",
        "",
      ];
      const validExtensions = [".json", ".yaml", ".yml"];
      const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();

      if (!validTypes.includes(file.type) && !validExtensions.includes(ext)) {
        setError(
          "Desteklenmeyen dosya formati. Lutfen JSON (.json) veya YAML (.yaml, .yml) dosyasi yukleyin."
        );
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        setError("Dosya cok buyuk. Maksimum 10MB boyutunda dosya yukleyebilirsiniz.");
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        if (content) {
          setFileName(file.name);
          onFileContent(content, file.name);
        }
      };
      reader.onerror = () => {
        setError("Dosya okunamadi. Lutfen tekrar deneyin.");
      };
      reader.readAsText(file);
    },
    [onFileContent]
  );

  const handleDragOver = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!disabled) setIsDragging(true);
    },
    [disabled]
  );

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      if (disabled) return;

      const files = e.dataTransfer.files;
      if (files.length > 0) {
        processFile(files[0]);
      }
    },
    [disabled, processFile]
  );

  const handleClick = () => {
    if (!disabled && inputRef.current) {
      inputRef.current.click();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
    // Reset so the same file can be re-selected
    e.target.value = "";
  };

  return (
    <div className="flex flex-col gap-2">
      <div
        role="button"
        tabIndex={0}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") handleClick();
        }}
        className={`relative flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed p-8 transition-all cursor-pointer ${
          isDragging
            ? "dropzone-active border-primary"
            : "border-border hover:border-primary/40 hover:bg-primary/5"
        } ${disabled ? "pointer-events-none opacity-50" : ""}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".json,.yaml,.yml"
          onChange={handleInputChange}
          className="hidden"
          aria-label="Swagger dosyasi sec"
        />

        {fileName ? (
          <>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <FileJson className="h-6 w-6 text-primary" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-foreground">{fileName}</p>
              <p className="text-xs text-muted-foreground mt-1">
                Dosya basariyla yuklendi. Baska bir dosya secmek icin tiklayin.
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <Upload className="h-6 w-6 text-muted-foreground" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-foreground">
                Swagger dosyanizi surukleyip birakin
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                veya dosya secmek icin tiklayin (.json, .yaml, .yml desteklenir
                - maks 10MB)
              </p>
            </div>
          </>
        )}
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
