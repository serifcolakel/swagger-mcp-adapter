// ============================================================
// Swagger/OpenAPI Spec Validator
// Validates the structure and content of Swagger/OpenAPI specs
// ============================================================

import type { SwaggerSpec } from "./types";

export interface ValidationResult {
  valid: boolean;
  errors: ValidationMessage[];
  warnings: ValidationMessage[];
}

export interface ValidationMessage {
  path: string;
  message: string;
}

/**
 * Validates a SwaggerSpec object for structural correctness.
 * Returns errors (must fix) and warnings (should fix).
 */
export function validateSpec(spec: unknown): ValidationResult {
  const errors: ValidationMessage[] = [];
  const warnings: ValidationMessage[] = [];

  if (!spec || typeof spec !== "object") {
    errors.push({
      path: "/",
      message:
        "Spec bos veya gecersiz bir obje. Gecerli bir JSON/YAML icerik bekleniyor.",
    });
    return { valid: false, errors, warnings };
  }

  const s = spec as Record<string, unknown>;

  // Check for OpenAPI or Swagger version
  if (!s.openapi && !s.swagger) {
    errors.push({
      path: "/",
      message:
        'OpenAPI veya Swagger versiyon bilgisi bulunamadi. "openapi" (3.x) veya "swagger" (2.0) alani gereklidir.',
    });
  } else {
    if (s.openapi) {
      const version = String(s.openapi);
      if (!version.startsWith("3.")) {
        warnings.push({
          path: "/openapi",
          message: `OpenAPI versiyonu ${version}. Su an 3.x versiyonlari tam desteklenmektedir.`,
        });
      }
    }
    if (s.swagger) {
      const version = String(s.swagger);
      if (version !== "2.0") {
        warnings.push({
          path: "/swagger",
          message: `Swagger versiyonu ${version}. Su an 2.0 desteklenmektedir.`,
        });
      }
    }
  }

  // Check for info object
  if (!s.info || typeof s.info !== "object") {
    errors.push({
      path: "/info",
      message:
        '"info" alani bulunamadi. API baslik ve versiyon bilgisi icin gereklidir.',
    });
  } else {
    const info = s.info as Record<string, unknown>;
    if (!info.title || typeof info.title !== "string") {
      errors.push({
        path: "/info/title",
        message:
          '"info.title" alani bulunamadi veya gecersiz. API basligi gereklidir.',
      });
    }
    if (!info.version || typeof info.version !== "string") {
      errors.push({
        path: "/info/version",
        message:
          '"info.version" alani bulunamadi veya gecersiz. API versiyonu gereklidir.',
      });
    }
    if (!info.description) {
      warnings.push({
        path: "/info/description",
        message:
          "API aciklamasi (description) eksik. LLM'ler icin aciklama eklenmesi onerilir.",
      });
    }
  }

  // Check for paths
  if (!s.paths || typeof s.paths !== "object") {
    errors.push({
      path: "/paths",
      message:
        '"paths" alani bulunamadi. En az bir endpoint tanimlanmis olmalidir.',
    });
  } else {
    const paths = s.paths as Record<string, unknown>;
    const pathCount = Object.keys(paths).length;

    if (pathCount === 0) {
      warnings.push({
        path: "/paths",
        message: "Hicbir endpoint tanimlanmamis. Bos bir spec olusturulacak.",
      });
    }

    // Validate each path
    for (const [pathName, pathItem] of Object.entries(paths)) {
      if (!pathName.startsWith("/")) {
        warnings.push({
          path: `/paths/${pathName}`,
          message: `Path "${pathName}" '/' ile baslamiyor. Bu standart disinda bir kullanim.`,
        });
      }

      if (pathItem && typeof pathItem === "object") {
        const methods = ["get", "post", "put", "delete", "patch", "options", "head"];
        const item = pathItem as Record<string, unknown>;

        for (const [key, value] of Object.entries(item)) {
          if (methods.includes(key) && value && typeof value === "object") {
            const op = value as Record<string, unknown>;
            if (!op.responses || typeof op.responses !== "object") {
              warnings.push({
                path: `/paths/${pathName}/${key}`,
                message: `${key.toUpperCase()} ${pathName} icin "responses" tanimlanmamis.`,
              });
            }
          }
        }
      }
    }
  }

  // Check for schemas/definitions
  const hasSchemas =
    (s.components &&
      typeof s.components === "object" &&
      (s.components as Record<string, unknown>).schemas) ||
    s.definitions;

  if (!hasSchemas) {
    warnings.push({
      path: "/components/schemas",
      message:
        "Schema tanimlari bulunamadi. Schemas/definitions eklemek markdown ciktisini zenginlestirir.",
    });
  }

  // Check for tags
  if (!s.tags || !Array.isArray(s.tags) || s.tags.length === 0) {
    warnings.push({
      path: "/tags",
      message:
        "Tag tanimlari bulunamadi. Endpoint'leri gruplamak icin tag kullanimi onerilir.",
    });
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}
