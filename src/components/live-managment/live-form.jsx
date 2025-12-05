
'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { X } from 'lucide-react';
import { axiosPrivate } from '../../utils/axios';

export default function LiveSessionForm({ sessionToEdit, onClose }) {
    const queryClient = useQueryClient();

    // Initial form values
    const [form, setForm] = useState({
        title: '',
        description: '',
        scheduledAt: '',
        durationMinutes: 60,
        requireMembership: 'true'
    });

    const [errors, setErrors] = useState({});

    // -----------------------------
    // PREFILL FORM ON EDIT
    // -----------------------------
    useEffect(() => {
        if (sessionToEdit) {
            setForm({
                title: sessionToEdit.title || '',
                description: sessionToEdit.description || '',
                durationMinutes: sessionToEdit.durationMinutes || 60,
                requireMembership: sessionToEdit.requireMembership ? 'true' : 'false',

                // convert ISO → "YYYY-MM-DDTHH:mm"
                scheduledAt: sessionToEdit.scheduledAt
                    ? new Date(sessionToEdit.scheduledAt)
                        .toISOString()
                        .slice(0, 16)
                    : ''
            });
        }
    }, [sessionToEdit]);

    // -----------------------------
    // INPUT HANDLER
    // -----------------------------
    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    // -----------------------------
    // MUTATIONS
    // -----------------------------
    const createMutation = useMutation({
        mutationFn: (payload) => axiosPrivate.post('/live-sessions/create', payload),
        onSuccess: (response) => {
            toast.success(response?.data?.msg || "Session created!");
            queryClient.invalidateQueries(['all-live-sessions']);
            onClose();
        },
        onError: (error) => {
            toast.error(error.response?.data?.msg || "Failed to create session")
        }
    });

    const updateMutation = useMutation({
        mutationFn: (payload) =>
            axiosPrivate.patch(`/live-sessions/${sessionToEdit?.id}/update`, payload),
        onSuccess: (response) => {
            toast.success(response?.data?.msg || "Session updated!");
            queryClient.invalidateQueries(['all-live-sessions']);
            onClose();
        },
        onError: (error) => {
            toast.error(error.response?.data?.msg || "Failed to update session")
        }
    });

    // -----------------------------
    // SUBMIT HANDLER
    // -----------------------------
    const handleSubmit = (e) => {
        e.preventDefault();

        const tempErrors = {};
        if (!form.title) tempErrors.title = "Title is required";
        if (!form.scheduledAt) tempErrors.scheduledAt = "Date is required";

        setErrors(tempErrors);
        if (Object.keys(tempErrors).length > 0) return;

        const scheduledAtUtc = new Date(form.scheduledAt + ":00Z");

        if (isNaN(scheduledAtUtc.getTime())) {
            toast.error("Invalid date format");
            return;
        }

        const payload = {
            ...form,
            scheduledAt: scheduledAtUtc.toISOString(),
            durationMinutes: parseInt(form.durationMinutes),
            requireMembership: form.requireMembership === "true",
        };

        if (sessionToEdit) {
            updateMutation.mutate(payload);
        } else {
            createMutation.mutate(payload);
        }
    };

    const isLoading =
        createMutation.isPending || updateMutation.isPending;

    return (
        <motion.div
            className="w-full bg-black/60 fixed inset-0 h-full flex items-center justify-center overflow-hidden z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
        >
            <div className="flex flex-col flex-1 overflow-y-auto p-4 h-full w-full">
                <div className="bg-gray-900 w-full max-w-2xl m-auto rounded-lg shadow-xl relative border border-gray-700">
                    <button
                        className="absolute top-4 right-4 text-gray-300 hover:text-white"
                        onClick={onClose}
                        disabled={isLoading}
                    >
                        <X className="h-7 w-7" />
                    </button>

                    <div className="p-8 text-white">
                        <h2 className="text-2xl font-bold mb-6">
                            {sessionToEdit ? "Update Session" : "Create New Session"}
                        </h2>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Title */}
                            <div>
                                <label className="block text-sm font-medium mb-1">Session Title</label>
                                <input
                                    name="title"
                                    value={form.title}
                                    onChange={handleChange}
                                    className="w-full p-3 border border-gray-700 rounded-lg bg-gray-800 text-white"
                                    placeholder="e.g. Advanced Market Analysis"
                                />
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block text-sm font-medium mb-1">Description</label>
                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    rows={4}
                                    className="w-full p-3 border border-gray-700 rounded-lg bg-gray-800 text-white"
                                />
                            </div>

                            {/* Date + Duration */}
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Date & Time</label>
                                    <input
                                        type="datetime-local"
                                        name="scheduledAt"
                                        value={form.scheduledAt}
                                        onChange={handleChange}
                                        className="w-full p-3 border border-gray-700 rounded-lg bg-gray-800 text-white"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-1">Duration (Minutes)</label>
                                    <input
                                        type="number"
                                        name="durationMinutes"
                                        value={form.durationMinutes}
                                        onChange={handleChange}
                                        className="w-full p-3 border border-gray-700 rounded-lg bg-gray-800 text-white"
                                    />
                                </div>
                            </div>

                            {/* Membership */}
                            <div>
                                <label className="block text-sm font-medium mb-2">Access Level</label>
                                <select
                                    name="requireMembership"
                                    value={form.requireMembership}
                                    onChange={handleChange}
                                    className="w-full p-3 border border-gray-700 rounded-lg bg-gray-800 text-white"
                                >
                                    <option value="true">Premium Members Only</option>
                                    <option value="false">Free / All Students</option>
                                </select>
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-colors disabled:opacity-50"
                            >
                                {isLoading
                                    ? sessionToEdit
                                        ? "Updating..."
                                        : "Creating..."
                                    : sessionToEdit
                                        ? "Update Session"
                                        : "Create Session"}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </motion.div>

    );
}
