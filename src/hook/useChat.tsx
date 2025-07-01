import { useState, useEffect, useCallback, useRef } from 'react';
import { MessageDto, MessageResponse, ConversationType } from '../api/Chat.int';
import { getChatByConversationId, deleteChat } from '../api/Chat.api';
import useSocket from './useSocket';
import useApiState from './useApiState';
import user from '../components/store/accountContext';

interface UseChatOptions {
  conversationId?: number;
  onNewMessage?: (message: MessageDto) => void;
  onMessageDeleted?: (messageId: number) => void;
}

export const useChat = ({
  conversationId,
  onNewMessage,
  onMessageDeleted
}: UseChatOptions = {}) => {
  const { listen, emit, setupListeners } = useSocket();
  const [messages, setMessages] = useState<MessageDto[]>([]);
  const [userTyping, setUserTyping] = useState<number[]>([]);
  const [chatLimit, setChatLimit] = useState(15);
  const [autoScroll, setAutoScroll] = useState(true);
  const messagesRef = useRef<HTMLDivElement>(null);
  
  const messagesApi = useApiState<MessageDto[]>({
    initialData: [],
    onSuccess: (data) => setMessages(data),
  });

  // Fetch messages for a conversation
  const fetchMessages = useCallback(async (limit: number = chatLimit) => {
    if (!conversationId || conversationId === -1) {
      setMessages([]);
      return;
    }

    const result = await messagesApi.execute(
      () => getChatByConversationId(conversationId, limit).then(res => res.json()),
      (response: MessageResponse) => response.data?.result || []
    );

    if (result?.data?.result?.length === 0) {
      setMessages([]);
    }
  }, [conversationId, chatLimit, messagesApi]);

  // Send a message
  const sendMessage = useCallback((content: string, conversationType?: ConversationType) => {
    if (!conversationId || !content.trim()) return;

    const message: MessageDto = {
      conversationId,
      conversationType,
      messageType: 'text' as any,
      content: content.trim(),
    };

    emit('sendMessage', message);
    setAutoScroll(true);
  }, [conversationId, emit]);

  // Delete a message
  const deleteMessage = useCallback(async (messageId: number) => {
    if (!messageId) return false;

    try {
      await deleteChat(messageId);
      emit('delete_message', { otherId: conversationId });
      onMessageDeleted?.(messageId);
      return true;
    } catch (error) {
      console.error('Failed to delete message:', error);
      return false;
    }
  }, [conversationId, emit, onMessageDeleted]);

  // Handle typing
  const handleTyping = useCallback(() => {
    emit('typing', { otherId: conversationId });
  }, [conversationId, emit]);

  // Add a new message to the list
  const addMessage = useCallback((message: MessageDto) => {
    setMessages(prev => [...prev, message]);
    onNewMessage?.(message);
    setAutoScroll(true);
  }, [onNewMessage]);

  // Load more messages (pagination)
  const loadMoreMessages = useCallback(() => {
    setChatLimit(prev => prev + 20);
    setAutoScroll(false);
  }, []);

  // Set up socket listeners
  useEffect(() => {
    const socketEvents = {
      messageComing: (msg: MessageDto) => {
        if (msg.conversationId === conversationId) {
          addMessage(msg);
        }
      },
      typing: (data: { otherId: number }) => {
        if (!userTyping.includes(data.otherId)) {
          setUserTyping(prev => [...prev, data.otherId]);
          setTimeout(() => {
            setUserTyping(prev => prev.filter(id => id !== data.otherId));
          }, 3000);
        }
      },
    };

    setupListeners(socketEvents);
  }, [conversationId, userTyping, addMessage, setupListeners]);

  // Reset when conversation changes
  useEffect(() => {
    if (conversationId) {
      setAutoScroll(true);
      setChatLimit(15);
      fetchMessages();
    } else {
      setMessages([]);
    }
  }, [conversationId, fetchMessages]);

  // Auto scroll functionality
  useEffect(() => {
    if (autoScroll && messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }
  }, [messages, autoScroll]);

  // Handle scroll events
  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const target = e.target as HTMLDivElement;
    if (target.scrollTop === 0) {
      loadMoreMessages();
    } else if (target.scrollTop + window.innerHeight <= target.scrollHeight) {
      setAutoScroll(false);
    } else {
      setAutoScroll(true);
    }
  }, [loadMoreMessages]);

  return {
    // State
    messages,
    userTyping,
    autoScroll,
    chatLimit,
    loading: messagesApi.loading,
    error: messagesApi.error,
    messagesRef,

    // Actions
    sendMessage,
    deleteMessage,
    handleTyping,
    addMessage,
    loadMoreMessages,
    fetchMessages,
    handleScroll,
    setAutoScroll,

    // Utils
    isUserTyping: (userId: number) => userTyping.includes(userId),
    isMyMessage: (message: MessageDto) => message.user?.id === user.id,
  };
};

export default useChat; 
