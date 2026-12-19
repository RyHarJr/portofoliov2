export type ReasoningEffort = "none" | "low" | "medium" | "high" | "xhigh" | "max"

const VALID_REASONING_EFFORTS = new Set<ReasoningEffort>([
  "none",
  "low",
  "medium",
  "high",
  "xhigh",
  "max",
])

export interface AntigravityConfig {
  chatCompletionsUrl: string
  apiKey: string
  model?: string
  workspace?: string
  reasoningEffort?: ReasoningEffort
}

export interface BridgeChatMessage {
  role: "system" | "developer" | "user" | "assistant"
  content: string
}

interface OpenAiErrorPayload {
  error?: {
    message?: string
    type?: string
    code?: string | null
  }
}

interface OpenAiStreamChunk {
  choices?: Array<{
    delta?: {
      content?: string | null
    }
    message?: {
      content?: string | null
    }
  }>
}

/**
 * Resolve konfigurasi Antigravity Bridge dari environment variables.
 * Mendukung nama env baru (`ANTIGRAVITY_*` / `BRIDGE_TOKEN`) sekaligus fallback
 * ke konfigurasi lama (`ROUTER_*`) agar deployment lama tetap kompatibel.
 */
export function getAntigravityConfig(): AntigravityConfig | null {
  const apiKey = (
    process.env.ANTIGRAVITY_API_KEY ||
    process.env.BRIDGE_TOKEN ||
    process.env.ROUTER_APIKEY ||
    ""
  ).trim()

  if (!apiKey) return null

  const rawBaseUrl = (
    process.env.ANTIGRAVITY_BASE_URL ||
    process.env.ROUTER_BASE_URL ||
    ""
  ).trim()

  if (!rawBaseUrl) return null

  const chatCompletionsUrl = buildChatCompletionsUrl(rawBaseUrl)

  const model = (
    process.env.ANTIGRAVITY_MODEL ||
    process.env.ROUTER_MODEL ||
    ""
  ).trim() || undefined

  const workspace = (process.env.ANTIGRAVITY_WORKSPACE || "").trim() || undefined

  const rawEffort = (process.env.ANTIGRAVITY_REASONING_EFFORT || "")
    .trim()
    .toLowerCase() as ReasoningEffort
  const reasoningEffort = VALID_REASONING_EFFORTS.has(rawEffort)
    ? rawEffort
    : undefined

  return {
    chatCompletionsUrl,
    apiKey,
    model,
    workspace,
    reasoningEffort,
  }
}

/**
 * Menormalkan base URL agar selalu mengarah tepat ke `/v1/chat/completions`,
 * baik input berupa `https://your-ai-api.example.com`,
 * `https://your-ai-api.example.com/v1`, maupun URL penuh `/v1/chat/completions`.
 */
export function buildChatCompletionsUrl(rawBaseUrl: string): string {
  const cleaned = rawBaseUrl.replace(/\/+$/, "")
  if (cleaned.endsWith("/chat/completions")) {
    return cleaned
  }
  if (cleaned.endsWith("/v1")) {
    return `${cleaned}/chat/completions`
  }
  return `${cleaned}/v1/chat/completions`
}

/**
 * Membuat headers sesuai aturan wajib `antigravity-bridge`:
 * - Wajib `Authorization: Bearer <token>`
 * - Wajib `Content-Type: application/json`
 * - DILARANG mengirim header `Origin` (akan ditolak 403 oleh bridge)
 * - Opsional `x-bridge-workspace` jika dikonfigurasi
 */
export function buildAntigravityHeaders(config: AntigravityConfig): Record<string, string> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${config.apiKey}`,
    "Content-Type": "application/json",
    Accept: "text/event-stream, application/json",
  }

  if (config.workspace) {
    headers["x-bridge-workspace"] = config.workspace
  }

  return headers
}

/**
 * Memetakan error HTTP dari `antigravity-bridge` ke status & pesan Bahasa Indonesia
 * yang informatif tanpa membocorkan detail internal/token.
 */
export async function mapBridgeErrorResponse(
  res: Response,
): Promise<{ status: number; message: string; retryAfter?: string }> {
  let code: string | null | undefined
  let upstreamMessage: string | undefined

  try {
    const data = (await res.json()) as OpenAiErrorPayload
    code = data.error?.code
    upstreamMessage = data.error?.message
  } catch {
    // Abaikan jika body bukan JSON
  }

  if (upstreamMessage) {
    console.error(`Antigravity Bridge error (${res.status}, code=${code ?? "none"}):`, upstreamMessage)
  }

  switch (res.status) {
    case 401:
      return {
        status: 502,
        message: "Autentikasi ke server AI gagal. Silakan hubungi pemilik situs.",
      }
    case 403:
      return {
        status: 502,
        message: "Akses ke server AI ditolak oleh konfigurasi bridge.",
      }
    case 404:
      return {
        status: 502,
        message:
          code === "model_not_found"
            ? "Model AI yang dikonfigurasi tidak ditemukan di server."
            : "Endpoint server AI tidak ditemukan.",
      }
    case 429:
      if (code === "quota_exhausted") {
        return {
          status: 429,
          message:
            "Kuota asisten AI sedang habis untuk saat ini. Silakan coba lagi nanti atau hubungi RyHar langsung via Email/WhatsApp.",
        }
      }
      return {
        status: 429,
        message: "Asisten AI sedang sibuk melayani antrean. Silakan coba beberapa detik lagi.",
        retryAfter: res.headers.get("Retry-After") || "5",
      }
    case 502:
    case 503:
    case 504:
      return {
        status: 503,
        message: "Server AI sedang tidak tersedia atau timeout. Silakan coba beberapa saat lagi.",
      }
    default:
      return {
        status: 502,
        message: "Gagal mendapatkan respons dari server AI.",
      }
  }
}

/**
 * Mengekstrak potongan teks delta dari satu baris SSE `data: ...` OpenAI-compatible.
 */
export function extractTextFromSseData(rawData: string): { text: string; done: boolean } {
  const payload = rawData.trim()
  if (!payload) return { text: "", done: false }
  if (payload === "[DONE]") return { text: "", done: true }

  try {
    const parsed = JSON.parse(payload) as OpenAiStreamChunk
    const choice = parsed.choices?.[0]
    const content = choice?.delta?.content ?? choice?.message?.content ?? ""
    return { text: typeof content === "string" ? content : "", done: false }
  } catch {
    return { text: "", done: false }
  }
}

