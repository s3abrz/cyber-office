interface Props {
  x: number;
  y: number;
}

export default function SpeechBubble({ x, y }: Props) {
  const messages = [
    'Need input? 🤔',
    'Waiting for you...',
    'Approve action?',
    'Ready to continue',
    'Permission needed',
  ];

  const message = messages[Math.floor(Math.random() * messages.length)];

  return (
    <div 
      className="speech-bubble"
      style={{
        left: x,
        top: y,
        transform: 'translateX(-50%)',
      }}
    >
      {message}
    </div>
  );
}
