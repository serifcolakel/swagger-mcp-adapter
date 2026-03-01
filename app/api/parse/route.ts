import { NextResponse } from "next/server";
import {
  parseSwaggerContent,
  parseEndpoints,
  generateSpecSummary,
  fetchSwaggerSpec,
} from "@/lib/swagger/parser";
import { validateSpec } from "@/lib/swagger/validator";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { url, content } = body as { url?: string; content?: string };

    if (!url && !content) {
      return NextResponse.json(
        {
          error:
            "Lutfen bir Swagger URL'si veya dosya icerigi girin. En az bir kaynak gereklidir.",
        },
        { status: 400 }
      );
    }

    // Get raw content
    let rawContent: string;

    if (url) {
      try {
        rawContent = await fetchSwaggerSpec(url);
      } catch (err) {
        return NextResponse.json(
          {
            error: `URL'den icerik alinamadi: ${
              err instanceof Error ? err.message : "Bilinmeyen hata"
            }`,
          },
          { status: 400 }
        );
      }
    } else {
      rawContent = content!;
    }

    // Parse content into spec object
    let spec;
    try {
      spec = parseSwaggerContent(rawContent);
    } catch (err) {
      return NextResponse.json(
        {
          error: `Dosya parse edilemedi: ${
            err instanceof Error ? err.message : "Gecersiz format"
          }`,
        },
        { status: 400 }
      );
    }

    // Validate spec
    const validation = validateSpec(spec);

    if (!validation.valid) {
      return NextResponse.json(
        {
          error: "Swagger spec gecersiz.",
          validationErrors: validation.errors,
          validationWarnings: validation.warnings,
        },
        { status: 422 }
      );
    }

    // Parse endpoints and generate summary
    const endpoints = parseEndpoints(spec);
    const summary = generateSpecSummary(spec, endpoints);

    return NextResponse.json({
      spec,
      endpoints,
      summary,
      validation: {
        warnings: validation.warnings,
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: `Beklenmeyen bir hata olustu: ${
          err instanceof Error ? err.message : "Bilinmeyen hata"
        }`,
      },
      { status: 500 }
    );
  }
}
