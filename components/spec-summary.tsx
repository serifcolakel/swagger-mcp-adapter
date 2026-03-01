"use client";

import {
  Network,
  Tag,
  Database,
  Shield,
  Server,
  Info,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { SpecSummary } from "@/lib/swagger/types";

interface SpecSummaryCardProps {
  summary: SpecSummary;
}

export function SpecSummaryCard({ summary }: SpecSummaryCardProps) {
  const methodColors: Record<string, string> = {
    GET: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    POST: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    PUT: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    PATCH: "bg-orange-500/15 text-orange-400 border-orange-500/30",
    DELETE: "bg-red-500/15 text-red-400 border-red-500/30",
    OPTIONS: "bg-purple-500/15 text-purple-400 border-purple-500/30",
    HEAD: "bg-gray-500/15 text-gray-400 border-gray-500/30",
  };

  return (
    <Card className="border-primary/20 shadow-glow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Info className="h-5 w-5 text-primary" />
              {summary.title}
            </CardTitle>
            <CardDescription className="mt-1">
              {summary.description || "API dokumantasyonu basariyla parse edildi."}
            </CardDescription>
          </div>
          <Badge variant="neon">{summary.specVersion}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {/* Endpoints */}
          <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2">
            <Network className="h-4 w-4 text-primary" />
            <div>
              <p className="text-lg font-bold text-foreground leading-tight">
                {summary.endpointCount}
              </p>
              <p className="text-[10px] text-muted-foreground">Endpoint</p>
            </div>
          </div>
          {/* Tags */}
          <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2">
            <Tag className="h-4 w-4 text-primary" />
            <div>
              <p className="text-lg font-bold text-foreground leading-tight">
                {summary.tagCount}
              </p>
              <p className="text-[10px] text-muted-foreground">Tag</p>
            </div>
          </div>
          {/* Schemas */}
          <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2">
            <Database className="h-4 w-4 text-primary" />
            <div>
              <p className="text-lg font-bold text-foreground leading-tight">
                {summary.schemaCount}
              </p>
              <p className="text-[10px] text-muted-foreground">Schema</p>
            </div>
          </div>
          {/* Auth */}
          <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2">
            <Shield className="h-4 w-4 text-primary" />
            <div>
              <p className="text-lg font-bold text-foreground leading-tight">
                {summary.hasAuth ? "Evet" : "Yok"}
              </p>
              <p className="text-[10px] text-muted-foreground">Auth</p>
            </div>
          </div>
        </div>

        {/* Methods Breakdown */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {Object.entries(summary.methods).map(([method, count]) => (
            <span
              key={method}
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold ${
                methodColors[method] || "bg-muted text-foreground border-border"
              }`}
            >
              {method}
              <span className="font-normal opacity-70">{count}</span>
            </span>
          ))}
        </div>

        {/* Servers */}
        {summary.servers.length > 0 && (
          <div className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
            <Server className="mt-0.5 h-3 w-3 shrink-0" />
            <span className="break-all">{summary.servers.join(", ")}</span>
          </div>
        )}

        {/* Tags list */}
        {summary.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {summary.tags.map((tag) => (
              <Badge key={tag} variant="outline" className="text-[10px]">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
