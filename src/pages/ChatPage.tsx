import { useState, useRef, useEffect } from 'react'
import PixelCard from '../components/ui/PixelCard'
import PixelButton from '../components/ui/PixelButton'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    { id: 'welcome', role: 'assistant', content: '你好！我是你的 AI 成长助手。有什么我可以帮你的吗？比如：\n• 帮你分析今天的习惯表现\n• 给你一些创作灵感\n• 聊聊最近的感受' },
  ])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight)
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || sending) return
    const userMsg: Message = { id: crypto.randomUUID(), role: 'user', content: input.trim() }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setSending(true)

    // Simulate AI response (placeholder until API key is configured)
    setTimeout(() => {
      const aiMsg: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: `收到你的消息了！\n\n目前 AI 对话功能已就绪，你可以配置 Anthropic API Key 来接入真实的 Claude 对话。\n\n在 settings 中设置你的 API Key 后，我将可以：\n• 作为你的 RPG 冒险向导\n• 分析习惯数据给出建议\n• 提供美术创作灵感\n• 生成随机支线任务`,
      }
      setMessages((prev) => [...prev, aiMsg])
      setSending(false)
    }, 800)
  }

  return (
    <div className="flex flex-col h-[calc(100vh-180px)] pb-16 md:pb-0">
      <h2 className="font-pixel text-lg text-rpg-gold mb-4">AI 对话</h2>

      <PixelCard className="flex-1 flex flex-col min-h-0">
        <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-3 pr-2">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`pixel-border-sm p-3 max-w-[85%] ${
                msg.role === 'user'
                  ? 'ml-auto bg-rpg-xp/10 border-rpg-xp/30'
                  : 'mr-auto bg-rpg-surface'
              }`}
            >
              <span className="font-pixel text-[8px] text-rpg-text/40 block mb-1">
                {msg.role === 'user' ? '你' : '🤖 AI助手'}
              </span>
              <p className="font-mono text-sm text-rpg-text/80 whitespace-pre-wrap">{msg.content}</p>
            </div>
          ))}
          {sending && (
            <div className="pixel-border-sm p-3 mr-auto bg-rpg-surface max-w-[85%]">
              <span className="font-pixel text-[8px] text-rpg-text/40 block mb-1">🤖 AI助手</span>
              <span className="font-mono text-sm text-rpg-text/50 animate-pulse">...</span>
            </div>
          )}
        </div>

        <div className="flex gap-2 mt-3 pt-3 border-t border-rpg-text/10">
          <input
            className="pixel-input flex-1 text-sm"
            placeholder="输入消息..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
          <PixelButton variant="gold" onClick={handleSend} disabled={sending}>
            发送
          </PixelButton>
        </div>
      </PixelCard>
    </div>
  )
}
