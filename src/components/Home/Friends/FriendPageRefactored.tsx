import React from "react";
import user from "../../store/accountContext";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import useFriends from "../../../hook/useFriends";

const FriendPage: React.FC = () => {
  const {
    friends,
    pagination,
    searchTerm,
    searchFields,
    order,
    statusFilter,
    loading,
    actionLoading,
    error,
    handleFriendAction,
    handlePageChange,
    handlePageSizeChange,
    handleSearch,
    handleOrderChange,
    handleStatusFilterChange,
    handleSearchFieldToggle,
    getOtherFriend,
    getFriendshipStatus,
    isOnline
  } = useFriends({
    onFriendUpdate: () => {
      toast.success("Friends list updated");
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Search is handled by the hook automatically when searchTerm changes
  };

  const handleActionWithToast = async (
    friendshipId: number,
    action: 'accept' | 'reject' | 'cancel' | 'unfriend',
    friendId?: number
  ) => {
    try {
      const result = await handleFriendAction(friendshipId, action, friendId);
      if (result) {
        toast.success(`Friend request ${action}ed successfully`);
      }
    } catch (error: any) {
      toast.error(error?.message || `Failed to ${action} friend request`);
    }
  };

  const renderFriendActions = (friendship: any) => {
    const isCurrentUserRequester = friendship.requester.id === user.id;
    const otherFriend = getOtherFriend(friendship);
    const statusText = getFriendshipStatus(friendship);
    
    const statusClass = {
      'Friend': 'text-green-600 bg-green-50',
      'Request Sent': 'text-yellow-600 bg-yellow-50',
      'Request Received': 'text-blue-600 bg-blue-50',
      'Rejected': 'text-gray-500 bg-gray-100'
    }[statusText] || '';

    return (
      <div className="flex flex-col items-end gap-2 min-w-[120px]">
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 text-sm rounded-full text-center ${statusClass}`}>
            {statusText}
          </span>
          {friendship.status === 'ACCEPTED' && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (window.confirm(`Are you sure you want to unfriend ${otherFriend.firstName}?`)) {
                  handleActionWithToast(friendship.id, 'unfriend', otherFriend.id);
                }
              }}
              className="text-red-500 hover:text-red-700 transition-colors"
              title="Unfriend"
              disabled={actionLoading}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </button>
          )}
        </div>
        {friendship.status === 'PENDING' && !isCurrentUserRequester && (
          <div className="flex gap-2 w-full">
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleActionWithToast(friendship.id, 'accept');
              }}
              className="flex-1 px-2 py-1 text-xs text-white bg-green-600 rounded-full hover:bg-green-700 transition-colors whitespace-nowrap"
              disabled={actionLoading}
            >
              Accept
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleActionWithToast(friendship.id, 'reject');
              }}
              className="flex-1 px-2 py-1 text-xs text-red-600 bg-red-50 rounded-full hover:bg-red-100 transition-colors whitespace-nowrap"
              disabled={actionLoading}
            >
              Reject
            </button>
          </div>
        )}
        {friendship.status === 'PENDING' && isCurrentUserRequester && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleActionWithToast(friendship.id, 'cancel');
            }}
            className="w-full px-2 py-1 text-xs text-red-600 bg-red-50 rounded-full hover:bg-red-100 transition-colors whitespace-nowrap"
            disabled={actionLoading}
          >
            Cancel Request
          </button>
        )}
      </div>
    );
  };

  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="w-full max-w-4xl mx-auto p-2 sm:p-6">
        <div className="bg-white rounded-2xl shadow-md p-4 sm:p-8">
          <h2 className="text-2xl font-bold text-[#0088cc] mb-6 text-center">
            Friends
          </h2>

          {/* Search Form */}
          <form onSubmit={handleSubmit} className="mb-6 space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Search friends..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0088cc]"
                />
              </div>
              <div className="flex gap-2">
                <select
                  value={order}
                  onChange={(e) => handleOrderChange(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0088cc]"
                >
                  <option value="desc">Newest First</option>
                  <option value="asc">Oldest First</option>
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => handleStatusFilterChange(e.target.value as "ACCEPTED" | "PENDING" | "REJECTED")}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0088cc] min-w-[140px]"
                >
                  <option value="ACCEPTED">Friends</option>
                  <option value="PENDING">Pending</option>
                  <option value="REJECTED">Rejected</option>
                </select>
              </div>
            </div>

            {/* Search Fields */}
            <div className="flex flex-wrap gap-2">
              <span className="text-sm text-gray-600">Search in:</span>
              {["firstName", "lastName", "email"].map((field) => (
                <label key={field} className="flex items-center gap-1">
                  <input
                    type="checkbox"
                    checked={searchFields.includes(field)}
                    onChange={() => handleSearchFieldToggle(field)}
                    className="rounded"
                  />
                  <span className="text-sm capitalize">{field}</span>
                </label>
              ))}
            </div>
          </form>

          {/* Results Summary */}
          <div className="mb-4 text-sm text-gray-600">
            Showing {friends.length} of {pagination.totalElements} friends 
            (Page {pagination.currentPage} of {pagination.totalPages})
          </div>

          {/* Error Display */}
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600">{error}</p>
            </div>
          )}

          {/* Friends List */}
          {loading ? (
            <div className="text-center text-gray-400 py-10">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0088cc] mx-auto mb-2"></div>
              Loading...
            </div>
          ) : friends.length === 0 ? (
            <div className="text-center text-gray-400 py-10">No friends found.</div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {friends.map((friendship) => {
                const otherFriend = getOtherFriend(friendship);
                
                return (
                  <li
                    key={friendship.id}
                    className="flex items-start gap-4 p-4 hover:bg-[#f7f8fa] transition rounded-xl"
                  >
                    <div className="flex-shrink-0">
                      <img
                        src={"/user/friend.png"}
                        alt="avatar"
                        className="w-12 h-12 rounded-full border-2 border-[#e3f2fd] object-cover"
                      />
                      <div className="flex justify-center mt-1">
                        <span className={`w-2 h-2 rounded-full ${
                          isOnline(otherFriend) ? 'bg-[#4fbc6b]' : 'bg-gray-400'
                        }`}></span>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div className="font-semibold text-[#0088cc]">
                          {otherFriend.firstName} {otherFriend.lastName}
                        </div>
                      </div>
                      <div className="text-gray-500 text-sm">
                        @{otherFriend.lastName || "unknown"}
                      </div>
                      <div className="text-gray-400 text-xs">
                        {otherFriend.email}
                      </div>
                      <div className="text-gray-400 text-xs mt-1">
                        Since: {new Date(friendship.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      {renderFriendActions(friendship)}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="mt-8 pt-6 border-t border-gray-200">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-sm text-gray-600">
                  Page {pagination.currentPage} of {pagination.totalPages} • {pagination.totalElements} total items
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePageChange(1)}
                    disabled={pagination.currentPage === 1 || loading}
                    className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                    title="First page"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                    </svg>
                  </button>
                  <button
                    onClick={() => handlePageChange(pagination.currentPage - 1)}
                    disabled={pagination.currentPage === 1 || loading}
                    className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    <span>Previous</span>
                  </button>
                  
                  {/* Page Numbers */}
                  <div className="hidden sm:flex items-center gap-1">
                    {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                      let page: number;
                      if (pagination.totalPages <= 5) {
                        page = i + 1;
                      } else if (pagination.currentPage <= 3) {
                        page = i + 1;
                      } else if (pagination.currentPage >= pagination.totalPages - 2) {
                        page = pagination.totalPages - 4 + i;
                      } else {
                        page = pagination.currentPage - 2 + i;
                      }
                      
                      if (page < 1 || page > pagination.totalPages) return null;
                      
                      return (
                        <button
                          key={page}
                          onClick={() => handlePageChange(page)}
                          disabled={loading}
                          className={`w-10 h-10 flex items-center justify-center text-sm rounded-lg transition-colors disabled:opacity-40 ${
                            page === pagination.currentPage
                              ? 'bg-[#0088cc] text-white border border-[#0088cc] font-medium'
                              : 'border border-gray-300 hover:bg-gray-50 text-gray-700'
                          }`}
                          aria-current={page === pagination.currentPage ? 'page' : undefined}
                        >
                          {page}
                        </button>
                      );
                    })}
                  </div>
                  
                  <div className="sm:hidden text-sm font-medium">
                    {pagination.currentPage} / {pagination.totalPages}
                  </div>
                  
                  <button
                    onClick={() => handlePageChange(pagination.currentPage + 1)}
                    disabled={pagination.currentPage === pagination.totalPages || loading}
                    className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
                  >
                    <span>Next</span>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                  
                  <button
                    onClick={() => handlePageChange(pagination.totalPages)}
                    disabled={pagination.currentPage === pagination.totalPages || loading}
                    className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                    title="Last page"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
                
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-gray-600">Items per page:</span>
                  <select
                    value={pagination.pageSize}
                    onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                    disabled={loading}
                    className="px-3 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0088cc] disabled:opacity-40"
                  >
                    <option value={4}>4</option>
                    <option value={8}>8</option>
                    <option value={12}>12</option>
                    <option value={20}>20</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default FriendPage; 
