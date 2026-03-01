"use client";

import { FileJson2, Github } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function Header() {
  return (
    <header className="sticky top-0 z-50 flex items-center justify-between border-b border-border bg-background/80 px-6 py-3 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 shadow-neon">
          <FileJson2 className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-lg font-semibold leading-tight text-foreground">
            Swagger to Markdown
          </h1>
          <p className="text-xs text-muted-foreground">
            LLM-Optimized API Documentation Generator
          </p>
        </div>
        <Badge variant="neon" className="ml-2 hidden sm:inline-flex">
          v1.0
        </Badge>
      </div>
      <div className="flex items-center gap-2">
        <a
          href="https://github.com/serifcolakel/swagger-mcp-adapter"
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          aria-label="GitHub repository"
        >
          <Github className="h-4 w-4" />
        </a>
      </div>
    </header>
  );
}
