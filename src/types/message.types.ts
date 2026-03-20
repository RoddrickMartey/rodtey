export interface Message {
  id: string;
  content: string;
  read: boolean;
  createdAt: string;
  senderId: string;
  receiverId: string;
  sender?: {
    id: string;
    name: string;
    avatar: { url: string } | null;
  };
  receiver?: {
    id: string;
    name: string;
    avatar: { url: string } | null;
  };
}

// getConversations returns Message[] — each message is the last message
// per partner. We derive the conversation shape from that.
export interface Conversation {
  partnerId: string;
  lastMessage: Message;
  // derived on frontend from the message
  otherUser: {
    id: string;
    name: string;
    avatar?: { url: string } | null;
  };
  unreadCount: number;
}
