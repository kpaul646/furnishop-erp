import { useState } from 'react';
import { MessageCircle, X, Send, Bot } from 'lucide-react';

export default function AIChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<any[]>([
    { from: 'bot', text: 'Hello! I am FurniShop Assistant. How can I help you?' }
  ]);
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (!input.trim()) return;
    setMessages(prev => [...prev, { from: 'user', text: input }]);
    setTimeout(() => {
      const reply = 'I can help with products, orders, reports, and more. Try asking about adding products or viewing sales.';
      setMessages(prev => [...prev, { from: 'bot', text: reply }]);
    }, 500);
    setInput('');
  };

  return (
    <>
      <button onClick={() => setOpen(!open)} className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-amber-700 text-white shadow-2xl flex items-center justify-center hover:bg-amber-800 transition-all">
        {open ? <X size={24} /> : <MessageCircle size={24} />}
      </button>
      {open && (
        <div className="fixed bottom-24 right-6 z-50 w-96 h-[450px] bg-white rounded-2xl shadow-2xl border flex flex-col">
          <div className="p-4 border-b bg-amber-700 text-white rounded-t-2xl flex items-center gap-2"><Bot size={20} /> <span className="font-black">FurniShop Assistant</span></div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((msg, i) => (
              <div key={i} className={'flex ' + (msg.from === 'user' ? 'justify-end' : 'justify-start')}>
                <div className={'max-w-[80%] rounded-2xl px-4 py-2 text-sm ' + (msg.from === 'user' ? 'bg-amber-700 text-white' : 'bg-gray-100 text-gray-800')}>{msg.text}</div>
              </div>
            ))}
          </div>
          <div className="p-3 border-t flex gap-2">
            <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder="Ask me anything..." className="flex-1 border rounded-xl px-3 py-2 text-sm" />
            <button onClick={handleSend} className="bg-amber-700 text-white p-2 rounded-xl"><Send size={16} /></button>
          </div>
        </div>
      )}
    </>
  );
}
