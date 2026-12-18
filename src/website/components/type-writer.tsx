import React from 'react';
import useTypewriter from 'website/hooks/useTypewriter';

interface TypewriterProps {
  texts: string[];
  speed?: number;
  cursorSpeed?: number;
}

function Typewriter({ texts, speed = 100, cursorSpeed = 500 }: TypewriterProps) {
  const displayText = useTypewriter(texts, speed, cursorSpeed);

  return <strong>{displayText}</strong>;
}

export { Typewriter };
