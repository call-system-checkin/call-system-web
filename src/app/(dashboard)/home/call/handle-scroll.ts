import { useEffect, useState, useCallback } from 'react';

interface ScrollState {
  isFloating: boolean;
  videoElement: HTMLElement | null;
  placeholder: HTMLElement | null;
}

export const useVideoCallFloating = () => {
  const [scrollState, setScrollState] = useState<ScrollState>({
    isFloating: false,
    videoElement: null,
    placeholder: null,
  });

  const SCROLL_THRESHOLD = 200; // Pixels to scroll before floating
  const FLOAT_BACK_THRESHOLD = 100; // Pixels from top to return to normal

  const createPlaceholder = useCallback((originalElement: HTMLElement) => {
    const placeholder = document.createElement('div');
    placeholder.style.height = `${originalElement.offsetHeight}px`;
    placeholder.style.width = '100%';
    placeholder.style.backgroundColor = 'transparent';
    placeholder.classList.add('video-call-placeholder');
    placeholder.setAttribute('data-placeholder', 'true');
    return placeholder;
  }, []);

  const returnVideoToNormal = useCallback((videoElement: HTMLElement, placeholder: HTMLElement) => {
    // Remove floating styles
    videoElement.style.position = '';
    videoElement.style.top = '';
    videoElement.style.right = '';
    videoElement.style.left = '';
    videoElement.style.width = '';
    videoElement.style.height = '';
    videoElement.style.zIndex = '';
    videoElement.style.borderRadius = '';
    videoElement.style.boxShadow = '';
    videoElement.style.transition = '';
    videoElement.style.border = '';
    videoElement.style.cursor = '';
    videoElement.style.resize = '';
    videoElement.style.overflow = '';
    videoElement.style.minWidth = '';
    videoElement.style.minHeight = '';
    videoElement.style.maxWidth = '';
    videoElement.style.maxHeight = '';

    // Remove any control elements that were added
    const controlBar = videoElement.querySelector('div[style*="position: absolute"][style*="top: 10px"]');
    const resizeHandle = videoElement.querySelector('div[style*="position: absolute"][style*="bottom: 0"]');
    if (controlBar) controlBar.remove();
    if (resizeHandle) resizeHandle.remove();

    // Replace placeholder with original element
    placeholder.parentNode?.replaceChild(videoElement, placeholder);
  }, []);

  const makeVideoFloating = useCallback((videoElement: HTMLElement) => {
    // Create placeholder
    const placeholder = createPlaceholder(videoElement);
    videoElement.parentNode?.insertBefore(placeholder, videoElement);

    // Apply floating styles - BIGGER DEFAULT SIZES
    videoElement.style.position = 'fixed';
    videoElement.style.top = '20px';
    videoElement.style.right = '20px';
    videoElement.style.width = '700px';      // Bigger default
    videoElement.style.height = '525px';     // Bigger default
    videoElement.style.zIndex = '1000';
    videoElement.style.borderRadius = '16px';
    videoElement.style.boxShadow = '0 25px 50px -12px rgba(0, 0, 0, 0.25)';
    videoElement.style.transition = 'all 0.3s cubic-bezier(0.4, 0.0, 0.2, 1)';
    videoElement.style.border = '3px solid rgba(255, 255, 255, 0.3)';
    videoElement.style.cursor = 'move';
    videoElement.style.resize = 'both';
    videoElement.style.overflow = 'hidden';
    videoElement.style.minWidth = '400px';   // Bigger minimum
    videoElement.style.minHeight = '300px';  // Bigger minimum
    videoElement.style.maxWidth = '1000px';  // Bigger maximum
    videoElement.style.maxHeight = '750px';  // Bigger maximum
    
    // Add resize handle with better styling
    const resizeHandle = document.createElement('div');
    resizeHandle.style.position = 'absolute';
    resizeHandle.style.bottom = '0';
    resizeHandle.style.right = '0';
    resizeHandle.style.width = '24px';
    resizeHandle.style.height = '24px';
    resizeHandle.style.background = 'rgba(255, 255, 255, 0.9)';
    resizeHandle.style.cursor = 'se-resize';
    resizeHandle.style.borderRadius = '0 0 16px 0';
    resizeHandle.innerHTML = '⤡';
    resizeHandle.style.display = 'flex';
    resizeHandle.style.alignItems = 'center';
    resizeHandle.style.justifyContent = 'center';
    resizeHandle.style.fontSize = '14px';
    resizeHandle.style.color = '#666';
    resizeHandle.style.fontWeight = 'bold';
    videoElement.appendChild(resizeHandle);

    // Add control buttons with better styling
    const controlBar = document.createElement('div');
    controlBar.style.position = 'absolute';
    controlBar.style.top = '12px';
    controlBar.style.right = '12px';
    controlBar.style.display = 'flex';
    controlBar.style.gap = '10px';
    controlBar.style.zIndex = '1001';

    // Minimize/Maximize button
    const minimizeBtn = document.createElement('button');
    minimizeBtn.innerHTML = '−';
    minimizeBtn.style.width = '36px';
    minimizeBtn.style.height = '36px';
    minimizeBtn.style.borderRadius = '10px';
    minimizeBtn.style.background = 'rgba(0, 0, 0, 0.8)';
    minimizeBtn.style.color = 'white';
    minimizeBtn.style.border = 'none';
    minimizeBtn.style.cursor = 'pointer';
    minimizeBtn.style.fontSize = '20px';
    minimizeBtn.style.display = 'flex';
    minimizeBtn.style.alignItems = 'center';
    minimizeBtn.style.justifyContent = 'center';
    minimizeBtn.style.fontWeight = 'bold';
    minimizeBtn.style.transition = 'all 0.2s ease';

    // Restore to normal button
    const restoreBtn = document.createElement('button');
    restoreBtn.innerHTML = '□';
    restoreBtn.style.width = '36px';
    restoreBtn.style.height = '36px';
    restoreBtn.style.borderRadius = '10px';
    restoreBtn.style.background = 'rgba(0, 0, 0, 0.8)';
    restoreBtn.style.color = 'white';
    restoreBtn.style.border = 'none';
    restoreBtn.style.cursor = 'pointer';
    restoreBtn.style.fontSize = '16px';
    restoreBtn.style.display = 'flex';
    restoreBtn.style.alignItems = 'center';
    restoreBtn.style.justifyContent = 'center';
    restoreBtn.style.fontWeight = 'bold';
    restoreBtn.style.transition = 'all 0.2s ease';

    // Add hover effects
    minimizeBtn.onmouseenter = () => minimizeBtn.style.background = 'rgba(0, 0, 0, 0.9)';
    minimizeBtn.onmouseleave = () => minimizeBtn.style.background = 'rgba(0, 0, 0, 0.8)';
    restoreBtn.onmouseenter = () => restoreBtn.style.background = 'rgba(0, 0, 0, 0.9)';
    restoreBtn.onmouseleave = () => restoreBtn.style.background = 'rgba(0, 0, 0, 0.8)';

    controlBar.appendChild(minimizeBtn);
    controlBar.appendChild(restoreBtn);
    videoElement.appendChild(controlBar);
    
    // Responsive sizing with bigger defaults
    const updateFloatingSize = () => {
      const isMobile = window.innerWidth < 640;
      const isTablet = window.innerWidth < 1024;
      
      if (isMobile) {
        videoElement.style.width = '450px';  // Bigger mobile
        videoElement.style.height = '350px'; // Bigger mobile
        videoElement.style.top = '10px';
        videoElement.style.right = '10px';
      } else if (isTablet) {
        videoElement.style.width = '600px';  // Bigger tablet
        videoElement.style.height = '450px'; // Bigger tablet
        videoElement.style.top = '15px';
        videoElement.style.right = '15px';
      } else {
        videoElement.style.width = '700px';  // Bigger desktop
        videoElement.style.height = '525px'; // Bigger desktop
        videoElement.style.top = '20px';
        videoElement.style.right = '20px';
      }
    };

    // Make draggable
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let initialX = 0;
    let initialY = 0;

    const handleMouseDown = (e: MouseEvent) => {
      if (e.target === resizeHandle || e.target === minimizeBtn || e.target === restoreBtn) return;
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      const rect = videoElement.getBoundingClientRect();
      initialX = rect.left;
      initialY = rect.top;
      videoElement.style.cursor = 'grabbing';
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - dragStartX;
      const deltaY = e.clientY - dragStartY;
      const newX = Math.max(0, Math.min(window.innerWidth - videoElement.offsetWidth, initialX + deltaX));
      const newY = Math.max(0, Math.min(window.innerHeight - videoElement.offsetHeight, initialY + deltaY));
      videoElement.style.left = `${newX}px`;
      videoElement.style.right = 'auto';
      videoElement.style.top = `${newY}px`;
    };

    const handleMouseUp = () => {
      isDragging = false;
      videoElement.style.cursor = 'move';
    };

    // Minimize functionality
    let isMinimized = false;
    const originalSize = { width: '700px', height: '525px' };

    minimizeBtn.onclick = () => {
      if (isMinimized) {
        videoElement.style.width = originalSize.width;
        videoElement.style.height = originalSize.height;
        minimizeBtn.innerHTML = '−';
        isMinimized = false;
      } else {
        originalSize.width = videoElement.style.width;
        originalSize.height = videoElement.style.height;
        videoElement.style.width = '300px';
        videoElement.style.height = '225px';
        minimizeBtn.innerHTML = '+';
        isMinimized = true;
      }
    };

    // Restore to normal position
    restoreBtn.onclick = () => {
      if (placeholder && placeholder.parentNode) {
        returnVideoToNormal(videoElement, placeholder);
        setScrollState({
          isFloating: false,
          videoElement: null,
          placeholder: null,
        });
      }
    };

    videoElement.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    updateFloatingSize();
    window.addEventListener('resize', updateFloatingSize);

    const cleanup = () => {
      window.removeEventListener('resize', updateFloatingSize);
      videoElement.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      // Remove control elements
      if (controlBar.parentNode) controlBar.remove();
      if (resizeHandle.parentNode) resizeHandle.remove();
    };

    return { placeholder, cleanup };
  }, [createPlaceholder, returnVideoToNormal, setScrollState]);

  const handleScroll = useCallback(() => {
    const scrollY = window.scrollY;
    const videoContainer = document.querySelector('[data-video-call-container]') as HTMLElement;
    
    if (!videoContainer) return;

    // Only enable floating on desktop screens (1024px and above)
    const isDesktop = window.innerWidth >= 1024;
    if (!isDesktop) return;

    const { isFloating, placeholder } = scrollState;

    // Should float: scrolled down past threshold and not already floating
    if (scrollY > SCROLL_THRESHOLD && !isFloating) {
      const { placeholder: newPlaceholder, cleanup } = makeVideoFloating(videoContainer);
      
      setScrollState({
        isFloating: true,
        videoElement: videoContainer,
        placeholder: newPlaceholder,
      });

      // Store cleanup function for later
      (videoContainer as any)._floatingCleanup = cleanup;

    } 
    // Should return to normal: scrolled back up and currently floating
    else if (scrollY < FLOAT_BACK_THRESHOLD && isFloating && placeholder) {
      returnVideoToNormal(videoContainer, placeholder);
      
      // Cleanup resize listener
      if ((videoContainer as any)._floatingCleanup) {
        (videoContainer as any)._floatingCleanup();
        delete (videoContainer as any)._floatingCleanup;
      }

      setScrollState({
        isFloating: false,
        videoElement: null,
        placeholder: null,
      });
    }
  }, [scrollState, makeVideoFloating, returnVideoToNormal, SCROLL_THRESHOLD, FLOAT_BACK_THRESHOLD]);

  // Throttle scroll events for better performance
  const throttledHandleScroll = useCallback(() => {
    let ticking = false;
    
    return () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    };
  }, [handleScroll])();

  // Handle window resize - return to normal if switching from desktop to mobile/tablet
  const handleResize = useCallback(() => {
    const isDesktop = window.innerWidth >= 1024;
    const { isFloating, videoElement, placeholder } = scrollState;
    
    // If floating on non-desktop screen, return to normal
    if (isFloating && !isDesktop && videoElement && placeholder) {
      returnVideoToNormal(videoElement, placeholder);
      
      if ((videoElement as any)._floatingCleanup) {
        (videoElement as any)._floatingCleanup();
        delete (videoElement as any)._floatingCleanup;
      }

      setScrollState({
        isFloating: false,
        videoElement: null,
        placeholder: null,
      });
    }
  }, [scrollState, returnVideoToNormal]);

  useEffect(() => {
    window.addEventListener('scroll', throttledHandleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    
    return () => {
      window.removeEventListener('scroll', throttledHandleScroll);
      window.removeEventListener('resize', handleResize);
      
      // Cleanup if component unmounts while floating
      const { isFloating, videoElement, placeholder } = scrollState;
      if (isFloating && videoElement && placeholder) {
        returnVideoToNormal(videoElement, placeholder);
        
        if ((videoElement as any)._floatingCleanup) {
          (videoElement as any)._floatingCleanup();
        }
      }
    };
  }, [throttledHandleScroll, handleResize, scrollState, returnVideoToNormal]);

  return {
    isFloating: scrollState.isFloating,
  };
};

