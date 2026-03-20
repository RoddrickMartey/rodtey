import { formatDistanceToNow } from "date-fns";
import { ChatCircleIcon } from "@phosphor-icons/react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { Message } from "@/types";

interface ConversationListProps {
  conversations: Message[];
  selectedPartnerId: string | null;
  currentUserId: string;
  onSelect: (message: Message) => void;
}

export default function ConversationList({
  conversations,
  selectedPartnerId,
  currentUserId,
  onSelect,
}: ConversationListProps) {
  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-16 px-4 text-center">
        <ChatCircleIcon
          className="w-10 h-10 text-muted-foreground/30 mb-3"
          weight="duotone"
        />
        <p className="text-sm text-muted-foreground">No conversations yet</p>
        <p className="text-xs text-muted-foreground mt-1">
          Messages from buyers and vendors appear here
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {conversations.map((msg) => {
        // ─── always pick the OTHER user, not self ────
        const iAmSender = msg.senderId === currentUserId;
        const partnerId = iAmSender ? msg.receiverId : msg.senderId;

        // partner info — use receiver if I sent, sender if I received
        const partner = iAmSender ? msg.receiver : msg.sender;
        const partnerName = partner?.name ?? "Unknown";
        const partnerAvatar = partner?.avatar?.url ?? undefined;

        const isSelected = partnerId === selectedPartnerId;
        const isUnread = !msg.read && msg.receiverId === currentUserId;

        const initials = partnerName
          .split(" ")
          .map((n: string) => n[0])
          .join("")
          .toUpperCase()
          .slice(0, 2);

        return (
          <button
            key={msg.id}
            onClick={() => onSelect(msg)}
            className={cn(
              "flex items-center gap-3 px-4 py-3 text-left border-b border-border transition-colors w-full",
              isSelected
                ? "bg-primary/5 border-l-2 border-l-primary"
                : "hover:bg-muted/50 border-l-2 border-l-transparent",
            )}
          >
            <div className="relative shrink-0">
              <Avatar className="w-10 h-10">
                <AvatarImage src={partnerAvatar} alt={partnerName} />
                <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">
                  {initials}
                </AvatarFallback>
              </Avatar>
              {isUnread && (
                <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-primary rounded-full border-2 border-background" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p
                  className={cn(
                    "text-sm truncate",
                    isUnread ? "font-semibold" : "font-medium",
                  )}
                >
                  {partnerName}
                </p>
                <p className="text-xs text-muted-foreground shrink-0">
                  {formatDistanceToNow(new Date(msg.createdAt), {
                    addSuffix: false,
                  })}
                </p>
              </div>
              <p
                className={cn(
                  "text-xs truncate mt-0.5",
                  isUnread
                    ? "text-foreground font-medium"
                    : "text-muted-foreground",
                )}
              >
                {iAmSender ? "You: " : ""}
                {msg.content}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
