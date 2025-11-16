'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Cookies from 'js-cookie';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  BookOpen,
  Settings,
  Plus,
  Trash2,
  Edit,
  Save,
  X,
  ChevronDown,
  ChevronUp,
  LogOut,
} from 'lucide-react';

interface User {
  _id: string;
  userId: string;
  name: string;
  createdAt: string;
  lastLogin: string;
}

interface Topic {
  _id?: string;
  title: string;
  content: string;
  order: number;
}

interface Chapter {
  _id?: string;
  title: string;
  topics: Topic[];
  order: number;
}

interface Book {
  _id: string;
  title: string;
  description: string;
  coverImage: string;
  chapters: Chapter[];
}

export default function AdminPanel() {
  const router = useRouter();
  const pathname = usePathname();
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState<'users' | 'books' | 'settings'>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [websiteTitle, setWebsiteTitle] = useState('');
  const [showBookModal, setShowBookModal] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [expandedBooks, setExpandedBooks] = useState<string[]>([]);
  const [expandedChapters, setExpandedChapters] = useState<string[]>([]);

  useEffect(() => {
    const isAuth = Cookies.get('adminAuth') === 'true';
    setAuthenticated(isAuth);

    if (isAuth) {
      fetchData();
    }
  }, []);

  useEffect(() => {
    if (!pathname.endsWith('#shaun')) {
      const hash = window.location.hash;
      if (hash !== '#shaun' && authenticated) {
        handleLogout();
      }
    }
  }, [pathname]);

  const fetchData = async () => {
    await Promise.all([fetchUsers(), fetchBooks(), fetchSettings()]);
  };

  const fetchUsers = async () => {
    const res = await fetch('/api/users');
    const data = await res.json();
    setUsers(data);
  };

  const fetchBooks = async () => {
    const res = await fetch('/api/books');
    const data = await res.json();
    setBooks(data);
  };

  const fetchSettings = async () => {
    const res = await fetch('/api/settings');
    const data = await res.json();
    setWebsiteTitle(data.websiteTitle);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === '**Shaun2810##') {
      Cookies.set('adminAuth', 'true', { expires: 1 });
      setAuthenticated(true);
      fetchData();
    } else {
      alert('Invalid password');
    }
  };

  const handleLogout = () => {
    Cookies.remove('adminAuth');
    setAuthenticated(false);
    router.push('/');
  };

  const deleteUser = async (id: string) => {
    if (confirm('Are you sure you want to delete this user?')) {
      await fetch(`/api/users?id=${id}`, { method: 'DELETE' });
      fetchUsers();
    }
  };

  const saveSettings = async () => {
    await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ websiteTitle }),
    });
    alert('Settings saved successfully');
  };

  const deleteBook = async (id: string) => {
    if (confirm('Are you sure you want to delete this book?')) {
      await fetch(`/api/books?id=${id}`, { method: 'DELETE' });
      fetchBooks();
    }
  };

  const saveBook = async (book: Partial<Book>) => {
    if (editingBook?._id) {
      await fetch(`/api/books?id=${editingBook._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(book),
      });
    } else {
      await fetch('/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(book),
      });
    }
    setShowBookModal(false);
    setEditingBook(null);
    fetchBooks();
  };

  const toggleBookExpand = (bookId: string) => {
    setExpandedBooks((prev) =>
      prev.includes(bookId) ? prev.filter((id) => id !== bookId) : [...prev, bookId]
    );
  };

  const toggleChapterExpand = (chapterId: string) => {
    setExpandedChapters((prev) =>
      prev.includes(chapterId) ? prev.filter((id) => id !== chapterId) : [...prev, chapterId]
    );
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-dark-800 rounded-3xl p-8 md:p-12 max-w-md w-full shadow-2xl border border-dark-700"
        >
          <div className="text-center mb-8">
            <div className="bg-purple-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Settings className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Admin Access</h1>
            <p className="text-gray-400">Enter password to continue</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full px-4 py-3 rounded-xl bg-dark-700 text-white border border-dark-600 focus:border-purple-500 focus:outline-none"
              required
            />
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300"
            >
              Login
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen admin-panel">
      <header className="bg-dark-900 border-b border-dark-700 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-white">Admin Panel</h1>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="flex gap-4 mb-8 overflow-x-auto pb-2">
          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
              activeTab === 'users'
                ? 'bg-purple-600 text-white shadow-lg'
                : 'bg-dark-800 text-gray-400 hover:bg-dark-700'
            }`}
          >
            <Users className="w-5 h-5" />
            <span>Users</span>
          </button>
          <button
            onClick={() => setActiveTab('books')}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
              activeTab === 'books'
                ? 'bg-purple-600 text-white shadow-lg'
                : 'bg-dark-800 text-gray-400 hover:bg-dark-700'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            <span>Books</span>
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
              activeTab === 'settings'
                ? 'bg-purple-600 text-white shadow-lg'
                : 'bg-dark-800 text-gray-400 hover:bg-dark-700'
            }`}
          >
            <Settings className="w-5 h-5" />
            <span>Settings</span>
          </button>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'users' && (
            <motion.div
              key="users"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-dark-800 rounded-2xl p-6 border border-dark-700"
            >
              <h2 className="text-2xl font-bold text-white mb-6">User Management</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-dark-700">
                      <th className="text-left py-3 px-4 text-gray-400 font-semibold">Name</th>
                      <th className="text-left py-3 px-4 text-gray-400 font-semibold">User ID</th>
                      <th className="text-left py-3 px-4 text-gray-400 font-semibold">Created</th>
                      <th className="text-left py-3 px-4 text-gray-400 font-semibold">Last Login</th>
                      <th className="text-left py-3 px-4 text-gray-400 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user._id} className="border-b border-dark-700 hover:bg-dark-700/50">
                        <td className="py-3 px-4 text-white">{user.name}</td>
                        <td className="py-3 px-4 text-gray-400 text-sm">{user.userId}</td>
                        <td className="py-3 px-4 text-gray-400 text-sm">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4 text-gray-400 text-sm">
                          {new Date(user.lastLogin).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4">
                          <button
                            onClick={() => deleteUser(user._id)}
                            className="text-red-500 hover:text-red-400"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === 'books' && (
            <motion.div
              key="books"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-dark-800 rounded-2xl p-6 border border-dark-700"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Book Management</h2>
                <button
                  onClick={() => {
                    setEditingBook(null);
                    setShowBookModal(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white transition-colors"
                >
                  <Plus className="w-5 h-5" />
                  <span>Add Book</span>
                </button>
              </div>

              <div className="space-y-4">
                {books.map((book) => (
                  <BookItem
                    key={book._id}
                    book={book}
                    expanded={expandedBooks.includes(book._id)}
                    onToggle={() => toggleBookExpand(book._id)}
                    onEdit={() => {
                      setEditingBook(book);
                      setShowBookModal(true);
                    }}
                    onDelete={() => deleteBook(book._id)}
                    expandedChapters={expandedChapters}
                    onToggleChapter={toggleChapterExpand}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-dark-800 rounded-2xl p-6 border border-dark-700"
            >
              <h2 className="text-2xl font-bold text-white mb-6">Website Settings</h2>
              <div className="space-y-6">
                <div>
                  <label className="block text-gray-400 mb-2">Website Title</label>
                  <input
                    type="text"
                    value={websiteTitle}
                    onChange={(e) => setWebsiteTitle(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg bg-dark-700 text-white border border-dark-600 focus:border-purple-500 focus:outline-none"
                  />
                </div>
                <button
                  onClick={saveSettings}
                  className="flex items-center gap-2 px-6 py-3 rounded-lg bg-purple-600 hover:bg-purple-700 text-white transition-colors"
                >
                  <Save className="w-5 h-5" />
                  <span>Save Settings</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {showBookModal && (
        <BookModal
          book={editingBook}
          onClose={() => {
            setShowBookModal(false);
            setEditingBook(null);
          }}
          onSave={saveBook}
        />
      )}
    </div>
  );
}

function BookItem({
  book,
  expanded,
  onToggle,
  onEdit,
  onDelete,
  expandedChapters,
  onToggleChapter,
}: {
  book: Book;
  expanded: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  expandedChapters: string[];
  onToggleChapter: (id: string) => void;
}) {
  return (
    <div className="bg-dark-700 rounded-xl overflow-hidden">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <button onClick={onToggle} className="text-white hover:text-purple-400">
            {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
          <div className="flex-1 min-w-0">
            <h3 className="text-white font-semibold truncate">{book.title}</h3>
            <p className="text-gray-400 text-sm truncate">{book.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onEdit} className="text-blue-500 hover:text-blue-400">
            <Edit className="w-5 h-5" />
          </button>
          <button onClick={onDelete} className="text-red-500 hover:text-red-400">
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="px-4 pb-4 space-y-2">
          {book.chapters.map((chapter, idx) => (
            <div key={chapter._id || idx} className="bg-dark-800 rounded-lg">
              <div className="flex items-center justify-between p-3">
                <button
                  onClick={() => chapter._id && onToggleChapter(chapter._id)}
                  className="flex items-center gap-2 text-white flex-1 text-left"
                >
                  {expandedChapters.includes(chapter._id || '') ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                  <span className="font-medium">
                    {idx + 1}. {chapter.title}
                  </span>
                </button>
                <span className="text-gray-400 text-sm">{chapter.topics.length} topics</span>
              </div>

              {expandedChapters.includes(chapter._id || '') && (
                <div className="px-8 pb-3 space-y-1">
                  {chapter.topics.map((topic, topicIdx) => (
                    <div key={topic._id || topicIdx} className="text-gray-400 text-sm py-1">
                      {topicIdx + 1}. {topic.title}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function BookModal({
  book,
  onClose,
  onSave,
}: {
  book: Book | null;
  onClose: () => void;
  onSave: (book: Partial<Book>) => void;
}) {
  const [formData, setFormData] = useState<Partial<Book>>(
    book || {
      title: '',
      description: '',
      coverImage: '',
      chapters: [],
    }
  );

  const addChapter = () => {
    setFormData({
      ...formData,
      chapters: [
        ...(formData.chapters || []),
        { title: '', topics: [], order: (formData.chapters?.length || 0) },
      ],
    });
  };

  const updateChapter = (index: number, field: string, value: any) => {
    const chapters = [...(formData.chapters || [])];
    chapters[index] = { ...chapters[index], [field]: value };
    setFormData({ ...formData, chapters });
  };

  const deleteChapter = (index: number) => {
    const chapters = [...(formData.chapters || [])];
    chapters.splice(index, 1);
    setFormData({ ...formData, chapters });
  };

  const addTopic = (chapterIndex: number) => {
    const chapters = [...(formData.chapters || [])];
    chapters[chapterIndex].topics.push({
      title: '',
      content: '',
      order: chapters[chapterIndex].topics.length,
    });
    setFormData({ ...formData, chapters });
  };

  const updateTopic = (chapterIndex: number, topicIndex: number, field: string, value: any) => {
    const chapters = [...(formData.chapters || [])];
    chapters[chapterIndex].topics[topicIndex] = {
      ...chapters[chapterIndex].topics[topicIndex],
      [field]: value,
    };
    setFormData({ ...formData, chapters });
  };

  const deleteTopic = (chapterIndex: number, topicIndex: number) => {
    const chapters = [...(formData.chapters || [])];
    chapters[chapterIndex].topics.splice(topicIndex, 1);
    setFormData({ ...formData, chapters });
  };

  const handleSave = () => {
    if (!formData.title || !formData.description) {
      alert('Please fill in all required fields');
      return;
    }
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-dark-800 rounded-2xl p-6 max-w-4xl w-full my-8 border border-dark-700 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">
            {book ? 'Edit Book' : 'Create New Book'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-gray-400 mb-2">Title *</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-dark-700 text-white border border-dark-600 focus:border-purple-500 focus:outline-none"
              placeholder="Book title"
            />
          </div>

          <div>
            <label className="block text-gray-400 mb-2">Description *</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-dark-700 text-white border border-dark-600 focus:border-purple-500 focus:outline-none h-24"
              placeholder="Book description"
            />
          </div>

          <div>
            <label className="block text-gray-400 mb-2">Cover Image URL</label>
            <input
              type="text"
              value={formData.coverImage}
              onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-dark-700 text-white border border-dark-600 focus:border-purple-500 focus:outline-none"
              placeholder="https://example.com/image.jpg"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <label className="text-gray-400 font-semibold">Chapters</label>
              <button
                onClick={addChapter}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Add Chapter</span>
              </button>
            </div>

            <div className="space-y-4">
              {formData.chapters?.map((chapter, chapterIndex) => (
                <div key={chapterIndex} className="bg-dark-700 rounded-lg p-4 space-y-4">
                  <div className="flex items-start gap-4">
                    <input
                      type="text"
                      value={chapter.title}
                      onChange={(e) => updateChapter(chapterIndex, 'title', e.target.value)}
                      className="flex-1 px-4 py-2 rounded-lg bg-dark-800 text-white border border-dark-600 focus:border-purple-500 focus:outline-none"
                      placeholder="Chapter title"
                    />
                    <button
                      onClick={() => deleteChapter(chapterIndex)}
                      className="text-red-500 hover:text-red-400"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-400 text-sm">Topics</span>
                      <button
                        onClick={() => addTopic(chapterIndex)}
                        className="flex items-center gap-1 px-2 py-1 rounded bg-dark-800 hover:bg-dark-600 text-white text-xs"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add Topic</span>
                      </button>
                    </div>

                    <div className="space-y-2">
                      {chapter.topics.map((topic, topicIndex) => (
                        <div key={topicIndex} className="bg-dark-800 rounded p-3 space-y-2">
                          <div className="flex items-start gap-2">
                            <input
                              type="text"
                              value={topic.title}
                              onChange={(e) =>
                                updateTopic(chapterIndex, topicIndex, 'title', e.target.value)
                              }
                              className="flex-1 px-3 py-2 rounded bg-dark-900 text-white border border-dark-600 focus:border-purple-500 focus:outline-none text-sm"
                              placeholder="Topic title"
                            />
                            <button
                              onClick={() => deleteTopic(chapterIndex, topicIndex)}
                              className="text-red-500 hover:text-red-400"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <textarea
                            value={topic.content}
                            onChange={(e) =>
                              updateTopic(chapterIndex, topicIndex, 'content', e.target.value)
                            }
                            className="w-full px-3 py-2 rounded bg-dark-900 text-white border border-dark-600 focus:border-purple-500 focus:outline-none text-sm h-24"
                            placeholder="Topic content"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={handleSave}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-semibold transition-colors"
            >
              <Save className="w-5 h-5" />
              <span>Save Book</span>
            </button>
            <button
              onClick={onClose}
              className="px-6 py-3 rounded-lg bg-dark-700 hover:bg-dark-600 text-white font-semibold transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
