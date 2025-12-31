import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

interface Announcement {
    announcementId: string;
    title: string;
    content: string;
    createdAt: string;
    postalName?: string;
}

export default function Announcements() {
    const [posts, setPosts] = useState<Announcement[]>([]);
    const { token } = useAuth();
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5243/api';

    useEffect(() => {
        const fetchPosts = async () => {
            try {
                const res = await fetch(`${API_URL}/Announcements`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.ok) setPosts(await res.json());
            } catch (err) {
                console.error(err);
            }
        };
        fetchPosts();
    }, [token]);

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">Student Wall</h1>
            <div className="space-y-6">
                {posts.map(post => (
                    <div key={post.announcementId} className="bg-white rounded-lg shadow-md p-6">
                        <div className="flex justify-between items-start">
                            <h3 className="text-xl font-bold text-gray-900">{post.title}</h3>
                            <span className="text-xs text-gray-500">{new Date(post.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="mt-4 text-gray-700 whitespace-pre-wrap">{post.content}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
