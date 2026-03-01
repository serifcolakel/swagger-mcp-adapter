"use client";

import { useState, useCallback, useRef } from "react";
import {
  Globe,
  Upload,
  FileJson,
  Loader2,
  AlertCircle,
  X,
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface SwaggerInputProps {
  onParse: (data: { url?: string; content?: string; fileName?: string }) => void;
  isLoading: boolean;
  error?: string | null;
}

export function SwaggerInput({ onParse, isLoading, error }: SwaggerInputProps) {
  const [url, setUrl] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<{
    name: string;
    content: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUrlSubmit = () => {
    if (!url.trim()) return;
    onParse({ url: url.trim() });
  };

  const handleFileRead = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        setSelectedFile({ name: file.name, content });
        onParse({ content, fileName: file.name });
      };
      reader.readAsText(file);
    },
    [onParse]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFileRead(file);
    },
    [handleFileRead]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileRead(file);
  };

  const clearFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <FileJson className="h-5 w-5 text-primary" />
          Swagger / OpenAPI Kaynak
        </CardTitle>
        <CardDescription className="text-sm leading-relaxed">
          Swagger veya OpenAPI spec dosyanizi yukleyin ya da URL girerek
          baslatin. JSON ve YAML formatlari desteklenir. Dosyaniz parse
          edildikten sonra LLM-optimized markdown dokumantasyonu
          olusturabilirsiniz.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="url" className="w-full">
          <TabsList className="mb-4 w-full">
            <TabsTrigger value="url" className="flex-1 gap-2">
              <Globe className="h-3.5 w-3.5" />
              URL ile Yukle
            </TabsTrigger>
            <TabsTrigger value="file" className="flex-1 gap-2">
              <Upload className="h-3.5 w-3.5" />
              Dosya Yukle
            </TabsTrigger>
          </TabsList>

          {/* URL Tab */}
          <TabsContent value="url">
            <div className="flex flex-col gap-3">
              <p className="text-xs text-muted-foreground">
                Swagger/OpenAPI JSON veya YAML dosyasinin URL adresini girin.
                Ornegin:{" "}
                <code className="rounded bg-muted px-1 py-0.5 font-mono text-primary">
                  {"https://petstore.swagger.io/v2/swagger.json"}
                </code>
              </p>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleUrlSubmit()}
                  placeholder="https://api.example.com/swagger.json"
                  className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                  disabled={isLoading}
                />
                <Button
                  variant="neon"
                  onClick={handleUrlSubmit}
                  disabled={!url.trim() || isLoading}
                  className="shrink-0"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Parse Et"
                  )}
                </Button>
              </div>
            </div>
          </TabsContent>

          {/* File Tab */}
          <TabsContent value="file">
            <div className="flex flex-col gap-3">
              <p className="text-xs text-muted-foreground">
                Swagger/OpenAPI dosyanizi surukleyip birakin veya secmek icin
                tiklatin. Desteklenen formatlar: .json, .yaml, .yml
              </p>
              {selectedFile ? (
                <div className="flex items-center gap-3 rounded-lg border border-primary/30 bg-primary/5 px-4 py-3">
                  <FileJson className="h-5 w-5 text-primary" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {(selectedFile.content.length / 1024).toFixed(1)} KB
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={clearFile}
                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-10 transition-colors ${
                    dragActive
                      ? "dropzone-active border-primary"
                      : "border-border hover:border-primary/40 hover:bg-primary/5"
                  }`}
                  role="button"
                  tabIndex={0}
                  aria-label="Dosya yuklemek icin tiklayin veya surukleyin"
                >
                  <Upload
                    className={`mb-3 h-8 w-8 ${
                      dragActive ? "text-primary" : "text-muted-foreground/50"
                    }`}
                  />
                  <p className="text-sm font-medium text-foreground">
                    {dragActive
                      ? "Dosyayi buraya birakin"
                      : "Dosya surukleyin veya tiklayin"}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    JSON, YAML dosyalari desteklenir
                  </p>
                  <div className="mt-3 flex gap-2">
                    <Badge variant="outline" className="text-[10px]">
                      .json
                    </Badge>
                    <Badge variant="outline" className="text-[10px]">
                      .yaml
                    </Badge>
                    <Badge variant="outline" className="text-[10px]">
                      .yml
                    </Badge>
                  </div>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,.yaml,.yml"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </TabsContent>
        </Tabs>

        {/* Error */}
        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
