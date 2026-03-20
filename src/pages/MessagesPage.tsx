import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { ChatCircleIcon } from "@phosphor-icons/react";
import { ScrollArea } from "@/components/ui/scroll-area";
import ConversationList from "@/components/messages/ConversationList";
import ChatWindow from "@/components/messages/ChatWindow";
import { messageApi, userApi } from "@/api";
import { useAuthStore } from "@/store";
import type { Message } from "@/types";
import { cn } from "@/lib/utils";

interface SelectedConversation {
  partnerId: string;
  partnerName: string;
  partnerAvatar?: string | null;
}

export default function MessagesPage() {
  const { user } = useAuthStore();
  const [searchParams] = useSearchParams();
  const [manualSelected, setManualSelected] =
    useState<SelectedConversation | null>(null);
  const [fetchedPartner, setFetchedPartner] =
    useState<SelectedConversation | null>(null);
  const [loadingPartner, setLoadingPartner] = useState(false);
  const partnerFetchedRef = useRef<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["conversations"],
    queryFn: () => messageApi.getConversations(),
    refetchInterval: 30000,
  });

  const conversations: Message[] = data?.data.data ?? [];

  // ─── Derive auto-selected from URL + conversations ──
  // No setState here — computed at render time
  const urlPartnerId = searchParams.get("partnerId");

  const urlDerivedSelected: SelectedConversation | null = (() => {
    if (!urlPartnerId || !user) return null;

    // check existing conversations first
    const existing = conversations.find((msg) => {
      const pid = msg.senderId === user.id ? msg.receiverId : msg.senderId;
      return pid === urlPartnerId;
    });

    if (existing) {
      const iAmSender = existing.senderId === user.id;
      const partner = iAmSender ? existing.receiver : existing.sender;
      return {
        partnerId: urlPartnerId,
        partnerName: partner?.name ?? "Unknown",
        partnerAvatar: partner?.avatar?.url ?? null,
      };
    }

    // not in conversations yet — use fetchedPartner if available
    if (fetchedPartner?.partnerId === urlPartnerId) {
      return fetchedPartner;
    }

    return null;
  })();

  // ─── Fetch partner profile if not in conversations ──
  // setState only in async callback — not synchronously in effect body
  useEffect(() => {
    if (!urlPartnerId || !user) return;
    if (partnerFetchedRef.current === urlPartnerId) return;
    if (urlDerivedSelected) return;

    partnerFetchedRef.current = urlPartnerId;

    let isMounted = true; // safety against race conditions

    (async () => {
      try {
        if (isMounted) setLoadingPartner(true);

        const res = await userApi.getById(urlPartnerId);
        const partner = res.data.data;

        if (!isMounted) return;

        setFetchedPartner({
          partnerId: urlPartnerId,
          partnerName: partner.name,
          partnerAvatar: partner.avatar?.url ?? null,
        });
      } catch {
        if (!isMounted) return;

        setFetchedPartner({
          partnerId: urlPartnerId,
          partnerName: "Vendor",
          partnerAvatar: null,
        });
      } finally {
        if (isMounted) setLoadingPartner(false);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [urlPartnerId, user, urlDerivedSelected]);

  // ─── Final selected — manual click takes priority ───
  const selected = manualSelected ?? urlDerivedSelected;

  const handleSelect = (msg: Message) => {
    if (!user) return;
    const iAmSender = msg.senderId === user.id;
    const partnerId = iAmSender ? msg.receiverId : msg.senderId;
    const partner = iAmSender ? msg.receiver : msg.sender;
    setManualSelected({
      partnerId,
      partnerName: partner?.name ?? "Unknown",
      partnerAvatar: partner?.avatar?.url ?? null,
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Messages</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Your conversations with buyers and vendors
        </p>
      </div>

      <div className="border border-border bg-card flex h-[calc(100vh-240px)] min-h-125">
        {/* ─── Conversation list ───────────────────── */}
        <div
          className={cn(
            "w-full lg:w-72 shrink-0 border-r border-border flex flex-col",
            selected ? "hidden lg:flex" : "flex",
          )}
        >
          <div className="px-4 py-3 border-b border-border">
            <p className="text-sm font-semibold">
              Conversations
              {conversations.length > 0 && (
                <span className="text-muted-foreground font-normal ml-2">
                  ({conversations.length})
                </span>
              )}
            </p>
          </div>

          <ScrollArea className="flex-1">
            {isLoading ? (
              <div className="space-y-0">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 px-4 py-3 border-b border-border"
                  >
                    <div className="w-10 h-10 bg-muted animate-pulse shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 bg-muted animate-pulse w-24" />
                      <div className="h-3 bg-muted animate-pulse w-32" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <ConversationList
                conversations={conversations}
                selectedPartnerId={selected?.partnerId ?? null}
                currentUserId={user?.id ?? ""}
                onSelect={handleSelect}
              />
            )}
          </ScrollArea>
        </div>

        {/* ─── Chat window ─────────────────────────── */}
        <div
          className={cn(
            "flex-1 flex flex-col min-w-0",
            selected ? "flex" : "hidden lg:flex",
          )}
        >
          {loadingPartner ? (
            <div className="flex items-center justify-center h-full">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : selected ? (
            <>
              <button
                className="lg:hidden flex items-center gap-2 px-4 py-2 text-xs text-primary border-b border-border"
                onClick={() => setManualSelected(null)}
              >
                ← Back to conversations
              </button>
              <ChatWindow
                key={selected.partnerId}
                partnerId={selected.partnerId}
                partnerName={selected.partnerName}
                partnerAvatar={selected.partnerAvatar}
              />
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center px-8">
              <ChatCircleIcon
                className="w-14 h-14 text-muted-foreground/20 mb-4"
                weight="duotone"
              />
              <p className="font-semibold text-muted-foreground">
                Select a conversation
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Choose a conversation from the list to start messaging
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
