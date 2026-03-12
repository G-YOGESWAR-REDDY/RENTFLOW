'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface Message {
  id: string;
  sender: string; // username of sender
  text: string;
  time: string;
}

interface Conversation {
  id: string;         // unique key: sorted pair of two usernames e.g. "alice|||bob"
  otherUser: string;  // the other person's name
  serviceTitle: string;
  lastMessage: string;
  lastTime: string;
}

function getConvKey(userA: string, userB: string) {
  return [userA, userB].sort().join('|||');
}

function formatTime(isoStr: string) {
  const d = new Date(isoStr);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (diffDays === 1) return 'Yesterday';
  return d.toLocaleDateString([], { weekday: 'short' });
}

export default function MessagesPage() {
  const [currentUser, setCurrentUser] = useState('');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  // Load current user and build conversation list from bookings
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const me = localStorage.getItem('rentflow_mock_name') || '';
    setCurrentUser(me);

    const requestsRaw = localStorage.getItem('rentflow_mock_requests');
    const requests: any[] = requestsRaw ? JSON.parse(requestsRaw) : [];

    // Build conversations: each booking creates a conv between customerName <-> providerName
    const convMap = new Map<string, Conversation>();
    requests.forEach((req) => {
      const otherUser = req.customerName === me ? req.providerName : req.purchaserName === me ? req.providerName : req.customerName;
      if (!otherUser || otherUser === me) return;
      // Only include if current user is involved
      if (req.customerName !== me && req.providerName !== me) return;

      const key = getConvKey(me, otherUser);
      if (!convMap.has(key)) {
        convMap.set(key, {
          id: key,
          otherUser,
          serviceTitle: req.serviceTitle || 'Service',
          lastMessage: '',
          lastTime: '',
        });
      }
    });

    // Also load messages to find lastMessage per conversation
    const allMsgsRaw = localStorage.getItem('rentflow_mock_messages');
    const allMsgs: { [convId: string]: Message[] } = allMsgsRaw ? JSON.parse(allMsgsRaw) : {};

    convMap.forEach((conv, key) => {
      const msgs = allMsgs[key] || [];
      if (msgs.length > 0) {
        const last = msgs[msgs.length - 1];
        conv.lastMessage = last.text;
        conv.lastTime = formatTime(last.time);
      }
    });

    const convList = Array.from(convMap.values());
    setConversations(convList);

    // Auto-select the first conversation
    if (convList.length > 0) {
      const firstKey = convList[0].id;
      setActiveConvId(firstKey);
      setMessages(allMsgs[firstKey] || []);
    }
  }, []);

  // Scroll messages container to bottom — does NOT move the page
  useEffect(() => {
    const el = messagesContainerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  const openConversation = (convId: string) => {
    setActiveConvId(convId);
    const allMsgsRaw = localStorage.getItem('rentflow_mock_messages');
    const allMsgs: { [k: string]: Message[] } = allMsgsRaw ? JSON.parse(allMsgsRaw) : {};
    setMessages(allMsgs[convId] || []);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !activeConvId || !currentUser) return;

    const newMsg: Message = {
      id: Date.now().toString(),
      sender: currentUser,
      text: input.trim(),
      time: new Date().toISOString(),
    };

    const allMsgsRaw = localStorage.getItem('rentflow_mock_messages');
    const allMsgs: { [k: string]: Message[] } = allMsgsRaw ? JSON.parse(allMsgsRaw) : {};
    const updated = [...(allMsgs[activeConvId] || []), newMsg];
    allMsgs[activeConvId] = updated;
    localStorage.setItem('rentflow_mock_messages', JSON.stringify(allMsgs));

    setMessages(updated);
    setInput('');

    // Update sidebar last message
    setConversations(prev =>
      prev.map(c =>
        c.id === activeConvId
          ? { ...c, lastMessage: newMsg.text, lastTime: 'Just now' }
          : c
      )
    );
  };

  const activeConv = conversations.find(c => c.id === activeConvId);

  return (
    <div className="h-[calc(100vh-4rem)] bg-gray-50/50 overflow-hidden px-4 py-4">
      <div className="container mx-auto max-w-6xl h-full">
        <div className="bg-white border rounded-2xl shadow-sm h-full flex overflow-hidden">

          {/* Sidebar */}
          <div className="w-80 border-r flex flex-col bg-white flex-shrink-0">
            <div className="p-5 border-b bg-gradient-to-r from-orange-50 to-white">
              <h2 className="text-xl font-black text-gray-900">Messages</h2>
              {currentUser && <p className="text-xs text-gray-400 mt-0.5">Logged in as <span className="font-semibold text-primary">{currentUser}</span></p>}
            </div>
            <div className="flex-1 overflow-y-auto">
              {conversations.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center p-6">
                  <div className="text-4xl mb-3">💬</div>
                  <p className="text-sm text-gray-500">No conversations yet.</p>
                  <p className="text-xs text-gray-400 mt-1">Make a booking to start chatting with a provider.</p>
                </div>
              ) : (
                conversations.map(conv => (
                  <div
                    key={conv.id}
                    onClick={() => openConversation(conv.id)}
                    className={`p-4 border-b cursor-pointer transition-all duration-150 ${
                      activeConvId === conv.id
                        ? 'bg-orange-50 border-l-4 border-l-primary'
                        : 'hover:bg-gray-50 border-l-4 border-l-transparent'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-orange-100 to-amber-100 text-primary flex items-center justify-center text-sm font-black flex-shrink-0 shadow-sm">
                          {conv.otherUser.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-semibold text-gray-900 text-sm truncate">{conv.otherUser}</h3>
                          <p className="text-xs text-primary font-medium truncate">{conv.serviceTitle}</p>
                        </div>
                      </div>
                      {conv.lastTime && <span className="text-[10px] text-gray-400 flex-shrink-0 ml-1 mt-0.5">{conv.lastTime}</span>}
                    </div>
                    {conv.lastMessage && (
                      <p className="text-xs text-gray-400 truncate pl-12 mt-0.5">{conv.lastMessage}</p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Chat Area */}
          <div className="flex-1 flex flex-col bg-gray-50/30 min-w-0">
            {activeConv ? (
              <>
                {/* Chat Header */}
                <div className="px-5 py-4 border-b bg-white flex items-center gap-3 shadow-sm">
                  <div className="w-10 h-10 bg-gradient-to-br from-orange-100 to-amber-100 text-primary rounded-2xl flex items-center justify-center font-black text-lg flex-shrink-0 shadow-sm">
                    {activeConv.otherUser.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-gray-900 truncate">{activeConv.otherUser}</h3>
                    <p className="text-xs text-gray-400 truncate flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block"></span> Re: {activeConv.serviceTitle}</p>
                  </div>
                </div>

                {/* Messages */}
                <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-4 space-y-3">
                  {messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                      <div className="text-4xl mb-3">👋</div>
                      <p className="text-gray-500 text-sm">Say hello to start the conversation!</p>
                    </div>
                  ) : (
                    messages.map((msg) => {
                      const isMe = msg.sender === currentUser;
                      return (
                        <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                          {!isMe && (
                            <div className="w-7 h-7 rounded-full bg-orange-100 text-primary flex items-center justify-center text-xs font-bold mr-2 flex-shrink-0 self-end mb-1">
                              {msg.sender.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 ${isMe ? 'bg-primary text-white rounded-br-none' : 'bg-white border text-gray-800 rounded-bl-none shadow-sm'}`}>
                            <p className="text-sm leading-relaxed">{msg.text}</p>
                            <p className={`text-[10px] mt-1 text-right ${isMe ? 'text-white/70' : 'text-gray-400'}`}>
                              {formatTime(msg.time)}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Input */}
                <div className="p-4 bg-white border-t">
                  <form onSubmit={handleSend} className="flex gap-2 items-center">
                    <Input
                      className="flex-1 rounded-2xl px-4 bg-gray-50 border-gray-200"
                      placeholder={`Message ${activeConv.otherUser}...`}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      autoComplete="off"
                    />
                    <Button type="submit" className="rounded-2xl px-5 shadow-sm gap-1.5" disabled={!input.trim()}>
                      Send
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                    </Button>
                  </form>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center flex-col text-center p-8">
                <div className="text-6xl mb-4">💬</div>
                <h3 className="text-xl font-bold text-gray-900">Your Messages</h3>
                <p className="text-gray-500 mt-2 max-w-sm">
                  {conversations.length === 0
                    ? 'No conversations yet. Make a booking to chat with a provider.'
                    : 'Select a conversation from the sidebar to start chatting.'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
