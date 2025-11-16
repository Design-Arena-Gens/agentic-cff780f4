import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Book from '@/models/Book';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string; chapterId: string; topicId: string } }
) {
  try {
    await dbConnect();
    const book = await Book.findById(params.id);

    if (!book) {
      return NextResponse.json(
        { error: 'Book not found' },
        { status: 404 }
      );
    }

    const chapter = book.chapters.find(
      (ch: any) => ch._id.toString() === params.chapterId
    );

    if (!chapter) {
      return NextResponse.json(
        { error: 'Chapter not found' },
        { status: 404 }
      );
    }

    const topic = chapter.topics.find(
      (tp: any) => tp._id.toString() === params.topicId
    );

    if (!topic) {
      return NextResponse.json(
        { error: 'Topic not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(topic);
  } catch (error) {
    console.error('Get topic error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch topic' },
      { status: 500 }
    );
  }
}
