import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useAuthStore, useUIStore } from "@/store";
import { connectSocket, disconnectSocket, getSocket } from "@/lib/socket";
import { authApi } from "@/api";

type NotificationType = "order" | "payment" | "review" | "vendor" | "message";

export default function SocketProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated } = useAuthStore();
  const { addNotification, incrementUnreadMessages } = useUIStore();
  const location = useLocation();
  const listenersAttached = useRef(false);

  // keep a ref to location so the socket handler always reads the latest value
  // without needing to re-attach listeners on every navigation
  const locationRef = useRef(location);
  useEffect(() => {
    locationRef.current = location;
  }, [location]);

  useEffect(() => {
    if (!isAuthenticated) {
      disconnectSocket();
      listenersAttached.current = false;
      return;
    }

    authApi
      .getToken()
      .then((res) => {
        const token = res.data.data.accessToken;
        connectSocket(token);

        const socket = getSocket();

        socket.once("connect", () => {
          if (listenersAttached.current) return;
          listenersAttached.current = true;

          console.info("✦ Socket connected:", socket.id);

          // ─── Order notifications ───────────────────
          socket.on(
            "notification:order",
            (data: { type: string; orderId: string; message: string }) => {
              addNotification({
                type: "order" as NotificationType,
                message: data.message,
              });
            },
          );

          // ─── Payment notifications ─────────────────
          socket.on(
            "notification:payment",
            (data: { type: string; orderId: string; message: string }) => {
              addNotification({
                type: "payment" as NotificationType,
                message: data.message,
              });
            },
          );

          // ─── Vendor notifications ──────────────────
          socket.on(
            "notification:vendor",
            (data: { type: string; message: string }) => {
              addNotification({
                type: "vendor" as NotificationType,
                message: data.message,
              });
            },
          );

          // ─── Review notifications ──────────────────
          socket.on(
            "notification:review",
            (data: { type: string; message: string }) => {
              addNotification({
                type: "review" as NotificationType,
                message: data.message,
              });
            },
          );

          // ─── Message notifications ─────────────────
          socket.on("notification:message", (data: { senderId: string }) => {
            const currentPath = locationRef.current.pathname;
            const currentSearch = locationRef.current.search;

            // user is on /messages page
            const isOnMessagesPage = currentPath === "/messages";

            // check if they're viewing this specific sender's conversation
            // MessagesPage sets ?partnerId= or /messages/:userId
            const params = new URLSearchParams(currentSearch);
            const viewingPartnerId =
              params.get("partnerId") ||
              (currentPath.startsWith("/messages/")
                ? currentPath.split("/messages/")[1]
                : null);

            const isViewingThisConversation =
              isOnMessagesPage && viewingPartnerId === data.senderId;

            // only increment if NOT already viewing this conversation
            if (!isViewingThisConversation) {
              incrementUnreadMessages();
            }
          });
        });

        socket.on("connect_error", (err) => {
          console.error("Socket connection error:", err.message);
        });
      })
      .catch((err) => {
        console.error("Failed to get socket token:", err);
      });

    return () => {
      const socket = getSocket();
      socket.off("notification:order");
      socket.off("notification:payment");
      socket.off("notification:vendor");
      socket.off("notification:review");
      socket.off("notification:message");
      listenersAttached.current = false;
    };
  }, [isAuthenticated, addNotification, incrementUnreadMessages]);

  return <>{children}</>;
}
