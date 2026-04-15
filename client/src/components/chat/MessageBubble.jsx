import { useAuth } from "../../context/AuthContext.jsx";
import { formatMessageTime } from "../../utils/formatDate.js";

const MessageBubble = ({ message }) => {
    const { authUser } = useAuth();
    const isOwn = message.senderId === authUser._id;

    return (
        <div className={`flex items-end gap-2 mb-0.5 ${isOwn ? "flex-row-reverse" : "flex-row"}`}>
            {/* Bubble */}
            <div
                className={`relative max-w-[70%] px-4 py-2.5 text-sm leading-relaxed break-words transition-opacity ${message.isOptimistic ? "opacity-55" : "opacity-100"
                    } ${isOwn
                        ? "bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl rounded-br-sm shadow-md shadow-blue-600/25"
                        : "text-slate-200 rounded-2xl rounded-bl-sm border border-white/[0.07] shadow-sm"
                    }`}
                style={isOwn ? undefined : { background: "#1a1f2e" }}
            >
                {message.image && (
                    <img
                        src={message.image}
                        alt="Attachment"
                        className="rounded-xl max-w-[240px] mb-1.5 object-cover cursor-pointer hover:brightness-90 transition-all"
                    />
                )}
                {message.text && <p className="whitespace-pre-wrap">{message.text}</p>}
            </div>

            {/* Timestamp */}
            <span className="text-[10px] text-slate-600 mb-1 flex-shrink-0 select-none">
                {message.isOptimistic ? "Sending…" : formatMessageTime(message.createdAt)}
            </span>
        </div>
    );
};

export default MessageBubble;

