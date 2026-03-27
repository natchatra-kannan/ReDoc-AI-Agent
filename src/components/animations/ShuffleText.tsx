"use client";

import React, { useState, useEffect, useRef } from "react";

const chars = "!<>-_\\/[]{}—=+*^?#________";

interface ShuffleTextProps {
  text: string;
  className?: string;
}

const ShuffleText: React.FC<ShuffleTextProps> = ({ text, className }) => {
  const [currentText, setCurrentText] = useState(text);
  const elRef = useRef<HTMLSpanElement>(null);
  const frameRequest = useRef<number | null>(null);
  const frame = useRef(0);
  const queue = useRef<{ from: string; to: string; start: number; end: number }[]>([]);

  useEffect(() => {
    const oldText = currentText;
    const length = Math.max(oldText.length, text.length);

    queue.current = [];
    for (let i = 0; i < length; i++) {
      const from = oldText[i] || "";
      const to = text[i] || "";
      const start = Math.floor(Math.random() * 40);
      const end = start + Math.floor(Math.random() * 40);
      queue.current.push({ from, to, start, end });
    }

    const update = () => {
      let output = "";
      let complete = 0;
      for (let i = 0; i < length; i++) {
        const item = queue.current[i];
        if (!item) continue;
        const { from, to, start, end } = item;
        
        if (frame.current >= end) {
          complete++;
          output += to;
        } else if (frame.current >= start) {
          if (!from || Math.random() < 0.28) {
            output += chars[Math.floor(Math.random() * chars.length)];
          } else {
            output += from;
          }
        } else {
          output += from;
        }
      }

      setCurrentText(output);

      if (complete < length) {
        frame.current++;
        frameRequest.current = requestAnimationFrame(update);
      }
    };

    if (frameRequest.current) cancelAnimationFrame(frameRequest.current);
    frame.current = 0;
    update();

    return () => {
      if (frameRequest.current) {
        cancelAnimationFrame(frameRequest.current);
      }
    };
    // Only re-run when the external 'text' prop actually changes
  }, [text]);

  return (
    <span ref={elRef} className={className}>
      {currentText}
    </span>
  );
};

export default ShuffleText;
