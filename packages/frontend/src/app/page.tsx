'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Upload } from 'lucide-react';
import Layout from '@/components/Layout';
import DocumentTable from '@/components/DocumentTable';
import SearchBar from '@/components/SearchBar';
import Modal from '@/components/Modal';
import FolderForm from '@/components/FolderForm';
import DocumentForm from '@/components/DocumentForm';
import { folderApi, documentApi } from '@/lib/api';
import { Folder, Document, CreateFolderDto, CreateDocumentDto } from 'shared';

export default function HomePage() {
    const [folders, setFolders] = useState<Folder[]>([]);
    const [documents, setDocuments] = useState<Document[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    // Modal states
    const [showFolderModal, setShowFolderModal] = useState(false);
    const [showDocumentModal, setShowDocumentModal] = useState(false);
    const [editingFolder, setEditingFolder] = useState<Folder | null>(null);
    const [editingDocument, setEditingDocument] = useState<Document | null>(null);
    const [deleteConfirmation, setDeleteConfirmation] = useState<{
        isOpen: boolean;
        type: 'folder' | 'document';
        id: number;
        name: string;
    }>({ isOpen: false, type: 'folder', id: 0, name: '' });

    // Load data
    const loadData = async () => {
        try {
            setLoading(true);
            const [foldersData, documentsData] = await Promise.all([
                folderApi.getAll(),
                documentApi.getAll(),
            ]);
            setFolders(foldersData);
            setDocuments(documentsData);
        } catch (error) {
            console.error('Failed to load data:', error);
            alert('Failed to load data. Please check your backend connection.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    // Folder operations
    const handleSaveFolder = async (data: CreateFolderDto) => {
        try {
            if (editingFolder) {
                await folderApi.update(editingFolder.id, {
                    name: data.name,
                    description: data.description,
                });
            } else {
                await folderApi.create(data);
            }
            await loadData();
            handleCloseFolderModal();
        } catch (error) {
            console.error('Failed to save folder:', error);
            alert(`Failed to ${editingFolder ? 'update' : 'create'} folder`);
        }
    };

    const handleDeleteFolder = (id: number) => {
        const folder = folders.find(f => f.id === id);
        if (folder) {
            setDeleteConfirmation({
                isOpen: true,
                type: 'folder',
                id,
                name: folder.name
            });
        }
    };

    const handleEditFolder = (folder: Folder) => {
        setEditingFolder(folder);
        setShowFolderModal(true);
    };

    const handleCloseFolderModal = () => {
        setShowFolderModal(false);
        setEditingFolder(null);
    };

    // Document operations
    const handleSaveDocument = async (data: CreateDocumentDto) => {
        try {
            if (editingDocument) {
                await documentApi.update(editingDocument.id, {
                    name: data.name,
                    description: data.description,
                });
            } else {
                await documentApi.create(data);
            }
            await loadData();
            handleCloseDocumentModal();
        } catch (error) {
            console.error('Failed to save document:', error);
            alert(`Failed to ${editingDocument ? 'update' : 'save'} document`);
        }
    };

    const handleDeleteDocument = (id: number) => {
        const doc = documents.find(d => d.id === id);
        if (doc) {
            setDeleteConfirmation({
                isOpen: true,
                type: 'document',
                id,
                name: doc.name
            });
        }
    };

    const confirmDelete = async () => {
        try {
            if (deleteConfirmation.type === 'folder') {
                await folderApi.delete(deleteConfirmation.id);
            } else {
                await documentApi.delete(deleteConfirmation.id);
            }
            await loadData();
            setDeleteConfirmation(prev => ({ ...prev, isOpen: false }));
        } catch (error) {
            console.error(`Failed to delete ${deleteConfirmation.type}:`, error);
            alert(`Failed to delete ${deleteConfirmation.type}`);
        }
    };

    const handleEditDocument = (doc: Document) => {
        setEditingDocument(doc);
        setShowDocumentModal(true);
    };

    const handleCloseDocumentModal = () => {
        setShowDocumentModal(false);
        setEditingDocument(null);
    };

    if (loading) {
        return (
            <Layout title="Documents" actions={<></>}>
                <div className="flex items-center justify-center py-12">
                    <div className="text-gray-500">Loading...</div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout
            title="Documents"
            actions={<></>}
        >
            {/* Toolbar */}
            <div className="flex items-center justify-between mb-6">
                <SearchBar onSearch={setSearchQuery} />
                <div className="flex gap-3">
                    <button
                        onClick={() => setShowFolderModal(true)}
                        className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        Add Folder
                    </button>
                    <button
                        onClick={() => setShowDocumentModal(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-hover transition-colors text-sm font-medium"
                    >
                        <Upload className="w-4 h-4" />
                        Upload File
                    </button>
                </div>
            </div>

            {/* Document Table */}
            <DocumentTable
                folders={folders}
                documents={documents}
                searchQuery={searchQuery}
                onDeleteDocument={handleDeleteDocument}
                onDeleteFolder={handleDeleteFolder}
                onEditDocument={handleEditDocument}
                onEditFolder={handleEditFolder}
            />

            {/* Modals */}
            <Modal
                isOpen={showFolderModal}
                onClose={handleCloseFolderModal}
                title={editingFolder ? "Edit Folder" : "Create New Folder"}
            >
                <FolderForm
                    folders={folders}
                    onSubmit={handleSaveFolder}
                    onCancel={handleCloseFolderModal}
                    initialData={editingFolder || undefined}
                />
            </Modal>

            <Modal
                isOpen={showDocumentModal}
                onClose={handleCloseDocumentModal}
                title={editingDocument ? "Edit File" : "Upload File"}
            >
                <DocumentForm
                    folders={folders}
                    onSubmit={handleSaveDocument}
                    onCancel={handleCloseDocumentModal}
                    initialData={editingDocument || undefined}
                />
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal
                isOpen={deleteConfirmation.isOpen}
                onClose={() => setDeleteConfirmation(prev => ({ ...prev, isOpen: false }))}
                title={`Delete ${deleteConfirmation.type === 'folder' ? 'Folder' : 'Document'}`}
            >
                <div className="space-y-4">
                    <p className="text-gray-600">
                        Are you sure you want to delete <span className="font-semibold">{deleteConfirmation.name}</span>?
                        {deleteConfirmation.type === 'folder' && " All contents inside this folder will also be deleted."}
                    </p>
                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            onClick={() => setDeleteConfirmation(prev => ({ ...prev, isOpen: false }))}
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={confirmDelete}
                            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors"
                        >
                            Delete
                        </button>
                    </div>
                </div>
            </Modal>
        </Layout>
    );
}
