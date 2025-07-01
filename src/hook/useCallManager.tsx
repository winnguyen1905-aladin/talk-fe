import { useState, useEffect, useRef, useCallback } from 'react';
import Peer from 'simple-peer';
import { ConversationVm, CallDto, CallResponseDto, CallStatus, CallType, MessageType } from '../api/Chat.int';
import { Account } from '../components/store/accountContext';
import useSocket from './useSocket';
import user from '../components/store/accountContext';

interface UseCallManagerOptions {
  conversation?: ConversationVm;
  onCallStatusChange?: (status: 'none' | 'flex') => void;
  onAlert?: (message: string, type: 'success' | 'error') => void;
}

interface SignalData {
  signal: any;
}

export const useCallManager = (options: UseCallManagerOptions = {}) => {
  const { conversation, onCallStatusChange, onAlert } = options;
  const { setupListeners, emit } = useSocket();

  // Call state
  const [callState, setCallState] = useState({
    isActive: false,
    receivingCall: false,
    callAccepted: false,
    callEnded: false,
    isCaller: true,
    direction: false, // Layout direction
  });

  const [caller, setCaller] = useState<Account | undefined>(undefined);
  const [callerSignal, setCallerSignal] = useState<string>("");
  const [stream, setStream] = useState<MediaStream | undefined>(undefined);
  const [cooperationMessage, setCooperationMessage] = useState<string>("");

  // Refs
  const userVideo = useRef<HTMLVideoElement>(null);
  const myVideo = useRef<HTMLVideoElement>(null);
  const connectionRef = useRef<Peer.Instance | null>(null);

  // Initialize media stream
  const initializeMedia = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: true, 
        audio: true 
      });
      setStream(mediaStream);
      if (myVideo.current) {
        myVideo.current.srcObject = mediaStream;
      }
    } catch (error) {
      console.error("Error accessing media devices:", error);
      onAlert?.("Failed to access camera/microphone", 'error');
    }
  }, [onAlert]);

  // Create call data
  const createCallData = useCallback((): CallDto | undefined => {
    if (!conversation) return undefined;

    return {
      conversationId: conversation.id,
      conversationType: conversation.type,
      content: `📞 We have a video call 📞 at ${new Date().toLocaleString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })}`,
      callType: CallType.voice,
      callStatus: CallStatus.INVITED,
      callerInfomation: user,
      signal: "",
      messageType: MessageType.video,
      conversation: conversation,
    };
  }, [conversation]);

  // Start a call
  const startCall = useCallback(() => {
    const callData = createCallData();
    if (!callData || !stream) return;

    setCallState(prev => ({ ...prev, isCaller: false }));
    setCooperationMessage(`You calling to ${conversation?.title || 'User'}`);
    
    emit('sendMessage', callData);

    const peer = new Peer({
      initiator: true,
      trickle: false,
      stream: stream,
    });

    peer.once("signal", (data: SignalData) => {
      emit("callUser", { ...callData, signal: data });
    });

    peer.on("stream", (stream: MediaStream) => {
      if (userVideo.current) {
        userVideo.current.srcObject = stream;
      }
    });

    connectionRef.current = peer;
  }, [createCallData, stream, conversation, emit]);

  // Answer a call
  const answerCall = useCallback(() => {
    const callData = createCallData();
    if (!callData || !stream) return;

    setCallState(prev => ({ 
      ...prev, 
      isCaller: false, 
      callAccepted: true, 
      receivingCall: false 
    }));

    const peer = new Peer({
      initiator: false,
      trickle: false,
      stream: stream,
    });

    peer.once("signal", (data: string) => {
      emit("answerCall", { ...callData, signal: data });
    });

    peer.on("stream", (stream: MediaStream) => {
      if (userVideo.current) {
        userVideo.current.srcObject = stream;
      }
    });

    peer.signal(callerSignal);
    connectionRef.current = peer;
  }, [createCallData, stream, callerSignal, emit]);

  // Refuse a call
  const refuseCall = useCallback(() => {
    const callData = createCallData();
    if (!callData) return;

    emit("refuseCall", callData);
    setCallState(prev => ({ ...prev, receivingCall: false }));
    setCaller(undefined);
    setCallerSignal("");
  }, [createCallData, emit]);

  // End a call
  const endCall = useCallback(() => {
    const callData = createCallData();
    if (!callData) return;

    setCallState(prev => ({ ...prev, callEnded: true }));
    
    if (connectionRef.current && stream) {
      try {
        connectionRef.current.removeStream(stream);
        if (connectionRef.current.writable) {
          connectionRef.current.send("something");
        }
      } catch (error) {
        console.log("Error ending call:", error);
      }
    }
    
    emit("completeCloseCall", callData);
    setCooperationMessage("");
  }, [createCallData, stream, emit]);

  // Give up call
  const giveUpCall = useCallback(() => {
    const callData = createCallData();
    if (!callData) return;

    emit("giveUpCall", callData);
    setCooperationMessage("");
  }, [createCallData, emit]);

  // Toggle layout direction
  const toggleDirection = useCallback(() => {
    setCallState(prev => ({ ...prev, direction: !prev.direction }));
  }, []);

  // Reset call state
  const resetCallState = useCallback(() => {
    setCallState({
      isActive: false,
      receivingCall: false,
      callAccepted: false,
      callEnded: false,
      isCaller: true,
      direction: false,
    });
    setCaller(undefined);
    setCallerSignal("");
    setCooperationMessage("");
    
    if (connectionRef.current) {
      connectionRef.current = null;
    }
    if (userVideo.current) {
      userVideo.current = null;
    }
  }, []);

  // Set up socket listeners for call events
  useEffect(() => {
    const socketEvents = {
      callUser: (data: CallDto) => {
        setCallState(prev => ({ ...prev, receivingCall: true }));
        setCaller(data.callerInfomation);
        setCallerSignal(data.signal);
      },
      callAccepted: (call: CallResponseDto) => {
        setCallState(prev => ({ ...prev, callAccepted: true }));
        if (connectionRef.current) {
          connectionRef.current.signal(call.signal);
        }
      },
      openCall: (data: CallResponseDto) => {
        setCallState(prev => ({ ...prev, isActive: true }));
        onCallStatusChange?.('flex');
      },
      refuseCall: () => {
        resetCallState();
        onCallStatusChange?.('none');
        onAlert?.("Call was refused", 'error');
      },
      completeCloseCall: () => {
        resetCallState();
        onCallStatusChange?.('none');
      },
      giveUpCall: (data: CallDto) => {
        resetCallState();
        onCallStatusChange?.('none');
        if (data.user?.id === user.id) {
          // Handle give up from current user
        }
      },
      userNotOnline: () => {
        resetCallState();
        onCallStatusChange?.('none');
        onAlert?.("User is not online", 'error');
      },
    };

    setupListeners(socketEvents);
  }, [setupListeners, onCallStatusChange, onAlert, resetCallState]);

  // Initialize media when component mounts
  useEffect(() => {
    initializeMedia();
  }, [initializeMedia]);

  // Reset when conversation changes
  useEffect(() => {
    resetCallState();
  }, [conversation, resetCallState]);

  return {
    // State
    callState,
    caller,
    stream,
    cooperationMessage,
    
    // Refs
    userVideo,
    myVideo,
    connectionRef,

    // Actions
    startCall,
    answerCall,
    refuseCall,
    endCall,
    giveUpCall,
    toggleDirection,
    resetCallState,
    initializeMedia,

    // Utils
    isCallActive: callState.isActive,
    canStartCall: !!stream && !connectionRef.current,
    hasActiveConnection: !!connectionRef.current,
  };
};

export default useCallManager; 
