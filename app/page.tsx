'use client'

import { useState, useRef, useEffect } from 'react'
import { MessageCircle, X, Send, Loader2, ChevronDown, MinusSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

// Agent configuration
const AGENT_ID = '695b77fe457887dd859fa751'

// Types
interface Message {
  id: string
  type: 'user' | 'agent'
  content: string
  timestamp: Date
}

interface AgentResponse {
  status: 'success' | 'error'
  result?: string
  conversation_context?: unknown
  knowledge_source?: string
  confidence_level?: number
}

// Sample conversation data for demo
const SAMPLE_CONVERSATIONS: Message[] = [
  {
    id: '1',
    type: 'agent',
    content: 'Hello! Welcome to our customer support. I\'m here to help you with any questions about your account or services. How can I assist you today?',
    timestamp: new Date(Date.now() - 5 * 60000)
  },
  {
    id: '2',
    type: 'user',
    content: 'How do I reset my password?',
    timestamp: new Date(Date.now() - 4 * 60000)
  },
  {
    id: '3',
    type: 'agent',
    content: 'To reset your password, follow these steps:\n\n1. Click on "Forgot Password" on the login page\n2. Enter your email address\n3. Check your email for a reset link\n4. Click the link and create a new password\n5. You can now log in with your new password\n\nIf you don\'t receive the email within 5 minutes, check your spam folder.',
    timestamp: new Date(Date.now() - 3 * 60000)
  },
  {
    id: '4',
    type: 'user',
    content: 'What if I don\'t receive the reset email?',
    timestamp: new Date(Date.now() - 2 * 60000)
  },
  {
    id: '5',
    type: 'agent',
    content: 'If you don\'t receive the password reset email:\n\n1. First, check your spam/junk folder\n2. Make sure you entered the correct email address\n3. Wait a few minutes - sometimes emails take time to arrive\n4. If still no email, you can contact our support team directly\n5. We\'ll verify your identity and help you regain access\n\nAlternatively, you can try resetting from a different browser or device.',
    timestamp: new Date(Date.now() - 1 * 60000)
  }
]

// Typing indicator component
function TypingIndicator() {
  return (
    <div className="flex items-end gap-1 h-6">
      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
    </div>
  )
}

// Message display component
function MessageBubble({ message }: { message: Message }) {
  const isUser = message.type === 'user'
  const timeString = message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  return (
    <div className={cn('flex gap-3 mb-4', isUser ? 'justify-end' : 'justify-start')}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-1">
          <span className="text-blue-600 text-sm font-semibold">CS</span>
        </div>
      )}

      <div className={cn('max-w-xs lg:max-w-md', isUser && 'order-2')}>
        <div
          className={cn(
            'px-4 py-2 rounded-lg break-words whitespace-pre-wrap',
            isUser
              ? 'bg-blue-500 text-white rounded-br-none'
              : 'bg-gray-100 text-gray-900 rounded-bl-none'
          )}
        >
          {message.content}
        </div>
        <div className={cn('text-xs text-gray-500 mt-1 px-1', isUser && 'text-right')}>
          {timeString}
        </div>
      </div>
    </div>
  )
}

// Welcome card with quick questions
function WelcomeCard({ onQuestionClick }: { onQuestionClick: (question: string) => void }) {
  const quickQuestions = [
    'How do I reset my password?',
    'How can I update my profile?',
    'What if I don\'t receive the email?'
  ]

  return (
    <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 mb-6">
      <div className="mb-4">
        <MessageCircle className="h-8 w-8 text-blue-600 mb-2" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Welcome to Support</h2>
        <p className="text-gray-700 mb-4">
          Hi! I'm here to help. Ask me anything about your account or services.
        </p>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-semibold text-gray-700">Popular questions:</p>
        <div className="space-y-2">
          {quickQuestions.map((question, idx) => (
            <button
              key={idx}
              onClick={() => onQuestionClick(question)}
              className="w-full text-left px-3 py-2 bg-white rounded-lg hover:bg-blue-50 border border-blue-200 text-sm text-gray-700 transition-colors hover:text-blue-600"
            >
              {question}
            </button>
          ))}
        </div>
      </div>
    </Card>
  )
}

