'use client';
import { FormEvent, useState } from 'react';
import { Address } from '../user.interfaces';

export interface AddressPayload {
    addressLine1: string;
    addressLine2: string;
    country: string;
    city: string;
    postalCode: string;
    title: string;
    landMark: string;
    phoneNumber: string;
}

interface AddressFieldsProps {
    /** When provided, the form is prefilled (edit mode). */
    initial?: Address;
    submitLabel: string;
    saving: boolean;
    onSubmit: (payload: AddressPayload) => void;
    onCancel: () => void;
}

const inputClass =
    "rounded-lg border border-border bg-sub px-4 py-2.5 text-body-md text-ter placeholder:text-muted focus:border-ter focus:ring-0 disabled:opacity-60";

const AddressFields = ({ initial, submitLabel, saving, onSubmit, onCancel }: AddressFieldsProps) => {
    const [form, setForm] = useState<AddressPayload>({
        addressLine1: initial?.addressLine1 ?? '',
        addressLine2: initial?.addressLine2 ?? '',
        country: initial?.country ?? '',
        city: initial?.city ?? '',
        postalCode: initial?.postalCode ?? '',
        title: initial?.title ?? '',
        landMark: initial?.landMark ?? '',
        phoneNumber: initial?.phoneNumber ?? '',
    });

    const setField = (field: keyof AddressPayload) =>
        (e: React.ChangeEvent<HTMLInputElement>) =>
            setForm(prev => ({ ...prev, [field]: e.target.value }));

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        // Trim every value before sending it to the API
        const trimmed = Object.fromEntries(
            Object.entries(form).map(([key, value]) => [key, value.trim()])
        ) as unknown as AddressPayload;

        onSubmit(trimmed);
    };

    return (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
                <span className="text-label-sm text-muted">Title</span>
                <input
                    type="text"
                    required
                    placeholder="Home, Work..."
                    value={form.title}
                    onChange={setField('title')}
                    disabled={saving}
                    className={inputClass}
                />
            </label>

            <label className="flex flex-col gap-1">
                <span className="text-label-sm text-muted">Phone</span>
                <input
                    type="tel"
                    required
                    placeholder="Phone number"
                    value={form.phoneNumber}
                    onChange={setField('phoneNumber')}
                    disabled={saving}
                    className={inputClass}
                />
            </label>

            <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="text-label-sm text-muted">Address line 1</span>
                <input
                    type="text"
                    required
                    placeholder="Street and number"
                    value={form.addressLine1}
                    onChange={setField('addressLine1')}
                    disabled={saving}
                    className={inputClass}
                />
            </label>

            <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="text-label-sm text-muted">Address line 2</span>
                <input
                    type="text"
                    placeholder="Apartment, suite, unit (optional)"
                    value={form.addressLine2}
                    onChange={setField('addressLine2')}
                    disabled={saving}
                    className={inputClass}
                />
            </label>

            <label className="flex flex-col gap-1">
                <span className="text-label-sm text-muted">City</span>
                <input
                    type="text"
                    required
                    placeholder="City, State"
                    value={form.city}
                    onChange={setField('city')}
                    disabled={saving}
                    className={inputClass}
                />
            </label>

            <label className="flex flex-col gap-1">
                <span className="text-label-sm text-muted">Postal code</span>
                <input
                    type="text"
                    required
                    placeholder="Postal code"
                    value={form.postalCode}
                    onChange={setField('postalCode')}
                    disabled={saving}
                    className={inputClass}
                />
            </label>

            <label className="flex flex-col gap-1">
                <span className="text-label-sm text-muted">Country</span>
                <input
                    type="text"
                    required
                    placeholder="Country"
                    value={form.country}
                    onChange={setField('country')}
                    disabled={saving}
                    className={inputClass}
                />
            </label>

            <label className="flex flex-col gap-1">
                <span className="text-label-sm text-muted">Landmark</span>
                <input
                    type="text"
                    placeholder="Near... (optional)"
                    value={form.landMark}
                    onChange={setField('landMark')}
                    disabled={saving}
                    className={inputClass}
                />
            </label>

            <div className="flex gap-3 sm:col-span-2">
                <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 rounded-full bg-ter px-6 py-2.5 text-label-lg text-primary transition-colors duration-200 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {saving && (
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    )}
                    {saving ? 'Saving...' : submitLabel}
                </button>
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={saving}
                    className="rounded-full border border-border bg-sub px-6 py-2.5 text-label-lg text-ter transition-colors duration-200 hover:bg-hover disabled:opacity-60"
                >
                    Cancel
                </button>
            </div>
        </form>
    );
};

export default AddressFields;