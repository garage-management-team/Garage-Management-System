import { useState } from 'react';

import {
  FloatButton,
  Drawer,
  message as antMessage,
} from 'antd';

import {
  MessageOutlined,
  CloseOutlined,
  RobotOutlined,
} from '@ant-design/icons';

import AIChatWindow from './AIChatWindow';

import type { ChatMessage } from './AIChatWindow';

import { sendAIMessage } from '../services/aiService';

const AIChatButton = () => {

  const [open, setOpen] = useState(false);

  const [input, setInput] = useState('');

  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const [loading, setLoading] = useState(false);

  // Create one conversation ID for this chat session.
  const [conversationId] = useState(
    () => crypto.randomUUID()
  );

  const handleSend = async (messageText?: string) => {

    const trimmedMessage = (messageText ?? input).trim();

    if (!trimmedMessage || loading) {
      return;
    }

    // Create customer message.
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: trimmedMessage,
      timestamp: new Date(),
    };

    setMessages((previousMessages) => [
      ...previousMessages,
      userMessage,
    ]);

    setInput('');

    setLoading(true);

    try {

      // Send message to Spring Boot backend.
      const response = await sendAIMessage({
        conversationId,
        message: trimmedMessage,
      });

      // Create AI response.
      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: response.response,
        timestamp: new Date(),
      };

      setMessages((previousMessages) => [
        ...previousMessages,
        assistantMessage,
      ]);

    } catch (error) {

      console.error('AI chat request failed:', error);

      const errorMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content:
          'Sorry, I could not process your request. Please try again.',
        timestamp: new Date(),
      };

      setMessages((previousMessages) => [
        ...previousMessages,
        errorMessage,
      ]);

      antMessage.error(
        'Unable to connect to AI Assistant.'
      );

    } finally {

      setLoading(false);

    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    handleSend(suggestion);
  };

  return (
    <>

      {/* Floating AI Button */}
      <FloatButton
        className="ai-chat-float-button"
        icon={
          open
            ? <CloseOutlined />
            : <MessageOutlined />
        }
        type="primary"
        tooltip="AI Assistant"
        onClick={() => setOpen((previous) => !previous)}
        style={{
          right: 24,
          bottom: 24,
          zIndex: 1000,
        }}
      />

      {/* AI Chat Drawer */}
      <Drawer
        className="ai-chat-drawer"
        title={
          <div className="ai-drawer-header">

            <div className="ai-drawer-icon">
              <RobotOutlined />
            </div>

            <div>
              <div className="ai-drawer-title">
                AutoCare AI Assistant
              </div>

              <small className="ai-drawer-status">
                Online · Here to help
              </small>
            </div>

          </div>
        }
        placement="right"
        width={480}
        open={open}
        onClose={() => setOpen(false)}
        styles={{
          body: {
            padding: 0,
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            overflow: 'hidden',
          },
        }}
      >

        <AIChatWindow
          messages={messages}
          input={input}
          loading={loading}
          onInputChange={setInput}
          onSend={() => handleSend()}
          onSuggestionClick={handleSuggestionClick}
        />

      </Drawer>

    </>
  );
};

export default AIChatButton;