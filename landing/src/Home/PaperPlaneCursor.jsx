import { useEffect, useRef, useState } from 'react';

const INTERACTIVE_SELECTOR =
  'a[href], button:not(:disabled), [role="button"], [role="switch"]:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), label, .cursor-pointer';

const PaperPlaneCursor = () => {
  const cursorRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [interactive, setInteractive] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia?.(
      '(hover: hover) and (pointer: fine)'
    ).matches;
    const reducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (!finePointer || reducedMotion) return;

    const root = document.documentElement;
    root.classList.add('has-custom-cursor');

    let x = window.innerWidth * 0.5;
    let y = window.innerHeight * 0.5;
    let prevX = x;
    let prevY = y;
    let vx = 0;
    let vy = 0;
    let currentAngle = -135;
    let targetAngle = -135;
    let hasMoved = false;
    let rafId = null;

    const applyTransform = () => {
      rafId = null;
      const el = cursorRef.current;
      if (!el) return;

      // Shortest-path angular interpolation to avoid 360-degree flips across +/-180.
      const diff = ((targetAngle - currentAngle + 540) % 360) - 180;
      currentAngle += diff * 0.28;

      el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${currentAngle.toFixed(2)}deg)`;

      if (Math.abs(diff) > 0.35) {
        rafId = window.requestAnimationFrame(applyTransform);
      }
    };

    const scheduleRender = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(applyTransform);
      }
    };

    const onPointerMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;

      x = e.clientX;
      y = e.clientY;

      if (!hasMoved) {
        hasMoved = true;
        prevX = x;
        prevY = y;
        if (cursorRef.current) {
          cursorRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${currentAngle}deg)`;
        }
        setVisible(true);
      } else {
        const dx = x - prevX;
        const dy = y - prevY;
        prevX = x;
        prevY = y;

        vx = vx * 0.55 + dx * 0.45;
        vy = vy * 0.55 + dy * 0.45;

        const speedSq = vx * vx + vy * vy;
        if (speedSq > 2.2) {
          targetAngle = (Math.atan2(vy, vx) * 180) / Math.PI;
        }
      }

      const targetEl = e.target instanceof Element ? e.target : null;
      const isClickable = Boolean(targetEl?.closest(INTERACTIVE_SELECTOR));
      setInteractive((prev) => (prev === isClickable ? prev : isClickable));

      scheduleRender();
    };

    const onPointerLeave = () => {
      setVisible(false);
    };

    const onPointerEnter = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      if (hasMoved) setVisible(true);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    document.addEventListener('mouseenter', onPointerEnter);

    return () => {
      root.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
      document.removeEventListener('mouseenter', onPointerEnter);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const strokeColor = interactive ? '#1e68eb' : '#1f1f1f';
  const foldColor = interactive ? '#1e68eb' : '#d6d2ca';
  const lowerWingColor = interactive ? '#eff6ff' : '#f4f2ee';

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-[9999] w-0 h-0 transition-opacity duration-150 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
      style={{ willChange: 'transform' }}
    >
      <svg
        width="28"
        height="24"
        viewBox="-26 -12 28 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          position: 'absolute',
          left: '-26px',
          top: '-12px',
          overflow: 'visible',
          filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.14))',
          transform: interactive ? 'scale(1.06)' : 'scale(1)',
          transformOrigin: '26px 12px',
          transition: 'transform 150ms ease-out',
        }}
      >
        <path
          d="M 0 0 L -23 -9 L -16 -2 Z"
          fill="#ffffff"
          stroke={strokeColor}
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <path
          d="M 0 0 L -16 -2 L -19 0 L -16 2 Z"
          fill={foldColor}
          stroke={strokeColor}
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <path
          d="M 0 0 L -16 2 L -23 9 Z"
          fill={lowerWingColor}
          stroke={strokeColor}
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

export default PaperPlaneCursor;
