import mongoose, { Schema, models } from 'mongoose';

export interface ITopic {
  _id: string;
  title: string;
  content: string;
  order: number;
}

export interface IChapter {
  _id: string;
  title: string;
  topics: ITopic[];
  order: number;
}

export interface IBook {
  _id: string;
  title: string;
  description: string;
  coverImage: string;
  chapters: IChapter[];
  createdAt: Date;
  updatedAt: Date;
}

const TopicSchema = new Schema({
  title: {
    type: String,
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  order: {
    type: Number,
    default: 0,
  },
});

const ChapterSchema = new Schema({
  title: {
    type: String,
    required: true,
  },
  topics: [TopicSchema],
  order: {
    type: Number,
    default: 0,
  },
});

const BookSchema = new Schema<IBook>({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  coverImage: {
    type: String,
    default: '',
  },
  chapters: [ChapterSchema],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

const Book = models.Book || mongoose.model<IBook>('Book', BookSchema);

export default Book;
