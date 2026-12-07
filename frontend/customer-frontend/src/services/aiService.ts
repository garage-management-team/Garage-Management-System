import api from './api';
import type { ChatRequest, ChatResponse } from '../types/ai.types';

export const sendAIMessage = async (
  request: ChatRequest
): Promise<ChatResponse> => {

  const response = await api.post<ChatResponse>(
    '/ai/chat',
    request
  );

  return response.data;
};