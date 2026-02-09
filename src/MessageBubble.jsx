// MessageBubble.jsx
import React from 'react';
import MathMessage from './MathMessage';

const MessageBubble = ({ message }) => {
      const isUser = message.sender === 'user';
  
      const containerClasses = isUser ? 'flex justify-end' : 'flex justify-start';
      const bubbleClasses = isUser
          ? 'bg-blue-600 text-white rounded-l-2xl rounded-tr-2xl' 
          : 'bg-gray-800 text-white rounded-r-2xl rounded-tl-2xl';
  
      return (
            <div className={`mb-4 ${containerClasses}`}>
                <div className={`max-w-[85%] md:max-w-[75%] p-4 shadow-md ${bubbleClasses} overflow-hidden`}>
                   <MathMessage content={message.text}/>
                </div>
            </div>
        );
    };
    export default MessageBubble;