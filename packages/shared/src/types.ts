// ============= Entity Types =============

export interface Folder {
  id: number;
  name: string;
  parent_id: number | null;
  description: string | null;
  created_at: Date;
  updated_at: Date;
  // For hierarchical queries
  children?: Folder[];
  documents?: Document[];
}

export interface Document {
  id: number;
  name: string;
  type: string;
  size: number | null;
  folder_id: number | null;
  description: string | null;
  created_at: Date;
  updated_at: Date;
}

// ============= API Response Types =============

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface ApiError {
  error: string;
  details?: any;
}

export interface SearchResult {
  folders: Folder[];
  documents: Document[];
}

// ============= Frontend-specific Types =============

export interface FolderTreeNode extends Folder {
  children: FolderTreeNode[];
  documents: Document[];
  isExpanded?: boolean;
}
