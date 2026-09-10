'use client';

import { useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';

import { zodResolver } from '@hookform/resolvers/zod';

import {
  Exam,
  ExamFormData,
  examSchema,
  Question,
} from '@/types/exam';

import { useToast } from '@/hooks/use-toast';

import { useBatches } from '@/hooks/api/use-batches';
import { useCourses } from '@/hooks/api/use-courses';

import { CourseBatchSelector } from '@/components/shared/course-batch-selector';
import { MathRenderer } from '@/components/ui/math-renderer';

/**
 * Helper to convert UTC Date to local datetime-local string
 */
const toLocalDatetimeString = (
  dateInput: string | Date | undefined
) => {
  if (!dateInput) return '';

  const date = new Date(dateInput);

  if (isNaN(date.getTime())) return '';

  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset)
    .toISOString()
    .slice(0, 16);
};

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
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
  BookOpen,
  Languages,
} from 'lucide-react';

import { PdfUpload } from '@/components/pdf-upload';
import { ImageUpload } from '@/components/image-upload';

import bnAnsiToUnicode from 'bn-ansi-to-unicode';

interface ExamFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: ExamFormData) => void;
  initialData?: Exam | null;
  isLoading?: boolean;
}

interface ImportedQuestion {
  type?: string;
  questionText?: unknown;
  options?: unknown;
  optionImageUrls?: unknown;
  correctAnswer?: unknown;
  marks?: unknown;
  explanation?: unknown;
  explanationImageUrl?: unknown;
  questionImageUrl?: unknown;
  isGraceMark?: unknown;
}

