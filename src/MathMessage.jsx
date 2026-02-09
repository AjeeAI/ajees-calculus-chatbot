import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';

const MathMessage = ({ content }) => {
  
  const formattedContent = content
    ? content
        .replace(/\$\$/g, '\n$$$\n')
        .replace(/\\\[/g, '\n$$$\n')
        .replace(/\\\]/g, '\n$$$\n')
    : "";

  return (
    <div className="math-response-container prose prose-base max-w-none text-white prose-invert prose-p:leading-relaxed prose-pre:bg-gray-800 overflow-x-auto">
      <ReactMarkdown
        children={formattedContent}
        remarkPlugins={[remarkMath]}
       
        rehypePlugins={[
          [rehypeKatex, { 
             strict: false,      
             throwOnError: false, 
             errorColor: '#cc0000', 
          }]
        ]}
      />
    </div>
  );
};

export default MathMessage;