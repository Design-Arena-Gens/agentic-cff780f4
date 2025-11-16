'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';

interface Topic {
  _id: string;
  title: string;
  content: string;
}

export default function TopicPage({
  params,
}: {
  params: { id: string; chapterId: string; topicId: string };
}) {
  const router = useRouter();
  const [topic, setTopic] = useState<Topic | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTopic();
  }, [params.id, params.chapterId, params.topicId]);

  const fetchTopic = async () => {
    try {
      const res = await fetch(
        `/api/books/${params.id}/chapter/${params.chapterId}/topic/${params.topicId}`
      );
      const data = await res.json();
      setTopic(data);
    } catch (error) {
      console.error('Error fetching topic:', error);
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

  if (!topic) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white text-xl">Topic not found</div>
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
            onClick={() => router.push(`/book/${params.id}`)}
            className="flex items-center gap-2 text-white hover:text-white/80 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 md:w-6 md:h-6" />
            <span className="text-sm md:text-base font-medium">Back to Book</span>
          </button>
        </div>
      </motion.header>

      <main className="container mx-auto px-4 py-6 md:py-12 max-w-4xl">
        <motion.article
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-3xl p-6 md:p-10 lg:p-12"
        >
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-6 md:mb-8 break-words"
          >
            {topic.title}
          </motion.h1>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="prose prose-invert max-w-none"
          >
            <div className="text-white/90 text-sm md:text-base lg:text-lg leading-relaxed whitespace-pre-wrap break-words">
              {topic.content}
            </div>
          </motion.div>
        </motion.article>
      </main>
    </div>
  );
}
