'use client';

import { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import api from '@/lib/api-client';
import { zodResolver } from '@hookform/resolvers/zod';
import { Exam, ExamFormData, examSchema, Question } from '@/types/exam';
import { useToast } from '@/hooks/use-toast';
import { useBatches } from '@/hooks/api/use-batches';
import { useCourses } from '@/hooks/api/use-courses';
import { CourseBatchSelector } from '@/components/shared/course-batch-selector';
import { MathRenderer } from '@/components/ui/math-renderer';

// Helper to convert UTC Date to local datetime-local string
const toLocalDatetimeString = (dateInput: string | Date | undefined) => {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return '';
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
};

import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription 
} from '@/components/ui/dialog';
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  Plus, 
  Trash2, 
  GripVertical, 
  Loader2, 
  HelpCircle,
  Hash,
  Clock,
  FileQuestion,
  Zap,
  BookOpen,
  Languages,
  Upload
} from 'lucide-react';
import { PdfUpload } from '@/components/pdf-upload';
import { ImageUpload } from '@/components/image-upload';
import bnAnsiToUnicode from 'bn-ansi-to-unicode';

interface ImportedQuestion {
  type?: unknown;

  // Canonical JSON field
  questionText?: unknown;

  // Alternate / legacy fields
  normalized_text?: unknown;
  text?: unknown;
  raw_text?: unknown;

  options?: unknown;
  optionImageUrls?: unknown;

  // Canonical answer field
  correctAnswer?: unknown;

  // Alternate answer fields
  correct_answer?: unknown;
  answer?: unknown;

  marks?: unknown;
  explanation?: unknown;
  explanationImageUrl?: unknown;
  questionImageUrl?: unknown;
  isGraceMark?: unknown;

  // Extraction audit flag
  extractionUncertain?: unknown;

  // Alternate solution fields
  solution_text?: unknown;
  solution_raw_text?: unknown;
  solution?: { text?: unknown; raw_text?: unknown };
}

interface ExamFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: ExamFormData) => void;
  initialData?: Exam | null;
  isLoading?: boolean;
}

