import { StringFormatParams } from "zod/v4/core";


export interface UserInfo {
    username: string;
    name: string;
    email: string;
    birthOfDate?:string;
    phoneNUmber?: string;
}

export interface Address {
    addressId?: string;
    userId?: string;
    addressLine1?: string;
    addressLine2?: string;
    country?: string;
    city?: string;
    postalCode?: string;
    title?: string;
    landMark?: string;
    phoneNumber?: string;
    isDefault?: boolean;
    createdAt?: string;
    updatedAt?: string;
}
export interface UserProfile {
    user: UserInfo;
    address: Address[];
}