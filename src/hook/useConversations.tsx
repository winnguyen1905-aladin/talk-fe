import { useState, useEffect, useCallback } from 'react';
import { IConversation, ConversationType } from '../api/User.int';
import { ConversationVm } from '../api/Chat.int';
import { 
  fetchConversationsAPI, 
  createConversation, 
  getConversationById,
  addParticipant,
  kickParticipant,
  leaveGroup,
  deleteConversation
} from '../api/Chat.api';
import useSocket from './useSocket';
import useApiState from './useApiState';
import user from '../components/store/accountContext';

interface UseConversationsOptions {
  onConversationSelect?: (conversation: IConversation) => void;
  onConversationUpdate?: (conversations: IConversation[]) => void;
}

export const useConversations = (options: UseConversationsOptions = {}) => {
  const { onConversationSelect, onConversationUpdate } = options;
  const { setupListeners, emit } = useSocket();
  
  const [conversations, setConversations] = useState<IConversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<ConversationVm | undefined>();
  const [listOnline, setListOnline] = useState<number[]>([]);
  
  const conversationsApi = useApiState<IConversation[]>({
    initialData: [],
    onSuccess: (data) => {
      setConversations(data);
      onConversationUpdate?.(data);
    },
  });

  const conversationDetailsApi = useApiState<ConversationVm>();

  // Map API response to conversation format
  const mapApiResponseToConversation = useCallback((item: any): IConversation => {
    const lastMsg = item.lastMessage;
    const content = lastMsg
      ? `${lastMsg.user?.firstName || "User"}: ${lastMsg.content}`
      : "";

    if (item.conversationType === ConversationType.FRIEND) {
      const otherParticipant = item.participants.find(
        (p: any) => p.userId !== user.id
      );
      const title = otherParticipant
        ? `${otherParticipant.user.firstName} ${otherParticipant.user.lastName}`
        : item.title;

      return {
        id: item.id,
        name: title,
        image: item.avatarUrl || "",
        msgTime: lastMsg?.createdAt ?? item.updatedAt,
        content,
        conversationType: item.conversationType,
        participants: item.participants,
      };
    } else {
      return {
        id: item.id,
        name: item.title,
        image: item.avatarUrl || "",
        msgTime: lastMsg?.createdAt ?? item.updatedAt,
        content,
        conversationType: item.conversationType,
        participants: item.participants,
      };
    }
  }, []);

  // Fetch conversations
  const fetchConversations = useCallback(async () => {
    await conversationsApi.execute(
      () => fetchConversationsAPI(),
      (response) => {
        const conversations = response.data?.result ?? [];
        return conversations
          .map(mapApiResponseToConversation)
          .sort((a: any, b: any) =>
            new Date(b.msgTime).getTime() - new Date(a.msgTime).getTime()
          );
      }
    );
  }, [conversationsApi, mapApiResponseToConversation]);

  // Fetch conversation details
  const fetchConversationDetails = useCallback(async (conversationId: number) => {
    const result = await conversationDetailsApi.execute(
      () => getConversationById(conversationId).then(res => res.json()),
      (response) => response.data
    );
    
    if (result) {
      setSelectedConversation(result.data);
    }
    
    return result?.data;
  }, [conversationDetailsApi]);

  // Create new conversation
  const createNewConversation = useCallback(async (
    title: string,
    participants: { userId: number; type: string }[]
  ) => {
    const body = {
      title: title || "New Conversation",
      channelId: 2,
      avatarUrl: "https://st.gamevui.vn/images/image/gamehanhdong/Songoku-bao-ve-size-111x111-znd.jpg",
      participants,
    };

    const result = await conversationsApi.execute(
      () => createConversation(body),
      (response) => {
        if (response.statusCode === 201) {
          const conversationData = response.data;
          const newConversation: IConversation = {
            id: conversationData.id,
            name: conversationData.title,
            image: conversationData.avatar_url,
            msgTime: conversationData.created_at,
            content: "",
            conversationType: ConversationType.GROUP,
            participants: conversationData.participants.map((p: any) => ({
              id: p.id,
              userId: p.user_id,
              name: `${p.user.firstName} ${p.user.lastName}`,
              type: p.type,
            })),
          };
          
          setConversations(prev => [newConversation, ...prev]);
          return newConversation;
        }
        throw new Error(response.message || 'Failed to create conversation');
      }
    );

    return result;
  }, [conversationsApi]);

  // Add participant to conversation
  const addParticipantToConversation = useCallback(async (
    conversationId: number,
    userId: number
  ) => {
    await addParticipant(conversationId, userId);
    await fetchConversations(); // Refresh conversations
  }, [fetchConversations]);

  // Remove participant from conversation
  const removeParticipant = useCallback(async (
    conversationId: number,
    participantId: number
  ) => {
    await kickParticipant(conversationId, participantId);
    await fetchConversations(); // Refresh conversations
  }, [fetchConversations]);

  // Leave group conversation
  const leaveGroupConversation = useCallback(async (conversationId: number) => {
    await leaveGroup(conversationId, user.id);
    await fetchConversations(); // Refresh conversations
  }, [fetchConversations]);

  // Delete conversation
  const deleteConversationById = useCallback(async (conversationId: number) => {
    await deleteConversation(conversationId);
    await fetchConversations(); // Refresh conversations
  }, [fetchConversations]);

  // Select conversation
  const selectConversation = useCallback((conversation: IConversation) => {
    onConversationSelect?.(conversation);
    fetchConversationDetails(conversation.id);
  }, [onConversationSelect, fetchConversationDetails]);

  // Set up socket listeners
  useEffect(() => {
    const socketEvents = {
      loadLastMessage: fetchConversations,
      listOnline: (data: { listOnline: number[] }) => {
        setListOnline(data.listOnline);
      },
      timerEvent: () => {
        // Handle timer events if needed
      },
    };

    setupListeners(socketEvents);
  }, [fetchConversations, setupListeners]);

  // Initial fetch
  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  return {
    // State
    conversations,
    selectedConversation,
    listOnline,
    loading: conversationsApi.loading,
    error: conversationsApi.error,
    detailsLoading: conversationDetailsApi.loading,

    // Actions
    fetchConversations,
    fetchConversationDetails,
    createNewConversation,
    addParticipantToConversation,
    removeParticipant,
    leaveGroupConversation,
    deleteConversationById,
    selectConversation,

    // Utils
    isOnline: (conversationId: number) => listOnline.includes(conversationId),
    getConversationById: (id: number) => conversations.find(c => c.id === id),
  };
};

export default useConversations; 
