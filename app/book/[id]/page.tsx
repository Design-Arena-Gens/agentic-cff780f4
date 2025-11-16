'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, ChevronRight, BookOpen } from 'lucide-react';

interface Topic {
  _id: string;
  title: string;
  content: string;
}

interface Chapter {
  _id: string;
  title: string;
  topics: Topic[];
}

interface Book {
  _id: string;
  title: string;
  description: string;
  chapters: Chapter[];
}

export default function BookPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBook();
  }, [params.id]);

  const fetchBook = async () => {
    try {
      const res = await fetch(`/api/books/${params.id}`);
      const data = await res.json();
      setBook(data);
    } catch (error) {
      console.error('Error fetching book:', error);
    } finally {
      setLoading(false);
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

  if (!book) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white text-xl">Book not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-12">
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-black/30 backdrop-blur-md border-b border-white/20 sticky top-0 z-50"
      >
        <div className="container mx-auto px-4 py-4 md:py-6">
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-2 text-white hover:text-white/80 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 md:w-6 md:h-6" />
            <span className="text-sm md:text-base font-medium">Back to Library</span>
          </button>
        </div>
      </motion.header>

      <main className="container mx-auto px-4 py-6 md:py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-3xl p-6 md:p-10 mb-6 md:mb-10"
        >
          <div className="flex items-start gap-4 md:gap-6">
            <div className="flex-shrink-0">
              <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center">
                <BookOpen className="w-8 h-8 md:w-10 md:h-10 text-white" />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-2 md:mb-3 break-words">
                {book.title}
              </h1>
              <p className="text-white/80 text-sm md:text-base lg:text-lg break-words">
                {book.description}
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-white mb-4 md:mb-6">
            Chapters
          </h2>

          {book.chapters.length === 0 ? (
            <div className="glass rounded-2xl p-8 md:p-12 text-center">
              <p className="text-white/60 text-base md:text-lg">No chapters available yet</p>
            </div>
          ) : (
            <div className="space-y-4 md:space-y-6">
              {book.chapters.map((chapter, chapterIndex) => (
                <motion.div
                  key={chapter._id}
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: chapterIndex * 0.1 }}
                  className="glass rounded-2xl overflow-hidden"
                >
                  <div className="bg-white/10 p-4 md:p-6">
                    <h3 className="text-lg md:text-xl lg:text-2xl font-bold text-white break-words">
                      {chapterIndex + 1}. {chapter.title}
                    </h3>
                  </div>

                  <div className="p-4 md:p-6">
                    {chapter.topics.length === 0 ? (
                      <p className="text-white/60 text-sm md:text-base">No topics in this chapter</p>
                    ) : (
                      <div className="space-y-2 md:space-y-3">
                        {chapter.topics.map((topic, topicIndex) => (
                          <motion.div
                            key={topic._id}
                            whileHover={{ x: 8 }}
                            onClick={() =>
                              router.push(
                                `/book/${book._id}/chapter/${chapter._id}/topic/${topic._id}`
                              )
                            }
                            className="flex items-center gap-3 p-3 md:p-4 rounded-xl bg-white/5 hover:bg-white/10 cursor-pointer transition-all duration-200 topic-item"
                          >
                            <div className="flex-shrink-0 w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-lg flex items-center justify-center text-white font-bold text-sm md:text-base">
                              {topicIndex + 1}
                            </div>
                            <span className="flex-1 text-white text-sm md:text-base lg:text-lg font-medium min-w-0 break-words">
                              {topic.title}
                            </span>
                            <ChevronRight className="w-5 h-5 md:w-6 md:h-6 text-white/60 flex-shrink-0" />
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}
