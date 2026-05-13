import api from '../api/api';

export interface UserDto {
    id: number;
    email: string;
    userName: string;
    createdAt: string;
}

export const adminService = {
    getUsers: async (): Promise<UserDto[]> => {
        const response = await api.get<UserDto[]>('/admin/users');
        return response.data;
    }
};
