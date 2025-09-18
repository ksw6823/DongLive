export declare class UpdateUserProfileDto {
    name?: string;
    email?: string;
    address?: string;
    preferences?: {
        notifications?: boolean;
        marketing?: boolean;
        language?: string;
        theme?: string;
    };
}
