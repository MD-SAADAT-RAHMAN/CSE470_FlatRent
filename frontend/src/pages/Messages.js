// frontend/src/pages/Messages.js
import React, { useEffect, useState } from "react";
import { getMyThreads, getThreadMessages, sendThreadMessage } from "../services/api";
import './Messages.css';
import { useSearchParams } from "react-router-dom";

export default function Messages() {
    const [search] = useSearchParams();
    const [threads, setThreads] = useState([]);
    const [active, setActive] = useState(null);
    const [msgs, setMsgs] = useState([]);
    const [draft, setDraft] = useState("");

    useEffect(() => {
        const load = async () => {
            const r = await getMyThreads();
            const list = r.data || [];
            setThreads(list);
            const open = search.get('open');
            if (open) {
                const t = list.find(x => x._id === open);
                if (t) {
                    setActive(t);
                    const { data } = await getThreadMessages(t._id);
                    setMsgs(data);
                }
            }
        };
        load();
    }, [search]);

    const openThread = async (t) => {
        setActive(t);
        const { data } = await getThreadMessages(t._id);
        setMsgs(data);
    };

    const send = async () => {
        if (!draft.trim() || !active) return;
        const { data } = await sendThreadMessage(active._id, { body: draft, to: active.seller || active.buyer });
        setMsgs(m => [...m, data]);
        setDraft("");
    };

    const recipient = active ? (active.buyer && active.seller ? (active.buyer._id === threads?.[0]?.buyer?._id ? active.seller : active.buyer) : null) : null;
    const recipName = recipient?.name || recipient?.email || 'User';
    return (
        <div className="container messages">
            <aside className="thread-list">
                {threads.map(t => (
                    <button key={t._id} onClick={() => openThread(t)}>
                        <span className="avatar">{(t.apartment?.title || 'A').slice(0, 1)}</span>
                        <span>
                            <div className="title">{t.apartment?.title || "Apartment"}</div>
                            <div className="sub">{t.lastMsg || "No messages"}</div>
                        </span>
                    </button>
                ))}
            </aside>

            <section className="thread-view">
                {active ? (
                    <>
                        <header className="thread-head">
                            <span className="avatar">{(recipName || 'U').slice(0, 1)}</span>
                            <div className="head-meta">
                                <span className="title">{recipName}</span>
                                <span className="sub">Regarding: {active.apartment?.title || 'Apartment'}</span>
                            </div>
                        </header>
                        <div className="msgs">
                            {msgs.map(m => <div key={m._id} className="msg">{m.body}</div>)}
                        </div>
                        <div className="composer">
                            <input
                                value={draft}
                                onChange={e => setDraft(e.target.value)}
                                placeholder="Type a message..."
                            />
                            <button onClick={send}>Send</button>
                        </div>
                    </>
                ) : (
                    <p>Select a conversation</p>
                )}
            </section>
        </div>
    );
}
