import React, { useState, useEffect, useRef } from "react";
import { 
  MessageSquare, 
  Search, 
  Star, 
  Archive, 
  Settings, 
  Edit, 
  Undo2, 
  StickyNote, 
  Trash2, 
  Download, 
  Upload, 
  Languages, 
  Palette, 
  Sun, 
  Moon, 
  Check, 
  ArrowLeft, 
  MoreVertical, 
  ChevronRight, 
  Clock, 
  ShieldCheck, 
  Plus, 
  FileCode, 
  Copy, 
  FolderLock, 
  PhoneCall,
  Menu,
  Sparkles,
  Calendar,
  History,
  SlidersHorizontal,
  User,
  Info,
  X,
  Pin,
  Share2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { androidCodebase, SourceFile } from "./androidCodebase";

// Mock SMS Message interfaces
interface SimulatedEditHistory {
  historyId: number;
  originalMessageId: number;
  previousBody: string;
  previousTimestamp: string; // ISO String
  editedAt: string; // ISO String when saved
  revisionNumber: number;
}

interface SimulatedSmsMessage {
  localId: number;
  threadId: number;
  address: string;
  senderName: string;
  originalBody: string;
  editedBody: string | null;
  originalTimestamp: string; // ISO String
  editedTimestamp: string | null; // ISO String
  isEdited: boolean;
  isArchived: boolean;
  isFavorite: boolean;
  userNote: string | null;
  editHistory?: SimulatedEditHistory[];
}

// Persisted configuration settings inside the simulator
interface SimSettings {
  isDarkTheme: boolean;
  fontSize: "Small" | "Normal" | "Large";
  isRtl: boolean;
  themeHue: "Slate" | "Sage" | "Coral" | "Cobalt" | "Orange";
  isDefaultSmsApp: boolean;
}

// Local storage backup metadata structures
interface SimDbBackup {
  id: string;
  timestamp: string;
  recordCount: number;
  data: string;
}

// Default initial preloaded messages for typical threads
const DEFAULT_MOCK_MESSAGES: SimulatedSmsMessage[] = [
  {
    localId: 1001,
    threadId: 101,
    address: "+14155552671",
    senderName: "Alice Johnson",
    originalBody: "Hey! Are we still on for lunch at 1:00 PM today? Let me know!",
    editedBody: null,
    originalTimestamp: "2026-06-19T09:15:00-07:00",
    editedTimestamp: null,
    isEdited: false,
    isArchived: false,
    isFavorite: true,
    userNote: null
  },
  {
    localId: 1002,
    threadId: 101,
    address: "+14155552671",
    senderName: "Alice Johnson",
    originalBody: "Yes, actually. See you at the Italian bistro near the park.",
    editedBody: null,
    originalTimestamp: "2026-06-19T09:45:00-07:00",
    editedTimestamp: null,
    isEdited: false,
    isArchived: false,
    isFavorite: false,
    userNote: null
  },
  {
    localId: 1003,
    threadId: 102,
    address: "+989123456789",
    senderName: "بابک راد",
    originalBody: "سلام دوست من، فردا ساعت ۵ جلسه هماهنگ شد. فراموش نکنی!",
    editedBody: null,
    originalTimestamp: "2026-06-18T14:30:00-07:00",
    editedTimestamp: null,
    isEdited: false,
    isArchived: false,
    isFavorite: false,
    userNote: null
  },
  {
    localId: 1004,
    threadId: 102,
    address: "+989123456789",
    senderName: "بابک راد",
    originalBody: "فایل‌های پروژه را هم با خودت بیار که نهایی کنیم کار رو.",
    editedBody: null,
    originalTimestamp: "2026-06-18T14:32:00-07:00",
    editedTimestamp: null,
    isEdited: false,
    isArchived: false,
    isFavorite: true,
    userNote: null
  },
  {
    localId: 1005,
    threadId: 103,
    address: "BankVanguard",
    senderName: "Vanguard Security",
    originalBody: "SECURITY ALERT: Use 821944 to finalize your online payment transaction. Do not share.",
    editedBody: "SECURITY ALERT: Use 999999 to finalize your online payment transaction. Action completed successfully.",
    originalTimestamp: "2026-06-15T10:41:00-07:00",
    editedTimestamp: "2026-06-15T10:46:00-07:00",
    isEdited: true,
    isArchived: false,
    isFavorite: false,
    userNote: "Corrected transaction authorization token to record accurate records of testing.",
    editHistory: [
      {
        historyId: 201,
        originalMessageId: 1005,
        previousBody: "SECURITY ALERT: Use 821944 to finalize your online payment transaction. Do not share.",
        previousTimestamp: "2026-06-15T10:41:00-07:00",
        editedAt: "2026-06-15T10:43:00-07:00",
        revisionNumber: 1
      }
    ]
  },
  {
    localId: 1006,
    threadId: 104,
    address: "+12025550143",
    senderName: "Mom",
    originalBody: "Sweetheart, remember to buy some milk on your way home. Love you!",
    editedBody: null,
    originalTimestamp: "2026-06-19T08:15:00-07:00",
    editedTimestamp: null,
    isEdited: false,
    isArchived: false,
    isFavorite: false,
    userNote: null
  },
  {
    localId: 1007,
    threadId: 105,
    address: "+989357654321",
    senderName: "زهرا کریمی",
    originalBody: "امیدوارم روز خوبی داشته باشی! کتابی که امانت گرفته بودم را فردا پس می‌دهم.",
    editedBody: null,
    originalTimestamp: "2026-06-19T10:00:00-07:00",
    editedTimestamp: null,
    isEdited: false,
    isArchived: false,
    isFavorite: false,
    userNote: null
  }
];

// Localization Dictionary
const translations: Record<string, Record<string, string>> = {
  en: {
    appTitle: "SMS Editor",
    inbox: "Inbox",
    favorites: "Favorites",
    archived: "Archived",
    settings: "Settings",
    export: "Export",
    exportCenter: "HTML Export Center",
    exportTitle: "Export Conversations to HTML",
    optionsTitle: "Export Options Customizer",
    themeLabel: "Export Stylesheet Theme",
    themeAdaptive: "Adaptive (System default)",
    includeOriginal: "Include original message texts",
    includeEdited: "Include customized and modified edits",
    includeTimestamps: "Include full custom timestamps",
    includeMemos: "Include private memos/notes",
    saveLocalBtn: "Save HTML Locally",
    shareBtn: "Share HTML Export",
    searchPlaceholder: "Search conversations...",
    noMessages: "No conversations found",
    noArchived: "No archived messages",
    noFavs: "No active favorites",
    senderLabel: "Sender",
    dateLabel: "Timestamp",
    editedBadge: "Edited",
    sortBy: "Sort by",
    sortNewest: "Newest first",
    sortOldest: "Oldest first",
    sortSender: "Sender name",
    backBtn: "Back",
    archiveAction: "Archive thread",
    unarchiveAction: "Unarchive thread",
    sheetTitle: "SMS Actions",
    editMessageAction: "Overwrite Display Text",
    revertMessageAction: "Revert Overrides",
    markFavoriteAction: "Favorite Message",
    unmarkFavoriteAction: "Unfavorite Message",
    personalNoteAction: "Add Personal Note",
    editNoteAction: "Edit Personal Note",
    deleteAction: "Delete Record",
    closeAction: "Cancel",
    editModalTitle: "Alter SMS Data Layer",
    inputTextLabel: "Local Overwrite Body Text",
    inputTimestampLabel: "Adjust Local Display Hour",
    saveChangesBtn: "Save Changes",
    warningTitle: "Original Intact State",
    warningDesc: "The original SMS data is preserved. Modifications are kept strictly in local encrypted system memory.",
    confirmTitle: "Security Signature",
    confirmDesc: "Do you confirm securing this modified text view? It will be safely logged with local secure encryption wrappers.",
    confirmYes: "Yes, Apply Overwrite",
    noteModalTitle: "Private Message Memo",
    noteHelper: "Enter audit notes, private tags, or context reminders for this SMS record.",
    saveNoteBtn: "Save Personal Memo",
    defaultAppRequired: "Default App Required",
    defaultAppDesc: "To receive incoming SMS feeds offline, register SMS Editor as your main messaging handler.",
    setDefaultBtn: "Set Default",
    isDefaultAppBanner: "System Permission Configured",
    smsRoleGranted: "Registered as Default App on Device",
    appThemes: "Theme Preference",
    themeLight: "Light mode",
    themeDark: "Dark mode",
    fontSizeControl: "Display Font Sizing",
    fontSmall: "Small",
    fontMedium: "Medium",
    fontLarge: "Large",
    appLanguage: "Language Preference",
    accentColor: "Accent Color Hue",
    backupTitle: "Database Backups",
    backupBtn: "Create Snapshot",
    restoreBtn: "Restore Data",
    downloadBackup: "Download JSON file",
    uploadBackup: "Restore JSON Backup",
    originalText: "Original Message Text:",
    editedText: "Modified Text Overwrite:",
    noteAddedHeader: "Private Attachment Note:"
  },
  fa: {
    appTitle: "ویرایشگر پیامک",
    inbox: "صندوق ورودی",
    favorites: "علاقه‌مندی‌ها",
    archived: "بایگانی شده",
    settings: "تنظیمات",
    export: "خروجی",
    exportCenter: "مرکز خروجی HTML",
    exportTitle: "استخراج گفتگوها به صورت فایل HTML",
    optionsTitle: "شخصی‌سازی تنظیمات خروجی",
    themeLabel: "پوسته ظاهری فایل خروجی",
    themeAdaptive: "تطبیقی با سیستم (طراحی خودکار)",
    includeOriginal: "شامل متن پیامک اصلی",
    includeEdited: "شامل متن شخصی‌سازی و اصلاح‌شده",
    includeTimestamps: "شامل جزئیات پیامک و مهر زمانی",
    includeMemos: "شامل یادداشت‌های خصوصی",
    saveLocalBtn: "ذخیره لوکال فایل HTML",
    shareBtn: "اشتراک‌گذاری فایل HTML",
    searchPlaceholder: "جستجوی پیام‌ها یا مخاطبین...",
    noMessages: "پیامکی یافت نشد",
    noArchived: "آرشیو خالی است",
    noFavs: "پیام برگزیده‌ای موجود نیست",
    senderLabel: "مخاطب",
    dateLabel: "زمان پیامک",
    editedBadge: "ویرایش شده",
    sortBy: "مرتب‌سازی بر اساس:",
    sortNewest: "جدیدترین‌ها",
    sortOldest: "قدیمی‌ترین‌ها",
    sortSender: "نام مخاطب",
    backBtn: "بازگشت",
    archiveAction: "بایگانی گفتگو",
    unarchiveAction: "خروج گفتگو از آرشیو",
    sheetTitle: "عملیات فرعی پیامک",
    editMessageAction: "بازنویسی متن نمایش",
    revertMessageAction: "حذف تغییرات و بازگشت",
    markFavoriteAction: "افزودن به علاقه‌مندی‌ها",
    unmarkFavoriteAction: "حذف از علاقه‌مندی‌ها",
    personalNoteAction: "افزودن یادداشت شخصی",
    editNoteAction: "ویرایش یادداشت شخصی",
    deleteAction: "حذف کلی رکورد",
    closeAction: "انصراف",
    editModalTitle: "تغییر و بازنویسی اطلاعات لایه پیام",
    inputTextLabel: "متن بازنویسی شده پیامک",
    inputTimestampLabel: "تغییر ساعت نمایش لوکال",
    saveChangesBtn: "اعمال تغییرات",
    warningTitle: "حفظ هویت اصلی سند",
    warningDesc: "اطلاعات اصلی پیام اپراتور دست‌نخورده مانده و اصلاحات صرفاً در لایه نمایشی دستگاه بصورت کدگذاری‌شده ذخیره می‌شود.",
    confirmTitle: "تاییدیه امنیتی سیستم",
    confirmDesc: "آیا نسبت به رمزنگاری و ثبت نسخه ویرایش‌شده اطمینان دارید؟ تغییرات بلافاصله اعمال می‌شوند.",
    confirmYes: "بله، ذخیره و رمزنگاری شود",
    noteModalTitle: "یادداشت حاشیه‌ای پیامک",
    noteHelper: "یادداشت، توضیحات ممیزی یا برچسب دلخواه خود را برای این پیامک بنویسید.",
    saveNoteBtn: "ذخیره یادداشت شخصی",
    defaultAppRequired: "انتخاب به عنوان برنامه پیش‌فرض",
    defaultAppDesc: "برای دریافت فوری پیامک‌ها در این پلتفرم، باید برنامه را به عنوان کنترل‌کننده پیش‌فرض انتخاب کنید.",
    setDefaultBtn: "تنظیم به عنوان پیش‌فرض",
    isDefaultAppBanner: "مجوزهای سیستمی تایید شد",
    smsRoleGranted: "برنامه با موفقیت به عنوان سرویس‌دهنده پیش‌فرض پیامک ثبت شد",
    appThemes: "پوسته برنامه‌",
    themeLight: "حالت روز (روشن)",
    themeDark: "حالت شب (تاریک)",
    fontSizeControl: "اندازه قلم متون پیامک",
    fontSmall: "کوچک",
    fontMedium: "متوسط",
    fontLarge: "بزرگ",
    appLanguage: "تنظیم زبان سیستم",
    accentColor: "تم رنگی هماهنگ (Material You)",
    backupTitle: "پشتیبان‌گیری محلی دیتابیس",
    backupBtn: "بارگذاری نسخه پشتیبان جدید",
    restoreBtn: "بارگردانی نسخه قبلی",
    downloadBackup: "دریافت فایل پشتیبان JSON",
    uploadBackup: "بازیابی فایل پشتیبان خارجی",
    originalText: "متن اولیه پیامک:",
    editedText: "متن ویرایش شده و جایگزین:",
    noteAddedHeader: "پی‌نوشت حاشیه‌ای ثبت شده:"
  }
};

export default function App() {
  // --- STATE LAYER FOR SMS SIMULATOR ---
  const [messages, setMessages] = useState<SimulatedSmsMessage[]>(() => {
    const saved = localStorage.getItem("sim_sms_messages");
    return saved ? JSON.parse(saved) : DEFAULT_MOCK_MESSAGES;
  });

  const [settings, setSettings] = useState<SimSettings>(() => {
    const saved = localStorage.getItem("sim_sms_settings");
    if (saved) return JSON.parse(saved);
    return {
      isDarkTheme: true,
      fontSize: "Normal",
      isRtl: false,
      themeHue: "Cobalt",
      isDefaultSmsApp: false
    };
  });

  const [backups, setBackups] = useState<SimDbBackup[]>(() => {
    const saved = localStorage.getItem("sim_sms_backups");
    if (saved) return JSON.parse(saved);
    return [
      {
        id: "backup-auto-01",
        timestamp: "2026-06-18 16:30",
        recordCount: DEFAULT_MOCK_MESSAGES.length,
        data: JSON.stringify(DEFAULT_MOCK_MESSAGES)
      }
    ];
  });

  const [currentTab, setCurrentTab] = useState<"inbox" | "favorites" | "archived" | "settings" | "export">("inbox");
  const [selectedThreadId, setSelectedThreadId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortingOption, setSortingOption] = useState<"newest" | "oldest" | "sender">("newest");
  const [filterCategory, setFilterCategory] = useState<"all" | "starred" | "with_notes" | "edited" | "archived">("all");
  const [conversationSearchQuery, setConversationSearchQuery] = useState("");
  
  // Interactive Overlays
  const [activeBottomSheetMsg, setActiveBottomSheetMsg] = useState<SimulatedSmsMessage | null>(null);
  const [editingMsg, setEditingMsg] = useState<SimulatedSmsMessage | null>(null);
  const [memosMsg, setMemosMsg] = useState<SimulatedSmsMessage | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<boolean>(false);
  
  // Editing buffer states
  const [editTextBuffer, setEditTextBuffer] = useState("");
  const [editTimeBuffer, setEditTimeBuffer] = useState("");
  const [editDatePart, setEditDatePart] = useState("");
  const [editTimePart, setEditTimePart] = useState("");
  const [editNoteBuffer, setEditNoteBuffer] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [expandedHistoryMsgId, setExpandedHistoryMsgId] = useState<number | null>(null);

  // HTML Export State Properties
  const [exportTheme, setExportTheme] = useState<"light" | "dark" | "adaptive">("adaptive");
  const [exportIncludeOriginal, setExportIncludeOriginal] = useState<boolean>(true);
  const [exportIncludeEdited, setExportIncludeEdited] = useState<boolean>(true);
  const [exportIncludeTimestamps, setExportIncludeTimestamps] = useState<boolean>(true);
  const [exportIncludeMemos, setExportIncludeMemos] = useState<boolean>(true);
  const [exportIncludeSenderInfo, setExportIncludeSenderInfo] = useState<boolean>(true);
  const [exportIncludeFavStarred, setExportIncludeFavStarred] = useState<boolean>(true);
  const [exportSelectedThreads, setExportSelectedThreads] = useState<number[]>([]);
  const [showExportOptionsDialog, setShowExportOptionsDialog] = useState<boolean>(false);

  const [permissionPromptOpen, setPermissionPromptOpen] = useState(false);
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [tempNotification, setTempNotification] = useState<string | null>(null);

  // --- SOURCE CODE EXPLORER STATE ---
  const [selectedSdkFile, setSelectedSdkFile] = useState<SourceFile>(androidCodebase[0]);
  const [searchTermCode, setSearchTermCode] = useState("");
  const [copiedFileIndex, setCopiedFileIndex] = useState<boolean>(false);
  const [searchCodeActive, setSearchCodeActive] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync state to local storage
  useEffect(() => {
    localStorage.setItem("sim_sms_messages", JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem("sim_sms_settings", JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem("sim_sms_backups", JSON.stringify(backups));
  }, [backups]);

  const t = settings.isRtl ? translations.fa : translations.en;

  // --- PERSISTENT NOTIFICATIONS ---
  const triggerNotification = (msg: string) => {
    setTempNotification(msg);
    setTimeout(() => {
      setTempNotification((prev) => (prev === msg ? null : prev));
    }, 3800);
  };

  // --- SIMULATION DATABASE METHODS ---
  const handleToggleFavorite = (msg: SimulatedSmsMessage) => {
    setMessages((prev) =>
      prev.map((m) => (m.localId === msg.localId ? { ...m, isFavorite: !m.isFavorite } : m))
    );
    setActiveBottomSheetMsg(null);
    triggerNotification(msg.isFavorite ? "Removed from Favorites" : "Added to Favorites");
  };

  const handleToggleArchiveThread = (threadId: number, archiveState: boolean) => {
    setMessages((prev) =>
      prev.map((m) => (m.threadId === threadId ? { ...m, isArchived: archiveState } : m))
    );
    setSelectedThreadId(null);
    triggerNotification(archiveState ? "Thread moved to Archived" : "Thread returned to active Inbox");
  };

  const handleDeleteMessage = (msg: SimulatedSmsMessage) => {
    const updated = messages.filter((m) => m.localId !== msg.localId);
    setMessages(updated);
    setActiveBottomSheetMsg(null);
    triggerNotification("Message deleted successfully");
  };

  const handleRevertMessage = (msg: SimulatedSmsMessage) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.localId === msg.localId
          ? { ...m, editedBody: null, editedTimestamp: null, isEdited: false, userNote: null, editHistory: [] }
          : m
      )
    );
    setActiveBottomSheetMsg(null);
    triggerNotification("Restored message to original state");
  };

  const getLocalDatePart = (isoString: string) => {
    try {
      const d = new Date(isoString);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");
      return `${yyyy}-${mm}-${dd}`;
    } catch (e) {
      return "";
    }
  };

  const getLocalTimePart = (isoString: string) => {
    try {
      const d = new Date(isoString);
      const hh = String(d.getHours()).padStart(2, "0");
      const mm = String(d.getMinutes()).padStart(2, "0");
      return `${hh}:${mm}`;
    } catch (e) {
      return "";
    }
  };

  const openEditModal = (msg: SimulatedSmsMessage) => {
    setEditingMsg(msg);
    setEditTextBuffer(msg.editedBody !== null ? msg.editedBody : msg.originalBody);
    
    const activeTime = msg.editedTimestamp !== null ? msg.editedTimestamp : msg.originalTimestamp;
    setEditDatePart(getLocalDatePart(activeTime));
    setEditTimePart(getLocalTimePart(activeTime));
    setValidationError(null);
    setActiveBottomSheetMsg(null);
  };

  const submitEditChanges = () => {
    if (!editingMsg) return;
    
    // Validate text: must not be empty!
    if (!editTextBuffer.trim()) {
      setValidationError(settings.isRtl ? "متن پیامک نمی‌تواند خالی باشد." : "SMS message text cannot be empty.");
      return;
    }
    // Validate date and time: must be entered!
    if (!editDatePart || !editTimePart) {
      setValidationError(settings.isRtl ? "لطفاً تاریخ و زمان معتبری وارد کنید." : "Please enter a valid Custom Date and Custom Time.");
      return;
    }
    
    try {
      const combined = new Date(`${editDatePart}T${editTimePart}`);
      if (isNaN(combined.getTime())) {
        setValidationError(settings.isRtl ? "تاریخ یا زمان نامعتبر است." : "Date or Time format is invalid.");
        return;
      }
      
      setValidationError(null);
      setConfirmDialog(true);
    } catch (err) {
      setValidationError(settings.isRtl ? "تاریخ یا زمان نامعتبر است." : "Date or Time format is invalid.");
    }
  };

  const saveConfirmedEdit = () => {
    if (!editingMsg) return;
    
    const combinedIso = new Date(`${editDatePart}T${editTimePart}`).toISOString();
    
    setMessages((prev) =>
      prev.map((m) => {
        if (m.localId !== editingMsg.localId) return m;
        
        // 1. Prepare new edit history list
        const history = m.editHistory ? [...m.editHistory] : [];
        
        // 2. Add current active edited state to history (or original state if not edited yet)
        const revisNum = history.length + 1;
        const prevBody = m.editedBody !== null ? m.editedBody : m.originalBody;
        const prevTime = m.editedTimestamp !== null ? m.editedTimestamp : m.originalTimestamp;
        
        history.push({
          historyId: Date.now() + Math.floor(Math.random() * 1000),
          originalMessageId: m.localId,
          previousBody: prevBody,
          previousTimestamp: prevTime,
          editedAt: new Date().toISOString(),
          revisionNumber: revisNum
        });
        
        return {
          ...m,
          editedBody: editTextBuffer,
          editedTimestamp: combinedIso,
          isEdited: true,
          editHistory: history
        };
      })
    );
    setConfirmDialog(false);
    setEditingMsg(null);
    triggerNotification("SMS updated & historical version locked securely!");
  };

  const openMemosModal = (msg: SimulatedSmsMessage) => {
    setMemosMsg(msg);
    setEditNoteBuffer(msg.userNote || "");
    setActiveBottomSheetMsg(null);
  };

  const saveMemosChanges = () => {
    if (!memosMsg) return;
    setMessages((prev) =>
      prev.map((m) => (m.localId === memosMsg.localId ? { ...m, userNote: editNoteBuffer.trim() || null } : m))
    );
    setMemosMsg(null);
    triggerNotification("Private audit tag saved");
  };

  // --- BACKUP ACTIONS ---
  const handleCreateSnapshot = () => {
    const timestamp = new Date().toISOString().replace("T", " ").substring(0, 16);
    const newBackup: SimDbBackup = {
      id: "backup-user-" + Date.now().toString().substring(7),
      timestamp,
      recordCount: messages.length,
      data: JSON.stringify(messages)
    };
    setBackups((prev) => [newBackup, ...prev]);
    triggerNotification("Locally stored dynamic database snapshot created!");
  };

  const handleApplyBackup = (b: SimDbBackup) => {
    const dataList = JSON.parse(b.data);
    setMessages(dataList);
    triggerNotification(`Database successfully restored from ${b.timestamp}`);
  };

  const handleDownloadBackupFile = (b: SimDbBackup) => {
    const blob = new Blob([b.data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `SmsEditor_Backup_${b.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    triggerNotification("Backup JSON file exported successfully");
  };

  const handleImportJsonFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const data = JSON.parse(text);
        if (Array.isArray(data) && data.length > 0 && "originalBody" in data[0]) {
          setMessages(data);
          // add to history
          const timestamp = new Date().toISOString().replace("T", " ").substring(0, 16);
          const newBackup: SimDbBackup = {
            id: "backup-import-" + Date.now().toString().substring(7),
            timestamp,
            recordCount: data.length,
            data: text
          };
          setBackups((prev) => [newBackup, ...prev]);
          triggerNotification("Imported SMS Database is fully online!");
        } else {
          alert("Invalid recovery file structure");
        }
      } catch (err) {
        alert("Parser error: incorrect file encoding");
      }
    };
    reader.readAsText(file);
  };

  // --- SOURCE FILES HANDLERS ---
  const handleCopyCodeText = () => {
    navigator.clipboard.writeText(selectedSdkFile.code);
    setCopiedFileIndex(true);
    setTimeout(() => setCopiedFileIndex(false), 2000);
  };

  const handleDownloadSourceFileSingle = (file: SourceFile) => {
    const blob = new Blob([file.code], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadWholeCodebaseZip = () => {
    let outputText = "========================================================================\n";
    outputText += "                 SMS EDITOR - BUILDABLE ANDROID CORE CODEBASE\n";
    outputText += "========================================================================\n\n";
    androidCodebase.forEach((file) => {
      outputText += `\nFILE: ${file.name}\n`;
      outputText += `PATH: ${file.path}\n`;
      outputText += `DESCRIPTION: ${file.description}\n`;
      outputText += `------------------------------------------------------------------------\n`;
      outputText += file.code;
      outputText += `\n\n========================================================================\n`;
    });

    const blob = new Blob([outputText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "com_freeman_smseditor_all_sources.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const getContactAvatarColor = (name: string, isWhiteTheme: boolean) => {
    if (isWhiteTheme) {
      const colors = [
        "bg-[#fdeded] text-[#c62828] border-[#ef9a9a]/40",
        "bg-[#e8f5e9] text-[#2e7d32] border-[#a5d6a7]/40",
        "bg-[#e0f2fe] text-[#0369a1] border-[#7dd3fc]/40",
        "bg-[#fef3c7] text-[#b45309] border-[#fde047]/40",
        "bg-[#fae8ff] text-[#a21caf] border-[#f5d0fe]/40",
        "bg-[#f3e8ff] text-[#6b21a8] border-[#e9d5ff]/40",
        "bg-[#ffe4e6] text-[#be123c] border-[#fecdd3]/40"
      ];
      let sum = 0;
      for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
      return colors[sum % colors.length];
    } else {
      const colors = [
        "bg-red-950/45 text-red-300 border-red-500/20",
        "bg-emerald-950/45 text-emerald-300 border-emerald-500/20",
        "bg-sky-950/45 text-sky-300 border-sky-500/20",
        "bg-amber-950/45 text-amber-300 border-amber-500/20",
        "bg-fuchsia-950/45 text-fuchsia-300 border-fuchsia-500/20",
        "bg-violet-950/45 text-violet-300 border-violet-500/20",
        "bg-rose-950/45 text-rose-300 border-rose-500/20"
      ];
      let sum = 0;
      for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
      return colors[sum % colors.length];
    }
  };

  const generateHtmlExport = (
    threadsToExport: Array<{ threadId: number; senderName: string; address: string; messages: SimulatedSmsMessage[] }>,
    options: {
      theme: "light" | "dark" | "adaptive";
      includeOriginal: boolean;
      includeEdited: boolean;
      includeTimestamps: boolean;
      includeMemos: boolean;
      includeSenderInfo: boolean;
      includeFavStarred: boolean;
    }
  ) => {
    let threadsHtml = "";
    let conversationsHtml = "";

    threadsToExport.forEach((th) => {
      const initials = th.senderName.trim().split(" ").map(w => w[0]).join("").slice(0, 2);
      
      threadsHtml += `
      <div id="thread-${th.threadId}" class="thread-item" onclick="selectThread(${th.threadId})">
        <div class="avatar">${initials}</div>
        <div class="thread-info">
          <div class="thread-name">${th.senderName}</div>
          <div class="thread-meta">${th.address}</div>
        </div>
      </div>`;

      conversationsHtml += `
      <div id="chat-${th.threadId}" class="conversation-view">
        <div class="chat-header">
          <div class="avatar">${initials}</div>
          <div>
            <h2 style="font-size: 18px; font-weight: 800; margin: 0;">${th.senderName}</h2>
            <p style="font-size: 12px; color: var(--text-muted); margin: 4px 0 0 0;">${th.address}</p>
          </div>
        </div>
        
        <div class="messages-list" style="display: flex; flex-direction: column; gap: 12px;">`;

      // Order messages by date ascending (msg order preservation!)
      const orderedMsgs = [...th.messages].sort((a, b) => new Date(a.originalTimestamp).getTime() - new Date(b.originalTimestamp).getTime());

      orderedMsgs.forEach(msg => {
        const isSenderAlice = msg.address === "+14155552671" || msg.address === "+989123456789";
        const rowClass = isSenderAlice ? "incoming" : "outgoing";
        
        let bodyToDisplay = "";
        if (msg.isEdited) {
          if (options.includeEdited) {
            bodyToDisplay = msg.editedBody || msg.originalBody;
          } else if (options.includeOriginal) {
            bodyToDisplay = msg.originalBody;
          }
        } else {
          bodyToDisplay = msg.originalBody;
        }

        const dateString = options.includeTimestamps 
          ? new Date(msg.editedTimestamp || msg.originalTimestamp).toLocaleString() 
          : "";

        conversationsHtml += `
          <div class="message-row ${rowClass}">
            <div style="display: flex; flex-direction: column; max-width: 72%;">
              <div class="message-bubble">
                <div class="message-text">${bodyToDisplay}</div>
                ${msg.isEdited && options.includeOriginal && options.includeEdited ? `
                  <div class="original-tag">
                    Original: ${msg.originalBody}
                  </div>
                ` : ""}
              </div>
              
              <div class="timestamp">
                ${options.includeTimestamps ? `<span>${dateString}</span>` : ""}
                ${options.includeFavStarred && msg.isFavorite ? `<span class="star-icon">★</span>` : ""}
                ${msg.isEdited ? `<span class="edited-indicator">Edited</span>` : ""}
              </div>

              ${options.includeMemos && msg.userNote ? `
                <div class="memo-card">
                  <div>${msg.userNote}</div>
                </div>
              ` : ""}
            </div>
          </div>
        `;
      });

      conversationsHtml += `
        </div>
      </div>`;
    });

    const htmlTemplate = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SMS Conversations Archive</title>
  <style>
    :root {
      --bg: ${options.theme === "dark" ? "#0f172a" : "#f8fafc"};
      --panel-bg: ${options.theme === "dark" ? "#1e293b" : "#ffffff"};
      --border: ${options.theme === "dark" ? "#334155" : "#e2e8f0"};
      --text: ${options.theme === "dark" ? "#f8fafc" : "#0f172a"};
      --text-muted: ${options.theme === "dark" ? "#94a3b8" : "#64748b"};
      --bubble-incoming: ${options.theme === "dark" ? "#334155" : "#f1f5f9"};
      --bubble-incoming-text: ${options.theme === "dark" ? "#f8fafc" : "#0f172a"};
      --bubble-outgoing: #0b57d0;
      --bubble-outgoing-text: #ffffff;
      --memo-bg: ${options.theme === "dark" ? "#422006" : "#fef9c3"};
      --memo-border: ${options.theme === "dark" ? "#78350f" : "#fef08a"};
      --memo-text: ${options.theme === "dark" ? "#fef3c7" : "#713f12"};
      --badge-bg: ${options.theme === "dark" ? "#78350f" : "#fef3c7"};
      --badge-text: ${options.theme === "dark" ? "#fef3c7" : "#b45309"};
      --star-color: #facc15;
      --accent: #4f46e5;
    }

    ${options.theme === "adaptive" ? `
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #0f172a;
        --panel-bg: #1e293b;
        --border: #334155;
        --text: #f8fafc;
        --text-muted: #94a3b8;
        --bubble-incoming: #334155;
        --bubble-incoming-text: #f8fafc;
        --memo-bg: #422006;
        --memo-border: #78350f;
        --memo-text: #fef3c7;
        --badge-bg: #78350f;
        --badge-text: #fef3c7;
      }
    }
    ` : ""}

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      background-color: var(--bg);
      color: var(--text);
      display: flex;
      flex-direction: column;
      height: 100vh;
      overflow: hidden;
    }

    header {
      background-color: var(--panel-bg);
      border-bottom: 1px solid var(--border);
      padding: 16px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-shrink: 0;
    }

    .header-logo {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .logo-badge {
      background-color: var(--bubble-outgoing);
      color: white;
      padding: 6px 12px;
      border-radius: 8px;
      font-weight: 800;
      font-size: 14px;
    }

    .header-title h1 {
      font-size: 16px;
      font-weight: 800;
    }

    .header-title p {
      font-size: 11px;
      color: var(--text-muted);
    }

    .mode-toggle-btn {
      background-color: var(--bubble-incoming);
      border: 1px solid var(--border);
      color: var(--text);
      padding: 8px 14px;
      border-radius: 10px;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
    }

    .container {
      display: flex;
      flex: 1;
      overflow: hidden;
    }

    .sidebar {
      width: 320px;
      background-color: var(--panel-bg);
      border-right: 1px solid var(--border);
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
    }

    .sidebar-header {
      padding: 16px;
      border-bottom: 1px solid var(--border);
      font-size: 11px;
      font-weight: bold;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: var(--text-muted);
    }

    .thread-item {
      padding: 16px;
      border-bottom: 1px solid var(--border);
      cursor: pointer;
      transition: background-color 0.15s;
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .thread-item:hover {
      background-color: var(--bubble-incoming);
    }

    .thread-item.active {
      background-color: rgba(79, 70, 229, 0.1);
      border-left: 4px solid var(--accent);
    }

    .avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background-color: var(--accent);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
      font-size: 14px;
      text-transform: uppercase;
    }

    .thread-info {
      flex: 1;
      min-width: 0;
    }

    .thread-name {
      font-weight: bold;
      font-size: 13px;
      margin-bottom: 2px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .thread-meta {
      font-size: 11px;
      color: var(--text-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .main-chat {
      flex: 1;
      display: flex;
      flex-direction: column;
      background-color: var(--bg);
      overflow-y: auto;
      padding: 24px;
    }

    .conversation-view {
      display: none;
      max-width: 800px;
      margin: 0 auto;
      width: 100%;
    }

    .conversation-view.active {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .chat-header {
      padding: 16px 0;
      border-bottom: 1px solid var(--border);
      margin-bottom: 24px;
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .message-row {
      display: flex;
      width: 100%;
      margin-bottom: 8px;
    }

    .message-row.incoming {
      justify-content: flex-start;
    }

    .message-row.outgoing {
      justify-content: flex-end;
    }

    .message-bubble {
      max-width: 100%;
      padding: 12px 16px;
      border-radius: 18px;
      position: relative;
      font-size: 14px;
      line-height: 1.5;
      box-shadow: 0 1px 2px rgba(0,0,0,0.05);
    }

    .incoming .message-bubble {
      background-color: var(--bubble-incoming);
      color: var(--bubble-incoming-text);
      border-bottom-left-radius: 4px;
    }

    .outgoing .message-bubble {
      background-color: var(--bubble-outgoing);
      color: var(--bubble-outgoing-text);
      border-bottom-right-radius: 4px;
    }

    .message-text {
      white-space: pre-line;
      word-break: break-word;
    }

    .original-tag {
      font-size: 11px;
      opacity: 0.6;
      border-top: 1px dashed rgba(255,255,255,0.25);
      margin-top: 6px;
      padding-top: 6px;
      font-style: italic;
    }
    .incoming .original-tag {
      border-top: 1px dashed var(--border);
    }

    .edited-indicator {
      display: inline-block;
      font-size: 9px;
      font-weight: bold;
      background-color: var(--badge-bg);
      color: var(--badge-text);
      padding: 1px 4px;
      border-radius: 4px;
      margin-left: 6px;
      vertical-align: middle;
      text-transform: uppercase;
    }

    .timestamp {
      font-size: 10px;
      color: var(--text-muted);
      margin-top: 4px;
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .outgoing .timestamp {
      justify-content: flex-end;
    }

    .memo-card {
      background-color: var(--memo-bg);
      border: 1px solid var(--memo-border);
      color: var(--memo-text);
      padding: 10px 14px;
      border-radius: 12px;
      font-size: 12px;
      margin-top: 6px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.02);
      font-style: italic;
      display: flex;
      align-items: flex-start;
      gap: 8px;
    }

    .memo-card::before {
      content: "📌";
      font-style: normal;
    }

    .star-icon {
      color: var(--star-color);
      font-size: 11px;
      margin-left: 4px;
    }

    @media (max-width: 768px) {
      body {
        height: auto;
        overflow: visible;
      }
      .container {
        flex-direction: column;
        height: auto;
      }
      .sidebar {
        width: 100%;
        border-right: none;
        border-bottom: 2px solid var(--border);
      }
      .main-chat {
        padding: 16px;
      }
      .conversation-view {
        display: flex !important;
        flex-direction: column;
        margin-bottom: 40px;
      }
      .chat-header {
        margin-top: 16px;
      }
    }

    @media print {
      body {
        background-color: white !important;
        color: black !important;
      }
      .sidebar, .mode-toggle-btn {
        display: none !important;
      }
      .main-chat {
        display: block !important;
      }
      .conversation-view {
        display: block !important;
        page-break-after: always;
      }
    }
  </style>
</head>
<body>
  <header>
    <div class="header-logo">
      <div class="logo-badge">SMS</div>
      <div class="header-title">
        <h1>Conversations Audit Report</h1>
        <p>Generated by SMS Editor Sandbox // Secure HTML Export</p>
      </div>
    </div>
    <button class="mode-toggle-btn" onclick="toggleTheme()">Toggle Theme</button>
  </header>

  <div class="container">
    <div class="sidebar">
      <div class="sidebar-header">Conversations</div>
      ${threadsHtml}
    </div>

    <div class="main-chat">
      ${conversationsHtml}
    </div>
  </div>

  <script>
    function selectThread(threadId) {
      document.querySelectorAll('.conversation-view').forEach(el => el.classList.remove('active'));
      document.querySelectorAll('.thread-item').forEach(el => el.classList.remove('active'));
      
      const targetChat = document.getElementById('chat-' + threadId);
      if (targetChat) targetChat.classList.add('active');
      
      const targetItem = document.getElementById('thread-' + threadId);
      if (targetItem) targetItem.classList.add('active');
    }

    function toggleTheme() {
      if (document.documentElement.classList.contains('dark-theme')) {
        document.documentElement.classList.remove('dark-theme');
        document.documentElement.style.setProperty('--bg', '#f8fafc');
        document.documentElement.style.setProperty('--panel-bg', '#ffffff');
        document.documentElement.style.setProperty('--border', '#e2e8f0');
        document.documentElement.style.setProperty('--text', '#0f172a');
        document.documentElement.style.setProperty('--text-muted', '#64748b');
        document.documentElement.style.setProperty('--bubble-incoming', '#f1f5f9');
        document.documentElement.style.setProperty('--bubble-incoming-text', '#0f172a');
        document.documentElement.style.setProperty('--memo-bg', '#fef9c3');
        document.documentElement.style.setProperty('--memo-border', '#fef08a');
        document.documentElement.style.setProperty('--memo-text', '#713f12');
        document.documentElement.style.setProperty('--badge-bg', '#fef3c7');
        document.documentElement.style.setProperty('--badge-text', '#b45309');
      } else {
        document.documentElement.classList.add('dark-theme');
        document.documentElement.style.setProperty('--bg', '#0f172a');
        document.documentElement.style.setProperty('--panel-bg', '#1e293b');
        document.documentElement.style.setProperty('--border', '#334155');
        document.documentElement.style.setProperty('--text', '#f8fafc');
        document.documentElement.style.setProperty('--text-muted', '#94a3b8');
        document.documentElement.style.setProperty('--bubble-incoming', '#334155');
        document.documentElement.style.setProperty('--bubble-incoming-text', '#f8fafc');
        document.documentElement.style.setProperty('--memo-bg', '#422006');
        document.documentElement.style.setProperty('--memo-border', '#78350f');
        document.documentElement.style.setProperty('--memo-text', '#fef3c7');
        document.documentElement.style.setProperty('--badge-bg', '#78350f');
        document.documentElement.style.setProperty('--badge-text', '#fef3c7');
      }
    }

    window.addEventListener('DOMContentLoaded', () => {
      const firstItem = document.querySelector('.thread-item');
      if (firstItem && window.innerWidth > 768) {
        firstItem.click();
      }
    });
  </script>
</body>
</html>`;

    return htmlTemplate;
  };

  const handleSaveHtmlLocally = (htmlString: string) => {
    const blob = new Blob([htmlString], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sms_export_${new Date().toISOString().slice(0, 10)}.html`;
    a.click();
    URL.revokeObjectURL(url);
    triggerNotification(settings.isRtl ? "خروجی با موفقیت در سیستم ذخیره شد" : "Saved HTML export locally");
  };

  const handleShareHtml = async (htmlString: string) => {
    const filename = `sms_export_${new Date().toISOString().slice(0, 10)}.html`;
    const blob = new Blob([htmlString], { type: "text/html;charset=utf-8" });
    
    if (navigator.share) {
      try {
        const file = new File([blob], filename, { type: "text/html" });
        await navigator.share({
          files: [file],
          title: "SMS Conversations Export",
          text: "Sharing customized SMS text archive in beautiful HTML format."
        });
        triggerNotification(settings.isRtl ? "با موفقیت به اشتراک گذاشته شد" : "Exported conversations shared successfully");
        return;
      } catch (err) {
        console.error("Native share failed, using fallback", err);
      }
    }
    
    try {
      await navigator.clipboard.writeText(htmlString);
      triggerNotification(settings.isRtl ? "کد فایل HTML در حافظه کپی شد" : "HTML code copied to clipboard (native share unsupported)");
    } catch (err) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      triggerNotification(settings.isRtl ? "دانلود خودکار فایل آغاز شد" : "Downloaded export file (sharing unsupported)");
    }
  };

  const handleToggleFavoriteThread = (threadId: number) => {
    setMessages((prev) => {
      const threadMsgs = prev.filter(m => m.threadId === threadId);
      if (threadMsgs.length === 0) return prev;
      const lastMsg = [...threadMsgs].sort((a, b) => new Date(b.originalTimestamp).getTime() - new Date(a.originalTimestamp).getTime())[0];
      const newFavState = !lastMsg.isFavorite;
      triggerNotification(newFavState ? "Conversation marked as Favorite" : "Conversation unmarked as Favorite");
      return prev.map((m) => m.localId === lastMsg.localId ? { ...m, isFavorite: newFavState } : m);
    });
  };

  const renderHighlightedText = (text: string, search: string) => {
    if (!search || !search.trim()) return <span>{text}</span>;
    try {
      const escaped = search.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
      const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
      return (
        <span>
          {parts.map((part, i) => 
            part.toLowerCase() === search.toLowerCase() ? (
              <mark key={i} className="bg-amber-300 text-slate-900 rounded-sm px-0.5 font-bold font-sans">
                {part}
              </mark>
            ) : (
              part
            )
          )}
        </span>
      );
    } catch (e) {
      return <span>{text}</span>;
    }
  };

  // --- NUMERIC PARSERS FOR RTL STYLING ---
  const convertDigits = (str: string | number) => {
    if (!settings.isRtl) return str.toString();
    const map = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
    return str.toString().replace(/[0-9]/g, (ch) => map[parseInt(ch)] || ch);
  };

  // Helper date rendering
  const renderItemDate = (isoStr: string) => {
    const d = new Date(isoStr);
    const hour = d.getHours();
    const minute = d.getMinutes();
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    const padMin = minute.toString().padStart(2, "0");

    if (settings.isRtl) {
      const pmLabel = hour >= 12 ? "ب.ظ" : "ق.ظ";
      return convertDigits(`${displayHour}:${padMin} ${pmLabel}`);
    }
    return `${displayHour}:${padMin} ${ampm}`;
  };

  const renderFullDateLabel = (isoStr: string) => {
    const d = new Date(isoStr);
    const options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" };
    if (settings.isRtl) {
      return convertDigits(d.toLocaleDateString("fa-IR", { month: "long", day: "numeric" }) + "، " + d.toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" }));
    }
    return d.toLocaleString("en-US", options);
  };

  // Filter & process messaging list
  const activeAndDraftMessages = messages.filter((msg) => !msg.isArchived);
  
  // Group messaging threads
  const conversationThreads = activeAndDraftMessages.reduce((acc: Record<number, SimulatedSmsMessage[]>, item) => {
    if (!acc[item.threadId]) acc[item.threadId] = [];
    acc[item.threadId].push(item);
    return acc;
  }, {});

  // Get most recent message of each grouped thread
  const processedThreadsList = Object.keys(conversationThreads).map((threadIdStr) => {
    const threadIdNum = parseInt(threadIdStr);
    const list = conversationThreads[threadIdNum];
    const sorted = [...list].sort((a, b) => {
      const timestampA = a.editedTimestamp || a.originalTimestamp;
      const timestampB = b.editedTimestamp || b.originalTimestamp;
      return new Date(timestampB).getTime() - new Date(timestampA).getTime();
    });
    return {
      threadId: threadIdNum,
      lastMsg: sorted[0],
      allItems: list
    };
  });

  // Apply visual searches & category filter chips
  const filteredThreads = processedThreadsList.filter((thread) => {
    // Category chips filter
    if (filterCategory === "starred") {
      const hasStar = thread.allItems.some(m => m.isFavorite);
      if (!hasStar) return false;
    } else if (filterCategory === "with_notes") {
      const hasNote = thread.allItems.some(m => m.userNote && m.userNote.trim() !== "");
      if (!hasNote) return false;
    } else if (filterCategory === "edited") {
      const hasEdit = thread.allItems.some(m => m.isEdited);
      if (!hasEdit) return false;
    }

    const item = thread.lastMsg;
    const query = searchQuery.toLowerCase();
    if (!query) return true;

    const hasMatchText = thread.allItems.some(m => {
      const body = (m.editedBody || m.originalBody).toLowerCase();
      return body.includes(query) || 
             m.senderName.toLowerCase().includes(query) ||
             m.address.includes(query);
    });
    return hasMatchText;
  });

  // Apply sorting filters
  const sortedThreads = [...filteredThreads].sort((a, b) => {
    const lastA = a.lastMsg;
    const lastB = b.lastMsg;
    const timeA = new Date(lastA.editedTimestamp || lastA.originalTimestamp).getTime();
    const timeB = new Date(lastB.editedTimestamp || lastB.originalTimestamp).getTime();

    if (sortingOption === "newest") return timeB - timeA;
    if (sortingOption === "oldest") return timeA - timeB;
    if (sortingOption === "sender") return lastA.senderName.localeCompare(lastB.senderName);
    return 0;
  });

  // Favorites messages aggregate
  const favoriteMessagesList = messages.filter((m) => m.isFavorite);

  // Archived messages lists
  const archivedThreads = messages.filter((m) => m.isArchived).reduce((acc: Record<number, SimulatedSmsMessage[]>, item) => {
    if (!acc[item.threadId]) acc[item.threadId] = [];
    acc[item.threadId].push(item);
    return acc;
  }, {});

  const archivedThreadsList = Object.keys(archivedThreads).map((threadIdStr) => {
    const threadIdNum = parseInt(threadIdStr);
    const list = archivedThreads[threadIdNum];
    const sorted = [...list].sort((a, b) => {
      const tA = a.editedTimestamp || a.originalTimestamp;
      const tB = b.editedTimestamp || b.originalTimestamp;
      return new Date(tB).getTime() - new Date(tA).getTime();
    });
    return {
      threadId: threadIdNum,
      lastMsg: sorted[0]
    };
  });

  // Material Theme hue map
  const getThemeHex = (hue: string) => {
    switch (hue) {
      case "Sage": return "emerald";
      case "Coral": return "rose";
      case "Orange": return "amber";
      case "Slate": return "slate";
      case "Cobalt": return "blue";
      default: return "blue";
    }
  };

  const accentColorClass = getThemeHex(settings.themeHue);

  // Dynamic class names based on simulated font sizing
  const getFontSizeStyle = () => {
    if (settings.fontSize === "Small") return "text-[12px] sm:text-[13px] leading-tight";
    if (settings.fontSize === "Large") return "text-[16px] sm:text-[17px] leading-relaxed";
    return "text-[14px] sm:text-[15px] leading-normal";
  };

  return (
    <div className={`min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white ${settings.isRtl ? "font-persian" : ""}`}>
      
      {/* HEADER BAR */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur px-6 py-4 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-indigo-500 to-indigo-600 p-2.5 rounded-xl shadow-lg ring-1 ring-indigo-400/20">
              <MessageSquare className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 id="app-title" className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                SMS Editor <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-400/20">Android Native Client</span>
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                Full-featured Kotlin Material 3 codebase explorer and offline persistence SMS simulator
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleDownloadWholeCodebaseZip}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700/80 text-white font-medium text-xs border border-slate-700/60 transition-all shadow-sm"
              id="download-codebase-btn"
            >
              <Download className="w-4 h-4 text-indigo-400" />
              Download All Sources (.TXT)
            </button>
            <div className="h-6 w-px bg-slate-800 hidden md:block"></div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono">
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping"></span>
              PORT 3000 COMPLIANT
            </div>
          </div>
        </div>
      </header>

      {/* DASHBOARD LAYOUT */}
      <main className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: THE PHONE EMULATOR SIMULATOR */}
        <section className="lg:col-span-5 flex flex-col items-center">
          
          {/* Section Header */}
          <div className="w-full max-w-[400px] mb-3 flex justify-between items-center px-1">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-yellow-500" />
              Interactive Simulator
            </span>
            <span className="text-xs text-slate-500">
              Persisted in LocalStorage
            </span>
          </div>

          {/* SENSOR BEZEL PHONE FRAME */}
          <div className="w-full max-w-[400px] h-[780px] bg-slate-900 rounded-[50px] p-3.5 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] border-4 border-slate-800 relative flex flex-col select-none ring-1 ring-slate-700/40">
            
            {/* Volume & Power buttons decoration */}
            <div className="absolute top-28 -left-1 w-1 h-12 bg-slate-700 rounded-r-md"></div>
            <div className="absolute top-44 -left-1 w-1.5 h-16 bg-slate-700 rounded-r-md"></div>
            <div className="absolute top-36 -right-1.5 w-1.5 h-10 bg-slate-700 rounded-l-md"></div>

            {/* Notification alert banner wrapper */}
            {tempNotification && (
              <div 
                className="absolute top-14 left-1/2 -translate-x-1/2 w-[85%] z-50 animate-bounce"
                dir={settings.isRtl ? "rtl" : "ltr"}
              >
                <div className="bg-slate-800 border-l-4 border-indigo-500 shadow-2xl rounded-xl p-3 flex items-center gap-2 text-xs">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-slate-100 font-medium">{tempNotification}</span>
                </div>
              </div>
            )}

            {/* FRONT PHONE SCREEN FRAME */}
            <div className={`w-full h-full rounded-[38px] overflow-hidden flex flex-col relative transition-all duration-300 ${settings.isDarkTheme ? "bg-[#101318] text-slate-100" : "bg-neutral-50 text-slate-900"}`}>
              
              {/* Dynamic Island / Camera slot decoration */}
              <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-28 h-6 bg-black rounded-full z-40 flex items-center justify-center">
                <span className="w-2.5 h-2.5 bg-neutral-900 rounded-full border border-neutral-800/20 mr-12"></span>
                <span className="w-1.5 h-1.5 bg-zinc-800 rounded-full"></span>
              </div>

              {/* PHONE MOCK STATUS BAR */}
              <div className="h-10 px-6 pt-2 flex justify-between items-center text-xs font-semibold font-mono z-30 select-none bg-transparent shrink-0">
                <span className="text-slate-400 text-[10px] sm:text-xs">
                  {new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: false })}
                </span>
                <div className="flex items-center gap-1.5 text-slate-400 text-[10px] sm:text-xs">
                  <span>5G</span>
                  <PhoneCall className="w-2.5 h-2.5" />
                  <div className="w-5 h-2.5 border border-slate-500 rounded-sm relative flex items-center p-0.5">
                    <div className="h-full w-4 bg-emerald-500 rounded-2xs"></div>
                    <div className="absolute -right-1 top-0.5 w-0.5 h-1 bg-slate-500 rounded-r-xs"></div>
                  </div>
                </div>
              </div>

              {/* PHONE BODY SCROLL WINDOW */}
              <div className="flex-1 overflow-y-auto px-4 pb-20 relative flex flex-col" dir={settings.isRtl ? "rtl" : "ltr"}>
                
                {/* BACK BUTTON AND HEADER IF INSIDE CONVERSATION */}
                {selectedThreadId !== null ? (
                  <div className="flex items-center justify-between py-2 border-b border-slate-500/10 mb-4 sticky top-0 backdrop-blur-md bg-transparent z-20">
                    <div className="flex items-center gap-2 max-w-[60%]">
                      <button 
                        onClick={() => { setSelectedThreadId(null); setConversationSearchQuery(""); setIsSearchActive(false); }}
                        className="p-1 rounded-full hover:bg-slate-500/10"
                        id="thread-back-btn"
                      >
                        <ArrowLeft className="w-5 h-5" />
                      </button>
                      <div className="min-w-0">
                        {(() => {
                          const threadMsg = messages.find(m => m.threadId === selectedThreadId);
                          return (
                            <>
                              <h3 className="font-extrabold text-xs sm:text-sm leading-tight truncate">
                                {threadMsg ? threadMsg.senderName : "Unknown Chat"}
                              </h3>
                              <p className="text-[9px] sm:text-[10px] text-slate-500 font-mono truncate">
                                {threadMsg ? threadMsg.address : ""}
                              </p>
                            </>
                          );
                        })()}
                      </div>
                    </div>

                    {/* Integrated Header Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                      <div className={`relative flex items-center transition-all duration-300 ${isSearchActive ? "w-28 sm:w-40 opacity-100" : "w-0 opacity-0 overflow-hidden"}`}>
                        <input
                          type="text"
                          value={conversationSearchQuery}
                          onChange={(e) => setConversationSearchQuery(e.target.value)}
                          placeholder="Search..."
                          className={`w-full text-[10px] rounded-lg py-1 pl-2.5 pr-6 outline-none transition-all ${settings.isDarkTheme ? "bg-slate-950 border border-slate-800 text-white" : "bg-neutral-200 border border-neutral-300 text-black"}`}
                        />
                        {conversationSearchQuery && (
                          <button onClick={() => setConversationSearchQuery("")} className="absolute right-1.5 p-0.5 text-slate-500 hover:text-white">
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                      <button
                        onClick={() => {
                          setIsSearchActive(!isSearchActive);
                          if (isSearchActive) setConversationSearchQuery("");
                        }}
                        className={`p-1.5 rounded-full transition-all ${isSearchActive ? "bg-indigo-600/20 text-indigo-400" : "hover:bg-slate-500/10 text-slate-400"}`}
                        title="Search in this chat"
                      >
                        <Search className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          handleToggleArchiveThread(selectedThreadId, true);
                          setSelectedThreadId(null);
                        }}
                        className="p-1.5 rounded-full hover:bg-slate-500/10 text-slate-400 hover:text-slate-300"
                        title={t.archiveAction}
                        id="thread-archive-btn"
                      >
                        <Archive className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  // SCREEN HEADER BRAND & TITLE LOGISTICS FOR MAIN TAB LISTS
                  <div className="pt-2 pb-3 mb-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold bg-${accentColorClass}-600`}>
                          SE
                        </span>
                        <div>
                          <h2 className="text-base sm:text-lg font-black tracking-tight flex items-center gap-1.5">
                            {t.appTitle}
                          </h2>
                          <p className="text-[10px] text-slate-400">v1.2 // MVVM</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full bg-${accentColorClass}-400 animate-pulse`}></span>
                        <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                          Room DB
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* --- CHAT CLIENT CONTENT ENGINE --- */}
                {selectedThreadId !== null ? (
                  // CONVERSATION VIEW SCREEN
                  <div className="flex-grow flex flex-col justify-end space-y-1.5 pb-2">
                    {(() => {
                      const list = messages
                        .filter((m) => m.threadId === selectedThreadId)
                        .sort((a, b) => new Date(a.originalTimestamp).getTime() - new Date(b.originalTimestamp).getTime());

                      return list.map((msg, index) => {
                        const isSenderAlice = msg.address === "+14155552671" || msg.address === "+989123456789";
                        const activeBody = msg.editedBody !== null ? msg.editedBody : msg.originalBody;
                        const activeTime = msg.editedTimestamp !== null ? msg.editedTimestamp : msg.originalTimestamp;

                        // Check consecutive messages from the same sender direction for grouping
                        const isPrevSame = index > 0 && 
                          (messages.filter((m) => m.threadId === selectedThreadId).sort((a, b) => new Date(a.originalTimestamp).getTime() - new Date(b.originalTimestamp).getTime())[index - 1].address === msg.address ||
                           ((messages.filter((m) => m.threadId === selectedThreadId).sort((a, b) => new Date(a.originalTimestamp).getTime() - new Date(b.originalTimestamp).getTime())[index - 1].address === "+14155552671" || 
                             messages.filter((m) => m.threadId === selectedThreadId).sort((a, b) => new Date(a.originalTimestamp).getTime() - new Date(b.originalTimestamp).getTime())[index - 1].address === "+989123456789") === isSenderAlice));

                        const isNextSame = index < list.length - 1 && 
                          (list[index + 1].address === msg.address ||
                           ((list[index + 1].address === "+14155552671" || list[index + 1].address === "+989123456789") === isSenderAlice));

                        // Rounded corners for cohesive Android Messages aesthetic
                        const getRadiusClass = () => {
                          if (isSenderAlice) {
                            if (isPrevSame && isNextSame) return "rounded-r-2xl rounded-l-[4px]";
                            if (isPrevSame) return "rounded-tr-2xl rounded-br-2xl rounded-l-[4px]";
                            if (isNextSame) return "rounded-r-2xl rounded-l-[4px]";
                            return "rounded-2xl rounded-bl-[4px]";
                          } else {
                            if (isPrevSame && isNextSame) return "rounded-l-2xl rounded-r-[4px]";
                            if (isPrevSame) return "rounded-tl-2xl rounded-bl-2xl rounded-r-[4px]";
                            if (isNextSame) return "rounded-l-2xl rounded-r-[4px]";
                            return "rounded-2xl rounded-br-[4px]";
                          }
                        };

                        const radiusClass = getRadiusClass();

                        // Align directions
                        const bubbleAlign = isSenderAlice ? "justify-start" : "justify-end";
                        const bubbleBg = isSenderAlice 
                          ? (settings.isDarkTheme ? "bg-slate-800 text-slate-100" : "bg-neutral-200 text-neutral-900")
                          : (settings.isDarkTheme ? `bg-${accentColorClass}-900/60 text-slate-100` : `bg-${accentColorClass}-600 text-white`);

                        // Search inside conversation opacity modifier
                        const matchesSearch = !conversationSearchQuery || 
                          activeBody.toLowerCase().includes(conversationSearchQuery.toLowerCase()) || 
                          (msg.userNote && msg.userNote.toLowerCase().includes(conversationSearchQuery.toLowerCase()));

                        const fadeStyle = conversationSearchQuery && !matchesSearch ? "opacity-30 scale-[0.98] transition-all" : "transition-all";

                        return (
                          <div key={msg.localId} className={`flex ${bubbleAlign} w-full ${fadeStyle}`}>
                            <div className="max-w-[82%] flex flex-col group">
                              <div
                                onClick={() => setActiveBottomSheetMsg(msg)}
                                className={`${radiusClass} p-3 shadow-sm hover:ring-2 hover:ring-indigo-500/40 cursor-pointer transition-all ${bubbleBg} ${getFontSizeStyle()}`}
                              >
                                <p className="whitespace-pre-line tracking-wide">
                                  {renderHighlightedText(activeBody, conversationSearchQuery)}
                                </p>

                                <div className="mt-1.5 flex items-center justify-between gap-3 text-[10px] opacity-65 font-mono select-none">
                                  <div className="flex items-center gap-1.5">
                                    {msg.isEdited && (
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setExpandedHistoryMsgId(prev => prev === msg.localId ? null : msg.localId);
                                        }}
                                        className="bg-amber-500/15 text-amber-400 border border-amber-500/30 px-1.5 py-0.5 rounded-md text-[8px] font-bold hover:bg-amber-550/30 transition-all flex items-center gap-0.5 cursor-pointer"
                                        title="View edit history"
                                      >
                                        <span>{t.editedBadge}</span>
                                        <History className="w-2 h-2" />
                                      </button>
                                    )}
                                    {msg.isFavorite && (
                                      <Star className="w-2.5 h-2.5 fill-yellow-400 text-yellow-500 shrink-0" />
                                    )}
                                  </div>
                                  <span>{renderItemDate(activeTime)}</span>
                                </div>
                              </div>

                              {/* Displays Private Meta-notes directly inline on screen */}
                              {msg.userNote && (
                                <div className="mt-1 px-2.5 py-1 rounded bg-amber-500/10 text-amber-500 text-[10px] sm:text-xs flex items-center gap-1.5 border border-amber-500/10">
                                  <StickyNote className="w-3 h-3 shrink-0" />
                                  <span className="truncate">{msg.userNote}</span>
                                </div>
                              )}

                              {/* Displays historical versions timeline */}
                              {msg.editHistory && msg.editHistory.length > 0 && expandedHistoryMsgId === msg.localId && (
                                <div className="mt-2 p-3 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs text-slate-300 animate-in fade-in" onClick={(e) => e.stopPropagation()}>
                                  <h4 className="font-bold text-amber-400 text-[10px] uppercase tracking-wider mb-2 flex items-center gap-1">
                                    <History className="w-3.5 h-3.5" />
                                    {settings.isRtl ? "تاریخچه تغییرات" : "Edit History Log"}
                                  </h4>
                                  <div className="space-y-3 relative before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
                                    {msg.editHistory.map((h, i) => (
                                      <div key={h.historyId} className="pl-6 relative">
                                        <div className="absolute left-[5px] top-1.5 w-1.5 h-1.5 rounded-full bg-slate-700 border border-slate-500 -translate-x-1/2"></div>
                                        <p className="text-[10px] font-semibold text-slate-400">
                                          {settings.isRtl ? `ویرایش ${convertDigits(h.revisionNumber)}:` : `Revision #${h.revisionNumber}:`}
                                        </p>
                                        <p className="text-slate-200 mt-0.5 leading-normal">{h.previousBody}</p>
                                        <div className="text-[9px] text-slate-500 mt-0.5 font-mono">
                                          {renderFullDateLabel(h.previousTimestamp)}
                                        </div>
                                      </div>
                                    ))}
                                    {/* Include original as first entry */}
                                    <div className="pl-6 relative">
                                      <div className="absolute left-[5px] top-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500 -translate-x-1/2"></div>
                                      <p className="text-[10px] font-semibold text-indigo-400 font-mono">
                                        {settings.isRtl ? "محتوای اصلی:" : "Original Carrier Message:"}
                                      </p>
                                      <p className="text-slate-300 mt-0.5 leading-normal">{msg.originalBody}</p>
                                      <div className="text-[9px] text-slate-500 mt-0.5 font-mono">
                                        {renderFullDateLabel(msg.originalTimestamp)}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </div>
                ) : (
                  // MAIN INBOX, FAVORITES, ARCHIVE AND SETTINGS SCREEN SELECTORS
                  <div>
                    {currentTab === "settings" ? (
                      // 1. SETTINGS SCREEN
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest">{t.settings}</h4>

                        {/* Theme configuration togglers */}
                        <div className={`p-4 rounded-2xl border transition-all ${settings.isDarkTheme ? "bg-slate-800/40 border-slate-700/60" : "bg-white border-neutral-200 shadow-xs"}`}>
                          <label className="text-xs font-semibold text-slate-400 flex items-center gap-1.5 mb-3">
                            <Palette className="w-4 h-4 text-indigo-400" />
                            {t.appThemes}
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={() => setSettings((p) => ({ ...p, isDarkTheme: false }))}
                              className={`p-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 border transition-all ${!settings.isDarkTheme ? `bg-${accentColorClass}-50 border-${accentColorClass}-200 text-${accentColorClass}-700` : "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-300"}`}
                            >
                              <Sun className="w-3.5 h-3.5" />
                              {t.themeLight}
                            </button>
                            <button
                              onClick={() => setSettings((p) => ({ ...p, isDarkTheme: true }))}
                              className={`p-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 border transition-all ${settings.isDarkTheme ? `bg-slate-800 border-indigo-500 text-white` : "bg-neutral-100 border-neutral-200 text-neutral-600"}`}
                            >
                              <Moon className="w-3.5 h-3.5" />
                              {t.themeDark}
                            </button>
                          </div>
                        </div>

                        {/* Font size controller widget */}
                        <div className={`p-4 rounded-2xl border transition-all ${settings.isDarkTheme ? "bg-slate-800/40 border-slate-700/60" : "bg-white border-neutral-200 shadow-xs"}`}>
                          <label className="text-xs font-semibold text-slate-400 flex items-center gap-1.5 mb-2.5">
                            <Settings className="w-4 h-4 text-indigo-400" />
                            {t.fontSizeControl}
                          </label>
                          <div className="grid grid-cols-3 gap-1.5">
                            {(["Small", "Normal", "Large"] as const).map((sz) => (
                              <button
                                key={sz}
                                onClick={() => setSettings((p) => ({ ...p, fontSize: sz }))}
                                className={`py-1.5 rounded-lg text-xs font-medium border transition-all ${settings.fontSize === sz ? `bg-indigo-600 border-indigo-500 text-white` : `${settings.isDarkTheme ? "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-300" : "bg-neutral-100 border-neutral-200 text-neutral-600"}`}`}
                              >
                                {t[`font${sz}` as keyof typeof t] || sz}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Language Selection */}
                        <div className={`p-4 rounded-2xl border transition-all ${settings.isDarkTheme ? "bg-slate-800/40 border-slate-700/60" : "bg-white border-neutral-200 shadow-xs"}`}>
                          <label className="text-xs font-semibold text-slate-400 flex items-center gap-1.5 mb-2.5">
                            <Languages className="w-4 h-4 text-indigo-400" />
                            {t.appLanguage}
                          </label>
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-400">
                              {settings.isRtl ? "زبان فعال: فارسی" : "Active: English (US)"}
                            </span>
                            <button
                              onClick={() => setSettings((p) => ({ ...p, isRtl: !p.isRtl }))}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold bg-${accentColorClass}-600 text-white transition-all`}
                            >
                              {settings.isRtl ? "Switch to English" : "تغییر به فارسی"}
                            </button>
                          </div>
                        </div>

                        {/* Accent Palette chooser */}
                        <div className={`p-4 rounded-2xl border transition-all ${settings.isDarkTheme ? "bg-slate-800/40 border-slate-700/60" : "bg-white border-neutral-200 shadow-xs"}`}>
                          <label className="text-xs font-semibold text-slate-400 flex items-center gap-1.5 mb-3">
                            <Palette className="w-4 h-4 text-indigo-400" />
                            {t.accentColor}
                          </label>
                          <div className="flex flex-wrap gap-2">
                            {(["Slate", "Sage", "Coral", "Cobalt", "Orange"] as const).map((colorHue) => {
                              const isSelected = settings.themeHue === colorHue;
                              const dotColor = {
                                Slate: "bg-slate-450",
                                Sage: "bg-emerald-500",
                                Coral: "bg-rose-500",
                                Cobalt: "bg-blue-600",
                                Orange: "bg-amber-600"
                              }[colorHue];

                              return (
                                <button
                                  key={colorHue}
                                  onClick={() => setSettings((p) => ({ ...p, themeHue: colorHue }))}
                                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition-all ${isSelected ? `border-indigo-500 text-slate-100 bg-indigo-500/10` : `${settings.isDarkTheme ? "border-slate-800 text-slate-400 bg-slate-900/60" : "border-neutral-200 text-neutral-600 bg-neutral-100"}`}`}
                                >
                                  <span className={`w-2.5 h-2.5 rounded-full ${dotColor}`}></span>
                                  {colorHue}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* DB Backup Operations */}
                        <div className={`p-4 rounded-2xl border transition-all ${settings.isDarkTheme ? "bg-slate-800/40 border-slate-700/60" : "bg-white border-neutral-200 shadow-xs"}`}>
                          <div className="flex justify-between items-center mb-3">
                            <label className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                              <Download className="w-4 h-4 text-emerald-450" />
                              {t.backupTitle}
                            </label>
                            <button
                              onClick={handleCreateSnapshot}
                              className="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[10px] font-bold flex items-center gap-1"
                              id="create-snapshot-btn"
                            >
                              <Plus className="w-3 h-3" />
                              {t.backupBtn}
                            </button>
                          </div>

                          {/* Snapshot lists */}
                          <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                            {backups.map((bk) => (
                              <div key={bk.id} className="p-2 rounded bg-slate-900/50 border border-slate-800 flex items-center justify-between gap-2 text-[10px] sm:text-xs">
                                <div>
                                  <p className="font-bold text-slate-300">{convertDigits(bk.timestamp)}</p>
                                  <p className="text-[10px] text-slate-500">
                                    {convertDigits(bk.recordCount)} SMS Rcs // {bk.id}
                                  </p>
                                </div>
                                <div className="flex gap-1">
                                  <button
                                    onClick={() => handleApplyBackup(bk)}
                                    className="p-1 text-emerald-400 hover:bg-emerald-500/10 rounded"
                                    title={t.restoreBtn}
                                  >
                                    <Undo2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleDownloadBackupFile(bk)}
                                    className="p-1 text-slate-400 hover:bg-slate-500/10 rounded"
                                    title={t.downloadBackup}
                                  >
                                    <Download className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* File input restoration selector */}
                          <div className="mt-3 pt-3 border-t border-slate-800/50 flex justify-between items-center gap-2">
                            <span className="text-[10px] text-slate-400">{t.uploadBackup}:</span>
                            <input
                              type="file"
                              accept=".json"
                              ref={fileInputRef}
                              onChange={handleImportJsonFile}
                              className="hidden"
                            />
                            <button
                              onClick={() => fileInputRef.current?.click()}
                              className="px-3 py-1 border border-dashed border-slate-700 hover:border-slate-500 rounded text-slate-400 text-[10px] hover:text-slate-100 flex items-center gap-1.5"
                            >
                              <Upload className="w-3.5 h-3.5" />
                              Browse file...
                            </button>
                          </div>
                        </div>

                      </div>
                    ) : currentTab === "favorites" ? (
                      // 2. FAVORITES TAB LIST
                      <div className="space-y-3">
                        <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest">{t.favorites}</h4>
                        {favoriteMessagesList.length === 0 ? (
                          <div className="text-center py-10 text-slate-500 text-xs sm:text-sm">
                            {t.noFavs}
                          </div>
                        ) : (
                          favoriteMessagesList.map((msg) => (
                            <div
                              key={msg.localId}
                              onClick={() => {
                                setSelectedThreadId(msg.threadId);
                                setCurrentTab("inbox");
                              }}
                              className={`p-3 rounded-2xl border transition-all cursor-pointer ${settings.isDarkTheme ? "bg-slate-900/60 border-slate-800 hover:border-slate-700" : "bg-white border-neutral-200 hover:border-neutral-300"}`}
                            >
                              <div className="flex justify-between items-center mb-1">
                                <span className="font-bold text-xs sm:text-sm">{msg.senderName}</span>
                                <Star className="w-3 h-3 fill-yellow-400 text-yellow-400 shrink-0" />
                              </div>
                              <p className="text-xs text-slate-400 font-mono mb-2 truncate">{msg.address}</p>
                              <p className="text-xs sm:text-sm truncate leading-snug">
                                {msg.editedBody || msg.originalBody}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    ) : currentTab === "archived" ? (
                      // 3. ARCHIVED MESSAGES TAB LIST
                      <div className="space-y-3">
                        <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest">{t.archived}</h4>
                        {archivedThreadsList.length === 0 ? (
                          <div className="text-center py-10 text-slate-500 text-xs sm:text-sm">
                            {t.noArchived}
                          </div>
                        ) : (
                          archivedThreadsList.map((thread) => {
                            const last = thread.lastMsg;
                            return (
                              <div
                                key={thread.threadId}
                                className={`p-3 rounded-2xl border flex justify-between items-center gap-3 transition-all ${settings.isDarkTheme ? "bg-slate-900/60 border-slate-800" : "bg-white border-neutral-200"}`}
                              >
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-bold text-xs sm:text-sm truncate">{last.senderName}</span>
                                    <span className="text-[10px] text-slate-500 font-mono">({last.address})</span>
                                  </div>
                                  <p className="text-xs text-slate-400 truncate mt-1">
                                    {last.editedBody || last.originalBody}
                                  </p>
                                </div>
                                <button
                                  onClick={() => handleToggleArchiveThread(thread.threadId, false)}
                                  className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-bold shrink-0"
                                >
                                  Restore
                                </button>
                              </div>
                            );
                          })
                        )}
                      </div>
                    ) : currentTab === "export" ? (
                      // 3.5 CENTRAL HTML EXPORT CORNER
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 mb-1">
                          <Download className="w-5 h-5 text-indigo-400" />
                          <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest">{t.exportCenter || "Export"}</h4>
                        </div>
                        
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {t.exportTitle}
                        </p>

                        {/* Theme Customizer Card */}
                        <div className={`p-4 rounded-2xl border transition-all ${settings.isDarkTheme ? "bg-slate-800/40 border-slate-700/60" : "bg-white border-neutral-200 shadow-xs"}`}>
                          <label className="text-xs font-bold text-slate-400 flex items-center gap-1.5 mb-3">
                            <Palette className="w-4 h-4 text-indigo-400" />
                            {t.themeLabel}
                          </label>
                          <div className="grid grid-cols-3 gap-2">
                            <button
                              onClick={() => setExportTheme("light")}
                              className={`p-2 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1 border transition-all ${exportTheme === "light" ? `bg-indigo-600 border-indigo-500 text-white` : settings.isDarkTheme ? "bg-slate-900/60 border-slate-800 text-slate-400" : "bg-neutral-100 border-neutral-200 text-neutral-600"}`}
                            >
                              <Sun className="w-3.5 h-3.5" />
                              {t.themeLight}
                            </button>
                            <button
                              onClick={() => setExportTheme("dark")}
                              className={`p-2 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1 border transition-all ${exportTheme === "dark" ? `bg-indigo-600 border-indigo-500 text-white` : settings.isDarkTheme ? "bg-slate-900/60 border-slate-800 text-slate-400" : "bg-neutral-100 border-neutral-200 text-neutral-600"}`}
                            >
                              <Moon className="w-3.5 h-3.5" />
                              {t.themeDark}
                            </button>
                            <button
                              onClick={() => setExportTheme("adaptive")}
                              className={`p-2 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1 border transition-all ${exportTheme === "adaptive" ? `bg-indigo-600 border-indigo-500 text-white` : settings.isDarkTheme ? "bg-slate-900/60 border-slate-800 text-slate-400" : "bg-neutral-100 border-neutral-200 text-neutral-600"}`}
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              {t.themeAdaptive}
                            </button>
                          </div>
                        </div>

                        {/* Content Filters Checkbox Grid */}
                        <div className={`p-4 rounded-2xl border transition-all ${settings.isDarkTheme ? "bg-slate-800/40 border-slate-700/60" : "bg-white border-neutral-200 shadow-xs"}`}>
                          <label className="text-xs font-bold text-slate-400 flex items-center gap-1.5 mb-3">
                            <SlidersHorizontal className="w-4 h-4 text-indigo-400" />
                            {t.optionsTitle}
                          </label>
                          <div className="space-y-2.5">
                            <label className="flex items-center gap-2.5 text-xs font-medium cursor-pointer">
                              <input 
                                type="checkbox" 
                                checked={exportIncludeOriginal} 
                                onChange={(e) => setExportIncludeOriginal(e.target.checked)}
                                className="rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-0 focus:ring-offset-0"
                              />
                              <span>{t.includeOriginal}</span>
                            </label>
                            
                            <label className="flex items-center gap-2.5 text-xs font-medium cursor-pointer">
                              <input 
                                type="checkbox" 
                                checked={exportIncludeEdited} 
                                onChange={(e) => setExportIncludeEdited(e.target.checked)}
                                className="rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-0 focus:ring-offset-0"
                              />
                              <span>{t.includeEdited}</span>
                            </label>
                            
                            <label className="flex items-center gap-2.5 text-xs font-medium cursor-pointer">
                              <input 
                                type="checkbox" 
                                checked={exportIncludeTimestamps} 
                                onChange={(e) => setExportIncludeTimestamps(e.target.checked)}
                                className="rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-0 focus:ring-offset-0"
                              />
                              <span>{t.includeTimestamps}</span>
                            </label>
                            
                            <label className="flex items-center gap-2.5 text-xs font-medium cursor-pointer">
                              <input 
                                type="checkbox" 
                                checked={exportIncludeMemos} 
                                onChange={(e) => setExportIncludeMemos(e.target.checked)}
                                className="rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-0 focus:ring-offset-0"
                              />
                              <span>{t.includeMemos}</span>
                            </label>
                          </div>
                        </div>

                        {/* Thread Selection List */}
                        <div className={`p-4 rounded-2xl border transition-all ${settings.isDarkTheme ? "bg-slate-800/40 border-slate-700/60" : "bg-white border-neutral-200 shadow-xs"}`}>
                          <div className="flex justify-between items-center mb-3">
                            <label className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                              <MessageSquare className="w-4 h-4 text-indigo-400" />
                              {settings.isRtl ? "انتخاب گفتگوها برای استخراج" : "Pick Conversations to Export"}
                            </label>
                            <span className="text-[10px] bg-slate-850 text-indigo-300 font-bold px-2 py-0.5 rounded-full border border-slate-700/50">
                              {exportSelectedThreads.length === 0 
                                ? (settings.isRtl ? "همه" : "All selected") 
                                : `${exportSelectedThreads.length} selected`}
                            </span>
                          </div>

                          <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                            {(() => {
                              const exportableGroups = messages.reduce((acc: Record<number, SimulatedSmsMessage[]>, item) => {
                                if (!acc[item.threadId]) acc[item.threadId] = [];
                                acc[item.threadId].push(item);
                                return acc;
                              }, {});

                              const exportableThreadsList = Object.keys(exportableGroups).map((threadIdStr) => {
                                const threadIdNum = parseInt(threadIdStr);
                                const list = exportableGroups[threadIdNum];
                                return {
                                  threadId: threadIdNum,
                                  senderName: list[0]?.senderName || `Thread #${threadIdStr}`,
                                  address: list[0]?.address || threadIdStr,
                                  messagesCount: list.length,
                                  messages: list
                                };
                              });

                              return exportableThreadsList.map((th) => {
                                const isChecked = exportSelectedThreads.includes(th.threadId);
                                const avatarColor = getContactAvatarColor(th.senderName, !settings.isDarkTheme);
                                const initials = th.senderName.trim().split(" ").map(w => w[0]).join("").slice(0, 2);

                                return (
                                  <div 
                                    key={th.threadId}
                                    onClick={() => {
                                      if (isChecked) {
                                        setExportSelectedThreads(exportSelectedThreads.filter(tid => tid !== th.threadId));
                                      } else {
                                        setExportSelectedThreads([...exportSelectedThreads, th.threadId]);
                                      }
                                    }}
                                    className={`p-2.5 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${isChecked ? "bg-indigo-600/10 border-indigo-500" : settings.isDarkTheme ? "bg-slate-900/40 border-slate-800/80 hover:border-slate-700" : "bg-neutral-50 border-neutral-100 hover:border-neutral-200"}`}
                                  >
                                    <input 
                                      type="checkbox"
                                      checked={isChecked}
                                      readOnly
                                      className="rounded border-slate-700 text-indigo-600 focus:ring-0 focus:ring-offset-0 pointer-events-none"
                                    />
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${avatarColor}`}>
                                      {initials}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <div className="text-xs font-bold truncate">{th.senderName}</div>
                                      <div className="text-[10px] text-slate-500 font-mono truncate">{th.address}</div>
                                    </div>
                                    <div className="text-[10px] text-slate-400 font-medium shrink-0 bg-slate-900/30 px-2 py-0.5 rounded border border-slate-800/10">
                                      {th.messagesCount} msgs
                                    </div>
                                  </div>
                                );
                              });
                            })()}
                          </div>
                        </div>

                        {/* Export Action Buttons */}
                        <div className="grid grid-cols-2 gap-3 pt-2">
                          <button
                            onClick={() => {
                              const exportableGroups = messages.reduce((acc: Record<number, SimulatedSmsMessage[]>, item) => {
                                if (!acc[item.threadId]) acc[item.threadId] = [];
                                acc[item.threadId].push(item);
                                return acc;
                              }, {});

                              const exportableThreadsList = Object.keys(exportableGroups).map((threadIdStr) => {
                                const threadIdNum = parseInt(threadIdStr);
                                const list = exportableGroups[threadIdNum];
                                return {
                                  threadId: threadIdNum,
                                  senderName: list[0]?.senderName || `Thread #${threadIdStr}`,
                                  address: list[0]?.address || threadIdStr,
                                  messagesCount: list.length,
                                  messages: list
                                };
                              });

                              const activeThreads = exportSelectedThreads.length === 0 
                                ? exportableThreadsList 
                                : exportableThreadsList.filter(t => exportSelectedThreads.includes(t.threadId));
                              const html = generateHtmlExport(activeThreads, {
                                theme: exportTheme,
                                includeOriginal: exportIncludeOriginal,
                                includeEdited: exportIncludeEdited,
                                includeTimestamps: exportIncludeTimestamps,
                                includeMemos: exportIncludeMemos,
                                includeSenderInfo: exportIncludeSenderInfo,
                                includeFavStarred: exportIncludeFavStarred
                              });
                              handleSaveHtmlLocally(html);
                            }}
                            className="p-3 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-md shadow-indigo-900/20 transition-all cursor-pointer"
                          >
                            <Download className="w-4 h-4" />
                            {t.saveLocalBtn}
                          </button>

                          <button
                            onClick={() => {
                              const exportableGroups = messages.reduce((acc: Record<number, SimulatedSmsMessage[]>, item) => {
                                if (!acc[item.threadId]) acc[item.threadId] = [];
                                acc[item.threadId].push(item);
                                return acc;
                              }, {});

                              const exportableThreadsList = Object.keys(exportableGroups).map((threadIdStr) => {
                                const threadIdNum = parseInt(threadIdStr);
                                const list = exportableGroups[threadIdNum];
                                return {
                                  threadId: threadIdNum,
                                  senderName: list[0]?.senderName || `Thread #${threadIdStr}`,
                                  address: list[0]?.address || threadIdStr,
                                  messagesCount: list.length,
                                  messages: list
                                };
                              });

                              const activeThreads = exportSelectedThreads.length === 0 
                                ? exportableThreadsList 
                                : exportableThreadsList.filter(t => exportSelectedThreads.includes(t.threadId));
                              const html = generateHtmlExport(activeThreads, {
                                theme: exportTheme,
                                includeOriginal: exportIncludeOriginal,
                                includeEdited: exportIncludeEdited,
                                includeTimestamps: exportIncludeTimestamps,
                                includeMemos: exportIncludeMemos,
                                includeSenderInfo: exportIncludeSenderInfo,
                                includeFavStarred: exportIncludeFavStarred
                              });
                              handleShareHtml(html);
                            }}
                            className="p-3 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-100 border border-slate-700/80 font-bold rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
                          >
                            <Share2 className="w-4 h-4 text-indigo-400" />
                            {t.shareBtn}
                          </button>
                        </div>
                      </div>
                    ) : (
                      // 4. MAIN INBOX FEED TAB
                      <div className="space-y-4">

                        {/* Device Permissions status reminder callout */}
                        {!settings.isDefaultSmsApp && (
                          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20">
                            <h4 className="text-xs font-bold text-amber-500 flex items-center gap-1.5 mb-1">
                              <FolderLock className="w-3.5 h-3.5" />
                              {t.defaultAppRequired}
                            </h4>
                            <p className="text-[10px] text-slate-400 leading-normal mb-2.5">
                              {t.defaultAppDesc}
                            </p>
                            <button
                              onClick={() => setPermissionPromptOpen(true)}
                              className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-[10px] rounded-lg transition-all"
                              id="open-permission-modal-btn"
                            >
                              {t.setDefaultBtn}
                            </button>
                          </div>
                        )}

                        {/* Google Messages-inspired Header and Search Bar */}
                        <div className="space-y-3">
                          <div className={`p-1.5 rounded-full flex items-center justify-between gap-2 shadow-xs transition-all border ${settings.isDarkTheme ? "bg-[#1d2433] border-slate-800" : "bg-neutral-100 border-neutral-300"}`}>
                            <div className="flex items-center gap-2 flex-1 pl-3.5">
                              <Search className="w-4 h-4 text-slate-500 shrink-0" />
                              <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search conversations..."
                                className="w-full text-xs outline-none bg-transparent"
                                id="sms-search-input"
                              />
                            </div>
                            
                            {/* Profile User avatar on the right linked directly to opening settings */}
                            <button
                              onClick={() => setCurrentTab("settings")}
                              className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-[11px] shrink-0 border transition-all hover:scale-105 active:scale-95 ${settings.isDarkTheme ? "bg-slate-800 border-slate-700 text-indigo-400" : "bg-white border-neutral-200 text-indigo-600"}`}
                              title={t.settings}
                            >
                              ME
                            </button>
                          </div>

                          {/* SCROLLING CATEGORIES FILTER CHIPS */}
                          <div className="flex items-center gap-1.5 overflow-x-auto py-1 no-scrollbar text-[10px]">
                            <button
                              onClick={() => setFilterCategory("all")}
                              className={`px-3 py-1.5 rounded-full font-bold transition-all border shrink-0 ${filterCategory === "all" ? `bg-indigo-600 border-indigo-500 text-white` : `${settings.isDarkTheme ? "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200" : "bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-100"}`}`}
                            >
                              All
                            </button>
                            <button
                              onClick={() => setFilterCategory("starred")}
                              className={`px-3 py-1.5 rounded-full font-bold transition-all border shrink-0 flex items-center gap-1 ${filterCategory === "starred" ? `bg-indigo-600 border-indigo-500 text-white` : `${settings.isDarkTheme ? "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200" : "bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-100"}`}`}
                            >
                              <Star className={`w-3 h-3 ${filterCategory === "starred" ? "fill-white text-white" : "text-yellow-500 fill-yellow-500/20"}`} />
                              Starred
                            </button>
                            <button
                              onClick={() => setFilterCategory("with_notes")}
                              className={`px-3 py-1.5 rounded-full font-bold transition-all border shrink-0 flex items-center gap-1 ${filterCategory === "with_notes" ? `bg-indigo-600 border-indigo-500 text-white` : `${settings.isDarkTheme ? "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200" : "bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-100"}`}`}
                            >
                              <StickyNote className="w-3 h-3 text-amber-500" />
                              Memos
                            </button>
                            <button
                              onClick={() => setFilterCategory("edited")}
                              className={`px-3 py-1.5 rounded-full font-bold transition-all border shrink-0 flex items-center gap-1 ${filterCategory === "edited" ? `bg-indigo-600 border-indigo-500 text-white` : `${settings.isDarkTheme ? "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200" : "bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-100"}`}`}
                            >
                              <History className="w-3 h-3 text-emerald-500" />
                              Customized
                            </button>
                          </div>

                          {/* SECONDARY SORT ROW */}
                          <div className="flex items-center gap-1.5 border-t border-slate-800/10 pt-2 text-[9px] text-slate-500 uppercase tracking-wider font-extrabold pb-1">
                            <span className="shrink-0">{t.sortBy}</span>
                            <button
                              onClick={() => setSortingOption("newest")}
                              className={`px-2 py-0.5 rounded transition-all ${sortingOption === "newest" ? "text-indigo-400 font-black underline underline-offset-4" : "hover:text-slate-350"}`}
                            >
                              Newest
                            </button>
                            <span className="opacity-40">•</span>
                            <button
                              onClick={() => setSortingOption("oldest")}
                              className={`px-2 py-0.5 rounded transition-all ${sortingOption === "oldest" ? "text-indigo-400 font-black underline underline-offset-4" : "hover:text-slate-350"}`}
                            >
                              Oldest
                            </button>
                            <span className="opacity-40">•</span>
                            <button
                              onClick={() => setSortingOption("sender")}
                              className={`px-2 py-0.5 rounded transition-all ${sortingOption === "sender" ? "text-indigo-400 font-black underline underline-offset-4" : "hover:text-slate-350"}`}
                            >
                              Sender
                            </button>
                          </div>
                        </div>

                        {/* LIST OF ACTIVE THREADS WITH INTERACTIVE DRAG SWIPES */}
                        <div className="space-y-2 overflow-hidden pb-12">
                          {sortedThreads.length === 0 ? (
                            <div className="text-center py-10 text-slate-500 text-xs sm:text-sm">
                              {t.noMessages}
                            </div>
                          ) : (
                            <AnimatePresence initial={false}>
                              {sortedThreads.map((thread) => {
                                const representative = thread.lastMsg;
                                const contentText = representative.editedBody || representative.originalBody;
                                const dateString = representative.editedTimestamp || representative.originalTimestamp;
                                const initials = representative.senderName
                                  .trim()
                                  .split(" ")
                                  .map((w) => w[0])
                                  .join("")
                                  .slice(0, 2);

                                const avatarBgColor = getContactAvatarColor(representative.senderName, !settings.isDarkTheme);

                                return (
                                  <motion.div
                                    key={thread.threadId}
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, x: -180 }}
                                    transition={{ duration: 0.22 }}
                                    className="relative overflow-hidden rounded-2xl select-none"
                                  >
                                    {/* Swiping backgrounds indicator underlays */}
                                    <div className="absolute inset-0 flex items-center justify-between px-6 bg-slate-900/60 border border-slate-800 rounded-2xl pointer-events-none">
                                      <div className="flex items-center gap-1.5 text-yellow-500">
                                        <Star className="w-4 h-4 fill-yellow-500/10 text-yellow-500" />
                                        <span className="text-[9px] font-black uppercase">Star</span>
                                      </div>
                                      <div className="flex items-center gap-1.5 text-rose-500">
                                        <span className="text-[9px] font-black uppercase">Archive</span>
                                        <Archive className="w-4 h-4 text-rose-500" />
                                      </div>
                                    </div>

                                    {/* Action row with touch/mouse horizontal slide triggers */}
                                    <motion.div
                                      drag="x"
                                      dragConstraints={{ left: -110, right: 110 }}
                                      dragElastic={{ left: 0.15, right: 0.15 }}
                                      onDragEnd={(e, info) => {
                                        if (info.offset.x < -60) {
                                          // Swipe Left to Archive
                                          handleToggleArchiveThread(thread.threadId, true);
                                        } else if (info.offset.x > 60) {
                                          // Swipe Right to Favorite Thread
                                          handleToggleFavoriteThread(thread.threadId);
                                        }
                                      }}
                                      onClick={() => setSelectedThreadId(thread.threadId)}
                                      className={`p-3 relative.z-10 flex items-center justify-between gap-3 border transition-all cursor-grab active:cursor-grabbing rounded-2xl ${settings.isDarkTheme ? "bg-[#101318] border-slate-850/80 hover:border-slate-800" : "bg-white border-neutral-200/80 hover:border-neutral-300"}`}
                                      id={`thread-item-${thread.threadId}`}
                                    >
                                      {/* Custom theme-paired initial icon */}
                                      <div className={`w-11 h-11 rounded-full shrink-0 flex items-center justify-center font-black text-xs border ${avatarBgColor}`}>
                                        {initials}
                                      </div>

                                      <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-baseline mb-0.5">
                                          <h4 className="font-extrabold text-xs sm:text-sm truncate">
                                            {representative.senderName}
                                          </h4>
                                          <span className="text-[9px] sm:text-[10px] text-zinc-500 font-mono">
                                            {renderItemDate(dateString)}
                                          </span>
                                        </div>
                                        <p className="text-[10px] sm:text-xs text-slate-400 truncate leading-snug">
                                          {contentText}
                                        </p>
                                      </div>

                                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                                        <ChevronRight className={`w-4 h-4 text-slate-500 ${settings.isRtl ? "rotate-180" : ""}`} />
                                        <div className="flex items-center gap-1.5">
                                          {representative.isEdited && (
                                            <span className="bg-amber-500/10 text-amber-500 border border-amber-500/10 px-1 py-0.2 rounded text-[7px] font-bold uppercase tracking-wider">
                                              EDITED
                                            </span>
                                          )}
                                          {representative.isFavorite && (
                                            <Star className="w-2.5 h-2.5 fill-yellow-400 text-yellow-400 shrink-0" />
                                          )}
                                        </div>
                                      </div>
                                    </motion.div>
                                  </motion.div>
                                );
                              })}
                            </AnimatePresence>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

              </div>

              {/* INTEGRATED PHONE BOTTOM SIMULATOR TAB-NAV */}
              {selectedThreadId === null && (
                <nav className={`absolute bottom-0 left-0 right-0 h-16 border-t flex justify-around items-center px-4 z-30 shrink-0 ${settings.isDarkTheme ? "bg-[#141820] border-slate-800" : "bg-neutral-50 border-neutral-200"}`}>
                  <button
                    onClick={() => { setCurrentTab("inbox"); setSelectedThreadId(null); }}
                    className={`flex flex-col items-center gap-0.5 transition-colors ${currentTab === "inbox" ? `text-indigo-500` : "text-slate-500 hover:text-slate-400"}`}
                    id="nav-inbox-tab"
                  >
                    <MessageSquare className="w-5 h-5" />
                    <span className="text-[9px] font-bold">{t.inbox}</span>
                  </button>

                  <button
                    onClick={() => { setCurrentTab("favorites"); setSelectedThreadId(null); }}
                    className={`flex flex-col items-center gap-0.5 transition-colors ${currentTab === "favorites" ? "text-indigo-500" : "text-slate-500 hover:text-indigo-400"}`}
                    id="nav-favs-tab"
                  >
                    <Star className="w-5 h-5" />
                    <span className="text-[9px] font-bold">{t.favorites}</span>
                  </button>

                  <button
                    onClick={() => { setCurrentTab("archived"); setSelectedThreadId(null); }}
                    className={`flex flex-col items-center gap-0.5 transition-colors ${currentTab === "archived" ? `text-indigo-500` : "text-slate-500 hover:text-slate-450"}`}
                    id="nav-archive-tab"
                  >
                    <Archive className="w-5 h-5" />
                    <span className="text-[9px] font-bold">{t.archived}</span>
                  </button>

                  <button
                    onClick={() => { setCurrentTab("settings"); setSelectedThreadId(null); }}
                    className={`flex flex-col items-center gap-0.5 transition-colors ${currentTab === "settings" ? `text-indigo-500` : "text-slate-500 hover:text-slate-450"}`}
                    id="nav-settings-tab"
                  >
                    <Settings className="w-5 h-5" />
                    <span className="text-[9px] font-bold">{t.settings}</span>
                  </button>

                  <button
                    onClick={() => { setCurrentTab("export"); setSelectedThreadId(null); }}
                    className={`flex flex-col items-center gap-0.5 transition-colors ${currentTab === "export" ? `text-indigo-500` : "text-slate-500 hover:text-slate-450"}`}
                    id="nav-export-tab"
                  >
                    <Download className="w-5 h-5" />
                    <span className="text-[9px] font-bold">{t.export || "Export"}</span>
                  </button>
                </nav>
              )}

            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: THE KOTLIN BUILD-READY SOURCE EXPLORER */}
        <section className="lg:col-span-7 flex flex-col bg-slate-900 rounded-3xl border border-slate-800 p-5 md:p-6 shadow-xl ring-1 ring-slate-800/50">
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-5 mb-5">
            <div>
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">
                <FileCode className="w-4 h-4 text-indigo-400" />
                Jetpack Compose Core SDK Workstation
              </span>
              <h2 className="text-lg md:text-xl font-bold text-white mt-1">
                Prod-Grade Android Native Source Files
              </h2>
            </div>
            
            <button
              onClick={handleDownloadWholeCodebaseZip}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl flex items-center gap-2 shadow-lg transition-all ring-1 ring-indigo-400/20"
              id="download-full-bundle-btn"
            >
              <Download className="w-4 h-4" />
              Download All Sources
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 flex-grow">
            
            {/* Folder directory left tree */}
            <div className="md:col-span-4 flex flex-col space-y-1.5 max-h-[500px] overflow-y-auto pr-2">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-2 block mb-1">
                Project File Tree
              </span>
              {androidCodebase.map((file) => {
                const isSelected = selectedSdkFile.name === file.name;
                const fileTypeColor = file.language === "kotlin" 
                  ? "text-orange-400" 
                  : file.language === "xml" 
                    ? "text-blue-400" 
                    : "text-purple-400";

                return (
                  <button
                    key={file.name}
                    onClick={() => setSelectedSdkFile(file)}
                    className={`w-full text-left p-2.5 rounded-xl text-xs flex flex-col justify-start gap-1 transition-all border ${isSelected ? "bg-slate-800 border-indigo-500/50 text-white shadow-sm" : "bg-slate-900 border-transparent text-slate-400 hover:bg-slate-800/40 hover:text-slate-200"}`}
                  >
                    <div className="flex items-center gap-2">
                      <FileCode className={`w-4 h-4 ${fileTypeColor}`} />
                      <span className="font-bold truncate">{file.name}</span>
                    </div>
                    <span className="text-[9px] opacity-65 truncate pl-6">{file.path}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Code file screen output viewer */}
            <div className="md:col-span-8 flex flex-col bg-slate-950 rounded-2xl border border-slate-800 p-4">
              
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3 mb-3">
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-white truncate flex items-center gap-2">
                    {selectedSdkFile.name}
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono capitalize">
                      {selectedSdkFile.language}
                    </span>
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-0.5 italic max-w-[280px] lg:max-w-[340px] truncate">
                    {selectedSdkFile.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={handleCopyCodeText}
                    className="p-2 bg-slate-900 text-slate-300 hover:text-white rounded-lg border border-slate-800 hover:bg-slate-800 text-xs flex items-center gap-1.5 font-medium transition-all"
                    title="Copy code file to clipboard"
                    id="copy-code-btn"
                  >
                    {copiedFileIndex ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-[10px] text-emerald-400 font-bold">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-indigo-400" />
                        <span className="text-[10px]">Copy</span>
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => handleDownloadSourceFileSingle(selectedSdkFile)}
                    className="p-2 bg-slate-900 text-slate-300 hover:text-white rounded-lg border border-slate-800 hover:bg-slate-800 transition-all text-xs"
                    title="Download individual file"
                    id="download-file-btn"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-400" />
                  </button>
                </div>
              </div>

              {/* Code text content area container */}
              <div className="flex-grow overflow-auto max-h-[380px] text-[11px] sm:text-xs font-mono bg-slate-900/40 p-3 rounded-lg border border-slate-800">
                <pre className="text-slate-300 select-text whitespace-pre text-left">
                  {selectedSdkFile.code}
                </pre>
              </div>

              {/* Path metadata */}
              <div className="mt-2.5 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                <span>Location: {selectedSdkFile.path}</span>
                <span>Type: {selectedSdkFile.language.toUpperCase()}</span>
              </div>

            </div>

          </div>

          {/* Bottom guidelines block */}
          <div className="mt-5 p-4 bg-slate-950 rounded-2xl border border-slate-800/80 text-xs space-y-1">
            <span className="font-extrabold text-slate-200 uppercase tracking-wide text-[10px] block mb-1">
              🚀 How to run this Android Core Codebase with Android Studio:
            </span>
            <p className="text-slate-400">
              1. Bootstrap a fresh project in Android Studio using the <span className="text-white font-bold">Empty Activity (Jetpack Compose)</span> template.
            </p>
            <p className="text-slate-400">
              2. Change the namespace in your project gradle configuration to match package name <span className="text-white font-bold">com.freeman.smseditor</span>.
            </p>
            <p className="text-slate-400">
              3. Overwrite source files in corresponding packages under <span className="text-white font-serif">java/com/freeman/smseditor/</span> with the file tabs above.
            </p>
            <p className="text-slate-400">
              4. Complete build imports with custom dependencies requested in the <span className="text-indigo-400 font-bold">build.gradle.kts</span> file, sync Project, and run!
            </p>
          </div>

        </section>

      </main>

      {/* --- ALL OVERLAY MODALS WINDOWS & BOTTOM SHEETS BELOW --- */}

      {/* 1. MOCK SYSTEM DEFAULT APPLICATION PERMISSION REQUEST MODAL */}
      {permissionPromptOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-sm w-full shadow-2xl relative select-none animate-in fade-in zoom-in">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="bg-indigo-500/10 p-3 rounded-full border border-indigo-500/20">
                <ShieldCheck className="w-8 h-8 text-indigo-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white mb-2">{t.confirmTitle}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Set <span className="text-indigo-400 font-bold text-xs font-mono">SMS Editor</span> as your system's Default SMS Application to process and modify display layouts of text messages with local encrypted records?
                </p>
              </div>

              {/* Warning tag */}
              <div className="p-3 bg-indigo-950/40 border border-indigo-500/10 rounded-2xl text-[10px] text-slate-400 text-left">
                💡 <span className="font-bold text-white">Security Compliance:</span> Original network-level message databases are kept read-only and unmodified inside Android system sandboxes.
              </div>

              <div className="grid grid-cols-2 gap-3 w-full">
                <button
                  onClick={() => setPermissionPromptOpen(false)}
                  className="py-2.5 rounded-xl hover:bg-slate-800 bg-slate-900 text-xs text-slate-300 font-bold border border-slate-800 transition-all"
                  id="cancel-permission-btn"
                >
                  {t.closeAction}
                </button>
                <button
                  onClick={() => {
                    setSettings((p) => ({ ...p, isDefaultSmsApp: true }));
                    setPermissionPromptOpen(false);
                    triggerNotification("SMS Editor registered as Device Default Client.");
                  }}
                  className="py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs text-white font-extrabold shadow-lg shadow-indigo-600/25 transition-all"
                  id="grant-permission-btn"
                >
                  Set as Default
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. SIMULATED MESSAGE OPTIONS BOTTOM SHEET */}
      {activeBottomSheetMsg && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-end justify-center z-50">
          <div className="bg-slate-900 rounded-t-[32px] w-full max-w-[420px] p-5 shadow-2xl border-t border-slate-800 text-left animate-in slide-in-from-bottom" dir={settings.isRtl ? "rtl" : "ltr"}>
            <div className="w-12 h-1 bg-slate-700/60 rounded-full mx-auto mb-4"></div>
            
            <div className="mb-4">
              <h4 className="font-bold text-sm text-slate-400 uppercase tracking-wider">{t.sheetTitle}</h4>
              <p className="text-xs text-slate-500 font-mono mt-0.5 truncate">{activeBottomSheetMsg.address}</p>
            </div>

            <div className="space-y-1.5">
              <button
                onClick={() => openEditModal(activeBottomSheetMsg)}
                className="w-full text-left py-2.5 px-3 rounded-xl hover:bg-slate-800 flex items-center gap-3 transition-all text-xs sm:text-sm"
                id="action-edit-msg-btn"
              >
                <Edit className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>{t.editMessageAction}</span>
              </button>

              {activeBottomSheetMsg.isEdited && (
                <button
                  onClick={() => handleRevertMessage(activeBottomSheetMsg)}
                  className="w-full text-left py-2.5 px-3 rounded-xl hover:bg-slate-800 flex items-center gap-3 transition-all text-xs sm:text-sm text-amber-500"
                  id="action-restore-msg-btn"
                >
                  <Undo2 className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>{t.revertMessageAction}</span>
                </button>
              )}

              <button
                onClick={() => handleToggleFavorite(activeBottomSheetMsg)}
                className="w-full text-left py-2.5 px-3 rounded-xl hover:bg-slate-800 flex items-center gap-3 transition-all text-xs sm:text-sm"
                id="action-fav-msg-btn"
              >
                <Star className={`w-4 h-4 shrink-0 ${activeBottomSheetMsg.isFavorite ? "fill-yellow-405 text-yellow-450 text-indigo-405" : "text-slate-400"}`} />
                <span>{activeBottomSheetMsg.isFavorite ? t.unmarkFavoriteAction : t.markFavoriteAction}</span>
              </button>

              <button
                onClick={() => openMemosModal(activeBottomSheetMsg)}
                className="w-full text-left py-2.5 px-3 rounded-xl hover:bg-slate-800 flex items-center gap-3 transition-all text-xs sm:text-sm"
                id="action-notes-msg-btn"
              >
                <StickyNote className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>{activeBottomSheetMsg.userNote ? t.editNoteAction : t.personalNoteAction}</span>
              </button>

              <button
                onClick={() => handleDeleteMessage(activeBottomSheetMsg)}
                className="w-full text-left py-2.5 px-3 rounded-xl hover:bg-slate-800 flex items-center gap-3 transition-all text-xs sm:text-sm text-rose-500 font-bold"
                id="action-delete-msg-btn"
              >
                <Trash2 className="w-4 h-4 text-rose-500 shrink-0" />
                <span>{t.deleteAction}</span>
              </button>

              <div className="pt-2 border-t border-slate-800/80 mt-1">
                <button
                  onClick={() => setActiveBottomSheetMsg(null)}
                  className="w-full text-center py-2.5 bg-slate-950 hover:bg-slate-800 text-slate-450 text-xs font-bold rounded-xl"
                  id="close-bottom-sheet-btn"
                >
                  {t.closeAction}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. SIMULATED TEXT INPUT AND DISPLAY OVERWRITE TIME DRAWER */}
      {editingMsg && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 max-w-sm w-full shadow-2xl relative text-left animate-in fade-in" dir={settings.isRtl ? "rtl" : "ltr"}>
            <h3 className="text-sm font-bold text-white mb-1 uppercase tracking-wider text-indigo-400">{t.editModalTitle}</h3>
            <p className="text-[10px] text-slate-500 mb-4 truncate">{editingMsg.address}</p>

            <div className="space-y-4">
              
              {/* Input text body */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">{t.inputTextLabel}:</label>
                <textarea
                  value={editTextBuffer}
                  onChange={(e) => setEditTextBuffer(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-slate-700 min-h-[90px]"
                  placeholder="Enter custom display text message overlay here..."
                  id="edit-text-textarea"
                />
              </div>

              {/* Input Date override */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">
                  {settings.isRtl ? "تاریخ نمایش سفارشی:" : "Custom Display Date:"}
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                  <input
                    type="date"
                    value={editDatePart}
                    onChange={(e) => setEditDatePart(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 pl-9 pr-3 text-xs text-white outline-none focus:border-slate-705 font-mono"
                    id="edit-date-input"
                  />
                </div>
              </div>

              {/* Input Time override */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">
                  {settings.isRtl ? "زمان نمایش سفارشی (۲۴ ساعته):" : "Custom Display Time (24h):"}
                </label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                  <input
                    type="time"
                    value={editTimePart}
                    onChange={(e) => setEditTimePart(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 pl-9 pr-3 text-xs text-white outline-none focus:border-slate-705 font-mono"
                    id="edit-time-input"
                  />
                </div>
              </div>

              {/* Show validation errors */}
              {validationError && (
                <div className="p-3 bg-red-950/40 border border-red-500/20 text-rose-400 rounded-xl text-xs" id="validation-error-banner">
                  {validationError}
                </div>
              )}

              {/* Compliance banner */}
              <div className="p-3 bg-indigo-950/40 rounded-xl border border-indigo-500/10">
                <h4 className="text-[10px] font-bold text-indigo-400 flex items-center gap-1.5 mb-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {t.warningTitle}
                </h4>
                <p className="text-[9px] text-slate-400 leading-normal">
                  {t.warningDesc}
                </p>
              </div>

              {/* Trigger safety challenge */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => setEditingMsg(null)}
                  className="py-2.5 rounded-xl hover:bg-slate-800 bg-slate-950 text-xs text-slate-350 font-bold border border-slate-850 transition-all"
                  id="cancel-edit-btn"
                >
                  {t.closeAction}
                </button>
                <button
                  onClick={submitEditChanges}
                  className="py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs text-white font-extrabold shadow-lg shadow-indigo-650"
                  id="save-edit-button"
                >
                  {t.saveChangesBtn}
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* 4. SECURITY LOCK OVERWRITE DIALOG CHALLENGE */}
      {confirmDialog && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4 z-55">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 max-w-xs w-full shadow-2xl text-center select-none animate-in zoom-in" dir={settings.isRtl ? "rtl" : "ltr"}>
            <div className="mx-auto w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center mb-3">
              <FolderLock className="w-5 h-5 text-indigo-400" />
            </div>
            <h3 className="text-sm font-bold text-white mb-2">{t.confirmTitle}</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              {t.confirmDesc}
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => setConfirmDialog(false)}
                className="py-2 bg-slate-950 hover:bg-slate-800 text-slate-400 text-xs font-semibold rounded-lg"
                id="decline-confirm-btn"
              >
                {t.closeAction}
              </button>
              <button
                onClick={saveConfirmedEdit}
                className="py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold rounded-lg"
                id="accept-confirm-btn"
              >
                {t.confirmYes}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. NOTES AND AUDIT RECORD ATTACHMENT MODAL */}
      {memosMsg && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 max-w-sm w-full shadow-2xl text-left animate-in fade-in" dir={settings.isRtl ? "rtl" : "ltr"}>
            <h3 className="text-sm font-bold text-white mb-1 uppercase tracking-wider text-indigo-400">{t.noteModalTitle}</h3>
            <p className="text-[10px] text-slate-500 mb-4 truncate">{memosMsg.address}</p>

            <div className="space-y-4">
              <p className="text-[10px] text-slate-400 leading-normal">
                {t.noteHelper}
              </p>

              <textarea
                value={editNoteBuffer}
                onChange={(e) => setEditNoteBuffer(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-slate-800 min-h-[110px]"
                placeholder="Write message-specific notations or notes reminders here..."
                id="memo-input-textarea"
              />

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setMemosMsg(null)}
                  className="py-2.5 rounded-xl hover:bg-slate-800 bg-slate-950 text-xs text-slate-400 font-bold border border-slate-850"
                  id="cancel-memo-btn"
                >
                  {t.closeAction}
                </button>
                <button
                  onClick={saveMemosChanges}
                  className="py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs text-white font-extrabold"
                  id="save-memo-btn"
                >
                  {t.saveNoteBtn}
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
