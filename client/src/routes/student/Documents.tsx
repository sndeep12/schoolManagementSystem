import React, { useState, useEffect } from 'react';
import { Upload, FileText, Trash2, Download } from 'lucide-react';
import { useSchool } from '../../context/SchoolContext';
import { apiClient } from '../../services/apiClient';

interface StudentDocument {
    id: number;
    documentName: string;
    fileName: string;
    fileSize: number;
    uploadedOn: string;
    uploadedBy: string;
}

const Documents: React.FC = () => {
    const { config } = useSchool();
    const [documents, setDocuments] = useState<StudentDocument[]>([]);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        fetchDocuments();
    }, []);

    const fetchDocuments = async () => {
        setLoading(true);
        try {
            const data = await apiClient.get<StudentDocument[]>('/Documents');
            setDocuments(data);
        } catch (error) {
            console.error("Failed to fetch documents", error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        // Validation
        const MAX_SIZE = 10 * 1024 * 1024; // 10MB
        if (file.size > MAX_SIZE) {
            alert("File is too large. Max size is 10MB.");
            return;
        }

        const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
        if (!ALLOWED_TYPES.includes(file.type)) {
            alert("Invalid file type. Only PDF and Images are allowed.");
            return;
        }

        const formData = new FormData();
        formData.append('file', file);

        setUploading(true);
        try {
            // Need special handling for FormData in apiClient or just use fetch directly
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5243/api'}/Documents/upload`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            if (response.ok) {
                // Ensure backend has processed it
                await fetchDocuments();
                alert("Document uploaded successfully!");
            } else {
                const errText = await response.text();
                alert(`Upload failed: ${errText}`);
            }
        } catch (error) {
            console.error("Upload error", error);
            alert("An error occurred during upload.");
        } finally {
            setUploading(false);
            // Reset input
            event.target.value = '';
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Are you sure you want to delete this document?")) return;
        try {
            await apiClient.delete(`/Documents/${id}`);
            setDocuments(documents.filter(d => d.id !== id));
        } catch (error) {
            alert("Failed to delete document.");
        }
    };

    const formatSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const downloadFile = async (id: number, fileName: string) => {
        // Direct link or blob download
        const token = localStorage.getItem('token');
        const url = `${import.meta.env.VITE_API_URL || 'http://localhost:5243/api'}/Documents/${id}/download`;

        try {
            const res = await fetch(url, { headers: { 'Authorization': `Bearer ${token}` } });
            if (res.ok) {
                const blob = await res.blob();
                const downloadUrl = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = downloadUrl;
                a.download = fileName;
                document.body.appendChild(a);
                a.click();
                a.remove();
            }
        } catch (err) {
            console.error("Download failed", err);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-xl font-bold text-gray-800">Student Documents</h1>
                <div className="relative">
                    <input
                        type="file"
                        className="hidden"
                        id="doc-upload"
                        onChange={handleUpload}
                        disabled={uploading}
                    />
                    <label
                        htmlFor="doc-upload"
                        className={`flex items-center space-x-2 px-4 py-2 rounded-lg cursor-pointer text-white shadow-md hover:opacity-90 transition-all ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                        style={{ backgroundColor: config.themeColor || '#ea580c' }} // Orange defaults
                    >
                        <Upload className="w-4 h-4" />
                        <span>{uploading ? 'Uploading...' : 'Upload Student Documents'}</span>
                    </label>
                </div>
            </div>

            {/* Documents List Table */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sno</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Document Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">File Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">File Size</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Uploaded On</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Uploaded By</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {documents.length > 0 ? documents.map((doc, idx) => (
                                <tr key={doc.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{idx + 1}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{doc.documentName}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{doc.fileName}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatSize(doc.fileSize)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(doc.uploadedOn).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{doc.uploadedBy}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button onClick={() => downloadFile(doc.id, doc.fileName)} className="text-blue-600 hover:text-blue-900 mr-3">
                                            <Download className="w-4 h-4" />
                                        </button>
                                        <button onClick={() => handleDelete(doc.id)} className="text-red-600 hover:text-red-900">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={7} className="px-6 py-10 text-center">
                                        <p className="text-red-500 font-medium">No Records to Display!</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Admission Documents Section */}
            <div>
                <h3 className="font-semibold text-gray-800 mb-3">Documents Submitted at the time of Admission</h3>
                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm text-center">
                    <p className="text-red-500">No Submitted Documents found.</p>
                </div>
            </div>
        </div>
    );
};

export default Documents;
