// frontend/src/pages/Messages.js
import React, { useEffect, useState } from "react";
import { getMyThreads, getThreadMessages, sendThreadMessage } from "../services/api";

export default function Messages() {
    const [threads, setThreads] = useState([]);
    const [active, setActive] = useState(null);
    const [msgs, setMsgs] = useState([]);
    const [draft, setDraft] = useState("");

    useEffect(() => {
        getMyThreads().then(r => setThreads(r.data));
    }, []);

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

    return (
        <div className="container messages">
            <aside className="thread-list">
                {threads.map(t => (
                    <button key={t._id} onClick={() => openThread(t)}>
                        {t.apartment?.title || "Apartment"} — {t.lastMsg || "No messages"}
                    </button>
                ))}
            </aside>

            <section className="thread-view">
                {active ? (
                    <>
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
