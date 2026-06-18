import React from "react";

export function linkify(text: string): React.ReactNode[] {
  if (!text || typeof text !== "string") return [];
  const words = text.split(/(\s+)/); // split by whitespace but keep the whitespace
  return words.map((word, i) => {
    // Check for @username
    if (word.match(/^@[\w.]+$/)) {
      return (
        <a key={i} href={`https://twitter.com/${word.substring(1)}`} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 hover:underline">
          {word}
        </a>
      );
    }
    // Check for r/subreddit
    if (word.match(/^r\/[\w]+$/)) {
      return (
        <a key={i} href={`https://reddit.com/${word}`} target="_blank" rel="noopener noreferrer" className="text-orange-400 hover:text-orange-300 hover:underline">
          {word}
        </a>
      );
    }
    // Check for u/user
    if (word.match(/^u\/[\w]+$/)) {
      return (
        <a key={i} href={`https://reddit.com/user/${word.substring(2)}`} target="_blank" rel="noopener noreferrer" className="text-orange-400 hover:text-orange-300 hover:underline">
          {word}
        </a>
      );
    }
    // Check for standard URL
    if (word.match(/^https?:\/\/[^\s]+$/)) {
      return (
        <a key={i} href={word} target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:text-emerald-300 hover:underline">
          {word}
        </a>
      );
    }
    return word;
  });
}
