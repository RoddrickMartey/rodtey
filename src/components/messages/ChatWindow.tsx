import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PaperPlaneTiltIcon, ChatCircleIcon } from "@phosphor-icons/react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { messageApi } from "@/api";
import { getSocket } from "@/lib/socket";
import { useAuthStore } from "@/store";
import { cn } from "@/lib/utils";
import type { Message } from "@/types";
import { formatDistanceToNow } from "date-fns";

interface ChatWindowProps {
  partnerId: string;
  partnerName: string;
  partnerAvatar?: string | null;
}

export default function ChatWindow({
  partnerId,
  partnerName,
  partnerAvatar,
}: ChatWindowProps) {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const effectFired = useRef(false);

  const initials = partnerName
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const { data, isLoading } = useQuery({
    queryKey: ["messages", partnerId],
    queryFn: () => messageApi.getConversation(partnerId),
  });

  const messages = useMemo(() => data?.data.data ?? [], [data]);

  // scroll to bottom whenever messages change
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages]);

  // join room + mark read + listen for new messages
  useEffect(() => {
    if (effectFired.current) return;
    effectFired.current = true;

    const socket = getSocket();
    if (!socket) return;

    socket.emit("join:conversation", partnerId);
    socket.emit("message:read", partnerId);

    const handleNewMessage = (message: Message) => {
      if (message.senderId !== partnerId && message.receiverId !== partnerId)
        return;

      queryClient.setQueryData(
        ["messages", partnerId],
        (old: { data: { data: Message[] } } | undefined) => {
          if (!old) return old;

          // strip optimistic messages then add real one
          const withoutOptimistic = old.data.data.filter(
            (m) => !m.id.startsWith("optimistic-"),
          );
          const exists = withoutOptimistic.some((m) => m.id === message.id);
          if (exists) return old;

          return {
            ...old,
            data: { ...old.data, data: [...withoutOptimistic, message] },
          };
        },
      );

      void queryClient.invalidateQueries({ queryKey: ["conversations"] });
    };

    socket.on("message:receive", handleNewMessage);

    return () => {
      socket.off("message:receive", handleNewMessage);
      socket.emit("leave:conversation", partnerId);
      effectFired.current = false;
    };
  }, [partnerId, queryClient]);

  const handleSend = () => {
    const content = input.trim();
    if (!content || sending) return;

    const socket = getSocket();
    if (!socket) return;

    setSending(true);
    setInput("");

    socket.emit("message:send", { receiverId: partnerId, content });

    const optimisticMessage: Message = {
      id: `optimistic-${Date.now()}`,
      content,
      read: false,
      createdAt: new Date().toISOString(),
      senderId: user!.id,
      receiverId: partnerId,
    };

    queryClient.setQueryData(
      ["messages", partnerId],
      (old: { data: { data: Message[] } } | undefined) => {
        if (!old) return old;
        return {
          ...old,
          data: { ...old.data, data: [...old.data.data, optimisticMessage] },
        };
      },
    );

    setSending(false);
    void queryClient.invalidateQueries({ queryKey: ["conversations"] });
  };

  return (
    // ─── outer must be flex col with fixed height ──
    <div className="flex flex-col h-full overflow-hidden">
      {/* ─── Header ───────────────────────────────── */}
      <div className="px-5 py-4 border-b border-border flex items-center gap-3 shrink-0">
        <Avatar className="w-8 h-8">
          <AvatarImage src={partnerAvatar ?? undefined} alt={partnerName} />
          <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">
            {initials}
          </AvatarFallback>
        </Avatar>
        <p className="text-sm font-semibold">{partnerName}</p>
      </div>

      {/* ─── Messages — takes all remaining space ─── */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto px-4 py-4 min-h-0"
      >
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  "h-10 bg-muted animate-pulse max-w-xs",
                  i % 2 === 0 ? "ml-auto" : "",
                )}
              />
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <ChatCircleIcon
              className="w-10 h-10 text-muted-foreground/30 mb-3"
              weight="duotone"
            />
            <p className="text-sm text-muted-foreground">No messages yet</p>
            <p className="text-xs text-muted-foreground mt-1">
              Say hello to {partnerName}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((message) => {
              const isMine = message.senderId === user?.id;
              return (
                <div
                  key={message.id}
                  className={cn(
                    "flex gap-2 max-w-[75%]",
                    isMine ? "ml-auto flex-row-reverse" : "",
                  )}
                >
                  {!isMine && (
                    <Avatar className="w-6 h-6 shrink-0 mt-1">
                      <AvatarImage
                        src={partnerAvatar ?? undefined}
                        alt={partnerName}
                      />
                      <AvatarFallback className="text-xs bg-primary/10 text-primary">
                        {initials[0]}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={cn(
                      "px-3 py-2 text-sm leading-relaxed",
                      isMine
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-foreground border border-border",
                    )}
                  >
                    <p>{message.content}</p>
                    <p
                      className={cn(
                        "text-xs mt-1",
                        isMine
                          ? "text-primary-foreground/70"
                          : "text-muted-foreground",
                      )}
                    >
                      {formatDistanceToNow(new Date(message.createdAt), {
                        addSuffix: true,
                      })}
                    </p>
                  </div>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* ─── Input — always pinned to bottom ────────── */}
      <div className="px-4 py-3 border-t border-border shrink-0">
        <div className="flex items-center gap-2">
          <Input
            placeholder={`Message ${partnerName}...`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            className="flex-1"
            disabled={sending}
          />
          <Button
            size="icon"
            onClick={handleSend}
            disabled={!input.trim() || sending}
          >
            <PaperPlaneTiltIcon className="w-4 h-4" weight="fill" />
          </Button>
        </div>
      </div>
    </div>
  );
}
