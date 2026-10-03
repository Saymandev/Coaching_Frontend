import * as z from "zod";

export const courseSchema = z.object({
  title: z.string().min(5, "Curriculum title must be at least 5 characters"),
  description: z.string().optional(),
  price: z.number().min(0, "Pricing cannot be negative"),
  thumbnail: z.string().optional(),
  duration: z.string().optional(),
  category: z.string().optional(),
  features: z.string().optional(),
  status: z.union([z.literal('draft'), z.literal('published'), z.literal('archived')]),
});

export type CourseFormData = z.infer<typeof courseSchema>;

export interface Content {
  _id?: string;
  title: string;
  type: 'video' | 'text' | 'pdf' | 'quiz' | 'html';
  url?: string;
  streamId?: string; // Secure video stream reference (replaces url for video content)
  isHls?: boolean; // Flag to indicate if the stream is an HLS (Bunny Stream) playlist
  body?: string;
  duration?: number;
  order: number;
}

export interface Lesson {
  _id: string;
  title: string;
  description?: string;
  order: number;
  allowedBatches?: string[];
  /** Allows this lesson's video to be watched before enrollment. */
  isPreview?: boolean;
  content: Content[];
}

export interface Module {
  _id: string;
  title: string;
  description?: string;
  order: number;
  lessons: Lesson[];
}

export interface Course {
  _id: string;
  title: string;
  description?: string;
  price: number;
  thumbnail?: string;
  duration?: string;
  category?: string;
  features?: string[];
  status: 'draft' | 'published' | 'archived';
  modules: Module[];
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}
