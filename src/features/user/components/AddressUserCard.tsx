import React from 'react';
import { Address } from '../user.interfaces';

interface AddressUserCardProps {
    address: Address;
    removing: boolean;
    disabled: boolean;
    onEdit: () => void;
    onRemove: () => void;
}

const AddressUserCard = ({ address, removing, disabled, onEdit, onRemove }: AddressUserCardProps) => {
    return (
        <article className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-primary p-4">
            <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                    <span className="font-title text-title-md text-ter">
                        {address.title || 'Address'}
                    </span>
                    {address.isDefault && (
                        <span className="rounded-full bg-selected px-2.5 py-0.5 text-label-sm text-ter">
                            Default
                        </span>
                    )}
                </div>

                <p className="mt-1 text-body-md text-muted">
                    {[address.addressLine1, address.addressLine2].filter(Boolean).join(', ')}
                </p>
                <p className="text-body-md text-muted">
                    {[address.city, address.postalCode, address.country].filter(Boolean).join(', ')}
                </p>

                {address.landMark && (
                    <p className="text-label-sm text-muted">Landmark: {address.landMark}</p>
                )}
                {address.phoneNumber && (
                    <p className="text-label-sm text-muted">{address.phoneNumber}</p>
                )}
            </div>

            <div className="flex items-center gap-4 text-label-sm">
                <button
                    type="button"
                    onClick={onEdit}
                    disabled={disabled}
                    className="text-ter transition-colors hover:text-muted disabled:opacity-50"
                >
                    Edit
                </button>
                <button
                    type="button"
                    onClick={onRemove}
                    disabled={disabled}
                    className="flex items-center gap-2 text-muted transition-colors hover:text-ter disabled:opacity-50"
                >
                    {removing && (
                        <span className="h-3 w-3 animate-spin rounded-full border-2 border-muted border-t-transparent" />
                    )}
                    {removing ? 'Removing...' : 'Remove'}
                </button>
            </div>
        </article>
    );
};

export default AddressUserCard;