// Chat panel component
function ChatPanel({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>(SAMPLE_CONVERSATIONS)
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showWelcome, setShowWelcome] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Handle textarea resize
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px'
    }
  }, [input])

  const handleSendMessage = async (messageContent: string) => {
    if (!messageContent.trim()) return

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: messageContent.trim(),
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      // Call the agent API
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: messageContent.trim(),
          agent_id: AGENT_ID,
          user_id: 'demo-user',
          session_id: 'demo-session'
        })
      })

      const data = await response.json()

      // Parse agent response - handle different response formats
      let agentContent = 'Sorry, I couldn\'t process that request. Please try again.'

      // Extract the actual response text from the agent
      if (data.success && data.response) {
        // Handle response object with multiple fields
        if (typeof data.response === 'object' && data.response !== null) {
          // Try to get the 'response' field if it exists
          if (data.response.response && typeof data.response.response === 'string') {
            agentContent = data.response.response
          }
          // Try 'result' field
          else if (data.response.result && typeof data.response.result === 'string') {
            agentContent = data.response.result
          }
          // Try 'message' field
          else if (data.response.message && typeof data.response.message === 'string') {
            agentContent = data.response.message
          }
          // Try 'content' field
          else if (data.response.content && typeof data.response.content === 'string') {
            agentContent = data.response.content
          }
        }
        // Handle string response directly
        else if (typeof data.response === 'string') {
          agentContent = data.response
        }
      }
      // Fallback to raw_response if available
      else if (data.raw_response && typeof data.raw_response === 'string') {
        agentContent = data.raw_response
      }
      // Fallback to message field
      else if (data.message && typeof data.message === 'string') {
        agentContent = data.message
      }

      // Add agent response
      const agentMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'agent',
        content: agentContent,
        timestamp: new Date()
      }

      setMessages(prev => [...prev, agentMessage])
    } catch (error) {
      console.error('Error sending message:', error)

      // Add error message
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'agent',
        content: 'Sorry, I encountered an error while processing your request. Please try again later.',
        timestamp: new Date()
      }

      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleQuestionClick = (question: string) => {
    handleSendMessage(question)
    setShowWelcome(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage(input)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end justify-end p-4 z-40">
      {/* Chat Window */}
      <div className="w-full sm:w-96 h-[600px] bg-white rounded-lg shadow-2xl flex flex-col animate-in slide-in-from-bottom-4 duration-300">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 flex items-center justify-between rounded-t-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <MessageCircle className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-semibold">Customer Support</h3>
              <p className="text-xs text-blue-100">Always here to help</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowWelcome(!showWelcome)}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
              title="Toggle welcome"
            >
              <ChevronDown className="h-5 w-5" />
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
              title="Close chat"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-1 bg-white">
          {messages.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <WelcomeCard onQuestionClick={handleQuestionClick} />
            </div>
          ) : (
            <>
              {showWelcome && messages.length > 0 && (
                <div className="mb-4">
                  <WelcomeCard onQuestionClick={handleQuestionClick} />
                </div>
              )}

              {messages.map(message => (
                <MessageBubble key={message.id} message={message} />
              ))}

              {isLoading && (
                <div className="flex gap-3 mb-4">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-blue-600 text-sm font-semibold">CS</span>
                  </div>
                  <div className="bg-gray-100 text-gray-900 px-4 py-2 rounded-lg rounded-bl-none">
                    <TypingIndicator />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Input Area */}
        <div className="border-t border-gray-200 p-4 bg-gray-50 rounded-b-lg">
          <div className="flex gap-2">
            <Textarea
              ref={textareaRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your message... (Enter to send, Shift+Enter for new line)"
              className="resize-none max-h-[120px]"
              rows={1}
              disabled={isLoading}
            />
            <Button
              onClick={() => handleSendMessage(input)}
              disabled={!input.trim() || isLoading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 h-auto"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Powered by AI Support Agent
          </p>
        </div>
      </div>
    </div>
  )
}

// Main floating chat widget
export default function ChatApplication() {
  const [isOpen, setIsOpen] = useState(false)
  const [unreadCount] = useState(0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Main content area - demo */}
      <div className="flex items-center justify-center min-h-screen p-4">
        <div className="text-center max-w-2xl">
          <MessageCircle className="h-16 w-16 text-blue-600 mx-auto mb-4" />
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Customer Support Chat
          </h1>
          <p className="text-lg text-gray-700 mb-6">
            Click the chat button in the bottom-right corner to get started. Our AI-powered support team is ready to help you with any questions about your account or services.
          </p>

          <div className="bg-white rounded-lg shadow-md p-6 mb-6 text-left">
            <h2 className="font-semibold text-gray-900 mb-3">Features:</h2>
            <ul className="space-y-2 text-gray-700">
              <li className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">✓</span>
                <span>Instant responses powered by AI</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">✓</span>
                <span>Quick question suggestions</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">✓</span>
                <span>Conversation history and context</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">✓</span>
                <span>Mobile-friendly interface</span>
              </li>
            </ul>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
            <p className="text-sm text-blue-900">
              <strong>Pro Tip:</strong> Try asking "How do I reset my password?" or any other support question. The chatbot will search our knowledge base and provide helpful answers.
            </p>
          </div>
        </div>
      </div>

      {/* Chat Panel */}
      <ChatPanel isOpen={isOpen} onClose={() => setIsOpen(false)} />

      {/* Floating Chat Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'fixed bottom-6 right-6 w-16 h-16 rounded-full shadow-lg flex items-center justify-center transition-all duration-300 z-50',
          isOpen
            ? 'bg-blue-700 hover:bg-blue-800'
            : 'bg-blue-600 hover:bg-blue-700 animate-pulse'
        )}
        title={isOpen ? 'Close chat' : 'Open chat'}
      >
        {isOpen ? (
          <MinusSquare className="h-8 w-8 text-white" />
        ) : (
          <>
            <MessageCircle className="h-8 w-8 text-white" />
            {unreadCount > 0 && (
              <Badge className="absolute -top-2 -right-2 bg-red-500 text-white h-6 w-6 flex items-center justify-center rounded-full p-0 text-xs">
                {unreadCount}
              </Badge>
            )}
          </>
        )}
      </button>

      {/* Overlay when chat is open */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  )
}
