export default function ChatMessage({ user, text, time }) {
  return (
    <div>
      <div className="flex items-center gap-2">
        <span className="font-semibold">{user}</span>
        <span className="text-xs text-gray-500">{time}</span>
      </div>
      <p className="ml-1">{text}</p>
    </div>
  );
}
