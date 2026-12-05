import React, { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    FlaskConical,
    Paperclip,
    Check,
    Zap,
    CheckCircle2,
    User,
    Loader2,
    Sparkles,
} from "lucide-react";
import {
    addUserBubble,
    ingestIncidentText,
    ingestIncidentPdf,
    sendCopilotRefinement,
    fetchSampleIncidents,
} from "../store/rcaSlice";

export default function AivoaCopilotPanel() {
    const dispatch = useDispatch();
    const { form, chatMessages, isPopulated, isThinking, samples } = useSelector(
        (state) => state.rca
    );

    const [inputText, setInputText] = useState("");
    const fileInputRef = useRef(null);
    const chatEndRef  = useRef(null);

    useEffect(() => { dispatch(fetchSampleIncidents()); }, [dispatch]);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [chatMessages, isThinking]);

    const handleSendMessage = (e) => {
        e?.preventDefault();
        const trimmed = inputText.trim();
        if (!trimmed || isThinking) return;

        dispatch(addUserBubble(trimmed));
        setInputText("");

        if (!isPopulated) {
            dispatch(ingestIncidentText({
                content: trimmed,
                source_type: trimmed.toLowerCase().includes("subject:") ? "email" : "text",
            }));
        } else {
            dispatch(sendCopilotRefinement({ message: trimmed, current_rca: form }));
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSendMessage(); }
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file || isThinking) return;
        dispatch(addUserBubble(`Uploaded PDF report: ${file.name}`));
        dispatch(ingestIncidentPdf(file));
        e.target.value = "";
    };

    const handleUseSample = (sample) => setInputText(sample.content);

    return (
        <aside className="flex flex-col h-full bg-slate-50/70 dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 select-none transition-colors duration-300">

            {/* ── Header ───────────────────────────────────────────────── */}
            <div className="px-5 py-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
                <div>
                    <div className="flex items-center gap-2">
                        <FlaskConical className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                        <h2 className="font-bold text-slate-900 dark:text-white text-[15px]">
                            AIVOA Copilot
                        </h2>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Drop incident files or paste text below.
                    </p>
                </div>
                <span
                    title="Connected to FastAPI + Groq Engine"
                    className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-50 dark:ring-emerald-950"
                />
            </div>

            {/* ── Chat Stream ───────────────────────────────────────────── */}
            <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4 select-text">
                {chatMessages.map((msg, idx) => {
                    const isUser = msg.role === "user";

                    if (isUser) {
                        return (
                            <div key={idx} className="flex items-start justify-end gap-2.5">
                                <div className="max-w-[82%] rounded-2xl rounded-tr-sm bg-indigo-600 text-white px-4 py-3 text-xs leading-relaxed shadow-sm whitespace-pre-line">
                                    {msg.content}
                                </div>
                                <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                                    <User className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
                                </div>
                            </div>
                        );
                    }

                    return (
                        <div key={idx} className="flex items-start gap-2.5">
                            <div className="w-7 h-7 rounded-full bg-indigo-50 dark:bg-indigo-950 border border-indigo-100 dark:border-indigo-900 flex items-center justify-center shrink-0 mt-0.5">
                                {idx === 0
                                    ? <Zap className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                                    : <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                                }
                            </div>
                            <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 text-slate-700 dark:text-slate-200 px-4 py-3 text-xs leading-relaxed shadow-sm">
                                {msg.content}
                            </div>
                        </div>
                    );
                })}

                {isThinking && (
                    <div className="flex items-start gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-indigo-50 dark:bg-indigo-950 border border-indigo-100 dark:border-indigo-900 flex items-center justify-center shrink-0">
                            <Loader2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 animate-spin" />
                        </div>
                        <div className="rounded-2xl rounded-tl-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 px-4 py-3 text-xs flex items-center gap-2 shadow-sm">
                            <span>Running LangGraph RCA reasoning on Groq...</span>
                        </div>
                    </div>
                )}

                <div ref={chatEndRef} />
            </div>

            {/* ── Demo Sample Chips ─────────────────────────────────────── */}
            {samples.length > 0 && (
                <div className="px-4 pt-2.5 pb-1 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1 mr-1">
                        <Sparkles className="w-3 h-3 text-indigo-500 dark:text-indigo-400" /> Demo Samples:
                    </span>
                    {samples.map((s, i) => (
                        <button
                            key={s.id}
                            type="button"
                            onClick={() => handleUseSample(s)}
                            className="text-[11px] px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950 hover:bg-indigo-100 dark:hover:bg-indigo-900 text-indigo-700 dark:text-indigo-300 font-medium transition truncate max-w-[175px]"
                            title={s.label}
                        >
                            Sample {i + 1}: {s.id.includes("solvent") ? "Solvent OOS" : "Reactor Spike"}
                        </button>
                    ))}
                </div>
            )}

            {/* ── Input Bar ────────────────────────────────────────────── */}
            <div className="p-3.5 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 shrink-0">
                <form
                    onSubmit={handleSendMessage}
                    className="flex items-end gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-2 focus-within:border-indigo-500 dark:focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100 dark:focus-within:ring-indigo-900 transition"
                >
                    <input ref={fileInputRef} type="file" accept=".pdf" onChange={handleFileChange} className="hidden" />

                    <button
                        type="button"
                        disabled={isThinking}
                        onClick={() => fileInputRef.current?.click()}
                        title="Upload Deviation / Investigation PDF"
                        className="p-1.5 rounded-lg text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950 transition shrink-0"
                    >
                        <Paperclip className="w-4 h-4" />
                    </button>

                    <textarea
                        rows={2}
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyDown={handleKeyDown}
                        disabled={isThinking}
                        placeholder={
                            isPopulated
                                ? "Ask Copilot to update any field, root cause, or CAPA..."
                                : "Type a message, paste an incident email, or attach a PDF..."
                        }
                        className="flex-1 resize-none border-0 bg-transparent text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none leading-relaxed py-1"
                    />

                    <button
                        type="submit"
                        disabled={isThinking || !inputText.trim()}
                        title="Send to AIVOA Copilot"
                        className="w-8 h-8 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-200 dark:disabled:bg-slate-700 disabled:text-slate-400 dark:disabled:text-slate-600 text-white flex items-center justify-center shrink-0 transition"
                    >
                        <Check className="w-4 h-4" />
                    </button>
                </form>

                <div className="text-center mt-2">
                    <span className="text-[10px] font-semibold tracking-widest text-slate-400 dark:text-slate-600 uppercase">
                        POWERED BY LANGGRAPH
                    </span>
                </div>
            </div>
        </aside>
    );
}
