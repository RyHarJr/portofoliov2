"use client"
import { useState, useEffect, useRef } from "react"
import ReactMarkdown, { type Components } from "react-markdown"
import remarkGfm from "remark-gfm"

interface ChatMessage {
  id: string
  sender: "user" | "bot"
  text: string
  timestamp: Date
}

interface ApiChatMessage {
  id: string
  sender: "user" | "bot"
  text: string
  timestamp: string
}

interface ChatModalProps {
  isOpen: boolean
  onClose: () => void
}

const markdownComponents: Components = {
  p: (props) => <p className="mb-2 last:mb-0" {...props} />,
  strong: (props) => <strong className="font-semibold text-text-primary" {...props} />,
  em: (props) => <em className="italic" {...props} />,
  ul: (props) => <ul className="list-disc ml-4 mb-2 space-y-1" {...props} />,
  ol: (props) => <ol className="list-decimal ml-4 mb-2 space-y-1" {...props} />,
  li: (props) => <li {...props} />,
  a: (props) => <a className="text-accent underline hover:opacity-80 font-medium" target="_blank" rel="noopener noreferrer" {...props} />,
  table: (props) => (
    <div className="w-full overflow-x-auto my-3 pb-1 custom-scrollbar">
      <table className="w-full text-left border-collapse border border-border-subtle whitespace-nowrap" {...props} />
    </div>
  ),
  th: (props) => <th className="border border-border-subtle px-3 py-2 bg-thirdary font-semibold" {...props} />,
  td: (props) => <td className="border border-border-subtle px-3 py-2" {...props} />,
  pre: (props) => <pre className="bg-dark-band-bg text-dark-band-text p-3 rounded-lg overflow-x-auto custom-scrollbar text-xs my-2 font-mono" {...props} />,
  code: ({ className, children, ...props }) => {
    const match = /language-(\w+)/.exec(className || "")
    const isInline = !match && !String(children).includes("\n")
    return isInline ? (
      <code className="bg-thirdary px-1.5 py-0.5 rounded text-xs text-text-primary font-mono" {...props}>
        {children}
      </code>
    ) : (
      <code className={className} {...props}>
        {children}
      </code>
    )
  },
  blockquote: (props) => <blockquote className="border-l-2 border-accent pl-3 my-2 italic text-text-secondary" {...props} />,
}

const QUICK_PROMPTS = [
  "Apa tech stack utama RyHar?",
  "Ceritakan proyek JadibotWA",
  "Pengalaman kerja terakhir?",
  "Bagaimana cara menghubungi RyHar?",
] as const

function createWelcomeMessage(): ChatMessage {
  return {
    id: "welcome-msg",
    sender: "bot",
    text: "Halo! Saya asisten AI RyHar. Tanyakan apa saja seputar pengalaman, tech stack, atau proyek Ahmad Rizki.",
    timestamp: new Date(),
  }
}

