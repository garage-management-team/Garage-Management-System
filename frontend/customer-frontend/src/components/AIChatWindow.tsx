import { useEffect, useRef } from 'react';
import {
  Avatar,
  Button,
  Input,
  Typography,
  Tooltip,
} from 'antd';

import {
  RobotOutlined,
  UserOutlined,
  SendOutlined,
} from '@ant-design/icons';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import './AIChatWindow.css';

const { Text } = Typography;
const { TextArea } = Input;

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface AIChatWindowProps {
  messages: ChatMessage[];
  input: string;
  loading: boolean;
  onInputChange: (value: string) => void;
  onSend: () => void;
  onSuggestionClick: (suggestion: string) => void;
}

const suggestions = [
  'Show my personal information',
  'Show my registered vehicles',
  'What services does your garage offer?',
];

const AIChatWindow = ({
  messages,
  input,
  loading,
  onInputChange,
  onSend,
  onSuggestionClick,
}: AIChatWindowProps) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
    });
  }, [messages, loading]);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();

      if (input.trim() && !loading) {
        onSend();
      }
    }
  };

  return (
    <div className="ai-chat-window">

      {/* Messages Area */}
      <div className="ai-chat-messages">

        {/* Welcome Screen */}
        {messages.length === 0 && (
          <div className="ai-welcome-container">

            <Avatar
              size={64}
              icon={<RobotOutlined />}
              className="ai-welcome-avatar"
            />

            <Typography.Title level={4}>
              Hello! How can I help you?
            </Typography.Title>

            <Text type="secondary">
              I am your AutoCare AI Assistant. Ask me about
              your vehicles, garage services, or vehicle maintenance.
            </Text>

            <div className="ai-suggestions">
              <Text strong>Try asking:</Text>

              {suggestions.map((suggestion) => (
                <Button
                  key={suggestion}
                  className="ai-suggestion-button"
                  onClick={() => onSuggestionClick(suggestion)}
                  disabled={loading}
                >
                  {suggestion}
                </Button>
              ))}
            </div>

          </div>
        )}

        {/* Chat Messages */}
        {messages.map((message) => {
          const isUser = message.role === 'user';

          return (
            <div
              key={message.id}
              className={`ai-message-row ${
                isUser ? 'user-message-row' : 'assistant-message-row'
              }`}
            >

              {!isUser && (
                <Avatar
                  icon={<RobotOutlined />}
                  className="ai-message-avatar"
                />
              )}

              <div
                className={`ai-message-bubble ${
                  isUser
                    ? 'user-message-bubble'
                    : 'assistant-message-bubble'
                }`}
              >

                <div className="message-content">

                  {isUser ? (
                    <div className="user-message-text">
                      {message.content}
                    </div>
                  ) : (
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        table: ({ children }) => (
                          <div className="markdown-table-wrapper">
                            <table>{children}</table>
                          </div>
                        ),
                        a: ({ children, href }) => (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {children}
                          </a>
                        ),
                      }}
                    >
                      {message.content}
                    </ReactMarkdown>
                  )}

                </div>

                <div className="ai-message-time">
                  {formatTime(message.timestamp)}
                </div>

              </div>

              {isUser && (
                <Avatar
                  icon={<UserOutlined />}
                  className="user-message-avatar"
                />
              )}

            </div>
          );
        })}

        {/* Typing Indicator */}
        {loading && (
          <div className="ai-message-row assistant-message-row">

            <Avatar
              icon={<RobotOutlined />}
              className="ai-message-avatar"
            />

            <div className="ai-typing-bubble">
              <span />
              <span />
              <span />
            </div>

          </div>
        )}

        <div ref={messagesEndRef} />

      </div>

      {/* Input Area */}
      <div className="ai-chat-input-container">

        <div className="ai-chat-input-box">

          <TextArea
            value={input}
            onChange={(event) => onInputChange(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask me anything..."
            autoSize={{ minRows: 1, maxRows: 4 }}
            disabled={loading}
            className="ai-chat-textarea"
          />

          <Tooltip title="Send message">
            <Button
              type="primary"
              shape="circle"
              icon={<SendOutlined />}
              onClick={onSend}
              disabled={!input.trim() || loading}
              className="ai-send-button"
            />
          </Tooltip>

        </div>

        <Text className="ai-disclaimer">
          AI can make mistakes. Please verify important information.
        </Text>

      </div>

    </div>
  );
};

export default AIChatWindow;