// Utility function to add the data attribute to video container
export const markVideoCallContainer = (element: HTMLElement) => {
  element.setAttribute('data-video-call-container', 'true');
};

// CSS classes that can be added to your global styles for additional effects
export const floatingVideoStyles = `
  .video-call-floating-enter {
    transform: scale(0.8) translateY(-20px);
    opacity: 0;
  }
  
  .video-call-floating-enter-active {
    transform: scale(1) translateY(0);
    opacity: 1;
    transition: all 0.3s cubic-bezier(0.4, 0.0, 0.2, 1);
  }
  
  .video-call-floating-exit {
    transform: scale(1) translateY(0);
    opacity: 1;
  }
  
  .video-call-floating-exit-active {
    transform: scale(0.8) translateY(-20px);
    opacity: 0;
    transition: all 0.3s cubic-bezier(0.4, 0.0, 0.2, 1);
  }
  
  .video-call-placeholder {
    background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
    background-size: 200% 100%;
    animation: loading 1.5s infinite;
  }
  
  @keyframes loading {
    0% {
      background-position: 200% 0;
    }
    100% {
      background-position: -200% 0;
    }
  }
  
  @media (prefers-reduced-motion: reduce) {
    .video-call-floating-enter-active,
    .video-call-floating-exit-active {
      transition: none;
    }
    
    .video-call-placeholder {
      animation: none;
      background: #f0f0f0;
    }
  }
`;