export default function ChatModal({ isOpen, onClose }: ChatModalProps) {
  const [chatInput, setChatInput] = useState("")
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [isChatLoading, setIsChatLoading] = useState(false)
  const [isStreaming, setIsStreaming] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  const isBusy = isChatLoading || isStreaming

  useEffect(() => {
    let cancelled = false

    const loadChatHistory = async () => {
      try {
        const res = await fetch("/api/chat/messages")
        if (res.ok) {
          const data: { success?: boolean; messages?: ApiChatMessage[] } = await res.json()
          if (!cancelled && data.success && Array.isArray(data.messages) && data.messages.length > 0) {
            setChatMessages(
              data.messages.map((msg) => ({
                id: msg.id,
                sender: msg.sender,
                text: msg.text,
                timestamp: new Date(msg.timestamp),
              })),
            )
            return
          }
        }
      } catch (err) {
        console.error("Gagal memuat riwayat obrolan dari database:", err)
      }

      if (!cancelled) {
        setChatMessages([createWelcomeMessage()])
      }
    }

    loadChatHistory()
    return () => {
      cancelled = true
      abortControllerRef.current?.abort()
    }
  }, [])

  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }
  }, [chatMessages, isOpen])

  useEffect(() => {
    if (!isOpen) return

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [isOpen, onClose])

  const handleStopGeneration = () => {
    abortControllerRef.current?.abort()
    abortControllerRef.current = null
    setIsChatLoading(false)
    setIsStreaming(false)
  }

  const handleClearChat = async () => {
    handleStopGeneration()
    try {
      await fetch("/api/chat/messages", { method: "DELETE" })
    } catch (err) {
      console.error("Gagal menghapus riwayat chat di server:", err)
    }
    setChatMessages([createWelcomeMessage()])
  }

  const sendMessage = async (rawText: string) => {
    const userText = rawText.trim()
    if (!userText || isBusy) return

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: userText,
      timestamp: new Date(),
    }

    setChatMessages((prev) => [...prev, userMsg])
    setChatInput("")
    setIsChatLoading(true)

    const controller = new AbortController()
    abortControllerRef.current = controller
    const botMsgId = `bot-${Date.now()}`
    let createdBotBubble = false

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: userText }),
        signal: controller.signal,
      })

      if (!response.ok) {
        const contentType = response.headers.get("Content-Type") || ""
        if (contentType.includes("application/json")) {
          const data: { message?: string } = await response.json()
          throw new Error(data.message || "Terjadi kesalahan pada server AI.")
        }
        throw new Error("Gagal terhubung ke server AI.")
      }

      setIsChatLoading(false)
      setIsStreaming(true)
      createdBotBubble = true

      setChatMessages((prev) => [
        ...prev,
        {
          id: botMsgId,
          sender: "bot",
          text: "",
          timestamp: new Date(),
        },
      ])

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let botText = ""

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          botText += decoder.decode(value, { stream: true })
          setChatMessages((prev) => prev.map((msg) => (msg.id === botMsgId ? { ...msg, text: botText } : msg)))
        }
        const remaining = decoder.decode()
        if (remaining) {
          botText += remaining
          setChatMessages((prev) => prev.map((msg) => (msg.id === botMsgId ? { ...msg, text: botText } : msg)))
        }
      }

      if (!botText.trim()) {
        setChatMessages((prev) =>
          prev.map((msg) =>
            msg.id === botMsgId
              ? { ...msg, text: "Maaf, tidak ada respons yang diterima dari asisten AI." }
              : msg,
          ),
        )
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        // User membatalkan respons — hapus bubble kosong jika belum ada teks
        if (createdBotBubble) {
          setChatMessages((prev) => prev.filter((msg) => !(msg.id === botMsgId && !msg.text.trim())))
        }
        return
      }
      console.error("Chat error:", error)
      const errorMessage = error instanceof Error ? error.message : "Maaf, terjadi kesalahan koneksi atau server AI."
      if (createdBotBubble) {
        setChatMessages((prev) => prev.map((msg) => (msg.id === botMsgId ? { ...msg, text: errorMessage } : msg)))
      } else {
        setChatMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            sender: "bot",
            text: errorMessage,
            timestamp: new Date(),
          },
        ])
      }
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null
      }
      setIsChatLoading(false)
      setIsStreaming(false)
    }
  }

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault()
    await sendMessage(chatInput)
  }

  const showQuickPrompts = chatMessages.length <= 1 && !isBusy

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="chat-modal-title"
      aria-hidden={!isOpen}
      className={`fixed inset-0 z-50 flex items-center justify-center p-0 md:p-6 transition-all duration-300 ${
        isOpen ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"
      }`}
    >
      <div
        className={`absolute inset-0 bg-black/55 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
        onClick={onClose}
      />

      <div
        className={`bg-foreground w-full h-[100dvh] md:max-w-2xl md:h-[80dvh] md:rounded-xl md:border md:border-border-subtle overflow-hidden shadow-2xl z-10 flex flex-col transition-all duration-300 transform ${
          isOpen ? "translate-y-0 scale-100 opacity-100" : "translate-y-5 scale-[0.98] opacity-0"
        }`}
      >
        {/* Header */}
        <div className="flex justify-between items-center px-5 py-4 border-b border-border-subtle bg-foreground">
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`w-1.5 h-1.5 rounded-full ${isBusy ? "bg-accent animate-pulse" : "bg-accent"}`}
                aria-hidden="true"
              />
              <h3 id="chat-modal-title" className="font-display text-2xl font-bold uppercase tracking-tight text-text-primary leading-none">
                RYHAR ASSISTANT
              </h3>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-text-secondary mt-1 block">
              {isChatLoading
                ? "Waiting for Antigravity AI..."
                : isStreaming
                  ? "Streaming response..."
                  : "AI Portfolio Guide"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClearChat}
              aria-label="Hapus riwayat obrolan"
              className="cursor-pointer px-3 py-1.5 rounded-lg border border-border-subtle hover:border-text-primary font-mono text-[11px] uppercase tracking-[0.1em] text-text-secondary hover:text-text-primary transition-colors"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup obrolan"
              className="cursor-pointer w-9 h-9 rounded-lg bg-thirdary hover:bg-text-primary hover:text-background flex items-center justify-center text-text-primary transition-colors"
            >
              <svg className="w-4 h-4" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 scroll-smooth custom-scrollbar bg-background flex flex-col gap-3.5">
          {chatMessages.map((msg) => (
            <div key={msg.id} className={`flex w-full ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] rounded-xl px-4 py-3 ${
                  msg.sender === "user"
                    ? "bg-text-primary text-background rounded-br-xs"
                    : "bg-foreground border border-border-subtle text-text-primary rounded-bl-xs"
                }`}
              >
                {msg.sender === "user" ? (
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                ) : (
                  <div className="text-sm leading-relaxed overflow-hidden">
                    <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                      {msg.text}
                    </ReactMarkdown>
                  </div>
                )}
                <span
                  className={`font-mono text-[10px] mt-1.5 block ${
                    msg.sender === "user" ? "text-background/65" : "text-text-secondary"
                  }`}
                >
                  {msg.timestamp.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
            </div>
          ))}

          {isChatLoading && (
            <div className="flex w-full justify-start">
              <div className="bg-foreground border border-border-subtle rounded-xl px-4 py-3 text-xs font-mono text-text-secondary">
                Menghubungkan ke AI...
              </div>
            </div>
          )}

          {showQuickPrompts && (
            <div className="flex flex-wrap gap-2 pt-1">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="cursor-pointer text-xs font-medium px-3.5 py-2 rounded-lg bg-foreground border border-border-subtle hover:border-accent hover:text-accent text-text-secondary transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input */}
        <div className="px-4 pt-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-border-subtle bg-foreground">
          <form onSubmit={handleSendChat} className="flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Tanyakan seputar pengalaman atau proyek..."
              maxLength={1000}
              className="flex-1 min-w-0 min-h-[44px] bg-background border border-border-subtle focus:border-accent rounded-lg px-3.5 sm:px-4 py-2.5 text-base sm:text-sm focus:outline-none text-text-primary transition-colors"
              disabled={isBusy}
            />
            {isBusy ? (
              <button
                type="button"
                onClick={handleStopGeneration}
                aria-label="Hentikan respons AI"
                className="cursor-pointer min-h-[44px] px-4 sm:px-5 rounded-lg bg-thirdary hover:bg-text-primary text-text-primary hover:text-background font-mono text-xs font-semibold uppercase tracking-wider transition-colors shrink-0"
              >
                Stop
              </button>
            ) : (
              <button
                type="submit"
                aria-label="Kirim pesan"
                disabled={!chatInput.trim()}
                className="cursor-pointer min-h-[44px] px-4 sm:px-5 rounded-lg bg-accent hover:bg-accent-hover text-white font-mono text-xs font-semibold uppercase tracking-wider transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
              >
                Send
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  )
}
