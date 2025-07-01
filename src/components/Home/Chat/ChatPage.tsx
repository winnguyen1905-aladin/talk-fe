import { useEffect, useState } from "react";
import { Conversation } from "./Conversation/ConversationRefactored";
import { ChatBox } from "./ChatBox/ChatBoxRefactored";
import { useConversation } from "../../../hook/ConversationContext";
import { CallProvider } from "../../../hook/CallContext";
import { useToken } from "../../../components/store/TokenContext";

export function Chat() {
  const {
    isShowRecent,
    setIsShowRecent,
  } = useConversation();
  const { isAuthenticated } = useToken();

  const [isMobile, setIsMobile] = useState(window.innerWidth <= 640);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 640);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-64px)] bg-gray-100">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-700 mb-2">
            Please login to access chat
          </h2>
          <p className="text-gray-500">
            You need to be authenticated to use this feature
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-64px)] bg-gray-100 gap-1">
      {/* Sidebar (Conversation List) */}
      <div
        className={`transition-all duration-300 bg-white ${isMobile
            ? isShowRecent
              ? "w-full absolute z-20 left-0 top-0 h-full shadow-lg"
              : "hidden"
            : "w-[350px] border-r border-gray-200"
          }`}
      >
        <div className="h-full relative">
          <Conversation />
          {isMobile && isShowRecent && (
            <button
              className="absolute top-3 right-3 text-gray-400 hover:text-red-500 text-2xl"
              onClick={() => setIsShowRecent(false)}
              title="Close"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div
        className={`transition-all duration-300 flex-1 flex flex-col rounded ${isMobile
            ? isShowRecent
              ? "hidden"
              : "w-full"
            : ""
          }`}
      >
        <CallProvider>
          <ChatBox />
        </CallProvider>
      </div>
    </div>
  );
}

export default Chat;
