import { useState, useCallback, useEffect } from 'react';
import { 
  FriendRequest,
  Friend,
  FriendRequestApiResponse,
  FriendRequestResponse 
} from '../api/User.int';
import {
  addFriend,
  fetchFriendRequestedAPI,
  fetchFriendsAPI,
  acceptFriendRequest,
  rejectFriendRequest,
  cancelFriendRequest,
  unfriend,
  getAllFriends
} from '../api/User.api';
import useApiState from './useApiState';
import user from '../components/store/accountContext';

interface UseFriendsOptions {
  pageSize?: number;
  onFriendUpdate?: () => void;
}

interface FriendData {
  id: number;
  requesterId: number;
  receiverId: number;
  status: "ACCEPTED" | "PENDING" | "REJECTED";
  createdAt: string;
  requester: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    isActive: boolean;
  };
  receiver: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    isActive: boolean;
  };
}

export const useFriends = (options: UseFriendsOptions = {}) => {
  const { pageSize = 4, onFriendUpdate } = options;
  
  const [friends, setFriends] = useState<FriendData[]>([]);
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    pageSize,
    totalPages: 1,
    totalElements: 0,
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [searchFields, setSearchFields] = useState<string[]>(["firstName", "lastName", "email"]);
  const [order, setOrder] = useState("desc");
  const [statusFilter, setStatusFilter] = useState<"ACCEPTED" | "PENDING" | "REJECTED">("ACCEPTED");

  const friendsApi = useApiState<FriendData[]>({
    initialData: [],
    onSuccess: (data) => setFriends(data),
  });

  const friendRequestsApi = useApiState<FriendRequest[]>({
    initialData: [],
    onSuccess: (data) => setFriendRequests(data),
  });

  const actionApi = useApiState();

  // Get the other friend from friendship data
  const getOtherFriend = useCallback((friendship: FriendData) => {
    if (friendship.requesterId === user.id) {
      return friendship.receiver;
    } else {
      return friendship.requester;
    }
  }, []);

  // Get friendship status for display
  const getFriendshipStatus = useCallback((friendship: FriendData) => {
    if (friendship.status === "ACCEPTED") {
      return "Friend";
    } else if (friendship.status === "PENDING") {
      if (friendship.requester.id === user.id) {
        return "Request Sent";
      } else {
        return "Request Received";
      }
    } else {
      return "Rejected";
    }
  }, []);

  // Fetch friends with filtering and pagination
  const fetchFriends = useCallback(async () => {
    await friendsApi.execute(
      () => getAllFriends(order, pagination.currentPage, pagination.pageSize, searchTerm, searchFields),
      (response) => {
        const friends: FriendData[] = response.data.result || [];
        const filteredFriends = friends.filter(friend => {
          if (statusFilter === 'ACCEPTED') {
            return friend.status === 'ACCEPTED' && 
                   (friend.requester.id === user.id || friend.receiver.id === user.id);
          }
          return friend.status === statusFilter && 
                 ((statusFilter === 'PENDING' && friend.receiver.id === user.id) ||
                  (statusFilter === 'REJECTED' && friend.receiver.id === user.id) ||
                  (friend.requester.id === user.id));
        });

        setPagination(prev => ({
          ...prev,
          totalPages: Math.ceil(filteredFriends.length / pagination.pageSize) || 1,
          totalElements: filteredFriends.length
        }));

        return filteredFriends;
      }
    );
  }, [friendsApi, order, pagination.currentPage, pagination.pageSize, searchTerm, searchFields, statusFilter]);

  // Fetch friend requests
  const fetchFriendRequests = useCallback(async (page: number = 1) => {
    await friendRequestsApi.execute(
      () => fetchFriendRequestedAPI(page),
      (response: any) => {
        if (response.statusCode === 200) {
          const friendData: FriendRequestResponse = response.data;
          setPagination(prev => ({
            ...prev,
            totalPages: friendData.totalPage
          }));
          return friendData.result;
        }
        return [];
      }
    );
  }, [friendRequestsApi]);

  // Add friend (send friend request)
  const sendFriendRequest = useCallback(async (email: string) => {
    const result = await actionApi.execute(
      () => addFriend({ email }).then(res => res.json()),
      (response) => {
        if (response.statusCode === 201) {
          fetchFriendRequests();
          onFriendUpdate?.();
          return true;
        }
        throw new Error(response.message || 'Failed to send friend request');
      }
    );
    return result;
  }, [actionApi, fetchFriendRequests, onFriendUpdate]);

  // Handle friend actions
  const handleFriendAction = useCallback(async (
    friendshipId: number,
    action: 'accept' | 'reject' | 'cancel' | 'unfriend',
    friendId?: number
  ) => {
    const result = await actionApi.execute(
      async () => {
        switch (action) {
          case 'accept':
            return await acceptFriendRequest(friendshipId);
          case 'reject':
            return await rejectFriendRequest(friendshipId);
          case 'cancel':
            return await cancelFriendRequest(friendshipId);
          case 'unfriend':
            if (!friendId) throw new Error('Friend ID is required for unfriending');
            return await unfriend(friendId);
          default:
            throw new Error('Invalid action');
        }
      },
      (response) => {
        if (response.statusCode === 200 || response.statusCode === 201) {
          fetchFriends();
          fetchFriendRequests();
          onFriendUpdate?.();
          return true;
        }
        throw new Error(response.message || `Failed to ${action} friend request`);
      }
    );
    return result;
  }, [actionApi, fetchFriends, fetchFriendRequests, onFriendUpdate]);

  // Pagination handlers
  const handlePageChange = useCallback((newPage: number) => {
    setPagination(prev => ({ ...prev, currentPage: newPage }));
  }, []);

  const handlePageSizeChange = useCallback((newSize: number) => {
    setPagination({
      currentPage: 1,
      pageSize: newSize,
      totalPages: Math.ceil(pagination.totalElements / newSize),
      totalElements: pagination.totalElements
    });
  }, [pagination.totalElements]);

  // Search and filter handlers
  const handleSearch = useCallback((term: string) => {
    setSearchTerm(term);
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  }, []);

  const handleOrderChange = useCallback((newOrder: string) => {
    setOrder(newOrder);
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  }, []);

  const handleStatusFilterChange = useCallback((status: "ACCEPTED" | "PENDING" | "REJECTED") => {
    setStatusFilter(status);
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  }, []);

  const handleSearchFieldToggle = useCallback((field: string) => {
    setSearchFields(prev => 
      prev.includes(field) 
        ? prev.filter(f => f !== field)
        : [...prev, field]
    );
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  }, []);

  // Effects
  useEffect(() => {
    fetchFriends();
  }, [fetchFriends]);

  useEffect(() => {
    fetchFriendRequests(pagination.currentPage);
  }, [fetchFriendRequests, pagination.currentPage]);

  // Get pending requests
  const pendingRequests = friendRequests.filter(req => req.status === "PENDING");

  return {
    // State
    friends,
    friendRequests,
    pendingRequests,
    pagination,
    searchTerm,
    searchFields,
    order,
    statusFilter,
    loading: friendsApi.loading || friendRequestsApi.loading,
    actionLoading: actionApi.loading,
    error: friendsApi.error || friendRequestsApi.error || actionApi.error,

    // Actions
    fetchFriends,
    fetchFriendRequests,
    sendFriendRequest,
    handleFriendAction,
    handlePageChange,
    handlePageSizeChange,
    handleSearch,
    handleOrderChange,
    handleStatusFilterChange,
    handleSearchFieldToggle,

    // Utils
    getOtherFriend,
    getFriendshipStatus,
    isOnline: (friend: any) => friend.isActive,
  };
};

export default useFriends; 