export function ExamForm({
  open,
  onOpenChange,
  onSubmit,
  initialData,
  isLoading,
}: ExamFormProps) {
  const { toast } = useToast();

  const {
    batches,
    isLoading: isBatchesLoading,
  } = useBatches();

  const {
    courses,
    isLoading: isCoursesLoading,
  } = useCourses();

  const smartBijoyConvert = (text: string) => {
    if (!text) return text;

    /**
     * Protect common physics/math units, options,
     * Delta symbols, math variables, and multiplication signs.
     */
    const protectRegex =
      /(?<=\d\s*)(kg|m3|m\^3|m\/s|ms-1|ms-2|Hz|Pa|cm|mm|km|sec|min|rad|J|N|V|A|C|W|m|s)\b|\b[A-Z]\s*:|∆\s*[A-Za-z0-9]+|\b[A-Za-z]+\d+\b|(?<=\s|^)[A-Z](?=\s|$)|[\(\)]\s*×\s*|\s*×\s*(?=\d)/gm;

    const protectedMatches: string[] = [];

    /**
     * Use a special unicode block symbol ␢
     * to ensure it doesn't collide with user text.
     */
    let protectedText = text.replace(
      protectRegex,
      (match) => {
        protectedMatches.push(match);

        return `␢${
          protectedMatches.length - 1
        }␢`;
      }
    );

    let converted = bnAnsiToUnicode(
      protectedText
    );

    /**
     * bnAnsiToUnicode translates English digits
     * (0-9) to Bengali digits (০-৯).
     *
     * Translate placeholder digits back to English
     * before restoring them.
     */
    const bnDigitToEn = (str: string) =>
      str.replace(
        /[০-৯]/g,
        (d) =>
          String.fromCharCode(
            d.charCodeAt(0) - 0x09e6 + 48
          )
      );

    /**
     * Restore the protected math strings
     * exactly as they were.
     */
    converted = converted.replace(
      /␢([০-৯]+)␢/g,
      (match, digits) => {
        const index = parseInt(
          bnDigitToEn(digits),
          10
        );

        return (
          protectedMatches[index] || match
        );
      }
    );

    return converted;
  };

  const handleConvertBijoyToUnicode =
    () => {
      const currentQuestions =
        form.getValues('questions') || [];

      const newQuestions =
        currentQuestions.map((q) => ({
          ...q,

          questionText: q.questionText
            ? smartBijoyConvert(
                q.questionText
              )
            : '',

          options: q.options
            ? q.options.map((opt) =>
                opt
                  ? smartBijoyConvert(opt)
                  : ''
              )
            : [],

          explanation: q.explanation
            ? smartBijoyConvert(
                q.explanation
              )
            : '',
        }));

      const currentTitle =
        form.getValues('title');

      if (currentTitle) {
        form.setValue(
          'title',
          smartBijoyConvert(currentTitle)
        );
      }

      const currentSubject =
        form.getValues('subject');

      if (currentSubject) {
        form.setValue(
          'subject',
          smartBijoyConvert(
            currentSubject
          )
        );
      }

      const currentPaper =
        form.getValues('paper');

      if (currentPaper) {
        form.setValue(
          'paper',
          smartBijoyConvert(currentPaper)
        );
      }

      const currentChapters =
        form.getValues('chapters');

      if (
        currentChapters &&
        currentChapters.length > 0
      ) {
        form.setValue(
          'chapters',
          currentChapters.map(
            (c: string) =>
              smartBijoyConvert(c)
          )
        );
      }

      form.setValue(
        'questions',
        newQuestions
      );
    };

  /**
   * Import questions from JSON file.
   *
   * Supports:
   * 1. Direct array:
   *    [{ ... }, { ... }]
   *
   * 2. Wrapped:
   *    { "questions": [{ ... }, { ... }] }
   */
const handleJsonImport = async (
  e: React.ChangeEvent<HTMLInputElement>
) => {
  const file = e.target.files?.[0];

  if (!file) return;

  try {
    const text = await file.text();

    const parsed: unknown = JSON.parse(text);

    let rawQuestions: unknown[] = [];

    /**
     * Support:
     *
     * [
     *   { ... }
     * ]
     *
     * OR
     *
     * {
     *   "questions": [...]
     * }
     */
    if (Array.isArray(parsed)) {
      rawQuestions = parsed;
    } else if (
      parsed &&
      typeof parsed === 'object' &&
      Array.isArray(
        (
          parsed as {
            questions?: unknown[];
          }
        ).questions
      )
    ) {
      rawQuestions = (
        parsed as {
          questions: unknown[];
        }
      ).questions;
    }

    if (!rawQuestions.length) {
      throw new Error(
        'No questions were found in the JSON file.'
      );
    }

    const currentQuestions =
      form.getValues('questions') || [];

    /**
     * Default mark = 1
     */
    const defaultMarks =
      currentQuestions.length > 0
        ? currentQuestions[
            currentQuestions.length - 1
          ].marks
        : 1;

    const importedQuestions =
      rawQuestions.map(
        (rawQuestion, index) => {
          if (
            !rawQuestion ||
            typeof rawQuestion !== 'object' ||
            Array.isArray(rawQuestion)
          ) {
            throw new Error(
              `Question ${index + 1} is invalid.`
            );
          }

          const q =
            rawQuestion as ImportedQuestion;

          /**
           * =====================================================
           * QUESTION TEXT
           * =====================================================
           *
           * Priority:
           *
           * normalized_text
           * ↓
           * text
           * ↓
           * raw_text
           */
          const questionText =
            q.normalized_text !==
              undefined &&
            q.normalized_text !==
              null &&
            String(
              q.normalized_text
            ).trim() !== ''
              ? String(
                  q.normalized_text
                )
              : q.text !== undefined &&
                  q.text !== null &&
                  String(
                    q.text
                  ).trim() !== ''
                ? String(q.text)
                : q.raw_text !==
                      undefined &&
                    q.raw_text !== null
                  ? String(
                      q.raw_text
                    )
                  : '';

          /**
           * =====================================================
           * QUESTION TYPE
           * =====================================================
           *
           * Parser output doesn't currently provide a type,
           * so MCQ is the safest default when options exist.
           */
          const hasOptions =
            Array.isArray(q.options) &&
            q.options.length > 0;

          const type =
            q.type &&
            [
              'mcq',
              'short_answer',
              'essay',
              'true_false',
            ].includes(
              String(q.type)
            )
              ? (String(q.type) as
                  | 'mcq'
                  | 'short_answer'
                  | 'essay'
                  | 'true_false')
              : hasOptions
                ? 'mcq'
                : 'short_answer';

          /**
           * =====================================================
           * OPTIONS
           * =====================================================
           *
           * Parser:
           *
           * {
           *   label: "A",
           *   text: "তামা"
           * }
           *
           * Form:
           *
           * [
           *   "তামা",
           *   "রাবার",
           *   "ইস্পাত",
           *   "সোনা"
           * ]
           */
          const options: string[] =
            Array.isArray(q.options)
              ? q.options
                  .slice(0, 4)
                  .map((option) => {
                    if (
                      option &&
                      typeof option ===
                        'object' &&
                      !Array.isArray(
                        option
                      )
                    ) {
                      const optionObject =
                        option as {
                          label?: unknown;
                          text?: unknown;
                        };

                      return optionObject
                        .text !==
                        undefined &&
                        optionObject.text !==
                          null
                        ? String(
                            optionObject.text
                          )
                        : '';
                    }

                    return option ===
                      null ||
                      option ===
                        undefined
                      ? ''
                      : String(
                          option
                        );
                  })
              : [];

          while (options.length < 4) {
            options.push('');
          }

          /**
           * =====================================================
           * OPTION IMAGE URLS
           * =====================================================
           */
          const optionImageUrls: string[] =
            Array.isArray(
              q.optionImageUrls
            )
              ? q.optionImageUrls
                  .slice(0, 4)
                  .map((url) =>
                    url === null ||
                    url === undefined
                      ? ''
                      : String(url)
                  )
              : [];

          while (
            optionImageUrls.length < 4
          ) {
            optionImageUrls.push('');
          }

          /**
           * =====================================================
           * CORRECT ANSWER
           * =====================================================
           *
           * Supports multiple possible names.
           *
           * IMPORTANT:
           * Your sample JSON doesn't contain any of these,
           * so it will remain empty.
           */
          const correctAnswer =
            q.correctAnswer !==
                undefined &&
            q.correctAnswer !==
              null
              ? String(
                  q.correctAnswer
                )
              : q.answer !== undefined &&
                  q.answer !== null
                ? String(q.answer)
                : q.correct_answer !==
                      undefined &&
                    q.correct_answer !==
                      null
                  ? String(
                      q.correct_answer
                    )
                  : '';

          /**
           * =====================================================
           * MARKS
           * =====================================================
           *
           * JSON marks if available.
           * Otherwise default = 1.
           */
          const parsedMarks =
            typeof q.marks ===
            'number'
              ? q.marks
              : Number(q.marks);

          const marks =
            Number.isFinite(
              parsedMarks
            ) &&
            parsedMarks > 0
              ? parsedMarks
              : defaultMarks;

          /**
           * =====================================================
           * EXPLANATION / SOLUTION
           * =====================================================
           */
          const explanation =
            q.explanation !==
                undefined &&
            q.explanation !==
              null
              ? String(
                  q.explanation
                )
              : '';

          /**
           * =====================================================
           * OTHER FIELDS
           * =====================================================
           */
          const explanationImageUrl =
            q.explanationImageUrl !==
                undefined &&
            q.explanationImageUrl !==
              null
              ? String(
                  q.explanationImageUrl
                )
              : '';

          const questionImageUrl =
            q.questionImageUrl !==
                undefined &&
            q.questionImageUrl !==
              null
              ? String(
                  q.questionImageUrl
                )
              : '';

          /**
           * Final question object
           */
          return {
            type,

            questionText,

            options,

            optionImageUrls,

            correctAnswer,

            marks,

            explanation,

            explanationImageUrl,

            questionImageUrl,

            isGraceMark:
              Boolean(
                q.isGraceMark
              ),
          };
        }
      );

    /**
     * Append all imported questions.
     */
    append(importedQuestions);

    /**
     * JSON questions are real editable questions,
     * therefore switch to Traditional mode so
     * question text/options are visible in the form.
     */
    form.setValue(
      'examMode',
      'traditional'
    );

    toast({
      title: 'JSON Imported',
      description: `${importedQuestions.length} question${
        importedQuestions.length ===
        1
          ? ''
          : 's'
      } imported successfully.`,
      duration: 5000,
    });
  } catch (error) {
    console.error(
      'JSON import failed:',
      error
    );

    toast({
      variant: 'destructive',
      title: 'JSON Import Failed',
      description:
        error instanceof Error
          ? error.message
          : 'Could not import the selected JSON file.',
      duration: 8000,
    });
  } finally {
    e.target.value = '';
  }
};

  const form =
    useForm<ExamFormData>({
      resolver:
        zodResolver(
          examSchema
        ) as any,

      defaultValues: {
        title: '',
        course: '',
        batches: [],
        examVisibility:
          'online_and_offline',

        durationMinutes: 60,

        startTime: '',
        endTime: '',

        status: 'draft',

        negativeMarking:
          true,

        negativeMarkPerQuestion:
          0.25,

        isPracticeMode: false,

        shuffleQuestions:
          false,

        shuffleOptions: false,

        questionsToShow: 0,

        maxAttempts: 1,

        subject: '',
        paper: '',
        chapters: [],

        examMode:
          'traditional',

        pdfUrl: '',

        globalBonusMarks: 0,

        questions: [],
      },
    });

  const {
    fields,
    append,
    remove,
  } = useFieldArray({
    control: form.control,
    name: 'questions',
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        title: initialData.title,

        course:
          initialData.course?._id ||
          '',

        batches:
          initialData.batches?.map(
            (b) => b._id
          ) ||
          (initialData.batch
            ? [
                initialData.batch
                  ._id,
              ]
            : []),

        examVisibility:
          initialData.examVisibility ||
          'online_and_offline',

        durationMinutes:
          initialData.durationMinutes,

        startTime:
          toLocalDatetimeString(
            initialData.startTime
          ),

        endTime:
          toLocalDatetimeString(
            initialData.endTime
          ),

        status:
          initialData.status,

        negativeMarking:
          initialData.negativeMarking ||
          false,

        negativeMarkPerQuestion:
          initialData.negativeMarkPerQuestion ||
          0,

        isPracticeMode:
          initialData.isPracticeMode ||
          false,

        shuffleQuestions:
          initialData.shuffleQuestions ??
          false,

        shuffleOptions:
          initialData.shuffleOptions ??
          false,

        questionsToShow:
          initialData.questionsToShow ??
          0,

        maxAttempts:
          initialData.maxAttempts ??
          1,

        subject:
          initialData.subject ||
          '',

        paper:
          initialData.paper ||
          '',

        chapters:
          initialData.chapters ||
          [],

        examMode:
          initialData.examMode ||
          'traditional',

        pdfUrl:
          initialData.pdfUrl ||
          '',

        globalBonusMarks:
          initialData.globalBonusMarks ||
          0,

        questions:
          initialData.questions?.map(
            (q) => ({
              ...q,

              explanation:
                q.explanation ||
                '',

              explanationImageUrl:
                q.explanationImageUrl ||
                '',

              isGraceMark:
                q.isGraceMark ||
                false,

              optionImageUrls:
                q.optionImageUrls &&
                q
                  .optionImageUrls
                  .length >
                  0
                  ? q.optionImageUrls
                  : [
                      '',
                      '',
                      '',
                      '',
                    ],
            })
          ),
      });
    } else if (open) {
      form.reset({
        title: '',
        course: '',
        batches: [],

        examVisibility:
          'online_and_offline',

        durationMinutes: 60,

        startTime: '',
        endTime: '',

        status: 'draft',

        negativeMarking:
          true,

        negativeMarkPerQuestion:
          0.25,

        isPracticeMode: false,

        shuffleQuestions:
          false,

        shuffleOptions: false,

        questionsToShow: 0,

        maxAttempts: 1,

        subject: '',
        paper: '',
        chapters: [],

        examMode:
          'traditional',

        pdfUrl: '',

        globalBonusMarks: 0,

        questions: [],
      });
    }
  }, [
    initialData,
    form,
    open,
  ]);

  return (
    <Dialog
      open={open}
      onOpenChange={
        onOpenChange
      }
    >
      <DialogContent
        onInteractOutside={(
          e
        ) =>
          e.preventDefault()
        }
        className="sm:max-w-[900px] lg:max-w-[1100px] border-border/50 bg-card shadow-2xl p-0 overflow-hidden gap-0 rounded-[2rem]"
      >
        <DialogHeader className="p-8 pb-4">
          <div className="flex items-center gap-3 text-brand-500 mb-2">
            <FileQuestion className="h-5 w-5" />

            <span className="text-[10px] font-black uppercase tracking-[0.4em]">
              Exam Details
            </span>
          </div>

          <DialogTitle className="text-4xl font-black uppercase italic tracking-tighter">
            {initialData
              ? 'Update'
              : 'Create'}{' '}
            <span className="text-brand-500">
              Exam
            </span>
          </DialogTitle>

          <DialogDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
            Fill in the details for
            the exam.
          </DialogDescription>
        </DialogHeader>

        <div className="px-8 pb-8 max-h-[75vh] overflow-y-auto no-scrollbar">
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(
                (data) => {
                  /**
                   * Validate each question
                   * for missing fields.
                   */
                  const issues: string[] =
                    [];

                  data.questions.forEach(
                    (q, i) => {
                      const qNum =
                        i + 1;

                      if (
                        [
                          'mcq',
                          'true_false',
                        ].includes(
                          q.type
                        ) &&
                        !q.correctAnswer
                      ) {
                        issues.push(
                          `Q${qNum}: Missing correct answer`
                        );
                      }

                      if (
                        data.examMode !==
                          'pdf_omr' &&
                        !q.questionText?.trim() &&
                        !q.questionImageUrl?.trim()
                      ) {
                        issues.push(
                          `Q${qNum}: Missing question text or image`
                        );
                      }
                    }
                  );

                  if (
                    issues.length > 0
                  ) {
                    toast({
                      variant:
                        'destructive',

                      title: `⚠️ ${issues.length} Question${
                        issues.length >
                        1
                          ? 's'
                          : ''
                      } Need Attention`,

                      description:
                        issues
                          .slice(
                            0,
                            5
                          )
                          .join(
                            ' • '
                          ) +
                        (issues.length >
                        5
                          ? ` ...and ${
                              issues.length -
                              5
                            } more`
                          : ''),

                      duration: 8000,
                    });

                    return;
                  }

                  /**
                   * PDF OMR mode always
                   * uses A/B/C/D options.
                   */
                  if (
                    data.examMode ===
                    'pdf_omr'
                  ) {
                    data.questions =
                      data.questions.map(
                        (q) => ({
                          ...q,

                          options: [
                            'A',
                            'B',
                            'C',
                            'D',
                          ],

                          questionText:
                            q.questionText ||
                            'See attached PDF document.',
                        })
                      );
                  }

                  const totalMarks =
                    data.questions.reduce(
                      (acc, q) =>
                        acc +
                        q.marks,
                      0
                    );

                  /**
                   * Convert local datetime
                   * values to UTC ISO strings
                   * before sending to backend.
                   */
                  const payload = {
                    ...data,

                    totalMarks,

                    startTime:
                      data.startTime
                        ? new Date(
                            data.startTime
                          ).toISOString()
                        : data.startTime,

                    endTime:
                      data.endTime
                        ? new Date(
                            data.endTime
                          ).toISOString()
                        : data.endTime,
                  };

                  onSubmit(
                    payload as any
                  );
                }
              )}
              className="space-y-8 pt-4"
            >
              {/* Metadata Cluster */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 rounded-3xl border border-border/50 bg-muted/50">
                <div className="space-y-4">
                  <FormField
                    control={
                      form.control
                    }
                    name="title"
                    render={({
                      field,
                    }) => (
                      <FormItem>
                        <FormLabel className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">
                          Exam Title
                        </FormLabel>

                        <FormControl>
                          <Input
                            placeholder="E.g., Quantum Physics Midterm..."
                            {...field}
                            className="bg-background/40"
                          />
                        </FormControl>

                        <FormMessage className="text-[9px] uppercase font-bold text-red-500" />
                      </FormItem>
                    )}
                  />

                  <CourseBatchSelector
                    control={
                      form.control
                    }
                    setValue={
                      form.setValue
                    }
                    batchFieldName="batches"
                    isMultiBatch={
                      true
                    }
                  />
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={
                        form.control
                      }
                      name="startTime"
                      render={({
                        field,
                      }) => (
                        <FormItem>
                          <FormLabel className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">
                            Start Time
                          </FormLabel>

                          <FormControl>
                            <Input
                              type="datetime-local"
                              {...field}
                              className="bg-background/40"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={
                        form.control
                      }
                      name="endTime"
                      render={({
                        field,
                      }) => (
                        <FormItem>
                          <FormLabel className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">
                            End Time
                          </FormLabel>

                          <FormControl>
                            <Input
                              type="datetime-local"
                              {...field}
                              className="bg-background/40"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={
                        form.control
                      }
                      name="durationMinutes"
                      render={({
                        field,
                      }) => (
                        <FormItem>
                          <FormLabel className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">
                            Duration (Min)
                          </FormLabel>

                          <FormControl>
                            <Input
                              type="number"
                              {...field}
                              onChange={(
                                e
                              ) =>
                                field.onChange(
                                  Number(
                                    e
                                      .target
                                      .value
                                  )
                                )
                              }
                              className="bg-background/40"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={
                        form.control
                      }
                      name="status"
                      render={({
                        field,
                      }) => (
                        <FormItem>
                          <FormLabel className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">
                            Status
                          </FormLabel>

                          <Select
                            onValueChange={
                              field.onChange
                            }
                            defaultValue={
                              field.value
                            }
                            value={
                              field.value
                            }
                          >
                            <SelectTrigger className="bg-background/40">
                              <SelectValue placeholder="Select..." />
                            </SelectTrigger>

                            <SelectContent className="bg-background border-border">
                              <SelectItem value="draft">
                                DRAFT
                              </SelectItem>

                              <SelectItem value="scheduled">
                                SCHEDULED
                              </SelectItem>

                              <SelectItem value="ongoing">
                                ONGOING
                              </SelectItem>

                              <SelectItem value="completed">
                                COMPLETED
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-border/50">
                  <FormField
                    control={
                      form.control
                    }
                    name="examVisibility"
                    render={({
                      field,
                    }) => (
                      <FormItem>
                        <FormLabel className="text-[10px] uppercase font-black tracking-widest text-brand-500/80">
                          Visibility
                        </FormLabel>

                        <Select
                          onValueChange={
                            field.onChange
                          }
                          defaultValue={
                            field.value
                          }
                          value={
                            field.value
                          }
                        >
                          <FormControl>
                            <SelectTrigger className="bg-background/40 border-brand-500/20">
                              <SelectValue placeholder="Select visibility..." />
                            </SelectTrigger>
                          </FormControl>

                          <SelectContent className="bg-background border-border">
                            <SelectItem value="online_and_offline">
                              Fully Published
                              (Online & Offline)
                            </SelectItem>

                            <SelectItem value="offline_only">
                              Offline Only
                              (Hidden from
                              Students)
                            </SelectItem>
                          </SelectContent>
                        </Select>

                        <FormMessage className="text-[9px] uppercase font-bold text-red-500" />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Configuration Sections */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-2xl bg-background/20 border border-border/50">
                <FormField
                  control={
                    form.control
                  }
                  name="examMode"
                  render={({
                    field,
                  }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] uppercase font-black tracking-widest text-brand-500/80">
                        Exam Mode
                      </FormLabel>

                      <Select
                        onValueChange={
                          field.onChange
                        }
                        value={
                          field.value
                        }
                      >
                        <SelectTrigger className="bg-background/40 h-10 border-brand-500/20">
                          <SelectValue />
                        </SelectTrigger>

                        <SelectContent className="bg-background border-border">
                          <SelectItem
                            value="traditional"
                            className="text-[10px] font-black uppercase"
                          >
                            Traditional
                            (Text/UI)
                          </SelectItem>

                          <SelectItem
                            value="pdf_omr"
                            className="text-[10px] font-black uppercase text-brand-500"
                          >
                            PDF + Digital
                            OMR
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <FormField
                  control={
                    form.control
                  }
                  name="isPracticeMode"
                  render={({
                    field,
                  }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">
                        Evaluation Type
                      </FormLabel>

                      <Select
                        onValueChange={(
                          v
                        ) =>
                          field.onChange(
                            v === 'true'
                          )
                        }
                        value={
                          field.value
                            ? 'true'
                            : 'false'
                        }
                      >
                        <SelectTrigger className="bg-background/40 h-10">
                          <SelectValue />
                        </SelectTrigger>

                        <SelectContent className="bg-background border-border">
                          <SelectItem
                            value="false"
                            className="text-[10px] font-black uppercase text-red-500"
                          >
                            Competitive
                            (Ranked)
                          </SelectItem>

                          <SelectItem
                            value="true"
                            className="text-[10px] font-black uppercase text-brand-500"
                          >
                            Practice
                            (No Ranking)
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <FormField
                  control={
                    form.control
                  }
                  name="negativeMarking"
                  render={({
                    field,
                  }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">
                        Negative Marking
                      </FormLabel>

                      <Select
                        onValueChange={(
                          v
                        ) =>
                          field.onChange(
                            v === 'true'
                          )
                        }
                        value={
                          field.value
                            ? 'true'
                            : 'false'
                        }
                      >
                        <SelectTrigger className="bg-background/40 h-10">
                          <SelectValue />
                        </SelectTrigger>

                        <SelectContent className="bg-background border-border">
                          <SelectItem
                            value="false"
                            className="text-[10px] font-black uppercase"
                          >
                            Disabled
                          </SelectItem>

                          <SelectItem
                            value="true"
                            className="text-[10px] font-black uppercase text-red-500"
                          >
                            Enabled
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <FormField
                  control={
                    form.control
                  }
                  name="globalBonusMarks"
                  render={({
                    field,
                  }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] uppercase font-black tracking-widest text-emerald-500/80">
                        Global Bonus / Fixed Written Marks
                      </FormLabel>

                      <FormControl>
                        <Input
                          type="number"
                          step="0.5"
                          {...field}
                          onChange={(
                            e
                          ) =>
                            field.onChange(
                              Number(
                                e
                                  .target
                                  .value
                              )
                            )
                          }
                          className="bg-background/40 h-10 border-emerald-500/20"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                {form.watch(
                  'negativeMarking'
                ) && (
                  <FormField
                    control={
                      form.control
                    }
                    name="negativeMarkPerQuestion"
                    render={({
                      field,
                    }) => (
                      <FormItem>
                        <FormLabel className="text-[10px] uppercase font-black tracking-widest text-red-500/60">
                          Negative Mark
                        </FormLabel>

                        <FormControl>
                          <Input
                            type="number"
                            step="0.25"
                            {...field}
                            onChange={(
                              e
                            ) =>
                              field.onChange(
                                Number(
                                  e
                                    .target
                                    .value
                                )
                              )
                            }
                            className="bg-background/40 h-10"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 mt-4 p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10">
                <FormField
                  control={
                    form.control
                  }
                  name="shuffleQuestions"
                  render={({
                    field,
                  }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] uppercase font-black tracking-widest text-amber-500/80">
                        Shuffle Questions
                      </FormLabel>

                      <Select
                        onValueChange={(
                          v
                        ) =>
                          field.onChange(
                            v === 'true'
                          )
                        }
                        value={
                          field.value
                            ? 'true'
                            : 'false'
                        }
                      >
                        <SelectTrigger className="bg-background/40 h-10 border-amber-500/20">
                          <SelectValue />
                        </SelectTrigger>

                        <SelectContent className="bg-background border-border">
                          <SelectItem
                            value="true"
                            className="text-[10px] font-black uppercase text-amber-500"
                          >
                            Enabled
                            (Randomized)
                          </SelectItem>

                          <SelectItem
                            value="false"
                            className="text-[10px] font-black uppercase"
                          >
                            Disabled
                            (Sequential)
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <FormField
                  control={
                    form.control
                  }
                  name="shuffleOptions"
                  render={({
                    field,
                  }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] uppercase font-black tracking-widest text-amber-500/80">
                        Shuffle MCQ Options
                      </FormLabel>

                      <Select
                        onValueChange={(
                          v
                        ) =>
                          field.onChange(
                            v === 'true'
                          )
                        }
                        value={
                          field.value
                            ? 'true'
                            : 'false'
                        }
                      >
                        <SelectTrigger className="bg-background/40 h-10 border-amber-500/20">
                          <SelectValue />
                        </SelectTrigger>

                        <SelectContent className="bg-background border-border">
                          <SelectItem
                            value="true"
                            className="text-[10px] font-black uppercase text-amber-500"
                          >
                            Enabled
                            (Anti-Cheat)
                          </SelectItem>

                          <SelectItem
                            value="false"
                            className="text-[10px] font-black uppercase"
                          >
                            Disabled
                            (Fixed Order)
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4 mt-4 p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10">
                <FormField
                  control={
                    form.control
                  }
                  name="questionsToShow"
                  render={({
                    field,
                  }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] uppercase font-black tracking-widest text-amber-500/80">
                        Questions to Show
                      </FormLabel>

                      <FormControl>
                        <div className="flex items-center gap-3">
                          <Input
                            type="number"
                            {...field}
                            onChange={(
                              e
                            ) =>
                              field.onChange(
                                Number(
                                  e
                                    .target
                                    .value
                                )
                              )
                            }
                            className="bg-background/40 h-10 border-amber-500/20 w-20"
                          />

                          <span className="text-[8px] font-bold text-muted-foreground/50 uppercase tracking-widest italic">
                            {field.value ===
                            0
                              ? `All ${
                                  form.watch(
                                    'questions'
                                  )?.length ||
                                  0
                                } shown`
                              : `${
                                  field.value
                                } / ${
                                  form.watch(
                                    'questions'
                                  )?.length ||
                                  0
                                } random`}
                          </span>
                        </div>
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={
                    form.control
                  }
                  name="maxAttempts"
                  render={({
                    field,
                  }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] uppercase font-black tracking-widest text-amber-500/80">
                        Max Attempts Per Student
                      </FormLabel>

                      <FormControl>
                        <div className="flex items-center gap-3">
                          <Input
                            type="number"
                            min={1}
                            {...field}
                            onChange={(
                              e
                            ) =>
                              field.onChange(
                                Number(
                                  e
                                    .target
                                    .value
                                )
                              )
                            }
                            className="bg-background/40 h-10 border-amber-500/20 w-20"
                          />

                          <span className="text-[8px] font-bold text-muted-foreground/50 uppercase tracking-widest italic">
                            {field.value ===
                            1
                              ? 'Single attempt (strict)'
                              : `${field.value} attempts allowed`}
                          </span>
                        </div>
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4 p-4 rounded-2xl bg-blue-500/5 border border-blue-500/10">
                <FormField
                  control={
                    form.control
                  }
                  name="subject"
                  render={({
                    field,
                  }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] uppercase font-black tracking-widest text-blue-500/80">
                        Subject Category
                      </FormLabel>

                      <FormControl>
                        <Input
                          placeholder="E.g. Physics"
                          {...field}
                          className="bg-background/40 h-10 border-blue-500/20"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={
                    form.control
                  }
                  name="paper"
                  render={({
                    field,
                  }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] uppercase font-black tracking-widest text-blue-500/80">
                        Paper
                      </FormLabel>

                      <FormControl>
                        <Input
                          placeholder="E.g. 1st Paper"
                          {...field}
                          className="bg-background/40 h-10 border-blue-500/20"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={
                    form.control
                  }
                  name="chapters"
                  render={({
                    field,
                  }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] uppercase font-black tracking-widest text-blue-500/80">
                        Chapters (Comma Separated)
                      </FormLabel>

                      <FormControl>
                        <Input
                          placeholder="E.g. Vector, Dynamics"
                          value={
                            field.value?.join(
                              ', '
                            ) ||
                            ''
                          }
                          onChange={(
                            e
                          ) => {
                            const val =
                              e.target
                                .value;

                            field.onChange(
                              val
                                ? val
                                    .split(
                                      ','
                                    )
                                    .map(
                                      (
                                        s
                                      ) =>
                                        s.trim()
                                    )
                                : []
                            );
                          }}
                          className="bg-background/40 h-10 border-blue-500/20"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              {form.watch(
                'examMode'
              ) === 'pdf_omr' && (
                <div className="p-6 rounded-3xl bg-brand-500/[0.02] border border-brand-500/10 space-y-4">
                  <div className="flex items-center gap-3">
                    <BookOpen className="h-5 w-5 text-brand-500" />

                    <div>
                      <h4 className="text-sm font-black uppercase tracking-widest text-brand-500">
                        Question Paper
                        PDF
                      </h4>

                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                        Attach the
                        high-resolution
                        PDF paper for
                        the OMR
                        interface.
                      </p>
                    </div>
                  </div>

                  <FormField
                    control={
                      form.control
                    }
                    name="pdfUrl"
                    render={({
                      field,
                    }) => (
                      <FormItem>
                        <FormControl>
                          <PdfUpload
                            value={
                              field.value ||
                              ''
                            }
                            onChange={
                              field.onChange
                            }
                          />
                        </FormControl>

                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {/* Question Matrix */}
              <div className="space-y-6">
                <div className="flex justify-between items-end border-b border-border/50 pb-4">
                  <div>
                    <h3 className="text-xl font-black uppercase italic tracking-tight">
                      Questions
                    </h3>

                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">
                      Add questions
                      for the exam.
                    </p>
                  </div>

                  <div className="flex gap-2">
                    {/* JSON IMPORT */}
                    <input
                      type="file"
                      id="json-upload"
                      className="hidden"
                      accept=".json,application/json"
                      onChange={
                        handleJsonImport
                      }
                    />

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        document
                          .getElementById(
                            'json-upload'
                          )
                          ?.click()
                      }
                      className="h-10 px-5 rounded-xl border-blue-500/20 bg-blue-500/5 hover:bg-blue-500/10 text-blue-500 gap-2 text-[10px] font-black uppercase tracking-widest"
                    >
                      <BookOpen className="h-4 w-4" />
                      Import JSON
                    </Button>

                    <div className="flex items-center gap-2">
                      {/* BIJOY */}
                      <Button
                        type="button"
                        variant="outline"
                        onClick={
                          handleConvertBijoyToUnicode
                        }
                        className="h-10 px-4 rounded-xl border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/10 text-amber-500 gap-2 text-[10px] font-black uppercase tracking-widest"
                      >
                        <Languages className="h-4 w-4" />

                        Bijoy to
                        Unicode
                      </Button>

                      {/* ADD QUESTION */}
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          const currentQuestions =
                            form.getValues(
                              'questions'
                            ) || [];

                          const lastMarks =
                            currentQuestions.length >
                            0
                              ? currentQuestions[
                                  currentQuestions.length -
                                    1
                                ].marks
                              : 5;

                          append({
                            type: 'mcq',

                            questionText:
                              '',

                            options: [
                              '',
                              '',
                              '',
                              '',
                            ],

                            optionImageUrls:
                              [
                                '',
                                '',
                                '',
                                '',
                              ],

                            correctAnswer:
                              '',

                            marks:
                              lastMarks,

                            explanation:
                              '',

                            explanationImageUrl:
                              '',
                          });
                        }}
                        className="h-10 px-6 rounded-xl border-brand-500/20 bg-brand-500/5 hover:bg-brand-500/10 text-brand-500 gap-2 text-[10px] font-black uppercase tracking-widest"
                      >
                        <Plus className="h-4 w-4" />

                        Add Question
                      </Button>

                      {/* BULK ADD */}
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          const currentQuestions =
                            form.getValues(
                              'questions'
                            ) || [];

                          const lastMarks =
                            currentQuestions.length >
                            0
                              ? currentQuestions[
                                  currentQuestions.length -
                                    1
                                ].marks
                              : 5;

                          const newQuestions =
                            Array.from(
                              {
                                length: 10,
                              }
                            ).map(
                              () => ({
                                type: 'mcq' as const,

                                questionText:
                                  '',

                                options: [
                                  '',
                                  '',
                                  '',
                                  '',
                                ],

                                optionImageUrls:
                                  [
                                    '',
                                    '',
                                    '',
                                    '',
                                  ],

                                correctAnswer:
                                  '',

                                marks:
                                  lastMarks,

                                explanation:
                                  '',

                                explanationImageUrl:
                                  '',
                              })
                            );

                          append(
                            newQuestions
                          );
                        }}
                        className="h-10 px-6 rounded-xl border-blue-500/20 bg-blue-500/5 hover:bg-blue-500/10 text-blue-500 gap-2 text-[10px] font-black uppercase tracking-widest"
                      >
                        <Plus className="h-4 w-4" />

                        Bulk Add
                        (+10)
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  {fields.map(
                    (
                      field,
                      index
                    ) => (
                      <div
                        key={
                          field.id
                        }
                        className="p-6 rounded-3xl border border-border/50 bg-muted/30 relative group animate-in slide-in-from-right-4 duration-500"
                      >
                        <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              remove(
                                index
                              )
                            }
                            className="h-8 w-8 text-red-500 hover:bg-red-500/10 hover:text-red-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>

                        <div
                          className={
                            form.watch(
                              'examMode'
                            ) ===
                            'pdf_omr'
                              ? 'grid grid-cols-1 gap-4'
                              : 'grid grid-cols-1 md:grid-cols-4 gap-6'
                          }
                        >
                          <div
                            className={
                              form.watch(
                                'examMode'
                              ) ===
                              'pdf_omr'
                                ? 'space-y-4'
                                : 'md:col-span-3 space-y-4'
                            }
                          >
                            <div className="flex items-center gap-4">
                              <div className="h-8 w-8 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-500 text-[10px] font-black">
                                {(
                                  index +
                                  1
                                )
                                  .toString()
                                  .padStart(
                                    2,
                                    '0'
                                  )}
                              </div>

                              <FormField
                                control={
                                  form.control
                                }
                                name={`questions.${index}.type`}
                                render={({
                                  field,
                                }) => (
                                  <Select
                                    onValueChange={
                                      field.onChange
                                    }
                                    defaultValue={
                                      field.value
                                    }
                                    value={
                                      field.value
                                    }
                                  >
                                    <SelectTrigger className="h-8 w-32 text-[9px] font-black uppercase tracking-widest bg-background border-border/50">
                                      <SelectValue />
                                    </SelectTrigger>

                                    <SelectContent className="bg-background border-border">
                                      <SelectItem
                                        value="mcq"
                                        className="text-[9px] font-black uppercase"
                                      >
                                        MCQ
                                      </SelectItem>

                                      <SelectItem
                                        value="short_answer"
                                        className="text-[9px] font-black uppercase"
                                      >
                                        Short
                                        Answer
                                      </SelectItem>

                                      <SelectItem
                                        value="essay"
                                        className="text-[9px] font-black uppercase"
                                      >
                                        Essay
                                      </SelectItem>

                                      <SelectItem
                                        value="true_false"
                                        className="text-[9px] font-black uppercase"
                                      >
                                        True/False
                                      </SelectItem>
                                    </SelectContent>
                                  </Select>
                                )}
                              />

                              <FormField
                                control={
                                  form.control
                                }
                                name={`questions.${index}.marks`}
                                render={({
                                  field,
                                }) => (
                                  <div className="flex items-center gap-2">
                                    <span className="text-[9px] font-black uppercase tracking-tighter text-muted-foreground/40">
                                      Marks:
                                    </span>

                                    <Input
                                      type="number"
                                      {...field}
                                      onChange={(
                                        e
                                      ) =>
                                        field.onChange(
                                          Number(
                                            e
                                              .target
                                              .value
                                          )
                                        )
                                      }
                                      className="h-8 w-16 bg-background border-border/50 text-[10px] text-center"
                                    />
                                  </div>
                                )}
                              />

                              <FormField
                                control={
                                  form.control
                                }
                                name={`questions.${index}.isGraceMark`}
                                render={({
                                  field,
                                }) => (
                                  <div className="flex items-center gap-2">
                                    <span className="text-[9px] font-black uppercase tracking-tighter text-emerald-500/60">
                                      Grace:
                                    </span>

                                    <Select
                                      onValueChange={(
                                        v
                                      ) =>
                                        field.onChange(
                                          v ===
                                            'true'
                                        )
                                      }
                                      value={
                                        field.value
                                          ? 'true'
                                          : 'false'
                                      }
                                    >
                                      <SelectTrigger className="bg-background/60 border-border h-8 w-16 text-[9px] font-black px-2">
                                        <SelectValue placeholder="No" />
                                      </SelectTrigger>

                                      <SelectContent className="bg-background border-border min-w-[3rem]">
                                        <SelectItem
                                          value="false"
                                          className="text-xs"
                                        >
                                          No
                                        </SelectItem>

                                        <SelectItem
                                          value="true"
                                          className="text-xs text-emerald-500"
                                        >
                                          Yes
                                        </SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                )}
                              />

                              {/* PDF OMR Correct Key */}
                              {form.watch(
                                'examMode'
                              ) ===
                                'pdf_omr' &&
                                [
                                  'mcq',
                                  'true_false',
                                ].includes(
                                  form.watch(
                                    `questions.${index}.type`
                                  )
                                ) && (
                                  <FormField
                                    control={
                                      form.control
                                    }
                                    name={`questions.${index}.correctAnswer`}
                                    render={({
                                      field,
                                    }) => (
                                      <div className="flex items-center gap-2 ml-auto">
                                        <span className="text-[9px] font-black uppercase tracking-tighter text-brand-500/60">
                                          Key:
                                        </span>

                                        <Select
                                          onValueChange={
                                            field.onChange
                                          }
                                          defaultValue={
                                            field.value
                                          }
                                          value={
                                            field.value
                                          }
                                        >
                                          <SelectTrigger className="bg-background/60 border-border h-8 w-20 text-[9px] font-black">
                                            <SelectValue placeholder="..." />
                                          </SelectTrigger>

                                          <SelectContent className="bg-background border-border">
                                            <SelectItem
                                              value="A"
                                              className="text-xs"
                                            >
                                              A
                                            </SelectItem>

                                            <SelectItem
                                              value="B"
                                              className="text-xs"
                                            >
                                              B
                                            </SelectItem>

                                            <SelectItem
                                              value="C"
                                              className="text-xs"
                                            >
                                              C
                                            </SelectItem>

                                            <SelectItem
                                              value="D"
                                              className="text-xs"
                                            >
                                              D
                                            </SelectItem>
                                          </SelectContent>
                                        </Select>
                                      </div>
                                    )}
                                  />
                                )}
                            </div>

                            {form.watch(
                              'examMode'
                            ) !==
                              'pdf_omr' && (
                              <>
                                <FormField
                                  control={
                                    form.control
                                  }
                                  name={`questions.${index}.questionText`}
                                  render={({
                                    field,
                                  }) => (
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
                                          <span className="text-[8px] font-black uppercase tracking-widest text-brand-500/40 block mb-1">
                                            Preview
                                          </span>

                                          <MathRenderer
                                            content={
                                              field.value
                                            }
                                          />
                                        </div>
                                      )}
                                    </FormItem>
                                  )}
                                />

                                <FormField
                                  control={
                                    form.control
                                  }
                                  name={`questions.${index}.questionImageUrl`}
                                  render={({
                                    field,
                                  }) => (
                                    <FormItem className="mt-2">
                                      <FormLabel className="text-[10px] uppercase font-black tracking-widest text-brand-500/60">
                                        Question Image (Optional)
                                      </FormLabel>

                                      <FormControl>
                                        <div className="h-20 w-40 max-w-full">
                                          <ImageUpload
                                            value={
                                              field.value ||
                                              ''
                                            }
                                            onChange={
                                              field.onChange
                                            }
                                            className="h-full"
                                          />
                                        </div>
                                      </FormControl>
                                    </FormItem>
                                  )}
                                />

                                {form.watch(
                                  `questions.${index}.type`
                                ) ===
                                  'mcq' && (
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                                    {[
                                      0,
                                      1,
                                      2,
                                      3,
                                    ].map(
                                      (
                                        optIndex
                                      ) => (
                                        <FormField
                                          key={
                                            optIndex
                                          }
                                          control={
                                            form.control
                                          }
                                          name={`questions.${index}.options.${optIndex}`}
                                          render={({
                                            field,
                                          }) => (
                                            <div className="relative group/opt space-y-1">
                                              <div className="relative">
                                                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-muted-foreground/30 z-10">
                                                  {String.fromCharCode(
                                                    65 +
                                                      optIndex
                                                  )}
                                                </div>

                                                <div className="flex gap-2">
                                                  <Input
                                                    {...field}
                                                    placeholder={`Option ${
                                                      optIndex +
                                                      1
                                                    }... (supports LaTeX: $\\times$)`}
                                                    className="pl-8 bg-background/40 h-10 text-sm border-border/50 flex-1"
                                                  />

                                                  <FormField
                                                    control={
                                                      form.control
                                                    }
                                                    name={`questions.${index}.optionImageUrls.${optIndex}`}
                                                    render={({
                                                      field:
                                                        imgField,
                                                    }) => (
                                                      <div className="h-10 w-16 shrink-0">
                                                        <ImageUpload
                                                          value={
                                                            imgField.value ||
                                                            ''
                                                          }
                                                          onChange={
                                                            imgField.onChange
                                                          }
                                                          className="h-full rounded-md border-border/50 p-1"
                                                        />
                                                      </div>
                                                    )}
                                                  />
                                                </div>
                                              </div>

                                              {field.value && (
                                                <div className="px-2 py-1 rounded-lg bg-brand-500/5 border border-brand-500/10 text-xs">
                                                  <MathRenderer
                                                    content={
                                                      field.value
                                                    }
                                                  />
                                                </div>
                                              )}
                                            </div>
                                          )}
                                        />
                                      )
                                    )}
                                  </div>
                                )}
                              </>
                            )}
                          </div>

                          {/* Right Side Panel - Traditional */}
                          {form.watch(
                            'examMode'
                          ) !==
                            'pdf_omr' && (
                            <div className="space-y-4">
                              {[
                                'mcq',
                                'true_false',
                              ].includes(
                                form.watch(
                                  `questions.${index}.type`
                                )
                              ) ? (
                                <FormField
                                  control={
                                    form.control
                                  }
                                  name={`questions.${index}.correctAnswer`}
                                  render={({
                                    field,
                                  }) => (
                                    <FormItem>
                                      <FormLabel className="text-[10px] uppercase font-black tracking-widest text-brand-500/60">
                                        Correct Key
                                      </FormLabel>

                                      <Select
                                        onValueChange={
                                          field.onChange
                                        }
                                        defaultValue={
                                          field.value
                                        }
                                        value={
                                          field.value
                                        }
                                      >
                                        <SelectTrigger className="bg-background/60 border-border h-10">
                                          <SelectValue placeholder="Solution..." />
                                        </SelectTrigger>

                                        <SelectContent className="bg-background border-border">
                                          <SelectItem
                                            value="A"
                                            className="text-xs"
                                          >
                                            OPTION
                                            A
                                          </SelectItem>

                                          <SelectItem
                                            value="B"
                                            className="text-xs"
                                          >
                                            OPTION
                                            B
                                          </SelectItem>

                                          <SelectItem
                                            value="C"
                                            className="text-xs"
                                          >
                                            OPTION
                                            C
                                          </SelectItem>

                                          <SelectItem
                                            value="D"
                                            className="text-xs"
                                          >
                                            OPTION
                                            D
                                          </SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </FormItem>
                                  )}
                                />
                              ) : (
                                <div className="h-full flex items-center justify-center p-6 border border-dashed border-border/50 rounded-2xl bg-muted/30">
                                  <div className="text-center">
                                    <HelpCircle className="h-8 w-8 text-muted-foreground/20 mx-auto mb-2" />

                                    <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40">
                                      Long Form
                                      Response
                                    </span>
                                  </div>
                                </div>
                              )}

                              <FormField
                                control={
                                  form.control
                                }
                                name={`questions.${index}.explanation`}
                                render={({
                                  field,
                                }) => (
                                  <FormItem className="mt-4">
                                    <FormLabel className="text-[10px] uppercase font-black tracking-widest text-blue-500/60">
                                      Official Logic / Explanation (Text)
                                    </FormLabel>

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
                                control={
                                  form.control
                                }
                                name={`questions.${index}.explanationImageUrl`}
                                render={({
                                  field,
                                }) => (
                                  <FormItem className="mt-4">
                                    <FormLabel className="text-[10px] uppercase font-black tracking-widest text-blue-500/60">
                                      Or Upload Handwritten Solution (Image)
                                    </FormLabel>

                                    <FormControl>
                                      <div className="h-20 w-40 max-w-full">
                                        <ImageUpload
                                          value={
                                            field.value ||
                                            ''
                                          }
                                          onChange={
                                            field.onChange
                                          }
                                          className="h-full"
                                        />
                                      </div>
                                    </FormControl>
                                  </FormItem>
                                )}
                              />
                            </div>
                          )}

                          {/* PDF OMR Explanation */}
                          {form.watch(
                            'examMode'
                          ) ===
                            'pdf_omr' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2 pt-3 border-t border-border/50">
                              <FormField
                                control={
                                  form.control
                                }
                                name={`questions.${index}.explanation`}
                                render={({
                                  field,
                                }) => (
                                  <FormItem>
                                    <FormLabel className="text-[9px] uppercase font-black tracking-widest text-blue-500/50">
                                      Explanation
                                      (Optional)
                                    </FormLabel>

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
                                control={
                                  form.control
                                }
                                name={`questions.${index}.explanationImageUrl`}
                                render={({
                                  field,
                                }) => (
                                  <FormItem>
                                    <FormLabel className="text-[9px] uppercase font-black tracking-widest text-blue-500/50">
                                      Solution
                                      Image
                                      (Optional)
                                    </FormLabel>

                                    <FormControl>
                                      <div className="h-16 w-32">
                                        <ImageUpload
                                          value={
                                            field.value ||
                                            ''
                                          }
                                          onChange={
                                            field.onChange
                                          }
                                          className="h-full"
                                        />
                                      </div>
                                    </FormControl>
                                  </FormItem>
                                )}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  )}

                  {/* Footer Add Actions */}
                  {fields.length >
                    5 && (
                    <div className="flex items-center justify-center gap-4 mt-8 pb-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          const currentQuestions =
                            form.getValues(
                              'questions'
                            ) || [];

                          const lastMarks =
                            currentQuestions.length >
                            0
                              ? currentQuestions[
                                  currentQuestions.length -
                                    1
                                ].marks
                              : 5;

                          append({
                            type: 'mcq',

                            questionText:
                              '',

                            options: [
                              '',
                              '',
                              '',
                              '',
                            ],

                            optionImageUrls:
                              [
                                '',
                                '',
                                '',
                                '',
                              ],

                            correctAnswer:
                              '',

                            marks:
                              lastMarks,

                            explanation:
                              '',

                            explanationImageUrl:
                              '',
                          });
                        }}
                        className="h-10 px-6 rounded-xl border-brand-500/20 bg-brand-500/5 hover:bg-brand-500/10 text-brand-500 gap-2 text-[10px] font-black uppercase tracking-widest"
                      >
                        <Plus className="h-4 w-4" />
                        Add Question
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          const currentQuestions =
                            form.getValues(
                              'questions'
                            ) || [];

                          const lastMarks =
                            currentQuestions.length >
                            0
                              ? currentQuestions[
                                  currentQuestions.length -
                                    1
                                ].marks
                              : 5;

                          const newQuestions =
                            Array.from(
                              {
                                length: 10,
                              }
                            ).map(
                              () => ({
                                type: 'mcq' as const,

                                questionText:
                                  '',

                                options: [
                                  '',
                                  '',
                                  '',
                                  '',
                                ],

                                optionImageUrls:
                                  [
                                    '',
                                    '',
                                    '',
                                    '',
                                  ],

                                correctAnswer:
                                  '',

                                marks:
                                  lastMarks,

                                explanation:
                                  '',

                                explanationImageUrl:
                                  '',
                              })
                            );

                          append(
                            newQuestions
                          );
                        }}
                        className="h-10 px-6 rounded-xl border-blue-500/20 bg-blue-500/5 hover:bg-blue-500/10 text-blue-500 gap-2 text-[10px] font-black uppercase tracking-widest"
                      >
                        <Plus className="h-4 w-4" />
                        Bulk Add
                        (+10)
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end pt-8 gap-4">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() =>
                    onOpenChange(
                      false
                    )
                  }
                  className="h-12 px-8 rounded-xl text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:bg-muted/50"
                >
                  Discard
                </Button>

                <Button
                  type="submit"
                  disabled={
                    isLoading
                  }
                  className="h-12 px-10 rounded-xl bg-brand-500 hover:bg-brand-600 text-black text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-brand-500/20"
                >
                  {isLoading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : initialData ? (
                    'Update Exam'
                  ) : (
                    'Save Exam'
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}