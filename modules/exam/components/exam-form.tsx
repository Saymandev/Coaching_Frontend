'use client';

import { useEffect, useRef, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { preserveUneditedExamQuestions } from '@/lib/exam-update-payload';
import { GeneratorSeed } from '@/lib/academic-intelligence-recommendation';
import { CuratedQuestions } from './curated-questions';
import { BatchSmartGenerator, uniqueGeneratedQuestions } from './batch-smart-generator';
import { PreviousQuestionPicker, QuestionDetails } from './previous-question-picker';
import { FolderQuestionPicker } from './folder-question-picker';
import { AcademicSyllabusPicker, chapterLabel, useAcademicCatalog } from './academic-syllabus-picker';
import { useQueryClient } from '@tanstack/react-query';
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
  Upload,
  AlertTriangle,
  Pencil,
  ChevronLeft,
  ChevronRight,
  ChevronDown
} from 'lucide-react';
import { PdfUpload } from '@/components/pdf-upload';
import { ImageUpload } from '@/components/image-upload';
import bnAnsiToUnicode from 'bn-ansi-to-unicode';

interface ImportedQuestion {
  type?: string;
  questionText?: unknown;
  normalized_text?: unknown;
  text?: unknown;
  raw_text?: unknown;
  options?: unknown;
  optionImageUrls?: unknown;
  correctAnswer?: unknown;
  correct_answer?: unknown;
  answer?: unknown;
  marks?: unknown;
  explanation?: unknown;
  explanationImageUrl?: unknown;
  questionImageUrl?: unknown;
  isGraceMark?: unknown;
  solution_text?: unknown;
  solution_raw_text?: unknown;
  solution?: { text?: unknown; raw_text?: unknown };
  sourcePage?: unknown;
  needsReview?: unknown;
  extractionNotes?: unknown;
}

interface ExamFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: ExamFormData) => void;
  initialData?: Exam | null;
  generatorSeed?: GeneratorSeed;
  isLoading?: boolean;
  enableAcademicBuilder?: boolean;
}