export function ExamForm({ open, onOpenChange, onSubmit, initialData, isLoading }: ExamFormProps) {
  const { toast } = useToast();
  const { batches, isLoading: isBatchesLoading } = useBatches();
  const { courses, isLoading: isCoursesLoading } = useCourses();
  const [isSynthesizing, setIsSynthesizing] = useState(false);

  const handlePdfSynthesis = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsSynthesizing(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const { data } = await api.post('/exam/synthesize', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 900000, // 15 minute timeout for large PDFs on slow internet
      });

      if (!Array.isArray(data)) {
        throw new Error(
          'PDF synthesis returned an invalid response. Expected an array of questions.'
        );
      }

      if (data.length === 0) {
        throw new Error('PDF synthesis returned zero questions.');
      }

      const validatedQuestions = data.map(
        (rawQuestion: unknown, index: number) => {
          const questionNumber = index + 1;

          if (
            !rawQuestion ||
            typeof rawQuestion !== 'object' ||
            Array.isArray(rawQuestion)
          ) {
            throw new Error(
              `PDF Question ${questionNumber}: invalid question object.`
            );
          }

          const q = rawQuestion as ImportedQuestion;

          const questionText = getQuestionText(q);

          if (!questionText) {
            throw new Error(
              `PDF Question ${questionNumber}: questionText is empty.`
            );
          }

          const type =
            typeof q.type === 'string' && q.type.trim() !== ''
              ? q.type.trim()
              : 'mcq';

          if (type !== 'mcq') {
            throw new Error(
              `PDF Question ${questionNumber}: expected type "mcq", received "${type}".`
            );
          }

          const options = normalizeOptions(q.options, questionNumber);

          const correctAnswer = getCorrectAnswer(q);

          if (!correctAnswer) {
            throw new Error(
              `PDF Question ${questionNumber}: correctAnswer is missing or invalid.`
            );
          }

          const extractionUncertain = normalizeBoolean(q.extractionUncertain);

          if (extractionUncertain) {
            throw new Error(
              `PDF Question ${questionNumber}: extraction marked uncertain. Import cancelled to prevent guessed data.`
            );
          }

          return {
            type: 'mcq' as const,
            questionText,
            options,
            optionImageUrls: normalizeImageUrls(
              q.optionImageUrls,
              4,
              'optionImageUrls',
              questionNumber
            ),
            correctAnswer,
            marks: normalizeMarks(q.marks),
            explanation: getExplanation(q),
            explanationImageUrl:
              q.explanationImageUrl == null
                ? ''
                : String(q.explanationImageUrl).trim(),
            questionImageUrl:
              q.questionImageUrl == null
                ? ''
                : String(q.questionImageUrl).trim(),
            isGraceMark: normalizeBoolean(q.isGraceMark),
          };
        }
      );

      // Append only after EVERY extracted question passes validation.
      append(validatedQuestions);

      form.setValue('examMode', 'traditional');

      toast({
        title: 'PDF Extraction Complete',
        description:
          `${validatedQuestions.length} question${
            validatedQuestions.length === 1 ? '' : 's'
          } passed strict validation and were imported.`,
        duration: 7000,
      });
    } catch (error) {
      console.error('Synthesis failed:', error);

      toast({
        variant: 'destructive',
        title: 'PDF Extraction Rejected',
        description:
          error instanceof Error
            ? error.message
            : 'The extracted PDF data failed strict validation.',
        duration: 10000,
      });
    } finally {
      setIsSynthesizing(false);
      if (e.target) e.target.value = '';
    }
  };

  const isNonEmptyString = (value: unknown): value is string => {
    return typeof value === 'string' && value.trim().length > 0;
  };

  const getQuestionText = (q: ImportedQuestion): string => {
    // Canonical field first.
    if (isNonEmptyString(q.questionText)) {
      return q.questionText.trim();
    }

    // Legacy fallbacks.
    if (isNonEmptyString(q.normalized_text)) {
      return q.normalized_text.trim();
    }

    if (isNonEmptyString(q.text)) {
      return q.text.trim();
    }

    if (isNonEmptyString(q.raw_text)) {
      return q.raw_text.trim();
    }

    return '';
  };

  const getCorrectAnswer = (q: ImportedQuestion): string => {
    const raw = q.correctAnswer ?? q.correct_answer ?? q.answer ?? '';

    if (raw === null || raw === undefined) {
      return '';
    }

    const answer = String(raw).trim().toUpperCase();

    return ['A', 'B', 'C', 'D'].includes(answer) ? answer : '';
  };

  const getExplanation = (q: ImportedQuestion): string => {
    if (isNonEmptyString(q.solution_text)) {
      return q.solution_text.trim();
    }

    if (q.solution && isNonEmptyString(q.solution.text)) {
      return q.solution.text.trim();
    }

    if (isNonEmptyString(q.solution_raw_text)) {
      return q.solution_raw_text.trim();
    }

    if (q.solution && isNonEmptyString(q.solution.raw_text)) {
      return q.solution.raw_text.trim();
    }

    if (isNonEmptyString(q.explanation)) {
      return q.explanation.trim();
    }

    return '';
  };

  const normalizeOptions = (rawOptions: unknown, questionNumber: number): string[] => {
    if (!Array.isArray(rawOptions)) {
      throw new Error(
        `Question ${questionNumber}: options are missing or invalid.`
      );
    }

    // Strict: an MCQ must contain exactly four options.
    if (rawOptions.length !== 4) {
      throw new Error(
        `Question ${questionNumber}: expected exactly 4 options, received ${rawOptions.length}.`
      );
    }

    return rawOptions.map((option, optionIndex) => {
      const label = String.fromCharCode(65 + optionIndex);

      if (option === null || option === undefined) {
        throw new Error(
          `Question ${questionNumber}: option ${label} is empty.`
        );
      }

      if (typeof option === 'object' && !Array.isArray(option)) {
        const obj = option as { label?: unknown; text?: unknown };

        // If the extractor supplied labels, validate their order instead of guessing.
        if (obj.label !== undefined && obj.label !== null) {
          const printedLabel = String(obj.label).trim().toUpperCase();

          if (printedLabel && printedLabel !== label) {
            throw new Error(
              `Question ${questionNumber}: option order mismatch. Expected ${label}, received ${printedLabel}.`
            );
          }
        }

        if (!isNonEmptyString(obj.text)) {
          throw new Error(
            `Question ${questionNumber}: option ${label} has no text.`
          );
        }

        return obj.text.trim();
      }

      const value = String(option).trim();

      if (!value) {
        throw new Error(
          `Question ${questionNumber}: option ${label} is empty.`
        );
      }

      return value;
    });
  };

  const normalizeImageUrls = (
    value: unknown,
    count: number,
    fieldName: string,
    questionNumber: number
  ): string[] => {
    if (value === undefined || value === null) {
      return Array(count).fill('');
    }

    if (!Array.isArray(value)) {
      throw new Error(
        `Question ${questionNumber}: ${fieldName} must be an array.`
      );
    }

    if (value.length > count) {
      throw new Error(
        `Question ${questionNumber}: ${fieldName} contains too many items.`
      );
    }

    return Array.from({ length: count }, (_, i) => {
      const item = value[i];
      return item === undefined || item === null ? '' : String(item).trim();
    });
  };

  const normalizeMarks = (value: unknown): number => {
    if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
      return value;
    }

    if (typeof value === 'string' && value.trim() !== '') {
      const parsed = Number(value);
      if (Number.isFinite(parsed) && parsed > 0) {
        return parsed;
      }
    }

    // Source did not explicitly provide marks.
    return 1;
  };

  const normalizeBoolean = (value: unknown): boolean => {
    if (typeof value === 'boolean') {
      return value;
    }

    if (typeof value === 'string') {
      const normalized = value.trim().toLowerCase();
      if (normalized === 'true') return true;
      if (normalized === 'false') return false;
    }

    return false;
  };

  /**
   * JSON Import handler
   * Supports both direct array and wrapped { "questions": [...] } formats.
   * Uses strict validation so incomplete or uncertain exam data is rejected.
   */
  const handleJsonImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();

      let parsed: unknown;

      try {
        parsed = JSON.parse(text);
      } catch {
        throw new Error('The selected file is not valid JSON.');
      }

      let rawQuestions: unknown[] = [];

      if (
        parsed &&
        typeof parsed === 'object' &&
        !Array.isArray(parsed) &&
        Array.isArray((parsed as { questions?: unknown[] }).questions)
      ) {
        rawQuestions = (parsed as { questions: unknown[] }).questions;
      } else if (Array.isArray(parsed)) {
        rawQuestions = parsed;
      }

      if (!rawQuestions.length) {
        throw new Error('No questions were found in the JSON file.');
      }

      const importedQuestions = rawQuestions.map((rawQuestion, index) => {
        const questionNumber = index + 1;

        if (
          !rawQuestion ||
          typeof rawQuestion !== 'object' ||
          Array.isArray(rawQuestion)
        ) {
          throw new Error(
            `Question ${questionNumber}: invalid question object.`
          );
        }

        const q = rawQuestion as ImportedQuestion;
        const questionText = getQuestionText(q);

        if (!questionText) {
          throw new Error(
            `Question ${questionNumber}: questionText is empty.`
          );
        }

        const type =
          typeof q.type === 'string' && q.type.trim() !== ''
            ? q.type.trim()
            : 'mcq';

        if (type !== 'mcq') {
          throw new Error(
            `Question ${questionNumber}: expected type "mcq", received "${type}".`
          );
        }

        const options = normalizeOptions(q.options, questionNumber);
        const correctAnswer = getCorrectAnswer(q);

        if (!correctAnswer) {
          throw new Error(
            `Question ${questionNumber}: correctAnswer must be A, B, C, or D.`
          );
        }

        const extractionUncertain = normalizeBoolean(q.extractionUncertain);

        if (extractionUncertain) {
          throw new Error(
            `Question ${questionNumber}: AI marked this extraction as uncertain. Review the PDF/source before importing.`
          );
        }

        return {
          type: 'mcq' as const,
          questionText,
          options,
          optionImageUrls: normalizeImageUrls(
            q.optionImageUrls,
            4,
            'optionImageUrls',
            questionNumber
          ),
          correctAnswer,
          marks: normalizeMarks(q.marks),
          explanation: getExplanation(q),
          explanationImageUrl:
            q.explanationImageUrl == null
              ? ''
              : String(q.explanationImageUrl).trim(),
          questionImageUrl:
            q.questionImageUrl == null
              ? ''
              : String(q.questionImageUrl).trim(),
          isGraceMark: normalizeBoolean(q.isGraceMark),
        };
      });

      // Final validation before modifying form state.
      importedQuestions.forEach((q, index) => {
        const questionNumber = index + 1;

        if (!q.questionText.trim()) {
          throw new Error(
            `Question ${questionNumber}: empty question text.`
          );
        }

        if (q.options.length !== 4) {
          throw new Error(
            `Question ${questionNumber}: exactly four options are required.`
          );
        }

        if (q.options.some(option => !option.trim())) {
          throw new Error(
            `Question ${questionNumber}: an option is empty.`
          );
        }

        if (!['A', 'B', 'C', 'D'].includes(q.correctAnswer)) {
          throw new Error(
            `Question ${questionNumber}: invalid answer "${q.correctAnswer}".`
          );
        }
      });

      // Append only after the whole file has passed validation.
      append(importedQuestions);

      form.setValue('examMode', 'traditional');

      toast({
        title: 'JSON Imported',
        description: `${importedQuestions.length} question${
          importedQuestions.length === 1 ? '' : 's'
        } imported successfully after strict validation.`,
        duration: 5000,
      });
    } catch (error) {
      console.error('JSON import failed:', error);

      toast({
        variant: 'destructive',
        title: 'JSON Import Blocked',
        description:
          error instanceof Error
            ? error.message
            : 'The JSON failed strict exam validation.',
        duration: 10000,
      });
    } finally {
      e.target.value = '';
    }
  };

  const smartBijoyConvert = (text: string) => {
    if (!text) return text;
    // Protect common physics/math units, options, Delta symbols, math variables, and multiplication signs
    const protectRegex = /(?<=\d\s*)(kg|m3|m\^3|m\/s|ms-1|ms-2|Hz|Pa|cm|mm|km|sec|min|rad|J|N|V|A|C|W|m|s)\b|\b[A-Z]\s*:|∆\s*[A-Za-z0-9]+|\b[A-Za-z]+\d+\b|(?<=\s|^)[A-Z](?=\s|$)|[\(\)]\s*×\s*|\s*×\s*(?=\d)/gm;
    
    const protectedMatches: string[] = [];
    // We use a special unicode block symbol ␢ to ensure it doesn't collide with user text
    let protectedText = text.replace(protectRegex, (match) => {
        protectedMatches.push(match);
        return `␢${protectedMatches.length - 1}␢`;
    });

    let converted = bnAnsiToUnicode(protectedText);

    // bnAnsiToUnicode translates english digits (0-9) to bengali digits (০-৯).
    // Our placeholders like ␢0␢ become ␢০␢. We must translate the digits back to English to find the array index.
    const bnDigitToEn = (str: string) => str.replace(/[০-৯]/g, d => String.fromCharCode(d.charCodeAt(0) - 0x09E6 + 48));

    // Restore the protected math strings exactly as they were
    converted = converted.replace(/␢([০-৯]+)␢/g, (match, digits) => {
        const index = parseInt(bnDigitToEn(digits), 10);
        return protectedMatches[index] || match;
    });

    return converted;
  };

  const handleConvertBijoyToUnicode = () => {
    const currentQuestions = form.getValues('questions') || [];
    const newQuestions = currentQuestions.map(q => ({
      ...q,
      questionText: q.questionText ? smartBijoyConvert(q.questionText) : '',
      options: q.options ? q.options.map(opt => opt ? smartBijoyConvert(opt) : '') : [],
      explanation: q.explanation ? smartBijoyConvert(q.explanation) : '',
    }));
    
    const currentTitle = form.getValues('title');
    if (currentTitle) form.setValue('title', smartBijoyConvert(currentTitle));
    const currentSubject = form.getValues('subject');
    if (currentSubject) form.setValue('subject', smartBijoyConvert(currentSubject));
    const currentPaper = form.getValues('paper');
    if (currentPaper) form.setValue('paper', smartBijoyConvert(currentPaper));
    const currentChapters = form.getValues('chapters');
    if (currentChapters && currentChapters.length > 0) {
       form.setValue('chapters', currentChapters.map((c: string) => smartBijoyConvert(c)));
    }
    
    form.setValue('questions', newQuestions);
  };

  const form = useForm<ExamFormData>({
    resolver: zodResolver(examSchema) as any,
    defaultValues: {
      title: '',
      course: '',
      batches: [],
      examVisibility: 'online_and_offline',
      durationMinutes: 60,
      startTime: '',
      endTime: '',
      status: 'draft',
      negativeMarking: true,
      negativeMarkPerQuestion: 0.25,
      isPracticeMode: false,
      shuffleQuestions: false,
      shuffleOptions: false,
      questionsToShow: 0,
      maxAttempts: 1,
      subject: '',
      paper: '',
      chapters: [],
      examMode: 'traditional',
      pdfUrl: '',
      globalBonusMarks: 0,
      questions: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "questions",
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        title: initialData.title,
        course: initialData.course?._id || '',
        batches: initialData.batches?.map(b => b._id) || (initialData.batch ? [initialData.batch._id] : []),
        examVisibility: initialData.examVisibility || 'online_and_offline',
        durationMinutes: initialData.durationMinutes,
        startTime: toLocalDatetimeString(initialData.startTime),
        endTime: toLocalDatetimeString(initialData.endTime),
        status: initialData.status,
        negativeMarking: initialData.negativeMarking || false,
        negativeMarkPerQuestion: initialData.negativeMarkPerQuestion || 0,
        isPracticeMode: initialData.isPracticeMode || false,
        shuffleQuestions: initialData.shuffleQuestions ?? false,
        shuffleOptions: initialData.shuffleOptions ?? false,
        questionsToShow: initialData.questionsToShow ?? 0,
        maxAttempts: initialData.maxAttempts ?? 1,
        subject: initialData.subject || '',
        paper: initialData.paper || '',
        chapters: initialData.chapters || [],
        examMode: initialData.examMode || 'traditional',
        pdfUrl: initialData.pdfUrl || '',
        globalBonusMarks: initialData.globalBonusMarks || 0,
        questions: initialData.questions?.map(q => ({ ...q, explanation: q.explanation || '', explanationImageUrl: q.explanationImageUrl || '', isGraceMark: q.isGraceMark || false, optionImageUrls: (q.optionImageUrls && q.optionImageUrls.length > 0) ? q.optionImageUrls : ['', '', '', ''] })),
      });
    } else if (open) {
      form.reset({
        title: '',
        course: '',
        batches: [],
        examVisibility: 'online_and_offline',
        durationMinutes: 60,
        startTime: '',
        endTime: '',
        status: 'draft',
        negativeMarking: true,
        negativeMarkPerQuestion: 0.25,
        isPracticeMode: false,
        shuffleQuestions: false,
        shuffleOptions: false,
        questionsToShow: 0,
        maxAttempts: 1,
        subject: '',
        paper: '',
        chapters: [],
        examMode: 'traditional',
        pdfUrl: '',
        globalBonusMarks: 0,
        questions: [],
      });
    }
  }, [initialData, form, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent 
        onInteractOutside={(e) => e.preventDefault()}
        className="sm:max-w-[900px] lg:max-w-[1100px] border-border/50 bg-card shadow-2xl p-0 overflow-hidden gap-0 rounded-[2rem]"
      >
        <DialogHeader className="p-8 pb-4">
          <div className="flex items-center gap-3 text-brand-500 mb-2">
            <FileQuestion className="h-5 w-5" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em]">Exam Details</span>
          </div>
          <DialogTitle className="text-4xl font-black uppercase italic tracking-tighter">
            {initialData ? 'Update' : 'Create'} <span className="text-brand-500">Exam</span>
          </DialogTitle>
          <DialogDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
            Fill in the details for the exam.
          </DialogDescription>
        </DialogHeader>

        <div className="px-8 pb-8 max-h-[75vh] overflow-y-auto no-scrollbar">
          <Form {...form}>
            <form onSubmit={form.handleSubmit((data) => {
              // Validate each question for missing fields
              const issues: string[] = [];
              data.questions.forEach((q, i) => {
                const qNum = i + 1;
                if (['mcq', 'true_false'].includes(q.type) && !q.correctAnswer) {
                  issues.push(`Q${qNum}: Missing correct answer`);
                }
                if (data.examMode !== 'pdf_omr' && !q.questionText?.trim() && !q.questionImageUrl?.trim()) {
                  issues.push(`Q${qNum}: Missing question text or image`);
                }
              });
              if (issues.length > 0) {
                toast({
                  variant: 'destructive',
                  title: `⚠️ ${issues.length} Question${issues.length > 1 ? 's' : ''} Need Attention`,
                  description: issues.slice(0, 5).join(' • ') + (issues.length > 5 ? ` ...and ${issues.length - 5} more` : ''),
                  duration: 8000,
                });
                return;
              }
              if (data.examMode === 'pdf_omr') {
                 data.questions = data.questions.map(q => ({
                    ...q,
                    options: ['A', 'B', 'C', 'D'],
                    questionText: q.questionText || 'See attached PDF document.'
                 }));
              }
              const totalMarks = data.questions.reduce((acc, q) => acc + q.marks, 0);
              
              // Convert local datetime strings to full UTC ISO strings before sending to backend
              const payload = {
                ...data,
                totalMarks,
                startTime: data.startTime ? new Date(data.startTime).toISOString() : data.startTime,
                endTime: data.endTime ? new Date(data.endTime).toISOString() : data.endTime,
              };
              
              onSubmit(payload as any);
            })} className="space-y-8 pt-4">
              {/* Metadata Cluster */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 rounded-3xl border border-border/50 bg-muted/50">
                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Exam Title</FormLabel>
                        <FormControl>
                          <Input placeholder="E.g., Quantum Physics Midterm..." {...field} className="bg-background/40" />
                        </FormControl>
                        <FormMessage className="text-[9px] uppercase font-bold text-red-500" />
                      </FormItem>
                    )}
                  />

                  <CourseBatchSelector 
                    control={form.control} 
                    setValue={form.setValue} 
                    batchFieldName="batches"
                    isMultiBatch={true}
                  />
                </div>

                <div className="space-y-4">
                   <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="startTime"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Start Time</FormLabel>
                            <FormControl>
                              <Input type="datetime-local" {...field} className="bg-background/40" />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="endTime"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">End Time</FormLabel>
                            <FormControl>
                              <Input type="datetime-local" {...field} className="bg-background/40" />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                   </div>
                   
                   <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="durationMinutes"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Duration (Min)</FormLabel>
                            <FormControl>
                              <Input type="number" {...field} onChange={e => field.onChange(Number(e.target.value))} className="bg-background/40" />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="status"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Status</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                              <SelectTrigger className="bg-background/40">
                                <SelectValue placeholder="Select..." />
                              </SelectTrigger>
                              <SelectContent className="bg-background border-border">
                                <SelectItem value="draft">DRAFT</SelectItem>
                                <SelectItem value="scheduled">SCHEDULED</SelectItem>
                                <SelectItem value="ongoing">ONGOING</SelectItem>
                                <SelectItem value="completed">COMPLETED</SelectItem>
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />
                   </div>
                 </div>

                 <div className="pt-4 border-t border-border/50">
                      <FormField
                        control={form.control}
                        name="examVisibility"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[10px] uppercase font-black tracking-widest text-brand-500/80">Visibility</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                              <FormControl>
                                <SelectTrigger className="bg-background/40 border-brand-500/20">
                                  <SelectValue placeholder="Select visibility..." />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="bg-background border-border">
                                <SelectItem value="online_and_offline">Fully Published (Online & Offline)</SelectItem>
                                <SelectItem value="offline_only">Offline Only (Hidden from Students)</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage className="text-[9px] uppercase font-bold text-red-500" />
                          </FormItem>
                        )}
                      />
                 </div>
              </div>

              {/* Configuration Sections — Full Width */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-2xl bg-background/20 border border-border/50">
                      <FormField
                        control={form.control}
                        name="examMode"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[10px] uppercase font-black tracking-widest text-brand-500/80">Exam Mode</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <SelectTrigger className="bg-background/40 h-10 border-brand-500/20">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="bg-background border-border">
                                <SelectItem value="traditional" className="text-[10px] font-black uppercase">Traditional (Text/UI)</SelectItem>
                                <SelectItem value="pdf_omr" className="text-[10px] font-black uppercase text-brand-500">PDF + Digital OMR</SelectItem>
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="isPracticeMode"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Evaluation Type</FormLabel>
                            <Select onValueChange={(v) => field.onChange(v === 'true')} value={field.value ? 'true' : 'false'}>
                              <SelectTrigger className="bg-background/40 h-10">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="bg-background border-border">
                                <SelectItem value="false" className="text-[10px] font-black uppercase text-red-500">Competitive (Ranked)</SelectItem>
                                <SelectItem value="true" className="text-[10px] font-black uppercase text-brand-500">Practice (No Ranking)</SelectItem>
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="negativeMarking"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Negative Marking</FormLabel>
                            <Select onValueChange={(v) => field.onChange(v === 'true')} value={field.value ? 'true' : 'false'}>
                              <SelectTrigger className="bg-background/40 h-10">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="bg-background border-border">
                                <SelectItem value="false" className="text-[10px] font-black uppercase">Disabled</SelectItem>
                                <SelectItem value="true" className="text-[10px] font-black uppercase text-red-500">Enabled</SelectItem>
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />
                                            <FormField
                        control={form.control}
                        name="globalBonusMarks"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[10px] uppercase font-black tracking-widest text-emerald-500/80">Global Bonus / Fixed Written Marks</FormLabel>
                            <FormControl>
                              <Input type="number" step="0.5" {...field} onChange={e => field.onChange(Number(e.target.value))} className="bg-background/40 h-10 border-emerald-500/20" />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      {form.watch('negativeMarking') && (
                        <FormField
                          control={form.control}
                          name="negativeMarkPerQuestion"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-[10px] uppercase font-black tracking-widest text-red-500/60">Negative Mark</FormLabel>
                              <FormControl>
                                <Input type="number" step="0.25" {...field} onChange={e => field.onChange(Number(e.target.value))} className="bg-background/40 h-10" />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      )}
                   </div>

                   <div className="grid grid-cols-2 gap-4 mt-4 p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10">
                      <FormField
                        control={form.control}
                        name="shuffleQuestions"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[10px] uppercase font-black tracking-widest text-amber-500/80">Shuffle Questions</FormLabel>
                            <Select onValueChange={(v) => field.onChange(v === 'true')} value={field.value ? 'true' : 'false'}>
                              <SelectTrigger className="bg-background/40 h-10 border-amber-500/20">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="bg-background border-border">
                                <SelectItem value="true" className="text-[10px] font-black uppercase text-amber-500">Enabled (Randomized)</SelectItem>
                                <SelectItem value="false" className="text-[10px] font-black uppercase">Disabled (Sequential)</SelectItem>
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="shuffleOptions"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[10px] uppercase font-black tracking-widest text-amber-500/80">Shuffle MCQ Options</FormLabel>
                            <Select onValueChange={(v) => field.onChange(v === 'true')} value={field.value ? 'true' : 'false'}>
                              <SelectTrigger className="bg-background/40 h-10 border-amber-500/20">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="bg-background border-border">
                                <SelectItem value="true" className="text-[10px] font-black uppercase text-amber-500">Enabled (Anti-Cheat)</SelectItem>
                                <SelectItem value="false" className="text-[10px] font-black uppercase">Disabled (Fixed Order)</SelectItem>
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />
                   </div>

                   <div className="grid grid-cols-2 gap-4 mt-4 p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10">
                      <FormField
                        control={form.control}
                        name="questionsToShow"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[10px] uppercase font-black tracking-widest text-amber-500/80">Questions to Show</FormLabel>
                            <FormControl>
                              <div className="flex items-center gap-3">
                                <Input 
                                  type="number" 
                                  {...field} 
                                  onChange={e => field.onChange(Number(e.target.value))}
                                  className="bg-background/40 h-10 border-amber-500/20 w-20" 
                                />
                                <span className="text-[8px] font-bold text-muted-foreground/50 uppercase tracking-widest italic">
                                  {field.value === 0 
                                    ? `All ${form.watch('questions')?.length || 0} shown` 
                                    : `${field.value} / ${form.watch('questions')?.length || 0} random`
                                  }
                                </span>
                              </div>
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="maxAttempts"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[10px] uppercase font-black tracking-widest text-amber-500/80">Max Attempts Per Student</FormLabel>
                            <FormControl>
                              <div className="flex items-center gap-3">
                                <Input 
                                  type="number" 
                                  min={1}
                                  {...field} 
                                  onChange={e => field.onChange(Number(e.target.value))}
                                  className="bg-background/40 h-10 border-amber-500/20 w-20" 
                                />
                                <span className="text-[8px] font-bold text-muted-foreground/50 uppercase tracking-widest italic">
                                  {field.value === 1 ? 'Single attempt (strict)' : `${field.value} attempts allowed`}
                                </span>
                              </div>
                            </FormControl>
                          </FormItem>
                        )}
                      />
                   </div>

                   <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4 p-4 rounded-2xl bg-blue-500/5 border border-blue-500/10">
                      <FormField
                        control={form.control}
                        name="subject"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[10px] uppercase font-black tracking-widest text-blue-500/80">Subject Category</FormLabel>
                            <FormControl>
                              <Input placeholder="E.g. Physics" {...field} className="bg-background/40 h-10 border-blue-500/20" />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="paper"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[10px] uppercase font-black tracking-widest text-blue-500/80">Paper</FormLabel>
                            <FormControl>
                              <Input placeholder="E.g. 1st Paper" {...field} className="bg-background/40 h-10 border-blue-500/20" />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="chapters"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[10px] uppercase font-black tracking-widest text-blue-500/80">Chapters (Comma Separated)</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="E.g. Vector, Dynamics" 
                                value={field.value?.join(', ') || ''}
                                onChange={e => {
                                  const val = e.target.value;
                                  field.onChange(val ? val.split(',').map(s => s.trim()) : []);
                                }}
                                className="bg-background/40 h-10 border-blue-500/20" 
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                   </div>

              {form.watch('examMode') === 'pdf_omr' && (
                 <div className="p-6 rounded-3xl bg-brand-500/[0.02] border border-brand-500/10 space-y-4">
                    <div className="flex items-center gap-3">
                       <BookOpen className="h-5 w-5 text-brand-500" />
                       <div>
                          <h4 className="text-sm font-black uppercase tracking-widest text-brand-500">Question Paper PDF</h4>
                          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Attach the high-resolution PDF paper for the OMR interface.</p>
                       </div>
                    </div>
                    <FormField
                      control={form.control}
                      name="pdfUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <PdfUpload value={field.value || ''} onChange={field.onChange} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                 </div>
              )}

              {/* Question Matrix BATCH */}
              <div className="space-y-6">
                <div className="flex justify-between items-end border-b border-border/50 pb-4">
                  <div>
                    <h3 className="text-xl font-black uppercase italic tracking-tight">Questions</h3>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Add questions for the exam.</p>
                  </div>
                  <div className="flex gap-2">
                    <input 
                      type="file" 
                      id="pdf-upload" 
                      className="hidden" 
                      accept=".pdf"
                      onChange={handlePdfSynthesis}
                    />
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => document.getElementById('pdf-upload')?.click()}
                      disabled={isSynthesizing}
                      className="h-10 px-6 rounded-xl border-blue-500/20 bg-blue-500/5 hover:bg-blue-500/10 text-blue-500 gap-2 text-[10px] font-black uppercase tracking-widest"
                    >
                      {isSynthesizing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Zap className="h-4 w-4" />}
                      Create AI (PDF)
                    </Button>
                    <div className="flex items-center gap-2">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={handleConvertBijoyToUnicode}
                        className="h-10 px-4 rounded-xl border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/10 text-amber-500 gap-2 text-[10px] font-black uppercase tracking-widest"
                      >
                        <Languages className="h-4 w-4" /> Bijoy to Unicode
                      </Button>
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => {
                          const currentQuestions = form.getValues('questions') || [];
                          const lastMarks = currentQuestions.length > 0 ? currentQuestions[currentQuestions.length - 1].marks : 5;
                          append({ type: 'mcq', questionText: '', options: ['', '', '', ''], optionImageUrls: ['', '', '', ''], correctAnswer: '', marks: lastMarks, explanation: '', explanationImageUrl: '' });
                        }}
                        className="h-10 px-6 rounded-xl border-brand-500/20 bg-brand-500/5 hover:bg-brand-500/10 text-brand-500 gap-2 text-[10px] font-black uppercase tracking-widest"
                      >
                        <Plus className="h-4 w-4" /> Add Question
                      </Button>
                      
                      <input 
                        type="file" 
                        id="json-upload" 
                        className="hidden" 
                        accept=".json"
                        onChange={handleJsonImport}
                      />
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => document.getElementById('json-upload')?.click()}
                        className="h-10 px-6 rounded-xl border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/10 text-emerald-500 gap-2 text-[10px] font-black uppercase tracking-widest"
                      >
                        <Upload className="h-4 w-4" /> Import JSON
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  {fields.map((field, index) => (
                    <div key={field.id} className="p-6 rounded-3xl border border-border/50 bg-muted/30 relative group animate-in slide-in-from-right-4 duration-500">
                      <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => remove(index)}
                          className="h-8 w-8 text-red-500 hover:bg-red-500/10 hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className={form.watch('examMode') === 'pdf_omr' ? "grid grid-cols-1 gap-4" : "grid grid-cols-1 md:grid-cols-4 gap-6"}>
                        <div className={form.watch('examMode') === 'pdf_omr' ? "space-y-4" : "md:col-span-3 space-y-4"}>
                          <div className="flex items-center gap-4">
                            <div className="h-8 w-8 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-500 text-[10px] font-black">
                              {(index + 1).toString().padStart(2, '0')}
                            </div>
                            <FormField
                              control={form.control}
                              name={`questions.${index}.type`}
                              render={({ field }) => (
                                <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                                  <SelectTrigger className="h-8 w-32 text-[9px] font-black uppercase tracking-widest bg-background border-border/50">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent className="bg-background border-border">
                                    <SelectItem value="mcq" className="text-[9px] font-black uppercase">MCQ</SelectItem>
                                    <SelectItem value="short_answer" className="text-[9px] font-black uppercase">Short Answer</SelectItem>
                                    <SelectItem value="essay" className="text-[9px] font-black uppercase">Essay</SelectItem>
                                    <SelectItem value="true_false" className="text-[9px] font-black uppercase">True/False</SelectItem>
                                  </SelectContent>
                                </Select>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name={`questions.${index}.marks`}
                              render={({ field }) => (
                                <div className="flex items-center gap-2">
                                  <span className="text-[9px] font-black uppercase tracking-tighter text-muted-foreground/40">Marks:</span>
                                  <Input 
                                    type="number" 
                                    {...field} 
                                    onChange={e => field.onChange(Number(e.target.value))}
                                    className="h-8 w-16 bg-background border-border/50 text-[10px] text-center"
                                  />
                                </div>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name={`questions.${index}.isGraceMark`}
                              render={({ field }) => (
                                <div className="flex items-center gap-2">
                                  <span className="text-[9px] font-black uppercase tracking-tighter text-emerald-500/60">Grace:</span>
                                  <Select onValueChange={(v) => field.onChange(v === 'true')} value={field.value ? 'true' : 'false'}>
                                    <SelectTrigger className="bg-background/60 border-border h-8 w-16 text-[9px] font-black px-2">
                                      <SelectValue placeholder="No" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-background border-border min-w-[3rem]">
                                      <SelectItem value="false" className="text-xs">No</SelectItem>
                                      <SelectItem value="true" className="text-xs text-emerald-500">Yes</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                              )}
                            />
                            {/* Inline Correct Key for PDF OMR mode */}
                            {form.watch('examMode') === 'pdf_omr' && ['mcq', 'true_false'].includes(form.watch(`questions.${index}.type`)) && (
                              <FormField
                                control={form.control}
                                name={`questions.${index}.correctAnswer`}
                                render={({ field }) => (
                                  <div className="flex items-center gap-2 ml-auto">
                                    <span className="text-[9px] font-black uppercase tracking-tighter text-brand-500/60">Key:</span>
                                    <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                                      <SelectTrigger className="bg-background/60 border-border h-8 w-20 text-[9px] font-black">
                                        <SelectValue placeholder="..." />
                                      </SelectTrigger>
                                      <SelectContent className="bg-background border-border">
                                        <SelectItem value="A" className="text-xs">A</SelectItem>
                                        <SelectItem value="B" className="text-xs">B</SelectItem>
                                        <SelectItem value="C" className="text-xs">C</SelectItem>
                                        <SelectItem value="D" className="text-xs">D</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                )}
                              />
                            )}
                          </div>

                           {form.watch('examMode') !== 'pdf_omr' && (
                             <>
                               <FormField
                                  control={form.control}
                                  name={`questions.${index}.questionText`}
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormControl>
                                        <Textarea 
                                          placeholder="Enter evaluative question text... (supports LaTeX: $\frac{1}{2}$ or raw \times)" 
                                          className="bg-background min-h-[80px]" 
                                          {...field} 
                                        />
                                      </FormControl>
                                      {field.value && (
                                        <div className="mt-1 px-3 py-2 rounded-xl bg-brand-500/5 border border-brand-500/10 text-sm">
                                          <span className="text-[8px] font-black uppercase tracking-widest text-brand-500/40 block mb-1">Preview</span>
                                          <MathRenderer content={field.value} />
                                        </div>
                                      )}
                                    </FormItem>
                                  )}
                                />

                               <FormField
                                 control={form.control}
                                 name={`questions.${index}.questionImageUrl`}
                                 render={({ field }) => (
                                   <FormItem className="mt-2">
                                     <FormLabel className="text-[10px] uppercase font-black tracking-widest text-brand-500/60">Question Image (Optional)</FormLabel>
                                     <FormControl>
                                       <div className="h-20 w-40 max-w-full">
                                         <ImageUpload value={field.value || ''} onChange={field.onChange} className="h-full" />
                                       </div>
                                     </FormControl>
                                   </FormItem>
                                 )}
                               />

                               {form.watch(`questions.${index}.type`) === 'mcq' && (
                                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                                   {[0, 1, 2, 3].map((optIndex) => (
                                      <FormField
                                        key={optIndex}
                                        control={form.control}
                                        name={`questions.${index}.options.${optIndex}`}
                                        render={({ field }) => (
                                          <div className="relative group/opt space-y-1">
                                            <div className="relative">
                                              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-muted-foreground/30 z-10">
                                                {String.fromCharCode(65 + optIndex)}
                                              </div>
                                              <div className="flex gap-2">
                                                <Input 
                                                  {...field} 
                                                  placeholder={`Option ${optIndex + 1}... (supports LaTeX: $\\times$)`}
                                                  className="pl-8 bg-background/40 h-10 text-sm border-border/50 flex-1" 
                                                />
                                                <FormField
                                                  control={form.control}
                                                  name={`questions.${index}.optionImageUrls.${optIndex}`}
                                                  render={({ field: imgField }) => (
                                                    <div className="h-10 w-16 shrink-0">
                                                      <ImageUpload value={imgField.value || ''} onChange={imgField.onChange} className="h-full rounded-md border-border/50 p-1" />
                                                    </div>
                                                  )}
                                                />
                                              </div>
                                            </div>
                                            {field.value && (
                                              <div className="px-2 py-1 rounded-lg bg-brand-500/5 border border-brand-500/10 text-xs">
                                                <MathRenderer content={field.value} />
                                              </div>
                                            )}
                                          </div>
                                        )}
                                      />
                                   ))}
                                 </div>
                               )}
                             </>
                           )}
                        </div>

                        {/* Right side panel — only in traditional mode */}
                        {form.watch('examMode') !== 'pdf_omr' && (
                        <div className="space-y-4">
                           {['mcq', 'true_false'].includes(form.watch(`questions.${index}.type`)) ? (
                             <FormField
                               control={form.control}
                               name={`questions.${index}.correctAnswer`}
                               render={({ field }) => (
                                 <FormItem>
                                   <FormLabel className="text-[10px] uppercase font-black tracking-widest text-brand-500/60">Correct Key</FormLabel>
                                   <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                                     <SelectTrigger className="bg-background/60 border-border h-10">
                                       <SelectValue placeholder="Solution..." />
                                     </SelectTrigger>
                                     <SelectContent className="bg-background border-border">
                                       <SelectItem value="A" className="text-xs">OPTION A</SelectItem>
                                       <SelectItem value="B" className="text-xs">OPTION B</SelectItem>
                                       <SelectItem value="C" className="text-xs">OPTION C</SelectItem>
                                       <SelectItem value="D" className="text-xs">OPTION D</SelectItem>
                                     </SelectContent>
                                   </Select>
                                 </FormItem>
                               )}
                             />
                           ) : (
                             <div className="h-full flex items-center justify-center p-6 border border-dashed border-border/50 rounded-2xl bg-muted/30">
                               <div className="text-center">
                                 <HelpCircle className="h-8 w-8 text-muted-foreground/20 mx-auto mb-2" />
                                 <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40">Long Form Response</span>
                               </div>
                             </div>
                           )}
                           
                           <FormField
                             control={form.control}
                             name={`questions.${index}.explanation`}
                             render={({ field }) => (
                               <FormItem className="mt-4">
                                 <FormLabel className="text-[10px] uppercase font-black tracking-widest text-blue-500/60">Official Logic / Explanation (Text)</FormLabel>
                                 <FormControl>
                                   <Textarea 
                                      placeholder="Provide step-by-step mathematical or logical solution for post-exam review..." 
                                      className="bg-background border-border/50 text-sm min-h-[80px] focus:border-blue-500/50" 
                                      {...field} 
                                   />
                                 </FormControl>
                               </FormItem>
                             )}
                           />
                           
                           <FormField
                             control={form.control}
                             name={`questions.${index}.explanationImageUrl`}
                             render={({ field }) => (
                               <FormItem className="mt-4">
                                 <FormLabel className="text-[10px] uppercase font-black tracking-widest text-blue-500/60">Or Upload Handwritten Solution (Image)</FormLabel>
                                 <FormControl>
                                   <div className="h-20 w-40 max-w-full">
                                     <ImageUpload value={field.value || ''} onChange={field.onChange} className="h-full" />
                                   </div>
                                 </FormControl>
                               </FormItem>
                             )}
                           />
                        </div>
                        )}

                        {/* Collapsible explanation section for PDF OMR mode */}
                        {form.watch('examMode') === 'pdf_omr' && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2 pt-3 border-t border-border/50">
                            <FormField
                              control={form.control}
                              name={`questions.${index}.explanation`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-[9px] uppercase font-black tracking-widest text-blue-500/50">Explanation (Optional)</FormLabel>
                                  <FormControl>
                                    <Textarea 
                                       placeholder="Solution logic..." 
                                       className="bg-background border-border/50 text-sm min-h-[50px] focus:border-blue-500/50" 
                                       {...field} 
                                    />
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name={`questions.${index}.explanationImageUrl`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-[9px] uppercase font-black tracking-widest text-blue-500/50">Solution Image (Optional)</FormLabel>
                                  <FormControl>
                                    <div className="h-16 w-32">
                                      <ImageUpload value={field.value || ''} onChange={field.onChange} className="h-full" />
                                    </div>
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  
                  {/* Floating Footer Add Actions */}
                  {fields.length > 5 && (
                     <div className="flex items-center justify-center gap-4 mt-8 pb-4">
                       <Button 
                         type="button" 
                         variant="outline" 
                         onClick={() => {
                           const currentQuestions = form.getValues('questions') || [];
                           const lastMarks = currentQuestions.length > 0 ? currentQuestions[currentQuestions.length - 1].marks : 5;
                           append({ type: 'mcq', questionText: '', options: ['', '', '', ''], optionImageUrls: ['', '', '', ''], correctAnswer: '', marks: lastMarks, explanation: '', explanationImageUrl: '' });
                         }}
                         className="h-10 px-6 rounded-xl border-brand-500/20 bg-brand-500/5 hover:bg-brand-500/10 text-brand-500 gap-2 text-[10px] font-black uppercase tracking-widest"
                       >
                         <Plus className="h-4 w-4" /> Add Question
                       </Button>
                       <Button 
                         type="button" 
                         variant="outline" 
                         onClick={() => {
                           const currentQuestions = form.getValues('questions') || [];
                           const lastMarks = currentQuestions.length > 0 ? currentQuestions[currentQuestions.length - 1].marks : 5;
                           const newQuestions = Array.from({ length: 10 }).map(() => ({ 
                              type: 'mcq' as const, 
                              questionText: '', 
                              options: ['', '', '', ''], 
                              correctAnswer: '', 
                              marks: lastMarks, 
                              explanation: '', 
                              explanationImageUrl: '' 
                           }));
                           append(newQuestions);
                         }}
                         className="h-10 px-6 rounded-xl border-blue-500/20 bg-blue-500/5 hover:bg-blue-500/10 text-blue-500 gap-2 text-[10px] font-black uppercase tracking-widest"
                       >
                         <Plus className="h-4 w-4" /> Bulk Add (+10)
                       </Button>
                     </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end pt-8 gap-4">
                <Button 
                  type="button" 
                  variant="ghost" 
                  onClick={() => onOpenChange(false)}
                  className="h-12 px-8 rounded-xl text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:bg-muted/50"
                >
                  Discard
                </Button>
                <Button 
                  type="submit" 
                  disabled={isLoading}
                  className="h-12 px-10 rounded-xl bg-brand-500 hover:bg-brand-600 text-black text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-brand-500/20"
                >
                  {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : (initialData ? 'Update Exam' : 'Save Exam')}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
