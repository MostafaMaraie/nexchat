import { useState, useRef } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import useChatStore from "../../store/useChatStore.js";
import useSocket from "../../hooks/useSocket.js";

const MessageInput = () => {
    const [text, setText] = useState("");
    const [imagePreview, setImagePreview] = useState(null);
    const [isSending, setIsSending] = useState(false);
    const fileInputRef = useRef(null);
    const typingTimeoutRef = useRef(null);

    const { authUser } = useAuth();
    const { sendMessage, selectedUser } = useChatStore();
    const socketRef = useSocket();

    const emitTyping = () => {
        if (!socketRef?.current || !selectedUser) return;
        socketRef.current.emit("typing", { to: selectedUser._id });
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {
            socketRef.current?.emit("stopTyping", { to: selectedUser._id });
        }, 1500);
    };

    const emitStopTyping = () => {
        clearTimeout(typingTimeoutRef.current);
        socketRef?.current?.emit("stopTyping", { to: selectedUser?._id });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (!file.type.startsWith("image/")) return;
        if (file.size > 5 * 1024 * 1024) {
            alert("Image must be smaller than 5 MB");
            return;
        }
        const reader = new FileReader();
        reader.onload = () => setImagePreview(reader.result);
        reader.readAsDataURL(file);
    };

    const removeImage = () => {
        setImagePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if ((!text.trim() && !imagePreview) || isSending) return;

        emitStopTyping();
        setIsSending(true);
        try {
            await sendMessage(
                { text: text.trim() || undefined, image: imagePreview || undefined },
                authUser._id
            );
            setText("");
            setImagePreview(null);
            if (fileInputRef.current) fileInputRef.current.value = "";
        } finally {
            setIsSending(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    const canSend = (text.trim() || imagePreview) && !isSending;

    return (
        <div className="px-4 py-3 border-t border-white/[0.06] flex-shrink-0" style={{ background: "#111318" }}>
            {/* Image preview */}
            {imagePreview && (
                <div className="mb-3 inline-block relative">
                    <img
                        src={imagePreview}
                        alt="Preview"
                        className="h-24 w-24 object-cover rounded-xl border border-white/[0.08]"
                    />
                    <button
                        type="button"
                        onClick={removeImage}
                        className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 hover:bg-red-400 rounded-full flex items-center justify-center text-white text-[10px] font-bold transition-colors shadow-md"
                    >
                        ✕
                    </button>
                </div>
            )}

            <form onSubmit={handleSubmit} className="flex items-end gap-2.5">
                {/* Attach */}
                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-xl text-slate-500 hover:text-blue-400 hover:bg-blue-500/10 transition-all border border-transparent hover:border-blue-500/20"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                    </svg>
                </button>
                <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageChange} className="hidden" />

                {/* Textarea wrapper */}
                <div className="flex-1 flex items-end gap-0 rounded-2xl border border-white/[0.08] focus-within:border-blue-500/50 transition-all" style={{ background: "rgba(255,255,255,0.05)" }}>
                    <textarea
                        value={text}
                        onChange={(e) => { setText(e.target.value); emitTyping(); }}
                        onKeyDown={handleKeyDown}
                        placeholder="Write a message…"
                        rows={1}
                        className="flex-1 bg-transparent text-slate-200 placeholder-slate-600 text-sm px-4 py-2.5 resize-none outline-none max-h-32"
                        style={{ minHeight: "40px" }}
                    />
                </div>

                {/* Send */}
                <button
                    type="submit"
                    disabled={!canSend}
                    className={`flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-xl transition-all ${canSend
                            ? "bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-600/30 hover:shadow-blue-500/40"
                            : "bg-white/[0.05] text-slate-600 cursor-not-allowed"
                        }`}
                >
                    {isSending ? (
                        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    ) : (
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                        </svg>
                    )}
                </button>
            </form>
        </div>
    );
};

export default MessageInput;

