import { useState, useEffect } from 'react';

const useTypewriter = (texts: string[], speed = 100, cursorSpeed = 500): string => {
  const [displayText, setDisplayText] = useState(' ');
  const [currentTextIndex, setCurrentTextIndex] = useState(0);
  const [showCursor, setShowCursor] = useState(true);
  useEffect(() => {
    let i = 0;
    setDisplayText('');

    const startTyping = setTimeout(() => {
      const typingInterval = setInterval(() => {
        const currentText = texts[currentTextIndex];
        if (i < currentText.length) {
          setDisplayText((prevText) => prevText + currentText.charAt(i));
          i++;
        } else {
          clearInterval(typingInterval);
          if (currentTextIndex < texts.length - 1) {
            setTimeout(() => {
              setCurrentTextIndex((prevIndex) => prevIndex + 1);
            }, speed);
          } else {
            setTimeout(() => {
              setCurrentTextIndex(0);
            }, speed);
          }
        }
      }, speed);

      return () => clearInterval(typingInterval);
    }, speed);

    return () => {
      clearTimeout(startTyping);
    };
  }, [texts, currentTextIndex, speed]);

  useEffect(() => {
    const cursorInterval = setInterval(() => {
      setShowCursor((prev) => !prev);
    }, cursorSpeed);

    return () => clearInterval(cursorInterval);
  }, [cursorSpeed]);

  return displayText + (showCursor ? '|' : '');
};

export default useTypewriter;
