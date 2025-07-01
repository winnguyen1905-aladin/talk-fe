import React, { useState, useEffect } from 'react';
import { AddParticipantProps, FriendAP } from '../../../../api/User.int';
import { addParticipantToConversation, fetchFriendAddParticipant } from '../../../../api/User.api';
import { useAccount } from '../../../store/accountContext';

export const AddParticipant: React.FC<AddParticipantProps> = ({
  conversationId,
  onParticipantAdded,
  onClose,
}) => {
  const { user } = useAccount();
  const [friends, setFriends] = useState<FriendAP[]>([]);
  const [selectedEmail, setSelectedEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchFriends();
  }, []);

  const fetchFriends = async () => {
    try {
      const data = await fetchFriendAddParticipant();
      if (data.statusCode === 200) {
        const acceptedFriends = data.data.result.filter(
          (friend: FriendAP) => friend.status === 'ACCEPTED'
        );
        setFriends(acceptedFriends);
      }
    } catch (error) {
      console.error('Error fetching friends:', error);
      setError('Failed to load friends');
    }
  };

  const handleAddParticipant = async () => {
    if (!selectedEmail) {
      setError('Please select a friend or enter an email');
      return;
    }

    setLoading(true);
    setError('');

    const body = {
      email: selectedEmail,
      type: 'MEMBER'
    };

    try {
      const data = await addParticipantToConversation(conversationId, body);
      if (data.statusCode === 201) {
        onParticipantAdded();
        onClose();
      } else {
        setError(data.message || 'Failed to add participant');
      }
    } catch (error) {
      console.error('Error adding participant:', error);
      setError('Failed to add participant');
    } finally {
      setLoading(false);
    }
  };

  const handleFriendSelect = (email: string) => {
    setSelectedEmail(email);
    setError('');
  };

  if (!user) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="text-lg font-semibold">Add Participant</h3>
          <button 
            className="text-gray-500 hover:text-gray-700 text-2xl"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="p-4">
          <div className="mb-4">
            <input
              type="email"
              placeholder="Enter email address"
              value={selectedEmail}
              onChange={(e) => setSelectedEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4fbc6b]"
            />
            <button
              className="mt-2 w-full bg-[#4fbc6b] hover:bg-[#43a85c] text-white rounded-lg py-2 font-medium transition disabled:opacity-50"
              onClick={handleAddParticipant}
              disabled={loading}
            >
              {loading ? 'Adding...' : 'Add Participant'}
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          <div>
            <h4 className="font-medium mb-2">Your Friends</h4>
            <div className="max-h-60 overflow-y-auto">
              {friends.map((friend) => (
                <div
                  key={friend.id}
                  className={`p-3 mb-2 rounded-lg cursor-pointer transition ${
                    selectedEmail === friend.requester.email 
                      ? 'bg-[#4fbc6b] text-white' 
                      : 'bg-gray-50 hover:bg-gray-100'
                  }`}
                  onClick={() => handleFriendSelect(friend.requester.email)}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">
                        {friend.requester.first_name} {friend.requester.last_name}
                      </div>
                      <div className="text-sm opacity-75">{friend.requester.email}</div>
                    </div>
                    {selectedEmail === friend.requester.email && (
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                </div>
              ))}
              {friends.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No friends available
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddParticipant; 
