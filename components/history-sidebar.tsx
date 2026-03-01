"use client";

import { useEffect, useState } from "react";
import {
  Clock,
  Trash2,
  FileText,
  Globe,
  Upload,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import type { HistoryEntry } from "@/lib/swagger/types";
import {
  getHistory,
  removeFromHistory,
  clearHistory,
  formatRelativeTime,
} from "@/lib/history";

interface HistorySidebarProps {
  onSelect: (entry: HistoryEntry) => void;
  refreshTrigger: number;
}

export function HistorySidebar({
  onSelect,
  refreshTrigger,
}: HistorySidebarProps) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    setHistory(getHistory());
  }, [refreshTrigger]);

  const handleRemove = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    removeFromHistory(id);
    setHistory(getHistory());
  };

  const handleClearAll = () => {
    clearHistory();
    setHistory([]);
  };

  if (collapsed) {
    return (
      <div className="flex w-10 flex-col items-center border-r border-border bg-card py-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed(false)}
          className="h-8 w-8 text-muted-foreground hover:text-foreground"
          aria-label="Gecmisi goster"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
        {history.length > 0 && (
          <Badge
            variant="neon"
            className="mt-2 h-5 w-5 justify-center p-0 text-[10px]"
          >
            {history.length}
          </Badge>
        )}
      </div>
    );
  }

  return (
    <aside className="flex w-72 flex-col border-r border-border bg-card">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold text-foreground">Gecmis</h2>
          {history.length > 0 && (
            <Badge variant="neon" className="text-[10px]">
              {history.length}
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-1">
          {history.length > 0 && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleClearAll}
              className="h-7 w-7 text-muted-foreground hover:text-destructive"
              aria-label="Tum gecmisi temizle"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCollapsed(true)}
            className="h-7 w-7 text-muted-foreground hover:text-foreground"
            aria-label="Sidebar'i kucult"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Separator />

      {/* List */}
      <ScrollArea className="flex-1">
        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
            <FileText className="mb-3 h-8 w-8 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">
              Henuz bir generasyon yapilmadi.
            </p>
            <p className="mt-1 text-xs text-muted-foreground/60">
              Swagger dosyanizi yukleyin veya URL girin, olusturulan markdown
              burada gorunecek.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-1 p-2">
            {history.map((entry) => (
              <button
                key={entry.id}
                onClick={() => onSelect(entry)}
                className="group flex w-full flex-col gap-1 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-accent"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="line-clamp-1 text-sm font-medium text-foreground">
                    {entry.specTitle}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => handleRemove(entry.id, e)}
                    className="h-5 w-5 shrink-0 text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"
                    aria-label="Sil"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
                <div className="flex items-center gap-2">
                  {entry.source === "url" ? (
                    <Globe className="h-3 w-3 text-muted-foreground" />
                  ) : (
                    <Upload className="h-3 w-3 text-muted-foreground" />
                  )}
                  <span className="line-clamp-1 text-xs text-muted-foreground">
                    {entry.sourceValue}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="h-4 px-1 text-[10px]">
                    v{entry.specVersion}
                  </Badge>
                  <Badge variant="outline" className="h-4 px-1 text-[10px]">
                    {entry.endpointCount} endpoint
                  </Badge>
                  <span className="ml-auto text-[10px] text-muted-foreground">
                    {formatRelativeTime(entry.timestamp)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </ScrollArea>
    </aside>
  );
}
