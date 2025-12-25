import { useEffect, useMemo } from 'react';

let stylesInjected = false;

function ensureFlyingIconStyles() {
    if (stylesInjected) return;
    stylesInjected = true;

    if (typeof document === 'undefined') return;
    const style = document.createElement('style');
    style.setAttribute('data-flying-icon-styles', 'true');
    style.textContent = `
@keyframes flying-icon-drift {
  0% {
    transform: translate(-50%, -50%) translate(calc(-1 * var(--dx)), calc(-1 * var(--dy))) rotate(var(--rot));
    opacity: calc(var(--opacity) * 0.7);
  }
  50% {
    transform: translate(-50%, -50%) translate(calc(var(--dx) * 0.15), calc(var(--dy) * 0.15)) rotate(calc(var(--rot) + 6deg));
    opacity: var(--opacity);
  }
  100% {
    transform: translate(-50%, -50%) translate(var(--dx), var(--dy)) rotate(calc(var(--rot) - 4deg));
    opacity: calc(var(--opacity) * 0.75);
  }
}

@keyframes flying-icon-float {
  0%, 100% {
    filter: drop-shadow(0 18px 28px var(--shadow));
  }
  50% {
    filter: drop-shadow(0 26px 40px var(--shadow));
  }
}
`;
    document.head.appendChild(style);
}

export default function FlyingIconBackground({
    icon: Icon,
    angle = 0,
    shadowColor = 'rgba(168, 85, 247, 0.28)',
    x = '50%',
    y = '50%',
    size = 28,
    opacity = 0.22,
    drift = 56,
    duration = 18,
    delay = 0,
    blur = 0,
    className = '',
}) {
    useEffect(() => {
        ensureFlyingIconStyles();
    }, []);

    const { dx, dy } = useMemo(() => {
        const rad = (Number(angle) * Math.PI) / 180;
        return {
            dx: Math.cos(rad) * Number(drift),
            dy: Math.sin(rad) * Number(drift),
        };
    }, [angle, drift]);

    if (!Icon) return null;

    return (
        <div
            className={`absolute pointer-events-none select-none ${className}`}
            style={{
                left: x,
                top: y,
                width: size,
                height: size,
                '--dx': `${dx}px`,
                '--dy': `${dy}px`,
                '--rot': `${Number(angle)}deg`,
                '--shadow': shadowColor,
                '--opacity': opacity,
                opacity,
                filter: blur ? `blur(${blur}px)` : undefined,
                animationName: 'flying-icon-drift, flying-icon-float',
                animationDuration: `${duration}s, ${Math.max(6, duration * 0.65)}s`,
                animationTimingFunction: 'ease-in-out, ease-in-out',
                animationDelay: `${delay}s, ${delay}s`,
                animationIterationCount: 'infinite, infinite',
                animationDirection: 'alternate, alternate',
                willChange: 'transform, opacity, filter',
            }}
        >
            <Icon
                style={{
                    width: size,
                    height: size,
                }}
            />
        </div>
    );
}
