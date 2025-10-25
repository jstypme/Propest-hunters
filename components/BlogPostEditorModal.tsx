
import React, { useState } from 'react';
import { BlogPost } from '../types';
import { toast } from 'react-hot-toast';

interface BlogPostEditorModalProps {
    post: BlogPost | null;
    onSave: (post: BlogPost) => void;
    onClose: () => void;
}

const BlogPostEditorModal: React.FC<BlogPostEditorModalProps> = ({ post, onSave, onClose }) => {
    const [formData, setFormData] = useState({
        id: post?.id || '',
        title: post?.title || '',
        author: post?.author || '',
        content: post?.content || '',
        featuredImageUrl: post?.featuredImageUrl || '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = () => {
        if (!formData.title || !formData.content || !formData.author) {
            toast.error("Title, Author, and Content are required.");
            return;
        }

        const finalPost: BlogPost = {
            ...formData,
            id: formData.id || `post-${Date.now()}`,
            createdAt: post?.createdAt || Date.now(),
        };

        onSave(finalPost);
    };

    const inputClass = "w-full bg-gray-900 p-2 rounded-lg text-white shadow-inner";
    const FormRow: React.FC<{ label: string, children: React.ReactNode }> = ({ label, children }) => (
        <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
            {children}
        </div>
    );

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 p-6 rounded-2xl shadow-lg w-full max-w-2xl relative max-h-[90vh] flex flex-col">
                <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-white text-2xl">&times;</button>
                <h2 className="text-2xl font-bold text-white mb-4">{post ? 'Edit' : 'Create'} Blog Post</h2>

                <div className="flex-grow overflow-y-auto pr-2 space-y-4">
                    <FormRow label="Post Title"><input type="text" name="title" value={formData.title} onChange={handleChange} className={inputClass} /></FormRow>
                    <div className="grid grid-cols-2 gap-4">
                        <FormRow label="Author"><input type="text" name="author" value={formData.author} onChange={handleChange} className={inputClass} /></FormRow>
                        <FormRow label="Featured Image URL"><input type="text" name="featuredImageUrl" value={formData.featuredImageUrl} onChange={handleChange} className={inputClass} placeholder="https://..." /></FormRow>
                    </div>
                    {formData.featuredImageUrl && <img src={formData.featuredImageUrl} alt="Preview" className="w-full h-40 object-cover rounded-lg" />}
                    <FormRow label="Content"><textarea name="content" value={formData.content} onChange={handleChange} className={`${inputClass} min-h-[200px]`} /></FormRow>
                </div>

                <div className="flex justify-end gap-3 pt-4 mt-2 border-t border-gray-700">
                    <button type="button" onClick={onClose} className="bg-gray-600 text-white px-4 py-2 rounded-full font-semibold">Cancel</button>
                    <button type="button" onClick={handleSave} className="bg-primary text-white px-4 py-2 rounded-full font-semibold">Save Post</button>
                </div>
            </div>
        </div>
    );
};

export default BlogPostEditorModal;