'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FileText } from 'lucide-react';
import { createDocumentSchema, CreateDocumentDto, Folder, DOCUMENT_TYPES, Document, UpdateDocumentDto } from 'shared';

interface DocumentFormProps {
    folders: Folder[];
    onSubmit: (data: any) => Promise<void>;
    onCancel: () => void;
    initialData?: Document;
}

// Map file extensions to document types
const getDocumentTypeFromExtension = (filename: string): string | null => {
    const extension = filename.split('.').pop()?.toLowerCase();

    const extensionMap: Record<string, string> = {
        'pdf': 'pdf',
        'doc': 'docx',
        'docx': 'docx',
        'txt': 'txt',
        'xls': 'xlsx',
        'xlsx': 'xlsx',
        'ppt': 'pptx',
        'pptx': 'pptx',
    };

    return extensionMap[extension || ''] || null;
};

export default function DocumentForm({ folders, onSubmit, onCancel, initialData }: DocumentFormProps) {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [fileError, setFileError] = useState<string>('');

    const {
        register,
        handleSubmit,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<CreateDocumentDto>({
        resolver: zodResolver(createDocumentSchema),
        defaultValues: initialData ? {
            name: initialData.name,
            description: initialData.description || undefined,
            type: initialData.type as any,
            folder_id: initialData.folder_id || undefined,
            size: initialData.size || undefined,
        } : undefined,
    });

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const detectedType = getDocumentTypeFromExtension(file.name);

            if (!detectedType) {
                setFileError('Unsupported file type. Please upload PDF, Word, Excel, PowerPoint, or text files.');
                handleClearFile();
                return;
            }

            setSelectedFile(file);
            setFileError(''); // Clear error when file is selected

            // Auto-populate name (without extension)
            const nameWithoutExt = file.name.replace(/\.[^/.]+$/, '');
            setValue('name', nameWithoutExt);

            // Auto-detect and populate type
            if (detectedType) {
                setValue('type', detectedType as any);
            }

            // Auto-populate size
            setValue('size', file.size);
        }
    };

    const handleClearFile = () => {
        setSelectedFile(null);
        setValue('name', '');
        setValue('type', '' as any);
        setValue('size', undefined);

        // Clear the file input
        const fileInput = window.document.getElementById('file-upload') as HTMLInputElement;
        if (fileInput) {
            fileInput.value = '';
        }
    };

    const onFormSubmit = async (data: CreateDocumentDto) => {
        // Validate file is selected if NOT in edit mode
        if (!initialData && !selectedFile) {
            setFileError('Please select a file');
            return;
        }

        await onSubmit(data);
    };

    return (
        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
            {/* File Upload Section - Only for New Documents */}
            {!initialData && (
                <div>
                    <label htmlFor="file-upload" className="block text-sm font-medium text-gray-700 mb-1">
                        Select File *
                    </label>
                    <div className="space-y-2">
                        <input
                            type="file"
                            id="file-upload"
                            onChange={handleFileChange}
                            accept=".pdf,.doc,.docx,.txt,.xls,.xlsx,.ppt,.pptx"
                            required
                            className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-primary-hover file:cursor-pointer ${fileError ? 'border-red-300' : 'border-gray-300'
                                }`}
                        />
                        {fileError && (
                            <p className="text-sm text-red-600">{fileError}</p>
                        )}
                        {selectedFile && (
                            <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-md">
                                <div className="flex items-center gap-2">
                                    <FileText className="w-5 h-5 text-blue-600" />
                                    <span className="text-sm font-medium text-blue-700">
                                        {selectedFile.name} ({(selectedFile.size / 1024).toFixed(2)} KB)
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleClearFile}
                                    className="text-sm text-red-600 hover:text-red-800 font-medium transition-colors"
                                >
                                    Clear
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    Name *
                </label>
                <input
                    {...register('name')}
                    type="text"
                    id="name"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none"
                    placeholder="Enter name"
                />
                {errors.name && (
                    <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                )}
            </div>

            {!initialData && (
                <div>
                    <label htmlFor="folder_id" className="block text-sm font-medium text-gray-700 mb-1">
                        Folder (Optional)
                    </label>
                    <select
                        {...register('folder_id', {
                            setValueAs: (value) => value === '' ? undefined : Number(value)
                        })}
                        id="folder_id"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none"
                    >
                        <option value="">-- No Folder --</option>
                        {folders.map(folder => (
                            <option key={folder.id} value={folder.id}>
                                {folder.name}
                            </option>
                        ))}
                    </select>
                    {errors.folder_id && (
                        <p className="mt-1 text-sm text-red-600">{errors.folder_id.message}</p>
                    )}
                </div>
            )}

            <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                    Description (Optional)
                </label>
                <textarea
                    {...register('description')}
                    id="description"
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none resize-none"
                    placeholder="Enter document description"
                />
                {errors.description && (
                    <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
                )}
            </div>

            <div className="flex justify-end gap-3 pt-4">
                <button
                    type="button"
                    onClick={onCancel}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                    disabled={isSubmitting}
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-hover transition-colors disabled:opacity-50"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? (initialData ? 'Updating...' : 'Uploading...') : (initialData ? 'Update File' : 'Upload File')}
                </button>
            </div>
        </form>
    );
}