export function ExamForm({ open, onOpenChange, onSubmit, initialData, isLoading, generatorSeed, enableAcademicBuilder=false }: ExamFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const { batches, isLoading: isBatchesLoading } = useBatches();
  const { courses, isLoading: isCoursesLoading } = useCourses();
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [importReviewWarnings, setImportReviewWarnings] = useState<string[]>([]);
  const [showCurated,setShowCurated]=useState(false);
  const [showPreviousQuestions, setShowPreviousQuestions] = useState(false);
  const [showFolderPicker,setShowFolderPicker]=useState(false);
  const [fullScreenBuilder,setFullScreenBuilder]=useState(false);
  const [bulkChapter,setBulkChapter]=useState('');
  const [selectedDraftIds,setSelectedDraftIds]=useState<Set<string>>(()=>new Set()); 
  const [byChapter, setByChapter] = useState(false);
  const [closedChapters, setClosedChapters] = useState<string[]>([]);
  const [bankChapter, setBankChapter] = useState('');
  const draftDrag=useRef<string|null>(null);
  const [showSmartGenerator, setShowSmartGenerator] = useState(!!generatorSeed);
  const [builderStep,setBuilderStep] = useState<0|1|2>(generatorSeed&&!initialData?1:0);
  const [expandedQuestions,setExpandedQuestions] = useState<string[]>([]);
  const [questionSearch,setQuestionSearch] = useState('');
  const [reviewOnly,setReviewOnly] = useState(false);
  const openNewQuestion = useRef(false);
  // Field-array IDs are allocated by React Hook Form after append. Expand only
  // the newly imported rows when those stable IDs become available.
  const importedRange = useRef<{start:number;end:number}|null>(null);
  const builderScroll = useRef<HTMLDivElement>(null);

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
      if (data && Array.isArray(data)) {
        // Detect the current marks being used in the form
        const currentQuestions = form.getValues('questions') || [];
        const lastMarks = currentQuestions.length > 0 ? currentQuestions[currentQuestions.length - 1].marks : 1;

        // Append all synthesized questions, applying the preferred marks
        const mappedQuestions = data.map(q => ({
          ...q,
          optionImageUrls: q.optionImageUrls || ['', '', '', ''],
          marks: lastMarks
        }));
        mappedQuestions.forEach(q => append(q));
      }
    } catch (error) {
      console.error('Synthesis failed:', error);
    } finally {
      setIsSynthesizing(false);
      if (e.target) e.target.value = '';
    }
  };

  /**
   * JSON Import handler
   * Supports both direct array and wrapped { "questions": [...] } formats.
   * Maps PDF parser output (normalized_text, option objects, solution fields) to exam form format.
   */
  const handleJsonImport = async (e: React.ChangeEvent<HTMLInputElement>, targetChapter?: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      let rawQuestions: unknown[] = [];

      if (Array.isArray(parsed)) {
        rawQuestions = parsed;
      } else if (
        parsed &&
        typeof parsed === 'object' &&
        Array.isArray((parsed as { questions?: unknown[] }).questions)
      ) {
        rawQuestions = (parsed as { questions: unknown[] }).questions;
      }

      if (!rawQuestions.length) {
        throw new Error('No questions were found in the JSON file.');
      }

      const currentQuestions = form.getValues('questions') || [];
      const defaultMarks = currentQuestions.length > 0
        ? currentQuestions[currentQuestions.length - 1].marks
        : 1;

      const importedQuestions = rawQuestions.map((rawQuestion, index) => {
        if (!rawQuestion || typeof rawQuestion !== 'object' || Array.isArray(rawQuestion)) {
          throw new Error(`Question ${index + 1} is invalid.`);
        }

        const q = rawQuestion as ImportedQuestion;

        // Always MCQ for imported parser questions.
        const type = 'mcq' as const;

        // Prefer normalized_text, then text, then raw_text.
        // QUESTION TEXT: use the canonical frontend field first.
        // Keep legacy parser fields only as fallbacks.
        const questionText =
          q.questionText !== undefined &&
            q.questionText !== null &&
            String(q.questionText).trim() !== ''
            ? String(q.questionText).trim()
            : q.normalized_text !== undefined &&
              q.normalized_text !== null &&
              String(q.normalized_text).trim() !== ''
              ? String(q.normalized_text).trim()
              : q.text !== undefined &&
                q.text !== null &&
                String(q.text).trim() !== ''
                ? String(q.text).trim()
                : q.raw_text !== undefined &&
                  q.raw_text !== null &&
                  String(q.raw_text).trim() !== ''
                  ? String(q.raw_text).trim()
                  : '';

        // Convert parser option objects into plain strings.
        const options: string[] = Array.isArray(q.options)
          ? q.options.slice(0, 4).map((option: any) => {
            if (option && typeof option === 'object' && !Array.isArray(option)) {
              const optObj = option as { label?: unknown; text?: unknown };
              return optObj.text !== undefined && optObj.text !== null ? String(optObj.text) : '';
            }
            return option === null || option === undefined ? '' : String(option);
          })
          : [];
        while (options.length < 4) options.push('');

        // Keep four option image slots.
        const optionImageUrls: string[] = Array.isArray(q.optionImageUrls)
          ? q.optionImageUrls.slice(0, 4).map((url: any) => url === null || url === undefined ? '' : String(url))
          : [];
        while (optionImageUrls.length < 4) optionImageUrls.push('');

        // Correct answer comes directly from parser.
        const correctAnswer =
          q.answer !== undefined && q.answer !== null
            ? String(q.answer).trim().toUpperCase()
            : q.correctAnswer !== undefined && q.correctAnswer !== null
              ? String(q.correctAnswer).trim().toUpperCase()
              : q.correct_answer !== undefined && q.correct_answer !== null
                ? String(q.correct_answer).trim().toUpperCase()
                : '';

        // Default marks = 1.
        const numericMarks = typeof q.marks === 'number' ? q.marks : Number(q.marks);
        const marks = Number.isFinite(numericMarks) && numericMarks > 0 ? numericMarks : defaultMarks;

        // Explanation / solution priority chain.
        const explanation =
          q.solution_text !== undefined && q.solution_text !== null && String(q.solution_text).trim() !== ''
            ? String(q.solution_text)
            : q.solution?.text !== undefined && q.solution.text !== null && String(q.solution.text).trim() !== ''
              ? String(q.solution.text)
              : q.solution_raw_text !== undefined && q.solution_raw_text !== null && String(q.solution_raw_text).trim() !== ''
                ? String(q.solution_raw_text)
                : q.solution?.raw_text !== undefined && q.solution.raw_text !== null
                  ? String(q.solution.raw_text)
                  : q.explanation !== undefined && q.explanation !== null
                    ? String(q.explanation)
                    : '';

        return {
          type,
          ...(targetChapter ? { academicChapterId: targetChapter } : {}),
          questionText,
          options,
          optionImageUrls,
          correctAnswer,
          marks,
          explanation,
          explanationImageUrl: q.explanationImageUrl !== undefined && q.explanationImageUrl !== null ? String(q.explanationImageUrl) : '',
          questionImageUrl: q.questionImageUrl !== undefined && q.questionImageUrl !== null ? String(q.questionImageUrl) : '',
          isGraceMark: Boolean(q.isGraceMark),
        };
      });

      const reviewWarnings = rawQuestions.flatMap((rawQuestion, index) => {
        const q = rawQuestion as ImportedQuestion;
        const label = `Question ${index + 1}${q.sourcePage ? ` (PDF page ${q.sourcePage})` : ''}`;
        const content = [
          importedQuestions[index].questionText,
          ...importedQuestions[index].options,
          importedQuestions[index].explanation,
        ].join(' ');
        const warnings: string[] = [];
        const dollarCount = (content.match(/(?<!\\)\$/g) || []).length;
        const openBraces = (content.match(/(?<!\\)\{/g) || []).length;
        const closeBraces = (content.match(/(?<!\\)\}/g) || []).length;

        if (Boolean(q.needsReview)) warnings.push(`${label}: ${String(q.extractionNotes || 'ChatGPT marked this extraction as uncertain.')}`);
        if (content.includes('\uFFFD')) warnings.push(`${label}: contains an unreadable replacement character.`);
        if (dollarCount % 2 !== 0 || openBraces !== closeBraces) warnings.push(`${label}: has incomplete LaTeX delimiters or braces.`);
        return warnings;
      });

      importedRange.current = {start:currentQuestions.length,end:currentQuestions.length+importedQuestions.length};
      openNewQuestion.current = false;
      append(importedQuestions, {shouldFocus:false});
      setQuestionSearch('');
      setReviewOnly(false);
      setBuilderStep(1);
      setImportReviewWarnings(old => [...old,...reviewWarnings]);

      // Switch to Traditional mode so question text/options are visible in the form.
      form.setValue('examMode', 'traditional');

      toast({
        title: reviewWarnings.length ? 'JSON imported — review required' : 'JSON Imported',
        description: reviewWarnings.length
          ? `${reviewWarnings.length} item${reviewWarnings.length === 1 ? '' : 's'} need formula/source review before this exam can be saved.`
          : `${importedQuestions.length} question${importedQuestions.length === 1 ? '' : 's'} imported successfully.`,
        duration: 5000,
      });
    } catch (error) {
      console.error('JSON import failed:', error);
      toast({
        variant: 'destructive',
        title: 'JSON Import Failed',
        description: error instanceof Error ? error.message : 'Could not import the selected JSON file.',
        duration: 8000,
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
      isPublic: false,
      sendSmsToPublicParticipants: false,
      sendSmsToPublicGuardians: false,
      shuffleQuestions: false,
      shuffleOptions: false,
      questionsToShow: 0,
      maxAttempts: 1,
      subject: '',
      paper: '',
      chapters: [],
      academicSyllabus: undefined,
      examMode: 'traditional',
      pdfUrl: '',
      globalBonusMarks: 0,
      writtenMaxMarks: 0, writtenHold: false, writtenExpectOmr: false,
      questions: [],
    },
  });

  const [classifying, setClassifying] = useState(false);
  useEffect(() => { if (!open) setClassifying(false); }, [open]);
  const questionEdits = form.formState.dirtyFields.questions;

  const { fields, append, remove, move } = useFieldArray({
    control: form.control,
    name: "questions",
  });

  useEffect(() => {
    const range=importedRange.current;
    if (range && fields.length>=range.end) {
      importedRange.current=null;
      const ids=fields.slice(range.start,range.end).map(field=>field.id);
      setExpandedQuestions(old=>[...new Set([...old,...ids])]);
    }
    if (openNewQuestion.current && fields.length) {
      openNewQuestion.current = false;
      setExpandedQuestions(old => [...old,fields[fields.length-1].id]);
    }
  }, [fields]);
  useEffect(() => {
    if (open) { setFullScreenBuilder(false); setBulkChapter(''); setByChapter(false); setClosedChapters([]); setBankChapter(''); setSelectedDraftIds(new Set()); draftDrag.current=null; importedRange.current=null; openNewQuestion.current=false; setIsSubmitting(false); setBuilderStep(generatorSeed&&!initialData?1:0); setExpandedQuestions([]); setQuestionSearch(''); setReviewOnly(false); setShowPreviousQuestions(false); setShowFolderPicker(false); setShowCurated(false); setShowSmartGenerator(!!generatorSeed&&!initialData); setImportReviewWarnings([]); }
    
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
        isPublic: initialData.isPublic || false,
        sendSmsToPublicParticipants: initialData.sendSmsToPublicParticipants || false,
        sendSmsToPublicGuardians: initialData.sendSmsToPublicGuardians || false,
        shuffleQuestions: initialData.shuffleQuestions ?? false,
        shuffleOptions: initialData.shuffleOptions ?? false,
        questionsToShow: initialData.questionsToShow ?? 0,
        maxAttempts: initialData.maxAttempts ?? 1,
        subject: initialData.subject || '',
        paper: initialData.paper || '',
        chapters: initialData.chapters || [],
        academicSyllabus: initialData.academicSyllabus?.length?initialData.academicSyllabus:undefined,
        examMode: initialData.examMode || 'traditional',
        pdfUrl: initialData.pdfUrl || '',
        globalBonusMarks: initialData.globalBonusMarks || 0,
        writtenMaxMarks: initialData.writtenMaxMarks || 0,
        writtenHold: !!initialData.writtenHold, writtenExpectOmr: !!initialData.writtenExpectOmr,
        questions: initialData.questions?.map(q => ({ ...q, explanation: q.explanation || '', explanationImageUrl: q.explanationImageUrl || '', isGraceMark: q.isGraceMark || false, optionImageUrls: (q.optionImageUrls && q.optionImageUrls.length > 0) ? q.optionImageUrls : ['', '', '', ''] })) || [],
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
        isPublic: false,
        shuffleQuestions: false,
        shuffleOptions: false,
        questionsToShow: 0,
        maxAttempts: 1,
        subject: '',
        paper: '',
        chapters: [],
        academicSyllabus: undefined,
        examMode: 'traditional',
        pdfUrl: '',
        globalBonusMarks: 0,
        writtenMaxMarks: 0, writtenHold: false, writtenExpectOmr: false,
        questions: [],
      });
    }
  }, [initialData, form, open]);

  useEffect(() => {
    if (!isLoading) {
      setIsSubmitting(false);
    }
  }, [isLoading]);

  const isPublicExam = form.watch('isPublic');

  useEffect(() => {
    if (!isPublicExam) return;
    // Public exams are intentionally detached from curriculum and cohort access rules.
    form.setValue('course', '', { shouldValidate: true, shouldDirty: true });
    form.setValue('batch', '', { shouldValidate: true, shouldDirty: true });
    form.setValue('batches', [], { shouldValidate: true, shouldDirty: true });
  }, [form, isPublicExam]);

  const draftQuestions = form.watch('questions') || [];
  const academicSyllabus=form.watch('academicSyllabus');
  const structured=academicSyllabus!==undefined;
  const academicCatalog=useAcademicCatalog(enableAcademicBuilder&&structured);
  const academicNodes=academicCatalog.data?.nodes??[];
  const assignedCount=structured?draftQuestions.filter(q=>q.academicChapterId&&academicSyllabus.includes(q.academicChapterId)).length:0;
  const setChapterFor = (index: number, id: string) => {
    const key = `questions.${index}.academicChapterId` as const;
    form.setValue(key, id || undefined, { shouldDirty: true });
    if (id) form.clearErrors(key);
  };
  const soleChapterId = academicSyllabus?.length === 1 ? academicSyllabus[0] : undefined;
  useEffect(() => {
    if (!open || !enableAcademicBuilder || !soleChapterId) return;
    const questions = form.getValues('questions') ?? [];
    questions.forEach((question, index) => {
      if (question.academicChapterId === soleChapterId) return;
      const field = `questions.${index}.academicChapterId` as const;
      form.setValue(field, soleChapterId, { shouldDirty: true });
      form.clearErrors(field);
    });
  }, [open, enableAcademicBuilder, soleChapterId, draftQuestions, form]);
  const draftMarks = draftQuestions.reduce((total, question) => total + (Number(question.marks) || 0), 0);
  const writtenMax = form.watch('writtenMaxMarks') || 0;
  const draftTotal = Number((draftMarks + writtenMax).toFixed(8));
  const missingAnswerKeys = draftQuestions.filter((question) =>
    ['mcq', 'true_false'].includes(question.type) && !question.correctAnswer,
  ).length;

  const hasIssue = (q: Question | undefined, index: number) => Boolean(form.formState.errors.questions?.[index]) || !q || (['mcq','true_false'].includes(q.type) && !q.correctAnswer) || (form.getValues('examMode') !== 'pdf_omr' && !q.questionText?.trim() && !q.questionImageUrl?.trim()) || !Number.isFinite(q.marks) || q.marks <= 0 || (structured&&(!q.academicChapterId||!academicSyllabus.includes(q.academicChapterId)));
  const issueCount = draftQuestions.filter(hasIssue).length;
  const selectedDraftIndexes=fields.flatMap((field,i)=>selectedDraftIds.has(field.id)?[i]:[]);
  const chapters = enableAcademicBuilder && structured ? academicSyllabus : [];
  const grouped = byChapter && chapters.length > 1;
  const chapterAt = (index: number) => {
    const id = draftQuestions[index]?.academicChapterId;
    return id && chapters.includes(id) ? id : '';
  };
  const duplicateNumbers: number[] = [];
  const seenQuestions = new Set<string>();
  if (chapters.length) draftQuestions.forEach((question, index) => {
    const stem = question.questionText?.trim().replace(/\s+/g, ' ');
    if (!stem && !question.questionImageUrl) return;
    const signature = JSON.stringify([stem, question.questionImageUrl, question.type, question.options, question.optionImageUrls]);
    if (seenQuestions.has(signature)) duplicateNumbers.push(index + 1);
    seenQuestions.add(signature);
  });
  const groups = grouped ? ['', ...chapters] : [''];
  const visibleDraftIds = fields.flatMap((field, index) => {
    const q = draftQuestions[index];
    const query = questionSearch.trim().toLowerCase();
    if (grouped && closedChapters.includes(chapterAt(index))) return [];
    const matches = !query || String(index + 1) === query || q?.questionText?.toLowerCase().includes(query);
    return matches && (!reviewOnly || hasIssue(q, index)) ? [field.id] : [];
  });
  const assignSelected=(chapterId:string)=>{if(!academicSyllabus?.includes(chapterId))return;selectedDraftIndexes.forEach(i=>setChapterFor(i,chapterId));setSelectedDraftIds(new Set());};
  const toggleQuestion = (id: string) => setExpandedQuestions(old => old.includes(id) ? old.filter(x=>x!==id) : [...old,id]);
  const navigateStep = (step: 0|1|2) => { if(step===1&&builderStep!==1&&enableAcademicBuilder&&!initialData&&form.getValues('examMode')!=='pdf_omr')setFullScreenBuilder(true);setBuilderStep(step); builderScroll.current?.scrollTo({top:0}); };
  if (open && classifying && initialData && enableAcademicBuilder && initialData.examMode !== 'pdf_omr') {
    return <ClassificationDialog key={initialData._id} exam={initialData}
      back={() => setClassifying(false)} saved={() => { setClassifying(false); onOpenChange(false); }} />;
  }
  const discard = () => { if (!form.formState.isDirty || window.confirm('Discard unsaved exam changes?')) onOpenChange(false); };
  return (
    <Dialog open={open} onOpenChange={next => { if (next) onOpenChange(true); else discard(); }}>
      <DialogContent
        onInteractOutside={(e) => e.preventDefault()}
        className={fullScreenBuilder ? "h-[100dvh] w-screen max-w-none sm:max-w-none max-h-[100dvh] flex flex-col border-border bg-card p-0 overflow-hidden gap-0 rounded-none" : "w-[96vw] sm:max-w-[960px] lg:max-w-[1200px] max-h-[94vh] flex flex-col border-border bg-card p-0 overflow-hidden gap-0 rounded-xl"}
      >
        <DialogHeader className="px-4 pt-4 pb-3 sm:px-6 border-b">
          <div className="hidden">
            <FileQuestion className="h-5 w-5" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em]">Exam Details</span>
          </div>
          <DialogTitle className="sr-only">
            {initialData ? 'Update' : 'Create'} <span className="text-brand-500">Exam</span>
          </DialogTitle>
          <DialogDescription className="sr-only">
            Exam setup, questions and review.
          </DialogDescription>
          <div className="flex flex-wrap gap-2 pr-7">
            {enableAcademicBuilder && initialData && initialData.examMode !== 'pdf_omr' && (
              <Button type="button" size="sm" onClick={() => {
                if (form.formState.isDirty) {
                  toast({ title: 'Save or discard your other exam edits before classifying questions.' });
                  return;
                }
                setClassifying(true);
              }}>Classify questions</Button>
            )}
            <Button type="button" size="sm" variant="outline" onClick={()=>setFullScreenBuilder(v=>!v)}>{fullScreenBuilder?"Exit full screen":"Full-screen workspace"}</Button></div>
        </DialogHeader>

        <div ref={builderScroll} className="min-h-0 flex-1 overflow-y-auto px-4 sm:px-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit((data) => {
              if (builderStep !== 2 || isSubmitting) return; // Prevent double submission
              if (importReviewWarnings.length > 0) {
                setBuilderStep(1);
                toast({
                  variant: 'destructive',
                  title: 'Review imported questions first',
                  description: 'Check the highlighted PDF/LaTeX issues, then confirm the review before saving.',
                  duration: 8000,
                });
                return;
              }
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
                setBuilderStep(1); setReviewOnly(true); setQuestionSearch('');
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
              const payload: any = {
                ...data,
                totalMarks: totalMarks + (data.writtenMaxMarks || 0),
                startTime: data.startTime ? new Date(data.startTime).toISOString() : data.startTime,
                endTime: data.endTime ? new Date(data.endTime).toISOString() : data.endTime,
              };

              if (!data.writtenMaxMarks) {
                delete payload.writtenHold;
                delete payload.writtenExpectOmr;
              }
              // Clean up empty relation IDs so class-validator @IsMongoId doesn't fail
              if (!payload.course) delete payload.course;
              if (!payload.batch) delete payload.batch;
              if (payload.batches && payload.batches.length === 0) delete payload.batches;

              // Map frontend properties to backend DTO
              if (payload.sendSmsToPublicParticipants !== undefined) {
                payload.isPublicStudentSmsEnabled = payload.sendSmsToPublicParticipants;
                delete payload.sendSmsToPublicParticipants;
              }
              if (payload.sendSmsToPublicGuardians !== undefined) {
                payload.isPublicGuardianSmsEnabled = payload.sendSmsToPublicGuardians;
                delete payload.sendSmsToPublicGuardians;
              }

              setIsSubmitting(true);
              onSubmit(initialData
                ? preserveUneditedExamQuestions(payload, questionEdits) as any
                : payload as any);
            }, (errors) => { setBuilderStep(errors.questions ? 1 : 0); if (errors.questions) { setReviewOnly(true); setQuestionSearch(''); } toast({ title: 'Review required fields', description: 'Correct the highlighted fields before saving.', variant: 'destructive' }); })} className="space-y-4 pt-3">
              <nav aria-label="Exam builder steps" className="sticky top-0 z-20 grid grid-cols-3 gap-2 border-b bg-card py-2">
                {([{id:0,label:'Setup',detail:'Title, batch, time'},{id:1,label:'Questions',detail:draftQuestions.length+' added · '+draftMarks+' marks'},{id:2,label:'Review',detail:issueCount?issueCount+' need attention':'Review & save'}] as const).map(step=><Button type="button" variant={builderStep===step.id?'default':'outline'} aria-current={builderStep===step.id?'step':undefined} key={step.id} onClick={()=>navigateStep(step.id)} className="h-auto min-h-12 flex-col items-start gap-0 whitespace-normal px-2 py-2 text-left"><span className="text-xs font-semibold">{step.id+1}. {step.label}</span><span className="text-[10px] font-normal opacity-80">{step.detail}</span></Button>)}
              </nav>
              <section hidden={builderStep!==0} className="space-y-4">
              {enableAcademicBuilder&&(!initialData||structured)&&<div className="space-y-3 rounded-xl border p-3"><label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={structured} disabled={!!initialData||(!structured&&form.watch('examMode')==='pdf_omr')} onChange={e=>{if(e.target.checked)form.setValue('academicSyllabus',[],{shouldDirty:true});else{form.setValue('academicSyllabus',undefined,{shouldDirty:true});draftQuestions.forEach((_,i)=>setChapterFor(i,''));}}}/>Use structured syllabus (multiple subjects)</label><p className="text-xs text-muted-foreground">Select chapters from one or more subjects for this exam.</p>{structured&&<AcademicSyllabusPicker value={academicSyllabus} onChange={ids=>form.setValue('academicSyllabus',ids,{shouldDirty:true})}/>}<p role="status" className="text-xs text-destructive">{form.formState.errors.academicSyllabus?.message}</p></div>}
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

                  {isPublicExam ? (
                    <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 text-xs leading-relaxed text-muted-foreground">
                      <p className="font-black uppercase tracking-widest text-blue-500">Public access enabled</p>
                      <p className="mt-1">Course and batch restrictions have been cleared. Every registered student can access this exam.</p>
                    </div>
                  ) : (
                    <CourseBatchSelector
                      control={form.control}
                      setValue={form.setValue}
                      batchFieldName="batches"
                      isMultiBatch={true}
                    />
                  )}
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

                <div className="pt-4 border-t border-border/50 grid grid-cols-1 md:grid-cols-2 gap-4">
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

                  <FormField
                    control={form.control}
                    name="isPublic"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[10px] uppercase font-black tracking-widest text-blue-500/80">Public Exam (Free for all)</FormLabel>
                        <Select onValueChange={(v) => field.onChange(v === 'true')} value={field.value ? 'true' : 'false'}>
                          <FormControl>
                            <SelectTrigger className="bg-background/40 border-blue-500/20">
                              <SelectValue placeholder="Select type..." />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-background border-border">
                            <SelectItem value="false">Private (Enrolled students only)</SelectItem>
                            <SelectItem value="true" className="text-blue-500 font-bold">Public (All registered students)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage className="text-[9px] uppercase font-bold text-red-500" />
                      </FormItem>
                    )}
                  />

                  {isPublicExam && (
                    <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 rounded-2xl border border-blue-500/20 bg-blue-500/5 p-4">
                      <FormField
                        control={form.control}
                        name="sendSmsToPublicParticipants"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[10px] uppercase font-black tracking-widest text-blue-500/80">Notify public participants by SMS</FormLabel>
                            <Select onValueChange={(value) => field.onChange(value === 'true')} value={field.value ? 'true' : 'false'}>
                              <FormControl><SelectTrigger className="bg-background/40 border-blue-500/20"><SelectValue /></SelectTrigger></FormControl>
                              <SelectContent className="bg-background border-border"><SelectItem value="false">Do not send participant SMS</SelectItem><SelectItem value="true">Send participant SMS updates</SelectItem></SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="sendSmsToPublicGuardians"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[10px] uppercase font-black tracking-widest text-blue-500/80">Notify guardians by SMS</FormLabel>
                            <Select onValueChange={(value) => field.onChange(value === 'true')} value={field.value ? 'true' : 'false'}>
                              <FormControl><SelectTrigger className="bg-background/40 border-blue-500/20"><SelectValue /></SelectTrigger></FormControl>
                              <SelectContent className="bg-background border-border"><SelectItem value="false">Do not send guardian SMS</SelectItem><SelectItem value="true">Send guardian SMS updates</SelectItem></SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Configuration Sections — Full Width */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-2xl bg-background/20 border border-border/50">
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
                      <FormLabel className="text-[10px] uppercase font-black tracking-widest text-emerald-500/80">Fixed bonus · same for everyone</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.5" {...field} onChange={e => field.onChange(Number(e.target.value))} className="bg-background/40 h-10 border-emerald-500/20" />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="writtenMaxMarks"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] uppercase font-black tracking-widest text-brand-600 dark:text-brand-400">Written maximum · per student</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" min="0" placeholder="0" {...field}
                          value={field.value || ''} onChange={e => field.onChange(Number(e.target.value))}
                          className="h-10 bg-background/40" />
                      </FormControl>
                      <p className="text-xs text-muted-foreground">
                        {writtenMax > 0 ? <>MCQ {draftMarks} + Written {writtenMax} = {draftTotal}. Enter scores in Results → Written marks.</> : 'Leave blank for MCQ only. Set before the first attempt.'}
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {writtenMax > 0 && <div className="col-span-full space-y-2 rounded-xl border border-border p-3 text-sm">
                  <p className="font-medium">Result visibility</p>
                  <p className="text-xs text-muted-foreground">Results appear automatically after the exam ends and all scripts are marked. SMS is separate.</p>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" {...form.register('writtenHold')} /> Hold results for manual release
                  </label>
                  {form.watch('examVisibility') === 'offline_only' ?
                    <p className="text-xs">Confirm OMR completion in Results after the last upload.</p> :
                    <label className="flex items-center gap-2">
                      <input type="checkbox" {...form.register('writtenExpectOmr')} /> Wait for offline scripts even if none have been uploaded yet
                    </label>}
                </div>}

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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10">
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10">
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

              </section>
              {/* Question Matrix BATCH */}
              <section hidden={builderStep!==1} className="space-y-4">
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                {enableAcademicBuilder&&form.watch('examMode')!=='pdf_omr'&&<Button type="button" variant="outline" onClick={()=>setShowFolderPicker(v=>!v)}>{showFolderPicker?'Hide academic folders':'Pick from academic folders'}</Button>}
                <Button type="button" variant="outline" onClick={() => setShowPreviousQuestions(value => !value)}>{showPreviousQuestions ? 'Hide previous questions' : 'Pick from previous exams'}</Button>
                {!initialData && form.watch('examMode') !== 'pdf_omr' && <Button type="button" variant="outline" onClick={()=>setShowCurated(v=>!v)}>{showCurated?'Hide reviewed bank':'Pick reviewed bank questions'}</Button>}
                {!initialData && form.watch('examMode') !== 'pdf_omr' && <Button type="button" variant="outline" onClick={() => setShowSmartGenerator(v => !v)}>{showSmartGenerator ? 'Hide smart generator' : 'Smart Exam Generator'}</Button>}
                </div>
                {!initialData && form.watch('examMode') !== 'pdf_omr' && showSmartGenerator && <BatchSmartGenerator seed={generatorSeed} onAdd={questions => { const unique = uniqueGeneratedQuestions(form.getValues('questions') || [], questions); if (unique.length) append(unique); toast({ title: `${unique.length} questions added`, description: `${questions.length - unique.length} existing duplicates skipped. Review questions before saving.` }); setShowSmartGenerator(false); }} />}
                {!initialData&&form.watch('examMode')!=='pdf_omr'&&showCurated&&<CuratedQuestions onAdd={questions=>{const unique=uniqueGeneratedQuestions(form.getValues('questions')||[],questions);if(unique.length)append(unique);toast({title:unique.length+' questions added',description:(questions.length-unique.length)+' exact duplicates skipped. Review before saving.'});setShowCurated(false);}}/>}
                {enableAcademicBuilder&&form.watch('examMode')!=='pdf_omr'&&showFolderPicker&&(initialData ? <FolderQuestionPicker/> : <FolderQuestionPicker allowedChapterIds={academicSyllabus} onAdd={questions=>{const unique=uniqueGeneratedQuestions(form.getValues('questions')||[],questions);if(unique.length)append(unique);toast({title:unique.length+' questions copied',description:(questions.length-unique.length)+' duplicates skipped. Review before saving.'});}}/>)}
                {showPreviousQuestions && <PreviousQuestionPicker excludeExamId={initialData?._id} onAdd={questions => { const copies=!initialData&&form.getValues('examMode')!=='pdf_omr'?uniqueGeneratedQuestions(form.getValues('questions')||[],questions):questions; if(copies.length)append(copies); toast({ title: `${copies.length} questions copied`, description: `${questions.length-copies.length} duplicates skipped. Review questions and marks before saving the exam.` }); }} />}
                <div className="flex flex-wrap justify-between items-center gap-3 border-b pb-3">
                  <div>
                    <h3 className="text-lg font-semibold tracking-tight">Questions</h3>
                    <p className="mt-1 text-sm text-muted-foreground">Add questions, import JSON, or choose a question source. Review answers before saving.</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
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
                      className="gap-2"
                    >
                      {isSynthesizing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Zap className="h-4 w-4" />}
                      Extract from PDF
                    </Button>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleConvertBijoyToUnicode}
                        className="gap-2"
                      >
                        <Languages className="h-4 w-4" /> Bijoy to Unicode
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          const currentQuestions = form.getValues('questions') || [];
                          const lastMarks = currentQuestions.length > 0 ? currentQuestions[currentQuestions.length - 1].marks : 5;
                          openNewQuestion.current=true; setQuestionSearch(''); setReviewOnly(false);
                          append({ type: 'mcq', questionText: '', options: ['', '', '', ''], optionImageUrls: ['', '', '', ''], correctAnswer: '', marks: lastMarks, explanation: '', explanationImageUrl: '' });
                        }}
                        className="gap-2"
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
                        className="gap-2"
                      >
                        <Upload className="h-4 w-4" /> Import JSON
                      </Button>
                    </div>
                  </div>
                </div>

                {importReviewWarnings.length > 0 && (
                  <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-3">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                      <div className="space-y-1">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-amber-500">Imported PDF needs review</h4>
                        <p className="text-xs text-muted-foreground">Open the matching PDF page and correct every formula or source-text issue below. Saving is locked until you confirm this review.</p>
                      </div>
                    </div>
                    <ul className="space-y-1 text-xs text-amber-600 dark:text-amber-400">
                      {importReviewWarnings.slice(0, 8).map((warning, index) => <li key={`${warning}-${index}`}>• {warning}</li>)}
                      {importReviewWarnings.length > 8 && <li>• And {importReviewWarnings.length - 8} more items.</li>}
                    </ul>
                    <Button type="button" size="sm" onClick={() => setImportReviewWarnings([])} className="bg-amber-500 hover:bg-amber-600 text-black text-[10px] font-black uppercase tracking-widest">
                      I reviewed and corrected these questions
                    </Button>
                  </div>
                )}

                {enableAcademicBuilder&&soleChapterId&&<p className="rounded-lg border px-3 py-2 text-sm text-muted-foreground">All questions use <span className="font-medium text-foreground">{chapterLabel(soleChapterId,academicNodes)}</span>.</p>}
                {enableAcademicBuilder&&structured&&academicSyllabus.length>1&&<div className="space-y-2 rounded-lg border p-3"><div className="flex flex-wrap items-center gap-2"><span className="mr-auto text-sm font-medium">Chapter assignment: {assignedCount}/{draftQuestions.length}</span><select aria-label="Bulk chapter assignment" className="max-w-full rounded border bg-background p-2 text-sm" value={bulkChapter} onChange={e=>setBulkChapter(e.target.value)}><option value="">Choose chapter</option>{academicSyllabus.map(id=><option key={id} value={id}>{chapterLabel(id,academicNodes)}</option>)}</select><Button type="button" size="sm" variant="outline" disabled={!academicSyllabus.includes(bulkChapter)||assignedCount===draftQuestions.length} onClick={()=>draftQuestions.forEach((q,i)=>{if(!q.academicChapterId||!academicSyllabus.includes(q.academicChapterId))setChapterFor(i,bulkChapter);})}>Assign all unassigned</Button><Button type="button" size="sm" disabled={!academicSyllabus.includes(bulkChapter)||!selectedDraftIndexes.length} onClick={()=>assignSelected(bulkChapter)}>Assign selected ({selectedDraftIndexes.length})</Button></div><div className="flex flex-wrap items-center gap-2 border-t pt-2"><label className="flex items-center gap-2 text-xs"><input type="checkbox" aria-label="Select visible draft questions" disabled={!visibleDraftIds.length} checked={!!visibleDraftIds.length&&visibleDraftIds.every(id=>selectedDraftIds.has(id))} onChange={e=>setSelectedDraftIds(old=>{const next=new Set(old);for(const id of visibleDraftIds)e.target.checked?next.add(id):next.delete(id);return next;})}/>Select visible</label><Button type="button" variant="ghost" size="sm" disabled={!selectedDraftIndexes.length} onClick={()=>setSelectedDraftIds(new Set())}>Clear selection</Button><span className="ml-auto text-xs text-muted-foreground">{selectedDraftIndexes.length} selected</span></div><div className="flex flex-wrap gap-2">{academicSyllabus.map(id=><span className="rounded-md border px-2 py-1 text-xs" key={id}>{chapterLabel(id,academicNodes)} · {draftQuestions.filter(q=>q.academicChapterId===id).length} Q</span>)}</div><p className="text-xs text-muted-foreground">Choose a chapter to assign all unassigned questions at once, or select a group for each chapter.</p></div>}
                {duplicateNumbers.length > 0 && <p role="status" className="break-words text-sm text-amber-700 dark:text-amber-300">Possible duplicates · Check question {duplicateNumbers.join(', ')}</p>}
                {chapters.length > 1 && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Button type="button" size="sm" variant={!grouped ? 'default' : 'outline'} aria-pressed={!grouped} onClick={() => setByChapter(false)}>Exam order</Button>
                      <Button type="button" size="sm" variant={grouped ? 'default' : 'outline'} aria-pressed={grouped} onClick={() => setByChapter(true)}>By chapter</Button>
                      <span className="text-sm text-muted-foreground">{draftQuestions.length - assignedCount} unassigned</span>
                    </div>
                    {fields.length > 0 && <ChapterRanges
                      key={JSON.stringify([fields.map(field => field.id), chapters])}
                      chapters={chapters}
                      count={fields.length}
                      label={id => chapterLabel(id, academicNodes)}
                      current={chapterAt}
                      assign={setChapterFor}
                    />}
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2"><Input className="flex-1 min-w-40" placeholder="Find question by number or text" value={questionSearch} onChange={e=>setQuestionSearch(e.target.value)} aria-label="Find question"/><label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={reviewOnly} onChange={e=>setReviewOnly(e.target.checked)}/>Needs attention ({issueCount})</label><Button type="button" variant="outline" size="sm" disabled={!fields.length} onClick={()=>{setQuestionSearch('');setReviewOnly(false);setExpandedQuestions(fields.map(field=>field.id));}}>Expand all</Button><Button type="button" variant="outline" size="sm" onClick={()=>setExpandedQuestions([])}>Collapse all</Button></div>
                <div className="space-y-2">
                  {groups.map(chapter => {
                    const collapsed = grouped && closedChapters.includes(chapter);
                    const members = fields.map((field, index) => ({field, index}))
                      .filter(({index}) => !grouped || chapterAt(index) === chapter);
                    if (grouped && !chapter && !members.length) return null;
                    return <section key={chapter || 'draft'} className="min-w-0 space-y-2">
                      {grouped && <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/50 p-3"
                        onDragOver={event => { if (chapter && draftDrag.current) event.preventDefault(); }}
                        onDrop={event => {
                          if (!chapter || !draftDrag.current) return;
                          event.preventDefault();
                          const index = fields.findIndex(field => field.id === draftDrag.current);
                          draftDrag.current = null;
                          if (index >= 0) setChapterFor(index, chapter);
                        }}>
                        <button type="button" className="min-w-0 flex-auto break-words text-left text-sm font-semibold"
                          aria-expanded={!collapsed} onClick={() => setClosedChapters(old => collapsed ? old.filter(id => id !== chapter) : [...old, chapter])}>
                          {collapsed ? '▸' : '▾'} {chapter ? chapterLabel(chapter, academicNodes) : 'Unassigned'} ({members.length})
                        </button>
                        {chapter && !initialData && !collapsed && <>
                          <Button type="button" size="sm" onClick={() => {
                            setQuestionSearch('');
                            setReviewOnly(false);
                            openNewQuestion.current = true;
                            append({ type: 'mcq', questionText: '', options: ['', '', '', ''], correctAnswer: '', marks: draftQuestions[draftQuestions.length - 1]?.marks ?? 5, optionImageUrls: ['', '', '', ''], explanation: '', explanationImageUrl: '', academicChapterId: chapter });
                          }}>Add question</Button>
                          <input id={'chapter-file-' + chapter} type="file" accept=".json" hidden onChange={event => void handleJsonImport(event, chapter)} />
                          <Button type="button" size="sm" variant="outline" onClick={() => document.getElementById('chapter-file-' + chapter)?.click()}>Import JSON</Button>
                          <Button type="button" size="sm" variant="outline" aria-expanded={bankChapter === chapter} onClick={() => setBankChapter(bankChapter === chapter ? '' : chapter)}>Question Bank</Button>
                        </>}
                      </div>}
                      {!collapsed && grouped && chapter && bankChapter === chapter && !initialData &&
                        <FolderQuestionPicker fixedFolderId={chapter} allowedChapterIds={[chapter]} onAdd={questions => {
                          const unique = uniqueGeneratedQuestions(form.getValues('questions') || [], questions);
                          if (unique.length) append(unique);
                          toast({title: unique.length + ' added · ' + (questions.length - unique.length) + ' duplicates skipped'});
                        }}/>}
                      {!collapsed && members.map(({field, index}) => {
                    const q=draftQuestions[index], expanded=expandedQuestions.includes(field.id);
                    const query=questionSearch.trim().toLowerCase();
                    const matches=!query||String(index+1)===query||String(q?.questionText??'').toLowerCase().includes(query);
                    const invalid=hasIssue(q,index);
                    const canReorder=!grouped&&!initialData&&form.getValues('examMode')!=='pdf_omr'&&!questionSearch.trim()&&!reviewOnly;
                    return <div key={field.id} hidden={!matches||(reviewOnly&&!invalid)} className="rounded-lg border bg-card" onDragOver={e=>{if(canReorder&&draftDrag.current)e.preventDefault();}} onDrop={e=>{if(!canReorder||!draftDrag.current)return;e.preventDefault();const from=fields.findIndex(f=>f.id===draftDrag.current);draftDrag.current=null;if(from>=0&&from!==index)move(from,index);}}>
                      <div className="flex flex-wrap items-center gap-2 p-2 sm:p-3">
                        {grouped && <span draggable className="cursor-grab p-2" title="Drag to another chapter heading" onDragStart={event => {
                          draftDrag.current = field.id;
                          event.dataTransfer.setData('text/plain', field.id);
                        }} onDragEnd={() => { draftDrag.current = null; }}><GripVertical className="h-4 w-4"/></span>}
                        {canReorder&&<><span draggable onDragStart={e=>{draftDrag.current=field.id;e.dataTransfer.setData("text/plain",field.id);e.dataTransfer.effectAllowed="move";}} onDragEnd={()=>{draftDrag.current=null;}} className="cursor-grab text-muted-foreground" title="Drag to reorder question"><GripVertical className="h-4 w-4"/></span><Button type="button" size="sm" variant="ghost" aria-label={"Move question "+(index+1)+" up"} disabled={index===0} onClick={()=>move(index,index-1)}>↑</Button><Button type="button" size="sm" variant="ghost" aria-label={"Move question "+(index+1)+" down"} disabled={index===fields.length-1} onClick={()=>move(index,index+1)}>↓</Button></>}
                        {enableAcademicBuilder&&structured&&<input type="checkbox" className="shrink-0" aria-label={"Select question "+(index+1)} checked={selectedDraftIds.has(field.id)} onChange={e=>setSelectedDraftIds(old=>{const next=new Set(old);if(e.target.checked)next.add(field.id);else next.delete(field.id);return next;})}/>}
                        <span className="w-8 shrink-0 text-xs font-mono text-muted-foreground">{index+1}.</span>
                        <button type="button" aria-expanded={expanded} onClick={()=>toggleQuestion(field.id)} className="min-w-0 flex-1 text-left"><span className="line-clamp-2 break-words text-sm font-medium">{q?.questionText|| (q?.questionImageUrl?'Image question':form.getValues('examMode')==='pdf_omr'?'PDF question':'Untitled question')}</span><span className="text-xs text-muted-foreground">{q?.type?.replace('_',' / ')} · {q?.marks??0} marks · Key: {q?.correctAnswer||'—'} {invalid&&<span className="text-amber-600 dark:text-amber-400"> · Needs attention</span>}</span></button>
                        <Button type="button" variant="ghost" size="icon" aria-label={expanded?'Collapse question':'Edit question'} onClick={()=>toggleQuestion(field.id)}>{expanded?<ChevronDown className="h-4 w-4"/>:<Pencil className="h-4 w-4"/>}</Button>
                        <Button type="button" variant="ghost" size="icon" aria-label={'Remove question '+(index+1)} onClick={()=>{if(window.confirm('Remove question '+(index+1)+' from this exam?'))remove(index);}} className="text-destructive"><Trash2 className="h-4 w-4"/></Button>
                      </div>
                      {enableAcademicBuilder&&structured&&expanded&&academicSyllabus.length>1&&<div className="border-t px-3 py-2"><label className="flex flex-wrap items-center gap-2 text-xs font-medium"><span>Chapter folder *</span><select className="min-w-0 flex-1 rounded border bg-background p-2 text-sm" aria-label={'Chapter for question '+(index+1)} value={q?.academicChapterId&&academicSyllabus.includes(q.academicChapterId)?q.academicChapterId:''} onChange={e=>setChapterFor(index,e.target.value)}><option value="">Select chapter</option>{academicSyllabus.map(id=><option key={id} value={id}>{chapterLabel(id,academicNodes)}</option>)}</select></label>{form.formState.errors.questions?.[index]?.academicChapterId&&<p className="mt-1 text-xs text-destructive">Select a chapter folder.</p>}</div>}
                      {expanded&&<div className="border-t p-3 sm:p-4 relative">
                      <div className="hidden">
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
                                    step="any"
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
                                  {field.value && <div className="mt-1 break-words rounded-lg border bg-muted/30 p-2 text-sm"><span className="mb-1 block text-xs font-medium text-muted-foreground">Solution preview</span><MathRenderer content={field.value}/></div>}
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
                    </div>}
                    </div>;
                  })}
                    </section>;
                  })}

                  {/* Floating Footer Add Actions */}
                  {fields.length > 5 && (
                    <div className="flex items-center justify-center gap-4 mt-8 pb-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          const currentQuestions = form.getValues('questions') || [];
                          const lastMarks = currentQuestions.length > 0 ? currentQuestions[currentQuestions.length - 1].marks : 5;
                          openNewQuestion.current=true; setQuestionSearch(''); setReviewOnly(false);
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
                          setQuestionSearch(''); setReviewOnly(false);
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

              </section>
              {builderStep===2&&<section className="space-y-4">
                <h3 className="text-lg font-semibold">Review exam</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[['Questions',draftQuestions.length],['Total marks',draftTotal],['Missing keys',missingAnswerKeys],['Need attention',issueCount]].map(([label,value])=><div key={label} className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">{label}</p><p className="text-xl font-semibold">{value}</p></div>)}
                </div>
                <div className="rounded-lg border p-3 space-y-2 text-sm"><p><strong>Title:</strong> {form.watch('title')||'Not set'}</p><p><strong>Status:</strong> {form.watch('status')} · <strong>Mode:</strong> {form.watch('examMode')}</p><p><strong>Duration:</strong> {form.watch('durationMinutes')} min · <strong>Negative marking:</strong> {form.watch('negativeMarking')?form.watch('negativeMarkPerQuestion'):'Off'}</p><p><strong>Subject:</strong> {form.watch('subject')||'Not specified (optional)'}</p>{structured&&<p><strong>Academic syllabus:</strong> {academicSyllabus.map(id=>chapterLabel(id,academicNodes)).join(' · ')||'Not selected'} · {assignedCount}/{draftQuestions.length} classified</p>}<Button type="button" size="sm" variant="outline" onClick={()=>navigateStep(0)}>Edit setup</Button></div>
                {(issueCount>0||importReviewWarnings.length>0||draftQuestions.length===0)&&<div role="alert" className="rounded-lg border border-amber-500/40 p-3 text-sm">Review required: {issueCount} questions need attention, {importReviewWarnings.length} import warnings.<Button type="button" size="sm" variant="outline" className="ml-2" onClick={()=>{setQuestionSearch('');setReviewOnly(issueCount>0);navigateStep(1);}}>Review questions</Button></div>}
                <div className="max-h-64 overflow-auto rounded-lg border divide-y">{draftQuestions.map((q,i)=><div key={fields[i]?.id??i} className="flex items-start gap-2 p-2 text-sm"><span className="text-muted-foreground">{i+1}.</span><span className="min-w-0 flex-1 line-clamp-2 break-words">{q.questionText||'Image / PDF question'}</span><span className="shrink-0 text-xs">{q.marks} marks · {q.correctAnswer||'—'}</span><Button type="button" size="sm" variant="ghost" onClick={()=>{setQuestionSearch(String(i+1));setReviewOnly(false);if(fields[i])setExpandedQuestions([fields[i].id]);navigateStep(1);}}>Edit</Button></div>)}</div>
                <p className="text-xs text-muted-foreground">Saving uses the selected exam status. Choose Draft in Setup if you do not want to schedule the exam yet.</p>
              </section>}
              <div className="sticky bottom-0 z-20 flex flex-wrap items-center gap-2 border-t bg-card py-3">
                <span className="mr-auto text-xs text-muted-foreground">{draftQuestions.length} questions · {draftTotal} marks</span>
                <Button type="button" variant="ghost" onClick={discard}>Discard</Button>
                {builderStep>0&&<Button type="button" variant="outline" onClick={()=>navigateStep((builderStep-1) as 0|1)}><ChevronLeft className="mr-1 h-4 w-4"/>Back</Button>}
                {builderStep<2?<Button type="button" onClick={()=>navigateStep((builderStep+1) as 1|2)}>Next<ChevronRight className="ml-1 h-4 w-4"/></Button>:<Button type="submit" disabled={isLoading||isSubmitting}>{isLoading?<Loader2 className="h-4 w-4 animate-spin"/>:initialData?'Update Exam':'Save Exam'}</Button>}
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}

type AssignmentRange = { from: string; to: string; chapter: string };

function buildRangePlan(rows: AssignmentRange[], count: number, chapters: string[]) {
  const plan = new Map<number, string>();
  for (const row of rows) {
    const start = Number(row.from);
    const end = Number(row.to);
    if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end < start || end > count || !chapters.includes(row.chapter)) {
      return { plan, error: 'Choose a chapter and enter a valid range from 1 to ' + count + '.' };
    }
    for (let index = start - 1; index < end; index++) {
      if (plan.has(index)) return { plan, error: 'Question ' + (index + 1) + ' occurs in overlapping ranges.' };
      plan.set(index, row.chapter);
    }
  }
  return { plan, error: '' };
}

function ChapterRanges({ chapters, count, label, current, assign }: {
  chapters: string[];
  count: number;
  label: (id: string) => string;
  current: (index: number) => string;
  assign: (index: number, id: string) => void;
}) {
  const [rows, setRows] = useState<AssignmentRange[]>([{from: '1', to: '', chapter: chapters[0]}]);
  const {plan, error} = buildRangePlan(rows, count, chapters);
  const changes = [...plan].filter(([index, id]) => current(index) !== id);
  const replacements = changes.filter(([index]) => current(index)).length;
  const update = (index: number, patch: Partial<AssignmentRange>) =>
    setRows(old => old.map((row, i) => i === index ? {...row, ...patch} : row));
  return <details className="rounded-lg border p-3 text-sm">
    <summary className="cursor-pointer font-medium">Assign by question range</summary>
    <p className="my-2 text-muted-foreground">Use original exam numbers, including questions hidden by filters.</p>
    {rows.map((row, index) => <div key={index} className="mb-2 flex flex-wrap items-end gap-2">
      {(['from','to'] as const).map(key => <label key={key} className="w-20 text-xs">
        {key === 'from' ? 'From' : 'To'}
        <Input type="number" min={1} max={count} value={row[key]} onChange={event => update(index, {[key]:event.target.value})}
          onKeyDown={event => { if (event.key === 'Enter') event.preventDefault(); }} />
      </label>)}
      <select aria-label={'Chapter for range ' + (index + 1)} className="h-9 min-w-0 max-w-full flex-auto rounded-md border bg-background px-2" value={row.chapter} onChange={event => update(index, {chapter:event.target.value})}>
        {chapters.map(id => <option key={id} value={id}>{label(id)}</option>)}
      </select>
      <Button type="button" size="sm" variant="ghost" disabled={rows.length === 1} onClick={() => setRows(rows.filter((_, i) => i !== index))}>Remove</Button>
    </div>)}
    <p role="status" className="my-2 text-muted-foreground">{error || plan.size + ' of ' + count + ' covered · ' + replacements + ' reassigned'}</p>
    <div className="flex flex-wrap gap-2">
      <Button type="button" variant="outline" disabled={!!error || plan.size === count} onClick={() => {
        let start = 0;
        while (plan.has(start)) start++;
        setRows([...rows, {from:String(start + 1), to:'', chapter:chapters[rows.length % chapters.length]}]);
      }}>Add range</Button>
      <Button type="button" disabled={!!error || !changes.length} onClick={() => {
        if (replacements && !window.confirm('Change the chapter of ' + replacements + ' already assigned questions?')) return;
        changes.forEach(([index, id]) => assign(index, id));
      }}>Apply assignment</Button>
    </div>
  </details>;
}

export function ClassificationDialog({exam, back, saved}: {exam: Exam; back: () => void; saved: () => void}) {
  const {toast} = useToast();
  const client = useQueryClient();
  const catalog = useAcademicCatalog();
  const questions = exam.questions ?? [];
  const original = questions.map(q => q.academicChapterId ?? '');
  const [history, setHistory] = useState<string[][]>([original]);
  const assigned = history[history.length - 1];
  const chapters = Array.from(new Set(assigned.filter(Boolean)));
  const [selected, setSelected] = useState<number[]>([]);
  const [target, setTarget] = useState('');
  const [parent, setParent] = useState('');
  const [folderQuery, setFolderQuery] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [range, setRange] = useState({from: '1', to: String(questions.length)});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const searchInput = useRef<HTMLInputElement>(null);
  const dragged = useRef<number[]>([]);
  const nodes = catalog.data?.nodes ?? [];
  const label = (id: string) => chapterLabel(id, nodes);
  const paper = nodes.find(n => n.id === parent);
  const subject = nodes.find(n => n.id === paper?.parentId);
  const trail = [subject, paper].filter(n => !!n);
  const active = new Set<string>();
  for (const kind of ['subject','paper','chapter']) {
    for (const node of nodes) {
      if (node.kind === kind && !node.archived && (!node.parentId || active.has(node.parentId))) active.add(node.id);
    }
  }
  const term = folderQuery.trim().toLowerCase();
  const folders = nodes.filter(n => active.has(n.id) && (term
    ? (n.kind === 'chapter' ? label(n.id) : n.name).toLowerCase().includes(term)
    : (n.parentId ?? '') === parent));
  const count = assigned.filter(Boolean).length;
  const dirty = assigned.some((id, index) => id !== original[index]);
  const ready = dirty && questions.length > 0 && count === questions.length && chapters.length <= 200;
  const leave = () => {
    if (!busy && (!dirty || window.confirm('Discard unsaved folder assignments?'))) back();
  };
  const visible = questions.flatMap((question, index) => {
    if (filter === 'assigned' && !assigned[index]) return [];
    if (filter === 'unassigned' && assigned[index]) return [];
    const term = query.trim().toLowerCase();
    return !term || String(index + 1) === term ||
      [question.questionText, ...(question.options ?? [])].join(' ').toLowerCase().includes(term) ? [index] : [];
  });
  const undo = () => {
    if (!busy) setHistory(old => old.length > 1 ? old.slice(0, -1) : old);
  };
  function assign(indices: number[], id: string) {
    if (busy || !indices.length || !active.has(id) || !nodes.some(n => n.id === id && n.kind === 'chapter')) return;
    const next = [...assigned];
    for (const index of indices) next[index] = id;
    if (indices.some(index => assigned[index] !== id)) setHistory(old => [...old, next]);
    setTarget(id);
    setSelected([]);
    setError('');
  }
  const start = Number(range.from);
  const end = Number(range.to);
  const validRange = Number.isInteger(start) && Number.isInteger(end) && start >= 1 && end >= start && end <= questions.length;
  async function save() {
    if (busy || !ready) return;
    setBusy(true);
    setError('');
    try {
      await api.patch('/exam/' + exam._id + '/academic-classification', {
        updatedAt: exam.updatedAt,
        chapters,
        assignments: questions.map((q, index) => ({questionId: q._id ?? null, chapterId: assigned[index]})),
      });
      void client.invalidateQueries({queryKey: ['academic-library']});
      void client.invalidateQueries({queryKey: ['exams']});
      toast({title: count + ' questions classified'});
      saved();
    } catch (e) {
      const message = (e as {response?: {data?: {message?: unknown}}}).response?.data?.message;
      setError(typeof message === 'string' ? message : 'Could not save classification. Please retry.');
      setBusy(false);
    }
  }
  return <Dialog open onOpenChange={next => { if (!next) leave(); }}>
    <DialogContent onInteractOutside={e => e.preventDefault()}
      onKeyDown={e => {
        if (busy || /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName)) return;
        if (e.key === '/') { e.preventDefault(); searchInput.current?.focus(); }
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') { e.preventDefault(); setSelected(visible); }
      }}
      className="flex h-[100dvh] max-h-[100dvh] w-screen max-w-none flex-col gap-0 overflow-hidden rounded-none bg-background p-0 sm:max-w-none">
      <DialogHeader className="border-b py-3 pl-4 pr-12 text-left">
        <DialogTitle className="truncate">{exam.title}</DialogTitle>
        <DialogDescription>Question classification · {questions.length} questions</DialogDescription>
      </DialogHeader>
      <fieldset disabled={busy} className="block min-h-0 min-w-0 flex-1 overflow-y-auto lg:grid lg:grid-cols-[19rem_minmax(0,1fr)] lg:overflow-hidden">
        <aside className="min-w-0 space-y-3 border-b bg-muted/20 p-3 lg:overflow-y-auto lg:border-r">
          <h3 className="font-semibold">Academic folders</h3>
          <Input type="search" placeholder="Find a subject, paper or chapter" aria-label="Search folders" value={folderQuery} onChange={e => setFolderQuery(e.target.value)}/>
          <nav aria-label="Folder path" className="flex flex-wrap items-center gap-2 text-sm">
            <button type="button" className="font-medium underline" onClick={() => {setParent('');setFolderQuery('');}}>Subjects</button>
            {trail.map(n => n && <button type="button" className="break-words hover:underline" key={n.id} onClick={() => {setParent(n.id);setFolderQuery('');}}> / {n.name}</button>)}
          </nav>
          <div className="max-h-44 space-y-1 overflow-y-auto lg:max-h-none">
            {catalog.isPending && <p role="status">Loading folders…</p>}
            {catalog.isError && <Button type="button" variant="outline" onClick={() => void catalog.refetch()}>Retry folders</Button>}
            {!folders.length && catalog.isSuccess && <p className="text-sm text-muted-foreground">No matching folders.</p>}
            {folders.map(node => <button type="button" key={node.id}
              className={'flex w-full items-center gap-2 rounded-lg border p-3 text-left text-sm hover:bg-accent ' + (target === node.id ? 'border-primary bg-accent' : 'border-transparent')}
              onClick={() => {
                if (node.kind === 'chapter') setTarget(node.id);
                else { setParent(node.id); setFolderQuery(''); setTarget(''); }
              }}
              onDragOver={e => { if (node.kind === 'chapter' && dragged.current.length) e.preventDefault(); }}
              onDrop={e => { e.preventDefault(); assign(dragged.current, node.id); dragged.current = []; }}>
              <span aria-hidden="true">📁</span>
              <span className="min-w-0 flex-1 break-words">{term && node.kind === 'chapter' ? label(node.id) : node.name}</span>
              <span>{node.kind === 'chapter' ? assigned.filter(id => id === node.id).length : '›'}</span>
            </button>)}
          </div>
          <details className="rounded-lg border bg-card p-2">
            <summary className="cursor-pointer text-sm font-medium">Create or choose a chapter</summary>
            <AcademicSyllabusPicker value={[]} onChange={ids => {if (ids[0]) setTarget(ids[0]);}}/>
          </details>
        </aside>
        <section className="flex min-h-0 min-w-0 flex-col">
          <div className="space-y-2 border-b bg-card p-3">
            <div className="flex flex-wrap items-center gap-2">
              <Input ref={searchInput} className="min-w-40 flex-1" type="search" placeholder="Search number, question or option (/)" aria-label="Search questions" value={query} onChange={e => setQuery(e.target.value)}/>
              <select aria-label="Assignment status" className="h-9 rounded-md border bg-background px-2 text-sm" value={filter} onChange={e => setFilter(e.target.value)}>
                <option value="all">All ({questions.length})</option><option value="assigned">Assigned ({count})</option><option value="unassigned">Unassigned ({questions.length-count})</option>
              </select>
              <Button type="button" size="sm" variant="outline" onClick={() => setSelected(visible)}>Select visible ({visible.length})</Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => setSelected([])}>Clear</Button>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              {(['from','to'] as const).map(key => <label key={key} className="flex items-center gap-2">
                {key === 'from' ? 'From' : 'To'}
                <Input type="number" min={1} max={questions.length} className="w-20" value={range[key]} onChange={e => setRange({...range,[key]:e.target.value})}/>
              </label>)}
              <Button type="button" variant="outline" size="sm" disabled={!validRange} onClick={() => {
                setSelected(Array.from({length:end-start+1}, (_,i) => start+i));
                setQuery(''); setFilter('all');
              }}>Select range</Button>
              <span className="text-xs text-muted-foreground">Original exam numbers · All filters</span>
            </div>
          </div>
          <div className="space-y-3 bg-muted/20 p-3 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
            {!visible.length && <p className="p-6 text-center text-sm text-muted-foreground">No questions match this filter.</p>}
            {visible.map(index => {
              const q = questions[index];
              const checked = selected.includes(index);
              const key = String(q.correctAnswer ?? '').trim().toUpperCase();
              return <article key={q._id ?? index} className={'rounded-xl border bg-card p-3 ' + (checked ? 'border-primary ring-1 ring-primary' : '')}>
                <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
                  <label className="flex cursor-pointer items-center gap-2 font-semibold">
                    <input type="checkbox" className="size-4" checked={checked} onChange={() => setSelected(checked ? selected.filter(i => i !== index) : [...selected,index])}/>
                    Question {index+1}
                  </label>
                  <span draggable title="Drag to a chapter" className="cursor-grab rounded border px-2 py-1 text-xs"
                    onDragStart={e => {dragged.current=checked ? selected : [index]; e.dataTransfer.setData('text/plain',String(index+1));}}
                    onDragEnd={() => { dragged.current=[]; }}>⠿ Drag</span>
                  <span className="ml-auto break-words rounded-md bg-muted px-2 py-1 text-xs">{assigned[index] ? label(assigned[index]) : 'Unassigned'}</span>
                </div>
                <QuestionDetails q={{questionText:q.questionText ?? '', questionImageUrl:q.questionImageUrl ?? '', options:q.options ?? [],
                  optionImageUrls:q.optionImageUrls ?? [], correctIndex:/^[A-Z]$/.test(key) ? key.charCodeAt(0)-65 : -1,
                  explanation:q.explanation ?? '', explanationImageUrl:q.explanationImageUrl ?? ''}}/>
                {key && !/^[A-Z]$/.test(key) && <p className="text-sm">Saved answer · {q.correctAnswer}</p>}
              </article>;
            })}
          </div>
        </section>
      </fieldset>
      <footer className="space-y-2 border-t bg-card p-3">
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="min-w-0 flex-auto break-words font-medium">{target ? label(target) : 'Choose a destination chapter'}</span>
          <Button type="button" size="sm" disabled={busy || !selected.length || !target} onClick={() => assign(selected,target)}>Assign selected ({selected.length})</Button>
          <Button type="button" size="sm" variant="outline" disabled={busy || history.length < 2} onClick={undo}>Undo</Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span role="status" className="mr-auto text-sm">{count}/{questions.length} assigned</span>
          <progress className="hidden w-40 sm:block" max={questions.length || 1} value={count} aria-label="Assignment progress"/>
          <Button type="button" size="sm" variant="ghost" disabled={busy} onClick={leave}>Back</Button>
          <Button type="button" size="sm" disabled={busy || !ready} onClick={() => void save()}>{busy ? 'Saving…' : 'Save Classification Only'}</Button>
        </div>
      </footer>
    </DialogContent>
  </Dialog>;
}
