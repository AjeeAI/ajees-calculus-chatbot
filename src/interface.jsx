import React, { useState, useRef, useEffect } from 'react';
import { FaPaperPlane, FaPlus, FaSignOutAlt, FaHistory } from "react-icons/fa";
import { auth, db } from '../firebase'; // You'll need to create this config
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from 'firebase/firestore';
import MessageBubble from './MessageBubble';

const Interface = () => {
    const [prompt, setPrompt] = useState("");
    const [messages, setMessages] = useState([]);
    const [sessions, setSessions] = useState([]); // For Sidebar
    const [currentSessionId, setCurrentSessionId] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    
    const messagesEndRef = useRef(null);
    const textareaRef = useRef(null);
    const user = auth.currentUser;

    // 1. Fetch User Sessions for Sidebar
    useEffect(() => {
        if (!user) return;
        const q = query(collection(db, `users/${user.uid}/sessions`), orderBy('createdAt', 'desc'));
        return onSnapshot(q, (snapshot) => {
            setSessions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        });
    }, [user]);

    // 2. Listen to Messages in current session
    useEffect(() => {
        if (!currentSessionId || !user) return;
        const q = query(
            collection(db, `users/${user.uid}/sessions/${currentSessionId}/messages`),
            orderBy('createdAt', 'asc')
        );
        return onSnapshot(q, (snapshot) => {
            setMessages(snapshot.docs.map(doc => doc.data()));
        });
    }, [currentSessionId, user]);

    const createNewSession = async () => {
        const docRef = await addDoc(collection(db, `users/${user.uid}/sessions`), {
            title: "New Calculus Chat",
            createdAt: serverTimestamp()
        });
        setCurrentSessionId(docRef.id);
        setMessages([]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!prompt.trim() || isLoading) return;

        let sessionId = currentSessionId;
        if (!sessionId) {
            // Logic to auto-create session on first message
            const docRef = await addDoc(collection(db, `users/${user.uid}/sessions`), {
                title: prompt.substring(0, 30),
                createdAt: serverTimestamp()
            });
            sessionId = docRef.id;
            setCurrentSessionId(sessionId);
        }

        const userMsg = prompt;
        setPrompt("");
        setIsLoading(true);

        // Save User Message to Firebase
        await addDoc(collection(db, `users/${user.uid}/sessions/${sessionId}/messages`), {
            sender: 'user',
            text: userMsg,
            createdAt: serverTimestamp()
        });

        try {
            const response = await fetch("http://127.0.0.1:8000/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ prompt: userMsg, session_id: sessionId }),
            });

            // Handle streaming logic here as you did before...
            // Note: Update Firebase with the final bot response string
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex h-screen w-full bg-[#f8fafc]">
            {/* --- SIDEBAR --- */}
            <aside className="w-72 bg-[#0f172a] text-white flex flex-col hidden md:flex">
                <div className="p-4 border-b border-slate-700">
                    <button 
                        onClick={createNewSession}
                        className="w-full flex items-center justify-center gap-2 border border-slate-600 rounded-lg p-2 hover:bg-slate-800 transition"
                    >
                        <FaPlus size={12}/> New Chat
                    </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                    <p className="text-xs text-slate-500 px-2 uppercase font-bold tracking-wider">Recent History</p>
                    {sessions.map(s => (
                        <button 
                            key={s.id}
                            onClick={() => setCurrentSessionId(s.id)}
                            className={`w-full text-left p-2 rounded-md text-sm truncate ${currentSessionId === s.id ? 'bg-blue-600' : 'hover:bg-slate-800'}`}
                        >
                            <FaHistory className="inline mr-2 opacity-50" size={12}/>
                            {s.title}
                        </button>
                    ))}
                </div>

                {/* User Details & Logout */}
                <div className="p-4 bg-slate-900 border-t border-slate-700">
                    <div className="flex items-center gap-3 mb-4">
                        <img src={user?.photoURL || 'https://via.placeholder.com/40'} className="h-10 w-10 rounded-full border border-slate-600" alt="avatar" />
                        <div className="truncate">
                            <p className="text-sm font-medium truncate">{user?.displayName || 'User'}</p>
                            <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                        </div>
                    </div>
                    <button 
                        onClick={() => auth.signOut()}
                        className="w-full flex items-center gap-2 text-red-400 hover:bg-red-900/20 p-2 rounded-md transition"
                    >
                        <FaSignOutAlt size={14}/> Logout
                    </button>
                </div>
            </aside>

            {/* --- MAIN CHAT --- */}
            <main className="flex-1 flex flex-col relative overflow-hidden">
                {/* Header and Chat Area logic from your original code goes here */}
                {/* Ensure chats.map is now messages.map */}
            </main>
        </div>
    );
};

export default Interface;