import React, { useState, useEffect } from "react";
import { Plus, MessageCircle, Send, Sun, Moon } from "lucide-react";
import { LockedComponent } from "./reusableComponents/LockedComponent";

type Role = "user" | "assistant";

interface ChatMessage {
  id: string;
  role: Role;
  text: string;
  timestamp: string;
}

interface ChatSession {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

const mockSessions: ChatSession[] = [
  {
    id: "session-1",
    title: "Crash logs investigation",
    createdAt: "2025-12-01T10:00:00Z",
    updatedAt: "2025-12-01T10:05:00Z",
    messages: [
      {
        id: "m1",
        role: "user",
        text: "I'm seeing random crashes in the app.",
        timestamp: "10:00",
      },
      {
        id: "m2",
        role: "assistant",
        text: "Can you share a sample stack trace?",
        timestamp: "10:01",
      },
    ],
  },
  {
    id: "session-2",
    title: "Network performance tuning",
    createdAt: "2025-12-01T11:00:00Z",
    updatedAt: "2025-12-01T11:10:00Z",
    messages: [
      {
        id: "m1",
        role: "user",
        text: "API calls are slow when device is on mobile data.",
        timestamp: "11:00",
      },
      {
        id: "m2",
        role: "assistant",
        text: "We can start by logging latency per endpoint.",
        timestamp: "11:02",
      },
    ],
  },
];

const ChatScreen: React.FC = () => {
  const [sessions, setSessions] = useState<ChatSession[]>(mockSessions);
  const [activeSessionId, setActiveSessionId] = useState<string>(
    mockSessions[0]?.id ?? ""
  );
  const [input, setInput] = useState("");

  const activeSession = sessions.find((s) => s.id === activeSessionId) || null;

  const handleNewSession = () => {
    const newSession: ChatSession = {
      id: `session-${Date.now()}`,
      title: "New chat",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: [],
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    setInput("");
  };

  const handleSend = () => {
    if (!input.trim() || !activeSession) return;

    const newMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: "user",
      text: input.trim(),
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setSessions((prev) =>
      prev.map((session) =>
        session.id === activeSession.id
          ? {
            ...session,
            updatedAt: new Date().toISOString(),
            messages: [...session.messages, newMessage],
          }
          : session
      )
    );

    setInput("");
  };

  return (
    <>
      {true && (<LockedComponent />)}

      <div className="h-full flex bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50 rounded-lg border border-zinc-300 dark:border-zinc-800 overflow-hidden">

        {/* Left: Sessions list */}
        <aside className="w-72 border-r border-zinc-300 dark:border-zinc-800 flex flex-col bg-zinc-100 dark:bg-black/80">
          <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-300 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />
              <span className="font-semibold text-sm">Sessions</span>
            </div>
            <button
              onClick={handleNewSession}
              className="p-1.5 rounded-full bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            {sessions.length === 0 ? (
              <div className="p-4 text-xs text-zinc-500">No sessions yet. Start a new chat.</div>
            ) : (
              <ul className="space-y-1 p-2">
                {sessions.map((session) => {
                  const isActive = session.id === activeSessionId;
                  const lastMessage = session.messages[session.messages.length - 1];
                  return (
                    <li key={session.id}>
                      <button
                        onClick={() => setActiveSessionId(session.id)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors ${isActive
                          ? "bg-zinc-200 dark:bg-zinc-800 border border-indigo-500/60"
                          : "hover:bg-zinc-200/70 dark:hover:bg-zinc-800/70 border border-transparent"
                          }`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-medium truncate">{session.title}</span>
                          {lastMessage && (
                            <span className="text-[10px] text-zinc-500 ml-2 shrink-0">
                              {lastMessage.timestamp}
                            </span>
                          )}
                        </div>

                        {lastMessage ? (
                          <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                            {lastMessage.text}
                          </p>
                        ) : (
                          <p className="mt-1 text-[11px] text-zinc-500 italic">No messages yet</p>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>

        {/* Right: Chat area */}
        <main className="flex-1 flex flex-col">

          {/* Header */}
          <div className="px-4 py-3 border-b border-zinc-300 dark:border-zinc-800 flex items-center justify-between bg-zinc-100 dark:bg-black/80">
            <div>
              <h2 className="text-sm font-semibold">
                {activeSession?.title || "No session selected"}
              </h2>
              {activeSession && (
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  {activeSession.messages.length} message
                  {activeSession.messages.length !== 1 ? "s" : ""}
                </p>
              )}
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-white dark:bg-zinc-950">
            {!activeSession ? (
              <div className="h-full flex items-center justify-center text-zinc-600 text-sm">
                Select a session or create a new one.
              </div>
            ) : activeSession.messages.length === 0 ? (
              <div className="h-full flex items-center justify-center text-zinc-600 text-sm">
                No messages yet. Say hi 👋
              </div>
            ) : (
              activeSession.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[70%] rounded-2xl px-3 py-2 text-xs shadow-sm ${msg.role === "user"
                      ? "bg-indigo-600 text-white rounded-br-none"
                      : "bg-zinc-200 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100 rounded-bl-none"
                      }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                    <span className="mt-1 block text-[10px] opacity-70 text-right">
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Input */}
          <div className="border-t border-zinc-300 dark:border-zinc-800 px-4 py-3 bg-zinc-100 dark:bg-black/80">
            <div className="flex items-center gap-2">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder={
                  activeSession
                    ? "Type a message and press Enter…"
                    : "Create or select a session to start chatting…"
                }
                className="flex-1 resize-none text-xs rounded-lg border border-zinc-300 dark:border-zinc-700 
                         bg-white dark:bg-black text-zinc-900 dark:text-zinc-100 px-3 py-2 
                         focus:outline-none focus:border-indigo-500 max-h-32 min-h-[40px]"
                disabled={!activeSession}
              />
              <button
                onClick={handleSend}
                disabled={!activeSession || !input.trim()}
                className="p-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 
                         disabled:cursor-not-allowed transition-colors flex items-center justify-center"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>

        </main>
      </div></>
  );
};

export default ChatScreen;
