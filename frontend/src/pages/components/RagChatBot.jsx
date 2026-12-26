import { Component, useState } from 'react'
import './RagChatBot.css'
import ReactMarkdown from 'react-markdown'

function SmartBankLogo() {
    return (
        <svg className="sb-logo" viewBox="262 128 852 896" aria-hidden="true">
            <path
                fill="#0a1530"
                fillRule="evenodd"
                d="M622 222Q646 213 670 222L990 343Q1012 352 1012 383V550C1012 760 880 900 665 1007Q646 1015 628 1007C412 900 278 760 278 550V383Q278 352 302 343ZM646 296L353 405V550C353 715 466 835 646 930C825 835 938 715 938 550V405Z"
            />
            <path fill="#02c27c" d="M387 454H716V383L872 501L716 615V545H387Z" />
            <path fill="#0a1530" d="M882 645H594V579L444 690L594 801V730H882Z" />
            <path fill="#02c27c" d="M1006 137C1022 214 1030 225 1104 240C1030 255 1022 270 1006 343C990 270 982 255 909 240C982 225 990 214 1006 137Z" />
        </svg>
    )
}

// Remembers a dismissed greeting after the chat is opened and closed
let greetingDismissed = false

function ChatLauncher({ onOpen }) {
    const [showGreeting, setShowGreeting] = useState(!greetingDismissed)

    return (
        <div className="chat-launcher">
            {showGreeting && (
                <div className="chat-greeting">
                    <button type="button" className="chat-greeting-text" onClick={onOpen}>
                        <strong>SmartBank AI</strong>
                        <span>👋 Hi! How can I help you today?</span>
                    </button>
                    <button
                        type="button"
                        className="chat-greeting-close"
                        onClick={() => {
                            greetingDismissed = true
                            setShowGreeting(false)
                        }}
                        aria-label="Dismiss greeting"
                    >
                        ✕
                    </button>
                </div>
            )}

            <button type="button" className="chat-bubble" onClick={onOpen} aria-label="Chat with SmartBank AI">
                <SmartBankLogo />
                <span className="chat-online-dot" />
            </button>
        </div>
    )
}

class RagChatBot extends Component {
    state = {
        isOpen: false,
        question: '',
        messages: [
            {
                id: 1,
                text: 'Hello! Welcome to SmartBank. How can I help you today?',
                sender: 'bot'
            }
        ],
        isLoading: false,
        error: ''
    }

    sendQuestionToAI = async question => {
        try {
            this.setState({
                isLoading: true,
                error: '',
            })

            const response = await fetch(
                `${import.meta.env.VITE_AI_API_URL}/ask`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        question: question,
                    }),
                },
            )

            if (!response.ok) {
                throw new Error('Failed to get a response from AI')
            }

            const data = await response.json()

            const botMessage = {
                id: Date.now(),
                text: data.answer,
                sources: data.sources || [],
                sender: 'bot',
            }

            this.setState(prevState => ({
                messages: [...prevState.messages, botMessage],
            }))

        } catch (error) {
            this.setState({
                error: 'Unable to connect to SmartBank AI. Please try again.',
            })
        } finally {
            this.setState({
                isLoading: false,
            })
        }
    }

    handleInputChange = event => {
        this.setState({
            question: event.target.value,
        })
    }

    handleSendMessage = () => {
        const { question, messages } = this.state

        if (question.trim() === '') {
            return
        }

        const userMessage = {
            id: Date.now(),
            text: question.trim(),
            sender: 'user',
        }

        this.setState(prevState => ({
            messages: [...prevState.messages, userMessage],
            question: '',
        }), () => {
            this.sendQuestionToAI(userMessage.text)
        },
        )
    }

    toggleChat = () => {
        this.setState(prevState => ({
            isOpen: !prevState.isOpen,
        }))
    }

    render() {
        const { isOpen, question, messages, isLoading, error } = this.state

        return (
            <div className="chatbot-container">
                {isOpen ? (
                    <div className="chatbot-window">
                        <div className="chatbot-header">
                            <div className="chatbot-brand">
                                <SmartBankLogo />
                                <div>
                                    <h2>SmartBank AI</h2>
                                    <p>Banking Assistant</p>
                                </div>
                            </div>

                            <button onClick={this.toggleChat}>
                                ✕
                            </button>
                        </div>

                        <div className="chatbot-messages">
                            {messages.map(message => (
                                <div
                                    key={message.id}
                                    className={
                                        message.sender === 'user' ? 'user-message' : 'bot-message'
                                    }
                                >
                                    {message.sender === 'bot' ? (
                                        <>
                                            <ReactMarkdown>
                                                {message.text}
                                            </ReactMarkdown>
                                            {message.sources && message.sources.length > 0 && (
                                                <div className="bot-sources">
                                                    <span>Sources:</span>{' '}
                                                    {message.sources
                                                        .map(s => `${s.source} (p.${s.page})`)
                                                        .join(', ')}
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        message.text
                                    )}
                                </div>
                            ))}

                            {isLoading && (
                                <div className="typing-indicator">
                                    SmartBank AI is typing...
                                </div>
                            )}

                            {error && (
                                <div className="chatbot-error">
                                    {error}
                                </div>
                            )}
                        </div>
                        <div className="chatbot-input-container">
                            <input
                                type="text"
                                placeholder="Ask me about SmartBank policies..."
                                value={question}
                                onChange={this.handleInputChange}
                                onKeyDown={event => {
                                    if (event.key === 'Enter') {
                                        this.handleSendMessage()
                                    }
                                }}
                            />

                            <button onClick={this.handleSendMessage}>
                                Send
                            </button>
                        </div>
                    </div>
                ) : (
                    <ChatLauncher onOpen={this.toggleChat} />
                )}
            </div>
        )
    }
}

export default RagChatBot