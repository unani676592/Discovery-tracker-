import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  CheckCircle2,
  CircleDashed,
  UploadCloud,
  XCircle,
} from 'lucide-react';

export const DOCUMENT_STATUSES = [
  'Missing',
  'Uploaded',
  'Needs Fix',
  'Approved',
  'Rejected',
] as const;

export type DocumentStatus = (typeof DOCUMENT_STATUSES)[number];

export interface Client {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  created_at: string;
}

export interface Matter {
  id: string;
  client_id: string;
  matter_number: string;
  case_type: string;
  status: string;
  opposing_party: string | null;
  filing_date: string | null;
  completion_percentage: number;
  created_at: string;
}

export interface DocumentRequest {
  id: string;
  matter_id: string;
  title: string;
  description: string | null;
  category: string;
  status: DocumentStatus;
  file_url: string | null;
  file_name: string | null;
  uploaded_at: string | null;
  due_date: string | null;
  reviewer_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Reminder {
  id: string;
  matter_id: string | null;
  document_request_id: string | null;
  message: string;
  remind_at: string | null;
  sent: boolean;
  created_at: string;
}

export interface Activity {
  id: string;
  matter_id: string;
  actor: 'client' | 'paralegal' | 'system';
  action: string;
  detail: string | null;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  matter_id: string;
  document_request_id: string | null;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

/**
 * Visual treatment per document status, following the CLAUDE.md palette.
 * `badge` classes are used for the pill; `icon` for the leading glyph.
 */
export interface StatusStyle {
  label: DocumentStatus;
  icon: LucideIcon;
  badge: string;
  dot: string;
}

export const STATUS_STYLES: Record<DocumentStatus, StatusStyle> = {
  Missing: {
    label: 'Missing',
    icon: CircleDashed,
    badge: 'bg-gray-100 text-gray-600 ring-1 ring-inset ring-gray-200',
    dot: 'bg-gray-400',
  },
  Uploaded: {
    label: 'Uploaded',
    icon: UploadCloud,
    badge: 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-200',
    dot: 'bg-[#2563EB]',
  },
  'Needs Fix': {
    label: 'Needs Fix',
    icon: AlertTriangle,
    badge: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200',
    dot: 'bg-[#F59E0B]',
  },
  Approved: {
    label: 'Approved',
    icon: CheckCircle2,
    badge: 'bg-green-50 text-green-700 ring-1 ring-inset ring-green-200',
    dot: 'bg-[#22C55E]',
  },
  Rejected: {
    label: 'Rejected',
    icon: XCircle,
    badge: 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-200',
    dot: 'bg-[#EF4444]',
  },
};
