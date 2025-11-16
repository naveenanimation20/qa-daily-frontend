console.log('🚀 Tooltip.jsx module loaded!');

import { useState, useRef, useEffect } from 'react';

/**
 * Reusable Tooltip Component
 * Usage: Wrap any element with <Tooltip content="Your tooltip text">...</Tooltip>
 */
export default function Tooltip({ 
  children, 
  content, 
  position = 'top', // 'top' | 'bottom' | 'left' | 'right'
  delay = 300,
  className = ''
}) {
  const [isVisible, setIsVisible] = useState(false);
  const [actualPosition, setActualPosition] = useState(position);
  const timeoutRef = useRef(null);
  const tooltipRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const showTooltip = () => {
    timeoutRef.current = setTimeout(() => {
      setIsVisible(true);
      adjustPosition();
    }, delay);
  };

  const hideTooltip = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsVisible(false);
  };

  // Adjust tooltip position if it goes off-screen
  const adjustPosition = () => {
    if (!tooltipRef.current || !triggerRef.current) return;

    const tooltip = tooltipRef.current.getBoundingClientRect();
    const trigger = triggerRef.current.getBoundingClientRect();
    const viewport = {
      width: window.innerWidth,
      height: window.innerHeight
    };

    let newPosition = position;

    // Check if tooltip goes off-screen and adjust
    if (position === 'top' && tooltip.top < 0) {
      newPosition = 'bottom';
    } else if (position === 'bottom' && tooltip.bottom > viewport.height) {
      newPosition = 'top';
    } else if (position === 'left' && tooltip.left < 0) {
      newPosition = 'right';
    } else if (position === 'right' && tooltip.right > viewport.width) {
      newPosition = 'left';
    }

    setActualPosition(newPosition);
  };

  if (!content) return children;

  const getPositionClasses = () => {
    const positions = {
      top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
      bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
      left: 'right-full top-1/2 -translate-y-1/2 mr-2',
      right: 'left-full top-1/2 -translate-y-1/2 ml-2'
    };
    return positions[actualPosition] || positions.top;
  };

  const getArrowClasses = () => {
    const arrows = {
      top: 'top-full left-1/2 -translate-x-1/2 border-t-[#1C2128] border-l-transparent border-r-transparent border-b-transparent',
      bottom: 'bottom-full left-1/2 -translate-x-1/2 border-b-[#1C2128] border-l-transparent border-r-transparent border-t-transparent',
      left: 'left-full top-1/2 -translate-y-1/2 border-l-[#1C2128] border-t-transparent border-b-transparent border-r-transparent',
      right: 'right-full top-1/2 -translate-y-1/2 border-r-[#1C2128] border-t-transparent border-b-transparent border-l-transparent'
    };
    return arrows[actualPosition] || arrows.top;
  };

  return (
    <div 
      className={`relative inline-block ${className}`}
      ref={triggerRef}
      onMouseEnter={showTooltip}
      onMouseLeave={hideTooltip}
      onFocus={showTooltip}
          onBlur={hideTooltip}
          style={{ display: 'inline-block' }} 
    >
      {children}
      
      {isVisible && (
        <div
          ref={tooltipRef}
          className={`
            absolute z-[10000] px-3 py-2 
            bg-[#1C2128] text-[#E1E7EF] text-xs rounded-lg 
            shadow-xl border border-[#30363D]
            whitespace-nowrap max-w-xs
            pointer-events-none
            animate-in fade-in duration-200
            ${getPositionClasses()}
          `}
          role="tooltip"
        >
          {content}
          
          {/* Tooltip Arrow */}
          <div 
            className={`
              absolute w-0 h-0 
              border-4
              ${getArrowClasses()}
            `}
          />
        </div>
      )}
    </div>
  );
}

/**
 * Alternative: Simple Tooltip (No auto-positioning)
 * Lighter version for better performance with many tooltips
 */
export function SimpleTooltip({ children, content, position = 'top' }) {
  const [isVisible, setIsVisible] = useState(false);

  if (!content) return children;

  const positionClasses = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2'
  };

  return (
    <div 
      className="relative inline-block group"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      
      {isVisible && (
        <div
          className={`
            absolute z-[10000] px-3 py-2 
            bg-[#1C2128] text-[#E1E7EF] text-xs rounded-lg 
            shadow-xl border border-[#30363D]
            whitespace-nowrap max-w-xs
            pointer-events-none
            ${positionClasses[position]}
          `}
        >
          {content}
        </div>
      )}
    </div>
  );
}