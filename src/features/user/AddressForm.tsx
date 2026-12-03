'use client';
import React, { useState } from 'react';
import { Address } from './user.interfaces';
import AddressUserCard from './components/AddressUserCard';
import { useApi } from '@/shared/hooks/useRequest';
import AddressFields, { AddressPayload } from './components/AddressFileds';
import { collapseVariants, itemVariants } from '@/shared/helpers/animations';
import { AnimatePresence, motion } from 'motion/react';

interface AddressFormProps {
    userId: string;
    address: Address[] | undefined;
    /** Called after any successful create, update or delete to refetch the profile. */
    onChanged: () => Promise<void> | void;
}

const AddressForm = ({ userId, address, onChanged }: AddressFormProps) => {
    const api = useApi();

    const [creating, setCreating] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [removingId, setRemovingId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const busy = saving || removingId !== null;

    const handleCreate = async (payload: AddressPayload) => {
        try {
            setSaving(true);
            setError(null);
            await api.post(`/auth/users/${userId}/addresses`, payload, { auth: true });
            await onChanged();
            setCreating(false);
        } catch (err: any) {
            setError(err.message ?? 'Could not save the address');
        } finally {
            setSaving(false);
        }
    };

    const handleUpdate = async (addressId: string, payload: AddressPayload) => {
        try {
            setSaving(true);
            setError(null);
            await api.put(`/auth/users/addresses/${addressId}`, payload, { auth: true });
            await onChanged();
            setEditingId(null);
        } catch (err: any) {
            setError(err.message ?? 'Could not update the address');
        } finally {
            setSaving(false);
        }
    };

    const handleRemove = async (addressId: string) => {
        if (!window.confirm('Remove this address?')) return;

        try {
            setRemovingId(addressId);
            setError(null);
            await api.delete(`/auth/users/addresses/${addressId}`, { auth: true });
            await onChanged();
        } catch (err: any) {
            setError(err.message ?? 'Could not remove the address');
        } finally {
            setRemovingId(null);
        }
    };

    const startCreating = () => {
        setEditingId(null);
        setError(null);
        setCreating(true);
    };

    const startEditing = (addressId: string) => {
        setCreating(false);
        setError(null);
        setEditingId(addressId);
    };

    return (
        <section className="flex flex-col gap-5 rounded-2xl border border-border bg-sub p-6">
            <h2 className="font-title text-title-lg text-ter">
                Shipping addresses
            </h2>

            <AnimatePresence>
                {error && (
                    <motion.p
                        role="alert"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden rounded-lg border border-border bg-primary px-4 py-2.5 text-body-md text-ter"
                    >
                        {error}
                    </motion.p>
                )}
            </AnimatePresence>

            {/* Address list */}
            <AnimatePresence mode="popLayout" initial={false}>
                {address && address.length > 0 ? (
                    address.map((a) => {
                        const id = a.addressId;
                        if (!id) return null;

                        return (
                            <motion.div
                                key={id}
                                layout
                                variants={itemVariants}
                                initial="initial"
                                animate="animate"
                                exit="exit"
                                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                            >
                                {editingId === id ? (
                                    <div className="rounded-xl border border-border bg-primary p-4">
                                        <AddressFields
                                            initial={a}
                                            submitLabel="Update address"
                                            saving={saving}
                                            onSubmit={(payload) => handleUpdate(id, payload)}
                                            onCancel={() => setEditingId(null)}
                                        />
                                    </div>
                                ) : (
                                    <AddressUserCard
                                        address={a}
                                        removing={removingId === id}
                                        disabled={busy}
                                        onEdit={() => startEditing(id)}
                                        onRemove={() => handleRemove(id)}
                                    />
                                )}
                            </motion.div>
                        );
                    })
                ) : (
                    <motion.p
                        key="empty"
                        variants={itemVariants}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        className="text-body-md text-muted"
                    >
                        You have no saved addresses yet.
                    </motion.p>
                )}
            </AnimatePresence>

            {/* Add address */}
            <AnimatePresence mode="wait" initial={false}>
                {creating ? (
                    <motion.div
                        key="create-form"
                        variants={collapseVariants}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        transition={{ duration: 0.28, ease: 'easeInOut' }}
                        style={{ overflow: 'hidden' }}
                    >
                        <div className="rounded-xl border border-dashed border-border bg-primary p-4">
                            <AddressFields
                                submitLabel="Save address"
                                saving={saving}
                                onSubmit={handleCreate}
                                onCancel={() => setCreating(false)}
                            />
                        </div>
                    </motion.div>
                ) : (
                    <motion.button
                        key="create-button"
                        layout
                        type="button"
                        onClick={startCreating}
                        disabled={busy}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.98 }}
                        className="flex w-full items-center gap-2 rounded-xl border border-dashed border-border bg-primary p-4 text-label-lg text-ter transition-colors hover:bg-hover disabled:opacity-60"
                    >
                        <span className="text-lg">+</span>
                        Add new address
                    </motion.button>
                )}
            </AnimatePresence>
        </section>
    );
};

export default AddressForm;