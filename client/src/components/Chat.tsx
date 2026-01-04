import { useEffect, useRef, useState } from 'react'
import { ChatMessage } from './GameRoom'
import './Chat.css'

interface ChatProps {
    messages: ChatMessage[]
    onSendMessage: (message: string) => void
    canGuess: boolean
}

function Chat({ messages, onSendMessage, canGuess }: ChatProps) {
    const [input, setInput] = useState('')
    const messagesEndRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (input.trim() && canGuess) {
            onSendMessage(input)
            setInput('')
        }
    }

    return (
        <div className="chat">
            <div className="chat-header">
                <h3 className="chat-title">Chat</h3>
            </div>

            <div className="chat-messages">
                {messages.map((msg) => (
                    <div
                        key={msg.id}
                        className={`chat-message ${msg.isSystem ? 'system' : ''} ${msg.isCorrect ? 'correct' : ''}`}
                    >
                        {!msg.isSystem && (
                            <span className="message-author">{msg.playerName}:</span>
                        )}
                        <span className="message-text">{msg.message}</span>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSubmit} className="chat-input-form">
                <input
                    type="text"
                    className="input chat-input"
                    placeholder={canGuess ? "Type your guess..." : "You're drawing!"}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    disabled={!canGuess}
                    maxLength={100}
                />
                <button
                    type="submit"
                    className="btn btn-primary send-btn"
                    disabled={!canGuess || !input.trim()}
                >
                    Send
                </button>
            </form>
        </div>
    )
}

export default Chat
