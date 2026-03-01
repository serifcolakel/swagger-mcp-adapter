import { NextResponse } from "next/server";
import { generateMarkdown } from "@/lib/swagger/markdown-generator";
import { generateSpecSummary } from "@/lib/swagger/parser";
import type { SwaggerSpec, ServiceEndpoint, GenerateConfig } from "@/lib/swagger/types";
import { DEFAULT_CONFIG } from "@/lib/swagger/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { spec, endpoints, config } = body as {
      spec?: SwaggerSpec;
      endpoints?: ServiceEndpoint[];
      config?: Partial<GenerateConfig>;
    };

    if (!spec || !endpoints) {
      return NextResponse.json(
        {
          error:
            "Spec ve endpoints verileri gereklidir. Oncelikle /api/parse endpoint'ini kullanarak Swagger dosyanizi parse edin.",
        },
        { status: 400 }
      );
    }

    // Merge provided config with defaults
    const mergedConfig: GenerateConfig = {
      target: config?.target || DEFAULT_CONFIG.target,
      detailLevel: config?.detailLevel || DEFAULT_CONFIG.detailLevel,
      sections: {
        authentication:
          config?.sections?.authentication ?? DEFAULT_CONFIG.sections.authentication,
        parameters:
          config?.sections?.parameters ?? DEFAULT_CONFIG.sections.parameters,
        requestBody:
          config?.sections?.requestBody ?? DEFAULT_CONFIG.sections.requestBody,
        responses:
          config?.sections?.responses ?? DEFAULT_CONFIG.sections.responses,
        examples:
          config?.sections?.examples ?? DEFAULT_CONFIG.sections.examples,
        schemas:
          config?.sections?.schemas ?? DEFAULT_CONFIG.sections.schemas,
        tableOfContents:
          config?.sections?.tableOfContents ??
          DEFAULT_CONFIG.sections.tableOfContents,
      },
    };

    // Generate summary for markdown
    const summary = generateSpecSummary(spec, endpoints);

    // Generate markdown
    const markdown = generateMarkdown(spec, endpoints, mergedConfig, summary);

    return NextResponse.json({
      markdown,
      metadata: {
        title: spec.info.title,
        version: spec.info.version,
        endpointCount: endpoints.length,
        generatedAt: new Date().toISOString(),
        config: mergedConfig,
        charCount: markdown.length,
        lineCount: markdown.split("\n").length,
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: `Markdown olusturulurken hata: ${
          err instanceof Error ? err.message : "Bilinmeyen hata"
        }`,
      },
      { status: 500 }
    );
  }
}
