'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import { motion } from 'framer-motion';
import { BookOpen, Sparkles } from 'lucide-react';

interface Book {
  _id: string;
  title: string;
  description: string;
  coverImage: string;
}

export default function Home() {
  const router = useRouter();
  const [userName, setUserName] = useState('');
  const [userId, setUserId] = useState('');
  const [books, setBooks] = useState<Book[]>([]);
  const [title, setTitle] = useState('Knowledge Hub - Digital Library');
  const [showLogin, setShowLogin] = useState(false);
  const [inputName, setInputName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
    fetchSettings();
    fetchBooks();
  }, []);

  const checkAuth = async () => {
    const savedUserId = Cookies.get('userId');
    const savedUserName = Cookies.get('userName');

    if (savedUserId && savedUserName) {
      setUserId(savedUserId);
      setUserName(savedUserName);
      setShowLogin(false);

      await fetch('/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: savedUserId, name: savedUserName }),
      });
    } else {
      setShowLogin(true);
    }
    setLoading(false);
  };

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      if (data.websiteTitle) {
        setTitle(data.websiteTitle);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const fetchBooks = async () => {
    try {
      const res = await fetch('/api/books');
      const data = await res.json();
      setBooks(data);
    } catch (error) {
      console.error('Error fetching books:', error);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputName.trim()) return;

    const newUserId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    try {
      const res = await fetch('/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: newUserId, name: inputName.trim() }),
      });

      if (res.ok) {
        Cookies.set('userId', newUserId, { expires: 365 });
        Cookies.set('userName', inputName.trim(), { expires: 365 });
        setUserId(newUserId);
        setUserName(inputName.trim());
        setShowLogin(false);
      }
    } catch (error) {
      console.error('Error logging in:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-16 h-16 border-4 border-white border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (showLogin) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="glass rounded-3xl p-8 md:p-12 max-w-md w-full"
        >
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-center mb-8"
          >
            <div className="flex justify-center mb-4">
              <div className="bg-white/20 p-4 rounded-full">
                <BookOpen className="w-12 h-12 text-white" />
              </div>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
              Welcome
            </h1>
            <p className="text-white/80 text-sm md:text-base">
              Enter your name to start your reading journey
            </p>
          </motion.div>

          <form onSubmit={handleLogin} className="space-y-6">
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <input
                type="text"
                value={inputName}
                onChange={(e) => setInputName(e.target.value)}
                placeholder="Your Name"
                className="w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-white/60 border-2 border-white/30 focus:border-white/60 focus:outline-none input-field"
                required
              />
            </motion.div>

            <motion.button
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              type="submit"
              className="w-full py-3 rounded-xl bg-white text-purple-600 font-semibold hover:bg-white/90 transition-all duration-300 transform hover:scale-105"
            >
              Start Reading
            </motion.button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="bg-black/30 backdrop-blur-md border-b border-white/20 sticky top-0 z-50"
      >
        <div className="container mx-auto px-4 py-4 md:py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Sparkles className="w-6 h-6 md:w-8 md:h-8 text-yellow-300" />
              <h1 className="text-xl md:text-2xl lg:text-3xl font-bold text-white truncate">
                {title}
              </h1>
            </div>
            <div className="flex items-center gap-2 md:gap-3 bg-white/10 px-3 md:px-4 py-2 rounded-full">
              <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-pink-400 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm md:text-base">
                {userName.charAt(0).toUpperCase()}
              </div>
              <span className="text-white font-medium text-sm md:text-base hidden sm:block">
                {userName}
              </span>
            </div>
          </div>
        </div>
      </motion.header>

      <main className="container mx-auto px-4 py-6 md:py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-8 md:mb-12"
        >
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-2 md:mb-3">
            Explore Our Library
          </h2>
          <p className="text-white/80 text-sm md:text-base lg:text-lg">
            Discover knowledge, one page at a time
          </p>
        </motion.div>

        {books.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12 md:py-20"
          >
            <BookOpen className="w-16 h-16 md:w-24 md:h-24 text-white/40 mx-auto mb-4" />
            <p className="text-white/60 text-base md:text-xl">No books available yet</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-4 md:gap-8">
            {books.map((book, index) => (
              <motion.div
                key={book._id}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => router.push(`/book/${book._id}`)}
                className="glass rounded-2xl overflow-hidden cursor-pointer book-card"
              >
                <div className="relative h-48 md:h-64 bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  {book.coverImage ? (
                    <img
                      src={book.coverImage}
                      alt={book.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <BookOpen className="w-16 h-16 md:w-20 md:h-20 text-white/60" />
                  )}
                </div>
                <div className="p-4 md:p-6">
                  <h3 className="text-lg md:text-xl lg:text-2xl font-bold text-white mb-2 line-clamp-2">
                    {book.title}
                  </h3>
                  <p className="text-white/70 text-sm md:text-base line-clamp-3">
                    {book.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
