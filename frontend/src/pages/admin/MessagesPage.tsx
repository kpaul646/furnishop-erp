import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { MessageCircle, Send, User, CheckCircle, Clock, Search } from 'lucide-react';
import { useAuthStore } from '../../stores/auth.store';

export default function MessagesPage() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [selectedConversation, setSelectedConversation] = useState<any>(null);
  const [messageText, setMessageText] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const { data: messagesData, refetch } = useQuery({
    queryKey: ['messages'],
    queryFn: async () => {
      const res = await api.get('/messages');
      return res.data.data?.messages || res.data.messages || [];
    },
    refetchInterval: 10000,
  });

  const sendMessage = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/messages', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      setMessageText('');
      refetch();
    }
  });

  const messages = messagesData || [];
  
  // Group messages by sender
  const conversations: any = {};
  messages.forEach((msg: any) => {
    const key = msg.sender_id || 'unknown';
    if (!conversations[key]) {
      conversations[key] = {
        id: key,
        sender_name: msg.sender_name || 'Unknown',
        last_message: msg.message,
        timestamp: msg.created_at,
        unread: !msg.is_read,
        messages: [],
      };
    }
    conversations[key].messages.push(msg);
  });

  const conversationList = Object.values(conversations).filter((conv: any) => 
    conv.sender_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    conv.last_message?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSendMessage = () => {
    if (!messageText.trim()) return;
    sendMessage.mutate({
      message: messageText,
      recipient_id: selectedConversation?.id,
    });
  };

  return (
    <div className="flex h-[calc(100vh-100px)] gap-6">
      {/* Conversations List */}
      <div className="w-[350px] glass-card flex flex-col">
        <div className="p-4 border-b border-slate-200">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <MessageCircle size={20} className="text-blue-600" />
            Messages
          </h2>
          <div className="mt-3 relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {conversationList.length === 0 ? (
            <div className="text-center py-12">
              <MessageCircle size={48} className="text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500 text-sm">No messages yet</p>
            </div>
          ) : (
            conversationList.map((conv: any) => (
              <button
                key={conv.id}
                onClick={() => setSelectedConversation(conv)}
                className={'w-full text-left p-4 border-b border-slate-100 transition ' + (selectedConversation?.id === conv.id ? 'bg-blue-50' : 'hover:bg-slate-50')}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-blue-100">
                    <User size={20} className="text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-sm text-slate-800">{conv.sender_name}</p>
                      {conv.unread && <span className="w-2 h-2 rounded-full bg-blue-500" />}
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-1">{conv.last_message}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {conv.timestamp ? new Date(conv.timestamp).toLocaleTimeString() : ''}
                    </p>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 glass-card flex flex-col">
        {selectedConversation ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-slate-200 flex items-center gap-3">
              <div className="p-2 rounded-full bg-blue-100">
                <User size={20} className="text-blue-600" />
              </div>
              <div>
                <p className="font-bold text-slate-800">{selectedConversation.sender_name}</p>
                <p className="text-xs text-green-500 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                  Online
                </p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {selectedConversation.messages.map((msg: any, index: number) => (
                <div
                  key={index}
                  className={'flex ' + (msg.sender_id === user?.id ? 'justify-end' : 'justify-start')}
                >
                  <div
                    className={'max-w-[70%] p-3 rounded-2xl ' + (msg.sender_id === user?.id ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white' : 'bg-slate-100 text-slate-800')}
                  >
                    <p className="text-sm">{msg.message}</p>
                    <p className={'text-xs mt-1 ' + (msg.sender_id === user?.id ? 'text-white/70' : 'text-slate-400')}>
                      {msg.created_at ? new Date(msg.created_at).toLocaleTimeString() : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Message Input */}
            <div className="p-4 border-t border-slate-200">
              <div className="flex gap-3">
                <input
                  type="text"
                  placeholder="Type a message..."
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  className="flex-1 px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!messageText.trim() || sendMessage.isPending}
                  className="btn-gradient flex items-center gap-2 px-6"
                >
                  <Send size={18} />
                  Send
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageCircle size={64} className="text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500 font-semibold">Select a conversation</p>
              <p className="text-slate-400 text-sm mt-1">Choose a conversation from the list to start messaging</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
