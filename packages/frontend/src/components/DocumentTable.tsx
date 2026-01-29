'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { ChevronRight, Folder as FolderIcon, FileText, MoreHorizontal, Edit2, Trash2 } from 'lucide-react';
import { Folder, Document, formatDate, formatFileSize } from 'shared';
import Pagination from './Pagination';

interface DocumentTableProps {
    folders: Folder[];
    documents: Document[];
    onDeleteDocument: (id: number) => void;
    onDeleteFolder: (id: number) => void;
    onEditDocument: (document: Document) => void;
    onEditFolder: (folder: Folder) => void;
    searchQuery?: string;
}

const TABLE_COLUMNS = [
    { name: 'Name', width: 'w-1/3' },
    { name: 'Description', width: 'w-1/3' },
    { name: 'Type', width: 'w-24' },
    { name: 'Size', width: 'w-24' },
    { name: 'Created On', width: 'w-32' },
    { name: 'Actions', width: 'w-20' }
] as const;

export default function DocumentTable({
    folders,
    documents,
    onDeleteDocument,
    onDeleteFolder,
    onEditDocument,
    onEditFolder,
    searchQuery = '',
}: DocumentTableProps) {
    const [expandedFolders, setExpandedFolders] = useState<Set<number>>(new Set());
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => setCurrentPage(1), [searchQuery, expandedFolders]);

    // Build items to display
    const visibleRows = useMemo(() => {
        const query = searchQuery.toLowerCase();
        const matches = (name: string) => name.toLowerCase().includes(query);

        interface FolderNode extends Folder {
            children: FolderNode[];
            docs: Document[];
        }

        // Map for quick lookup
        const folderMap = new Map<number, FolderNode>();
        folders.forEach(f => folderMap.set(f.id, { ...f, children: [], docs: [] }));

        folders.forEach(f => {
            if (f.parent_id !== null) folderMap.get(f.parent_id)?.children.push(folderMap.get(f.id)!);
        });
        documents.forEach(d => {
            if (d.folder_id !== null) folderMap.get(d.folder_id)?.docs.push(d);
        });

        // Determine recursive visibility for search
        const checkVisibility = (fId: number): boolean => {
            const f = folderMap.get(fId);
            if (!f) return false;
            const selfMatch = matches(f.name);
            const childMatch = f.children.some(c => checkVisibility(c.id)) || f.docs.some(d => matches(d.name));
            return selfMatch || childMatch;
        };

        const rows: React.ReactNode[] = [];

        const addFolder = (fId: number, level: number) => {
            const f = folderMap.get(fId);
            if (!f) return;

            const isSearching = query.length > 0;
            const hasChildren = f.children.length > 0 || f.docs.length > 0;

            let isVisible = true;
            let shouldExpand = expandedFolders.has(f.id);

            if (isSearching) {
                const selfMatch = matches(f.name);
                const childrenMatch = f.children.some(c => checkVisibility(c.id)) || f.docs.some(d => matches(d.name));
                isVisible = selfMatch || childrenMatch;
                if (childrenMatch) shouldExpand = true;
            }

            if (!isVisible) return;

            rows.push(
                <tr key={`f-${f.id}`} className="border-b border-gray-100 hover:bg-gray-50 transition-colors group">
                    <td className="py-3 px-4">
                        <div className="flex items-center" style={{ paddingLeft: `${level * 24}px` }}>
                            {hasChildren && (
                                <button onClick={() => setExpandedFolders(prev => {
                                    const next = new Set(prev);
                                    next.has(f.id) ? next.delete(f.id) : next.add(f.id);
                                    return next;
                                })} className="mr-2 text-gray-400 hover:text-gray-600">
                                    <ChevronRight className={`w-4 h-4 transition-transform ${shouldExpand ? 'rotate-90' : ''}`} />
                                </button>
                            )}
                            <FolderIcon className="w-5 h-5 text-gray-400 mr-2" />
                            <span className="font-medium text-gray-900"><Highlight text={f.name} query={query} /></span>
                        </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">{f.description}</td>
                    <td className="py-3 px-4"><span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">Folder</span></td>
                    <td className="py-3 px-4 text-sm text-gray-500">-</td>
                    <td className="py-3 px-4 text-sm text-gray-500">{formatDate(f.created_at)}</td>
                    <td className="py-3 px-4 text-right">
                        <Actions onEdit={() => onEditFolder(f)} onDelete={() => onDeleteFolder(f.id)} />
                    </td>
                </tr>
            );

            if (shouldExpand) {
                f.children.forEach(c => addFolder(c.id, level + 1));
                f.docs.forEach(d => addDoc(d, level + 1));
            }
        };

        const addDoc = (d: Document, level: number) => {
            if (query && !matches(d.name)) return;
            rows.push(
                <tr key={`d-${d.id}`} className="border-b border-gray-100 hover:bg-gray-50 transition-colors group">
                    <td className="py-3 px-4">
                        <div className="flex items-center" style={{ paddingLeft: `${level * 24}px` }}>
                            <FileText className="w-5 h-5 text-primary mr-2" />
                            <span className="text-gray-900"><Highlight text={d.name} query={query} /></span>
                        </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">{d.description}</td>
                    <td className="py-3 px-4"><TypeBadge type={d.type} /></td>
                    <td className="py-3 px-4 text-sm text-gray-500">{formatFileSize(d.size ?? 0)}</td>
                    <td className="py-3 px-4 text-sm text-gray-500">{formatDate(d.created_at)}</td>
                    <td className="py-3 px-4 text-right">
                        <Actions onEdit={() => onEditDocument(d)} onDelete={() => onDeleteDocument(d.id)} />
                    </td>
                </tr>
            );
        };

        folders.filter(f => f.parent_id === null).forEach(f => addFolder(f.id, 0));
        documents.filter(d => d.folder_id === null).forEach(d => addDoc(d, 0));

        return rows;
    }, [folders, documents, expandedFolders, searchQuery]);

    const paginatedRows = visibleRows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    return (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            {TABLE_COLUMNS.map(col => (
                                <th
                                    key={col.name || 'actions'}
                                    className={`px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${col.width}`}
                                >
                                    {col.name}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">{paginatedRows}</tbody>
                </table>
            </div>
            {visibleRows.length > 0 ? (
                <Pagination currentPage={currentPage} totalPages={Math.ceil(visibleRows.length / pageSize)} onPageChange={setCurrentPage} />
            ) : (
                <div className="text-center py-12 text-gray-500">
                    <p>{searchQuery ? `No results found for "${searchQuery}"` : "No documents or folders yet."}</p>
                    {!searchQuery && <p className="text-sm mt-1">Create your first folder or document to get started.</p>}
                </div>
            )}
        </div>
    );
}

// Helper Components
const Highlight = ({ text, query }: { text: string; query: string }) => {
    if (!query) return <>{text}</>;
    // Escape regex special characters
    const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const parts = text.split(new RegExp(`(${escapedQuery})`, 'gi'));
    return <>{parts.map((p, i) => p.toLowerCase() === query.toLowerCase() ? <mark key={i} className="bg-yellow-200 rounded-sm">{p}</mark> : p)}</>;
};

const Actions = ({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) => {
    const [isOpen, setIsOpen] = useState(false);

    // Close on click outside (blur)
    const handleBlur = (e: React.FocusEvent) => {
        // basic debounce to allow click to register
        if (!e.currentTarget.contains(e.relatedTarget)) {
            setIsOpen(false);
        }
    };

    return (
        <div className="relative flex justify-end" onBlur={handleBlur}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-1 rounded-full hover:bg-gray-100 text-gray-500 transition-colors focus:outline-none"
            >
                <MoreHorizontal className="w-4 h-4" />
            </button>
            {isOpen && (
                <div className="absolute right-0 top-full mt-1 w-32 bg-white rounded-md shadow-lg border border-gray-100 py-1 z-10">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsOpen(false);
                            onEdit();
                        }}
                        className="w-full flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                        <Edit2 className="w-4 h-4 mr-2" />
                        Edit
                    </button>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsOpen(false);
                            onDelete();
                        }}
                        className="w-full flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                    </button>
                </div>
            )}
        </div>
    );
};

const TypeBadge = ({ type }: { type: string }) => {
    const configs: Record<string, string> = {
        pdf: 'bg-red-50 text-red-700',
        docx: 'bg-blue-50 text-blue-700',
        txt: 'bg-gray-50 text-gray-700',
        link: 'bg-purple-50 text-purple-700',
        xlsx: 'bg-green-50 text-green-700',
        pptx: 'bg-orange-50 text-orange-700',
    };
    const style = configs[type.toLowerCase()] || 'bg-gray-50 text-gray-700';
    return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${style}`}>{type.toUpperCase()}</span>;
};
