export interface User {
    id: number;
    name: string;
    lastName: string;
    email: string;
    role: string;
    emailVerified?: boolean;
    approvalStatus?: ApprovalStatus | null;
}

export interface UserUpdateRequest {
    name: string;
    lastName: string;
    password?: string;
}

export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
