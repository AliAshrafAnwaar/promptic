export default function GlowBlob({
    x = '50%',
    y = '50%',
    size = 320,
    colorClass = 'bg-violet-500/20',
    blurClass = 'blur-3xl',
    opacity = 1,
    pulse = true,
    delayClass = '',
    className = '',
}) {
    return (
        <div
            className={`absolute rounded-full ${colorClass} ${blurClass} ${pulse ? 'animate-pulse' : ''} ${delayClass} ${className}`}
            style={{
                left: x,
                top: y,
                width: size,
                height: size,
                transform: 'translate(-50%, -50%)',
                opacity,
            }}
        />
    );
}
