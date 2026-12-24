
import { Component } from 'react'
import './RagChatBot.css'
import ReactMarkdown from 'react-markdown'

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
                            <div>
                                <h2>SmartBank AI</h2>
                                <p>Banking Assistant</p>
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
                                        <ReactMarkdown>
                                            {message.text}
                                        </ReactMarkdown>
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
                    <button
                        className="chatbot-toggle-button"
                        onClick={this.toggleChat}
                    >
                        Chat with AI
                    </button>
                )}
            </div>
        )
    }
}

export default RagChatBot
