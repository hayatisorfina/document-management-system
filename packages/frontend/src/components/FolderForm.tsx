'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createFolderSchema, CreateFolderDto, Folder, UpdateFolderDto } from 'shared';

interface FolderFormProps {
    folders: Folder[];
    onSubmit: (data: any) => Promise<void>;
    onCancel: () => void;
    initialData?: Folder;
}

export default function FolderForm({ folders, onSubmit, onCancel, initialData }: FolderFormProps) {
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<CreateFolderDto>({
        resolver: zodResolver(createFolderSchema),
        defaultValues: initialData ? {
            name: initialData.name,
            description: initialData.description || undefined,
            parent_id: initialData.parent_id || undefined,
        } : undefined,
    });

    const onFormSubmit = async (data: CreateFolderDto) => {
        await onSubmit(data);
    };

    return (
        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
            <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    Folder Name *
                </label>
                <input
                    {...register('name')}
                    type="text"
                    id="name"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none"
                    placeholder="Enter folder name"
                />
                {errors.name && (
                    <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                )}
            </div>

            {!initialData && (
                <div>
                    <label htmlFor="parent_id" className="block text-sm font-medium text-gray-700 mb-1">
                        Parent Folder (Optional)
                    </label>
                    <select
                        {...register('parent_id', {
                            setValueAs: (value) => value === '' ? undefined : Number(value)
                        })}
                        id="parent_id"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none"
                    >
                        <option value="">-- Root Level --</option>
                        {folders.map(folder => (
                            <option key={folder.id} value={folder.id}>
                                {folder.name}
                            </option>
                        ))}
                    </select>
                    {errors.parent_id && (
                        <p className="mt-1 text-sm text-red-600">{errors.parent_id.message}</p>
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
                    placeholder="Enter folder description"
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
                    {isSubmitting ? (initialData ? 'Updating...' : 'Creating...') : (initialData ? 'Update Folder' : 'Create Folder')}
                </button>
            </div>
        </form>
    );
}
