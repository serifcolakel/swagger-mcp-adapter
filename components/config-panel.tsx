"use client";

import { Settings2 } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import type { GenerateConfig, LLMTarget, DetailLevel } from "@/lib/swagger/types";

interface ConfigPanelProps {
  config: GenerateConfig;
  onChange: (config: GenerateConfig) => void;
}

const LLM_TARGETS: { value: LLMTarget; label: string; desc: string }[] = [
  {
    value: "generic",
    label: "Generic",
    desc: "Tum LLM'ler icin uygun standart format",
  },
  {
    value: "claude",
    label: "Claude",
    desc: "Anthropic Claude icin optimize edilmis yapilandirma",
  },
  {
    value: "gpt",
    label: "GPT",
    desc: "OpenAI GPT modelleri icin uyumlu format",
  },
  {
    value: "gemini",
    label: "Gemini",
    desc: "Google Gemini icin optimize edilmis cikti",
  },
];

const DETAIL_LEVELS: { value: DetailLevel; label: string; desc: string }[] = [
  {
    value: "summary",
    label: "Ozet",
    desc: "Sadece endpoint listesi ve temel bilgiler",
  },
  {
    value: "detailed",
    label: "Detayli",
    desc: "Parametreler, request/response bilgileri dahil",
  },
  {
    value: "full",
    label: "Tam",
    desc: "Tum schemalar, ornekler ve kisitlamalar dahil",
  },
];

const SECTION_OPTIONS: {
  key: keyof GenerateConfig["sections"];
  label: string;
  desc: string;
}[] = [
  {
    key: "authentication",
    label: "Auth Bilgileri",
    desc: "Guvenlik semalari ve yetkilendirme detaylari",
  },
  {
    key: "parameters",
    label: "Parametreler",
    desc: "Query, path, header parametreleri",
  },
  {
    key: "requestBody",
    label: "Request Body",
    desc: "Istek govdesi formati ve alanlari",
  },
  {
    key: "responses",
    label: "Yanit Bilgileri",
    desc: "HTTP durum kodlari ve yanit semalari",
  },
  {
    key: "examples",
    label: "Kod Ornekleri",
    desc: "Her endpoint icin fetch/curl ornegi",
  },
  {
    key: "schemas",
    label: "Veri Modelleri",
    desc: "Tanimli schema/model tanimlari",
  },
  {
    key: "tableOfContents",
    label: "Icindekiler",
    desc: "Dokumantasyonun basinda TOC olustur",
  },
];

export function ConfigPanel({ config, onChange }: ConfigPanelProps) {
  const updateTarget = (target: LLMTarget) => {
    onChange({ ...config, target });
  };

  const updateDetailLevel = (detailLevel: DetailLevel) => {
    onChange({ ...config, detailLevel });
  };

  const updateSection = (
    key: keyof GenerateConfig["sections"],
    value: boolean
  ) => {
    onChange({
      ...config,
      sections: { ...config.sections, [key]: value },
    });
  };

  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Settings2 className="h-5 w-5 text-primary" />
          Cikti Ayarlari
        </CardTitle>
        <CardDescription className="text-sm leading-relaxed">
          Markdown ciktisini LLM hedefinize ve ihtiyaclariniza gore
          ozellestirin. Detay seviyesi ve dahil edilecek bolumleri
          secebilirsiniz.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {/* LLM Target */}
        <div>
          <label className="mb-2 block text-sm font-medium text-foreground">
            LLM Hedefi
          </label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {LLM_TARGETS.map((t) => (
              <button
                key={t.value}
                onClick={() => updateTarget(t.value)}
                className={`flex flex-col items-start rounded-lg border px-3 py-2 text-left transition-colors ${
                  config.target === t.value
                    ? "border-primary bg-primary/10 shadow-neon"
                    : "border-border hover:border-primary/30 hover:bg-primary/5"
                }`}
              >
                <span
                  className={`text-sm font-medium ${
                    config.target === t.value
                      ? "text-primary"
                      : "text-foreground"
                  }`}
                >
                  {t.label}
                </span>
                <span className="mt-0.5 text-[10px] text-muted-foreground leading-tight">
                  {t.desc}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Detail Level */}
        <div>
          <label className="mb-2 block text-sm font-medium text-foreground">
            Detay Seviyesi
          </label>
          <div className="grid grid-cols-3 gap-2">
            {DETAIL_LEVELS.map((l) => (
              <button
                key={l.value}
                onClick={() => updateDetailLevel(l.value)}
                className={`flex flex-col items-start rounded-lg border px-3 py-2 text-left transition-colors ${
                  config.detailLevel === l.value
                    ? "border-primary bg-primary/10 shadow-neon"
                    : "border-border hover:border-primary/30 hover:bg-primary/5"
                }`}
              >
                <span
                  className={`text-sm font-medium ${
                    config.detailLevel === l.value
                      ? "text-primary"
                      : "text-foreground"
                  }`}
                >
                  {l.label}
                </span>
                <span className="mt-0.5 text-[10px] text-muted-foreground leading-tight">
                  {l.desc}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Sections Toggle */}
        <div>
          <label className="mb-2 block text-sm font-medium text-foreground">
            Dahil Edilecek Bolumler
          </label>
          <div className="flex flex-col gap-2">
            {SECTION_OPTIONS.map((opt) => (
              <div
                key={opt.key}
                className="flex items-center justify-between rounded-lg border border-border px-3 py-2"
              >
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">
                    {opt.label}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    {opt.desc}
                  </p>
                </div>
                <Switch
                  checked={config.sections[opt.key]}
                  onCheckedChange={(checked) => updateSection(opt.key, checked)}
                  aria-label={opt.label}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Active Summary */}
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="neon">{config.target}</Badge>
          <Badge variant="neon">{config.detailLevel}</Badge>
          {Object.entries(config.sections)
            .filter(([, v]) => v)
            .map(([key]) => (
              <Badge key={key} variant="outline" className="text-[10px]">
                {SECTION_OPTIONS.find((o) => o.key === key)?.label || key}
              </Badge>
            ))}
        </div>
      </CardContent>
    </Card>
  );
}
