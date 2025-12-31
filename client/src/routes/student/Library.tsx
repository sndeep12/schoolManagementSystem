import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { LayoutGrid, List, AlertCircle, CheckCircle, Clock } from 'lucide-react';

interface Book {
    bookId: number;
    title: string;
    author: string;
    category: string;
    totalCopies: number;
    availableCopies: number;
    shelfLocation: string;
    thumbnailId?: string;
}

interface Loan {
    loanId: number;
    bookTitle: string;
    bookAuthor: string;
    loanDate: string;
    dueDate: string;
    returnDate?: string;
    status: string;
}

export default function Library() {
    const [books, setBooks] = useState<Book[]>([]);
    const [issuedBooks, setIssuedBooks] = useState<Loan[]>([]);
    const [activeTab, setActiveTab] = useState<'browse' | 'issued'>('browse');
    const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const { token } = useAuth();
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5243/api';

    useEffect(() => {
        if (activeTab === 'browse') fetchBooks();
        else fetchIssuedBooks();
    }, [activeTab]);

    const fetchBooks = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${API_URL}/Books`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) setBooks(await res.json());
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchIssuedBooks = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${API_URL}/Books/my-loans`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) setIssuedBooks(await res.json());
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleLoan = async (bookId: number) => {
        try {
            const res = await fetch(`${API_URL}/Books/loan/${bookId}`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                alert('Request submitted successfully!');
                fetchBooks();
            } else {
                alert(await res.text());
            }
        } catch (err) {
            console.error(err);
        }
    };

    const filteredBooks = books.filter(b =>
        b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.author.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Categorize Issued Books
    const categorizeLoans = () => {
        const today = new Date();
        const overdue: Loan[] = [];
        const dueSoon: Loan[] = [];
        const returned: Loan[] = [];

        issuedBooks.forEach(loan => {
            if (loan.status === 'Returned') {
                returned.push(loan);
            } else {
                const due = new Date(loan.dueDate);
                if (due < today) overdue.push(loan);
                else dueSoon.push(loan);
            }
        });

        // Sort Due Soon by closest date
        dueSoon.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
        // Sort Overdue by most overdue (ascending date) or recent? usually typically oldest due first.
        overdue.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
        // Sort Returned by return date desc
        returned.sort((a, b) => new Date(b.returnDate || '').getTime() - new Date(a.returnDate || '').getTime());

        return { overdue, dueSoon, returned };
    };

    const { overdue, dueSoon, returned } = categorizeLoans();

    const renderLoanBlock = (title: string, items: Loan[], colorClass: string, icon: any) => {
        if (items.length === 0) return null;
        return (
            <div className={`mb-8 border rounded-lg overflow-hidden ${colorClass}`}>
                <div className="px-6 py-3 bg-opacity-10 bg-black flex items-center gap-2 font-semibold">
                    {icon} {title}
                </div>
                <div className="bg-white">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Book Title</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Author</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Loan Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Due / Return Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {items.map((loan, idx) => (
                                <tr key={idx}>
                                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{loan.bookTitle}</td>
                                    <td className="px-6 py-4 text-sm text-gray-500">{loan.bookAuthor}</td>
                                    <td className="px-6 py-4 text-sm text-gray-500">{new Date(loan.loanDate).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        {loan.status === 'Returned' ? new Date(loan.returnDate!).toLocaleDateString() : new Date(loan.dueDate).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 text-xs rounded-full font-semibold
                                            ${loan.status === 'Active' && new Date(loan.dueDate) < new Date() ? 'bg-red-100 text-red-800' :
                                                loan.status === 'Returned' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                            {loan.status === 'Active' && new Date(loan.dueDate) < new Date() ? 'Overdue' : loan.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    };

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">School Library</h1>

            <div className="flex border-b border-gray-200 mb-6 justify-between items-center">
                <div className="flex">
                    <button
                        onClick={() => setActiveTab('browse')}
                        className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 ${activeTab === 'browse'
                            ? 'border-indigo-600 text-indigo-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        Browse Books
                    </button>
                    <button
                        onClick={() => setActiveTab('issued')}
                        className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 ${activeTab === 'issued'
                            ? 'border-indigo-600 text-indigo-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        My Issued Books
                    </button>
                </div>
                {activeTab === 'browse' && (
                    <div className="flex gap-2 mb-2">
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-2 rounded ${viewMode === 'list' ? 'bg-gray-200 text-indigo-600' : 'text-gray-500 hover:bg-gray-100'}`}
                        >
                            <List size={20} />
                        </button>
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`p-2 rounded ${viewMode === 'grid' ? 'bg-gray-200 text-indigo-600' : 'text-gray-500 hover:bg-gray-100'}`}
                        >
                            <LayoutGrid size={20} />
                        </button>
                    </div>
                )}
            </div>

            {loading ? (
                <div className="p-8 text-center text-gray-500">Loading...</div>
            ) : activeTab === 'browse' ? (
                <>
                    <div className="mb-6">
                        <input
                            type="text"
                            placeholder="Search by title or author..."
                            className="w-full max-w-md p-2 border rounded shadow-sm focus:ring-2 focus:ring-indigo-500"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>

                    {viewMode === 'grid' ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                            {filteredBooks.map(book => (
                                <div key={book.bookId} className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col">
                                    <div className="h-48 bg-gray-200 flex items-center justify-center">
                                        {book.thumbnailId ? (
                                            <img src={`/api/files/${book.thumbnailId}`} alt={book.title} className="h-full object-cover" />
                                        ) : (
                                            <span className="text-gray-400 text-4xl">📖</span>
                                        )}
                                    </div>
                                    <div className="p-4 flex-1 flex flex-col">
                                        <h3 className="text-lg font-semibold truncate" title={book.title}>{book.title}</h3>
                                        <p className="text-sm text-gray-600 mb-2">{book.author}</p>
                                        <div className="mt-auto">
                                            <div className="flex justify-between items-center text-sm mb-3">
                                                <span className={`px-2 py-1 rounded-full text-xs ${book.availableCopies > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                    {book.availableCopies > 0 ? `${book.availableCopies} Available` : 'Out of Stock'}
                                                </span>
                                            </div>
                                            <button
                                                onClick={() => handleLoan(book.bookId)}
                                                disabled={book.availableCopies === 0}
                                                className={`w-full py-2 px-4 rounded text-white text-sm font-medium transition-colors
                                                    ${book.availableCopies > 0
                                                        ? 'bg-indigo-600 hover:bg-indigo-700'
                                                        : 'bg-gray-300 cursor-not-allowed text-gray-500'}`}
                                            >
                                                {book.availableCopies > 0 ? 'Request Loan' : 'Rented Out'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white rounded-lg shadow overflow-hidden">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Thumbnail</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Book Title</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Author</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Availability</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {filteredBooks.map(book => (
                                        <tr key={book.bookId} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="h-10 w-10 bg-gray-200 rounded flex items-center justify-center text-xs text-gray-500">
                                                    {book.thumbnailId ? <img src={`/api/files/${book.thumbnailId}`} className="h-full w-full object-cover rounded" /> : '📖'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{book.title}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{book.author}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{book.category}</td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 py-1 rounded-full text-xs ${book.availableCopies > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                    {book.availableCopies > 0 ? `${book.availableCopies} Available` : 'Out of Stock'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                                                <button
                                                    onClick={() => handleLoan(book.bookId)}
                                                    disabled={book.availableCopies === 0}
                                                    className={`py-1.5 px-3 rounded text-white text-xs font-medium transition-colors
                                                        ${book.availableCopies > 0
                                                            ? 'bg-indigo-600 hover:bg-indigo-700'
                                                            : 'bg-gray-300 cursor-not-allowed text-gray-500'}`}
                                                >
                                                    {book.availableCopies > 0 ? 'Request Loan' : 'Rented Out'}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            ) : (
                <div className="space-y-6">
                    {/* 1. Due Soon / Active */}
                    {renderLoanBlock("Due Soon / Active", dueSoon, "border-yellow-200 bg-yellow-50", <Clock className="text-yellow-600" size={20} />)}

                    {/* 2. Overdue */}
                    {renderLoanBlock("Overdue", overdue, "border-red-200 bg-red-50", <AlertCircle className="text-red-600" size={20} />)}

                    {/* 3. Returned History */}
                    {renderLoanBlock("Returned History", returned, "border-gray-200 bg-gray-50", <CheckCircle className="text-gray-600" size={20} />)}

                    {dueSoon.length === 0 && overdue.length === 0 && returned.length === 0 && (
                        <div className="p-12 text-center text-gray-500 border rounded-lg bg-gray-50">
                            No book transactions found.
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
