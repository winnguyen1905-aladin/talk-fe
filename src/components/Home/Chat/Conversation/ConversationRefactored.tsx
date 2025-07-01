import React, { useEffect, useState, MouseEvent } from "react";
import { useAccount } from "../../../store/accountContext";
import { useConversation } from "../../../../hook/ConversationContext";
import useConversations from "../../../../hook/useConversations";
import useFriends from "../../../../hook/useFriends";
import useSocket from "../../../../hook/useSocket";
import { ConversationType, IConversation } from "../../../../api/User.int";

export function Conversation() {
  const { conversationId, setConversationId, isShowRecent, setIsShowRecent } =
    useConversation();
  const { emit } = useSocket();
  const { user } = useAccount();

  // UI state
  const [showAddFriend, setShowAddFriend] = useState(false);
  const [email, setEmail] = useState("");
  const [showFriendRequests, setShowFriendRequests] = useState(false);
  const [showCreateConversation, setShowCreateConversation] = useState(false);
  const [conversationTitle, setConversationTitle] = useState("");
  const [showFriendSelection, setShowFriendSelection] = useState(false);
  const [selectedFriends, setSelectedFriends] = useState<any[]>([]);

  // Custom hooks
  const {
    conversations,
    listOnline,
    loading: conversationsLoading,
    createNewConversation,
    selectConversation,
    isOnline
  } = useConversations({
    onConversationSelect: (conversation) => {
      setConversationId(conversation.id);
    }
  });

  const {
    friends,
    friendRequests,
    pendingRequests,
    sendFriendRequest,
    handleFriendAction,
    loading: friendsLoading
  } = useFriends({
    onFriendUpdate: () => {
      // Refresh conversations when friends are updated
    }
  });

  // Set initial conversation
  useEffect(() => {
    if (conversations.length > 0 && !conversationId) {
      setConversationId(conversations[0].id);
    }
  }, [conversations, conversationId, setConversationId]);

  const handleClick = (e: MouseEvent<HTMLDivElement>) => {
    const target = (e.target as HTMLElement).closest(
      ".recent-item"
    ) as HTMLElement | null;
    
    if (target) {
      // Remove current selection
      const currentSelected = document.querySelector(".current-recent");
      if (currentSelected) {
        currentSelected.classList.remove("current-recent");
      }
      
      // Add selection to clicked item
      target.classList.add("current-recent");
      
      const targetId = target.getAttribute("data-id") || "";
      const conversation = conversations.find(c => c.id === parseInt(targetId));
      
      if (conversation) {
        selectConversation(conversation);
        setIsShowRecent(false);
      }
    }
  };

  const handleAddFriend = async () => {
    if (!email.trim()) return;
    
    const result = await sendFriendRequest(email);
    if (result) {
      alert("Friend request sent successfully!");
      setEmail("");
      setShowAddFriend(false);
    }
  };

  const handleCreateConversation = async () => {
    if (selectedFriends.length === 0) {
      alert("Please select at least one friend");
      return;
    }

    const participants = selectedFriends.map((friend) => ({
      userId: friend.id,
      type: "MEMBER",
    }));

    const result = await createNewConversation(conversationTitle, participants);
    if (result) {
      setShowCreateConversation(false);
      setShowFriendSelection(false);
      setSelectedFriends([]);
      setConversationTitle("");
    }
  };

  const handleFriendRequestAction = async (requestId: number, accept: boolean) => {
    const action = accept ? 'accept' : 'reject';
    const result = await handleFriendAction(requestId, action);
    if (result) {
      // Handle successful action
    }
  };

  const toggleFriendSelection = (friend: any) => {
    setSelectedFriends((prev) => {
      const isSelected = prev.some((f) => f.id === friend.id);
      if (isSelected) {
        return prev.filter((f) => f.id !== friend.id);
      } else {
        return [...prev, friend];
      }
    });
  };

  const handleImageClick = (conversation: IConversation, e: MouseEvent) => {
    e.stopPropagation();
    // Handle image click if needed
  };

  return (
    <div className="w-full h-full bg-gray-100 flex flex-col border-r border-gray-100 max-w-[380px] min-w-[320px] overflow-y-auto border rounded">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-[#0088cc] gap-3">
        <span className="text-lg font-semibold text-white">Chats</span>
        <div className="flex gap-2">
          <button
            className="bg-[#4fbc6b] hover:bg-[#43a85c] text-white rounded-full px-3 py-1 text-sm font-medium"
            onClick={() => setShowAddFriend(!showAddFriend)}
          >
            Add Friend
          </button>
          <button
            className="bg-[#4fbc6b] hover:bg-[#43a85c] text-white rounded-full px-3 py-1 text-sm font-medium"
            onClick={() => setShowCreateConversation(!showCreateConversation)}
          >
            New Chat
          </button>
          <button
            className="bg-[#4fbc6b] hover:bg-[#43a85c] text-white rounded-full px-3 py-1 text-sm font-medium relative"
            onClick={() => setShowFriendRequests(!showFriendRequests)}
          >
            Requests
            {pendingRequests.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full px-1.5 py-0.5 text-xs min-w-[18px] h-[18px] flex items-center justify-center">
                {pendingRequests.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Add Friend Modal */}
      {showAddFriend && (
        <div className="absolute z-50 left-1/2 top-1/4 -translate-x-1/2 bg-[#232d36] rounded-lg shadow-lg p-6 w-80 flex flex-col gap-3">
          <h3 className="text-white font-semibold mb-2">Add Friend</h3>
          <input
            type="email"
            placeholder="Enter email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded px-3 py-2 bg-[#2a3942] text-white border border-[#4fbc6b] focus:outline-none"
          />
          <div className="flex gap-2">
            <button
              className="flex-1 bg-[#4fbc6b] hover:bg-[#43a85c] text-white rounded px-3 py-2"
              onClick={handleAddFriend}
              disabled={friendsLoading}
            >
              {friendsLoading ? "Sending..." : "Send Request"}
            </button>
            <button
              className="flex-1 bg-[#232d36] hover:bg-[#2a3942] text-white rounded px-3 py-2 border border-[#4fbc6b]"
              onClick={() => setShowAddFriend(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Create Conversation Modal */}
      {showCreateConversation && (
        <div className="absolute z-50 left-1/2 top-1/4 -translate-x-1/2 bg-[#232d36] rounded-lg shadow-lg p-6 w-96 flex flex-col gap-3">
          <h3 className="text-lg font-semibold text-white mb-2">Create New Chat</h3>
          <input
            type="text"
            placeholder="Enter chat title"
            value={conversationTitle}
            onChange={(e) => setConversationTitle(e.target.value)}
            className="rounded px-3 py-2 bg-[#2a3942] text-white border border-[#4fbc6b] focus:outline-none"
          />
          {!showFriendSelection ? (
            <button
              className="bg-[#4fbc6b] hover:bg-[#43a85c] text-white rounded px-3 py-2"
              onClick={() => setShowFriendSelection(true)}
            >
              Select Friends
            </button>
          ) : (
            <div>
              <h4 className="text-white font-medium mb-1">Select Friends</h4>
              <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto mb-2">
                {friends.map((friendship) => {
                  const friend = user && friendship.requesterId === user.id 
                    ? friendship.receiver 
                    : friendship.requester;
                  
                  return (
                    <div
                      key={friendship.id}
                      className={`cursor-pointer px-2 py-1 rounded-full border text-sm ${
                        selectedFriends.some((f) => f.id === friend.id)
                          ? "bg-[#4fbc6b] text-white border-[#4fbc6b]"
                          : "bg-[#2a3942] text-white border-[#4fbc6b] hover:bg-[#4fbc6b] hover:text-white"
                      }`}
                      onClick={() => toggleFriendSelection(friend)}
                    >
                      {friend.firstName} {friend.lastName}
                    </div>
                  );
                })}
              </div>
              <div className="text-xs text-gray-300 mb-2">
                Selected: {selectedFriends.length}
              </div>
            </div>
          )}
          <div className="flex gap-2">
            <button
              className="flex-1 bg-[#4fbc6b] hover:bg-[#43a85c] text-white rounded px-3 py-2"
              onClick={handleCreateConversation}
              disabled={conversationsLoading}
            >
              {conversationsLoading ? "Creating..." : "Create"}
            </button>
            <button
              className="flex-1 bg-[#232d36] hover:bg-[#2a3942] text-white rounded px-3 py-2 border border-[#4fbc6b]"
              onClick={() => {
                setShowCreateConversation(false);
                setShowFriendSelection(false);
                setSelectedFriends([]);
                setConversationTitle("");
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Friend Requests Modal */}
      {showFriendRequests && (
        <div className="absolute z-50 left-1/2 top-1/4 -translate-x-1/2 bg-[#232d36] rounded-lg shadow-lg p-6 w-96 flex flex-col gap-3">
          <h3 className="text-lg font-semibold text-white mb-2">Friend Requests</h3>
          <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
            {pendingRequests.length === 0 && (
              <div className="text-gray-400 text-center">No pending friend requests</div>
            )}
            {pendingRequests.map((request) => (
              <div key={request.id} className="flex items-center justify-between bg-[#2a3942] rounded px-3 py-2">
                <div>
                  <div className="text-white font-medium">
                    {request.requester.firstName} {request.requester.lastName}
                  </div>
                  <div className="text-xs text-gray-400">{request.requester.email}</div>
                </div>
                <div className="flex gap-1">
                  <button
                    className="bg-[#4fbc6b] hover:bg-[#43a85c] text-white rounded px-2 py-1 text-xs"
                    onClick={() => handleFriendRequestAction(request.id, true)}
                    disabled={friendsLoading}
                  >
                    Accept
                  </button>
                  <button
                    className="bg-[#ff5c5c] hover:bg-[#e44c4c] text-white rounded px-2 py-1 text-xs"
                    onClick={() => handleFriendRequestAction(request.id, false)}
                    disabled={friendsLoading}
                  >
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
          <button
            className="bg-[#232d36] hover:bg-[#2a3942] text-white rounded px-3 py-2 border border-[#4fbc6b] mt-2"
            onClick={() => setShowFriendRequests(false)}
          >
            Close
          </button>
        </div>
      )}

      {/* Conversation List */}
      <div className="flex-1 flex flex-col overflow-y-auto" onClick={handleClick}>
        {conversationsLoading ? (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#4fbc6b]"></div>
          </div>
        ) : conversations.length === 0 ? (
          <div className="flex justify-center items-center py-8 text-gray-400">
            <span>No conversations yet</span>
          </div>
        ) : (
          conversations.map((item) => (
            <div
              className={`recent-item flex items-center gap-3 px-6 py-3 cursor-pointer hover:bg-[#232d36] transition ${
                conversationId === item.id ? "bg-[#232d36] current-recent" : ""
              }`}
              data-id={item.id}
              key={item.id}
            >
              <div
                className="relative"
                onClick={(e) => handleImageClick(item, e)}
              >
                <img
                  src={"/user/friend.png"}
                  alt="avatar"
                  className="w-12 h-12 rounded-full object-cover border border-[#4fbc6b]"
                />
                {isOnline(item.id) ? (
                  <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#232d36] bg-[#4fbc6b]" />
                ) : (
                  <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#232d36] bg-gray-400" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-white font-medium truncate">{item.name}</span>
                  <span className="text-xs text-gray-400 ml-2">
                    {item.msgTime
                      ? new Date(item.msgTime).toLocaleTimeString([], { 
                          hour: "2-digit", 
                          minute: "2-digit" 
                        })
                      : ""}
                  </span>
                </div>
                <div className="text-sm text-gray-400 truncate">
                  <span className="italic">{item.content}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Conversation; 
