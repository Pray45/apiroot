import { useEffect, useRef } from 'react';

const INTERACTIVE_SELECTOR =
  'a[href], button:not(:disabled), [role="button"], [role="switch"]:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), label, .cursor-pointer';

const MIN_HEADING_STEP = 3.5;
const HEADING_TRAIL = 5;
const ROTATION_SPEED = 22;

const PaperPlaneCursor = () => {
  const cursorRef = useRef(null);
  const rotatorRef = useRef(null);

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
    let anchorX = x;
    let anchorY = y;
    let currentAngle = -135;
    let targetAngle = -135;
    let hasMoved = false;
    let isVisible = false;
    let isInteractive = false;
    let needsScrollHitTest = false;
    let lastHitEl = null;
    let lastFrameTime = 0;
    let rafId = null;

    const setVisibleClass = (next) => {
      if (isVisible === next) return;
      isVisible = next;
      cursorRef.current?.classList.toggle('is-visible', next);
    };

    const updateInteractiveFromEl = (targetEl) => {
      if (!targetEl || targetEl === lastHitEl) return;
      lastHitEl = targetEl;
      const match = targetEl.closest(INTERACTIVE_SELECTOR);
      const next = Boolean(match && !match.classList.contains('cursor-default'));
      if (next !== isInteractive) {
        isInteractive = next;
        cursorRef.current?.classList.toggle('is-interactive', next);
      }
    };

    const renderFrame = (now) => {
      rafId = null;
      const cursorEl = cursorRef.current;
      const rotatorEl = rotatorRef.current;
      if (!cursorEl || !rotatorEl) return;

      const dt =
        lastFrameTime > 0 ? Math.min((now - lastFrameTime) / 1000, 0.05) : 1 / 60;
      lastFrameTime = now;

      if (needsScrollHitTest && isVisible) {
        needsScrollHitTest = false;
        const under = document.elementFromPoint(x, y);
        if (under) updateInteractiveFromEl(under);
      }

      // Shortest-path angular smoothing normalized by frame delta.
      const diff = ((targetAngle - currentAngle + 540) % 360) - 180;
      const alpha = 1 - Math.exp(-ROTATION_SPEED * dt);

      if (Math.abs(diff) <= 0.06) {
        currentAngle = targetAngle;
      } else {
        currentAngle += diff * alpha;
      }

      cursorEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      rotatorEl.style.transform = `rotate(${currentAngle.toFixed(2)}deg)`;

      if (Math.abs(targetAngle - currentAngle) > 0.06) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        lastFrameTime = 0;
      }
    };

    const scheduleRender = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const syncHeading = (nextX, nextY) => {
      const dx = nextX - anchorX;
      const dy = nextY - anchorY;
      const dist = Math.hypot(dx, dy);
      if (dist >= MIN_HEADING_STEP) {
        targetAngle = (Math.atan2(dy, dx) * 180) / Math.PI;
        const trail = Math.min(HEADING_TRAIL, dist);
        anchorX = nextX - (dx / dist) * trail;
        anchorY = nextY - (dy / dist) * trail;
      }
    };

    const onPointerMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;

      x = e.clientX;
      y = e.clientY;

      if (!hasMoved) {
        hasMoved = true;
        anchorX = x;
        anchorY = y;
        if (cursorRef.current && rotatorRef.current) {
          cursorRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
          rotatorRef.current.style.transform = `rotate(${currentAngle.toFixed(2)}deg)`;
        }
        setVisibleClass(true);
      } else {
        syncHeading(x, y);
        if (!isVisible) setVisibleClass(true);
      }

      const targetEl = e.target instanceof Element ? e.target : null;
      if (targetEl) updateInteractiveFromEl(targetEl);

      scheduleRender();
    };

    const onPointerDown = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      cursorRef.current?.classList.add('is-pressed');
    };

    const onPointerUp = () => {
      cursorRef.current?.classList.remove('is-pressed');
    };

    const onMouseLeave = (e) => {
      if (!e.relatedTarget) {
        setVisibleClass(false);
        cursorRef.current?.classList.remove('is-pressed');
      }
    };

    const onMouseEnter = (e) => {
      x = e.clientX;
      y = e.clientY;
      anchorX = x;
      anchorY = y;
      hasMoved = true;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
      setVisibleClass(true);
      const targetEl = e.target instanceof Element ? e.target : null;
      if (targetEl) updateInteractiveFromEl(targetEl);
      scheduleRender();
    };

    const onScroll = () => {
      if (!isVisible) return;
      needsScrollHitTest = true;
      lastHitEl = null;
      scheduleRender();
    };

    const onBlurOrHide = () => {
      setVisibleClass(false);
      cursorRef.current?.classList.remove('is-pressed');
    };

    const onVisibilityChange = () => {
      if (document.hidden) onBlurOrHide();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('blur', onBlurOrHide);
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('mouseenter', onMouseEnter);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      root.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('blur', onBlurOrHide);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('mouseenter', onMouseEnter);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="paper-plane-cursor"
    >
      <div ref={rotatorRef} className="paper-plane-rotator">
        <svg
          width="28"
          height="24"
          viewBox="-26 -12 28 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="paper-plane-svg"
        >
          <path
            d="M 0 0 L -24 -10 L -20.2 0 L -24 10 Z"
            fill="rgba(15, 23, 42, 0.08)"
          />
          <path
            d="M 0 0 L -23 -9 L -16 -2 Z"
            className="paper-plane-wing-top"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path
            d="M 0 0 L -16 -2 L -19 0 L -16 2 Z"
            className="paper-plane-fold"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path
            d="M 0 0 L -16 2 L -23 9 Z"
            className="paper-plane-wing-bottom"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
};

export default PaperPlaneCursor;
