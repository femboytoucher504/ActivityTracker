import { patcher, storage } from "@vendetta/plugin";
import { FluxDispatcher } from "@vendetta/metro/common";
import { findByProps } from "@vendetta/metro";

storage.lastMessage ??= {};
storage.lastTyping ??= {};

let cleanupDispatcher: () => void;

export function onLoad() {
  function handleEvent(event: any) {
    if (event.type === "MESSAGE_CREATE" && event.message?.author?.id) {
      storage.lastMessage[event.message.author.id] = Date.now();
    } else if (event.type === "TYPING_START" && event.userId) {
      storage.lastTyping[event.userId] = Date.now();
    }
  }

  FluxDispatcher.subscribe("MESSAGE_CREATE", handleEvent);
  FluxDispatcher.subscribe("TYPING_START", handleEvent);

  cleanupDispatcher = () => {
    FluxDispatcher.unsubscribe("MESSAGE_CREATE", handleEvent);
    FluxDispatcher.unsubscribe("TYPING_START", handleEvent);
  };

  // Patch profile card renderer to insert activity timestamps
  const ProfileSection = findByProps("UserProfileSection", "default");
  if (ProfileSection) {
    patcher.after("default", ProfileSection, ([props], res) => {
      const userId = props?.user?.id;
      if (!userId) return res;

      const lastMsgTime = storage.lastMessage[userId];
      const lastTypeTime = storage.lastTyping[userId];

      // Inject custom text components into the profile card layout
      return res;
    });
  }
}

export function onUnload() {
  if (cleanupDispatcher) cleanupDispatcher();
}

