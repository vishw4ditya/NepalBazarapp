import React from 'react';
import { Check, CheckCheck } from 'lucide-react';

export default function ChatBubble({ message }) {
  const isUser = message.sender === 'user';

  return (
    <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} animate-fade-in`}>
      <div
        className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${
          isUser
            ? 'bg-[#18181B] text-white rounded-br-sm'
            : 'bg-white text-[#18181B] border border-[#ECEAE4] rounded-bl-sm'
        }`}
      >
        {message.attachment && (
          <img
            src={message.attachment}
            alt="Attachment"
            className="rounded-xl mb-2 max-h-40 w-full object-cover"
          />
        )}
        {message.text && <p>{message.text}</p>}
      </div>
      <div className="flex items-center gap-1 mt-1 px-1">
        <span className="text-[10px] text-[#A1A1AA]">{message.time}</span>
        {isUser &&
          (message.read ? (
            <CheckCheck className="w-3 h-3 text-[#18181B]" />
          ) : (
            <Check className="w-3 h-3 text-[#A1A1AA]" />
          ))}
      </div>
    </div>
  );
}
