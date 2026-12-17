import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { User, LoginCredentials, RegisterCredentials, UpdateProfileData } from '../types/auth';
import { getStoredComments, saveStoredComments } from '../data/userComments';

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    login: (credentials: LoginCredentials) => Promise<{ success: boolean; message?: string }>;
    register: (credentials: RegisterCredentials) => Promise<{ success: boolean; message?: string }>;
    updateProfile: (data: UpdateProfileData) => { success: boolean; message?: string };
    changePassword: (oldPass: string, newPass: string) => { success: boolean; message?: string };
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USERS_STORAGE_KEY = 'thethao247_registered_users';
const CURRENT_USER_KEY = 'thethao247_currentUser';
const LEGACY_DEMO_USER_IDS = new Set(['user-001', 'user-002', 'user-003']);

function isLegacyDemoUser(user: { id?: string }): boolean {
    return !!user.id && LEGACY_DEMO_USER_IDS.has(user.id);
}

function getRegisteredUsers(): Array<User & { password: string }> {
    const rawUsers = localStorage.getItem(USERS_STORAGE_KEY);
    const users: Array<User & { password: string }> = rawUsers ? JSON.parse(rawUsers) : [];
    if (!Array.isArray(users)) {
        throw new Error('Dữ liệu tài khoản không hợp lệ.');
    }

    const registeredUsers = users.filter((storedUser) => !isLegacyDemoUser(storedUser));
    if (registeredUsers.length !== users.length) {
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(registeredUsers));
    }
    return registeredUsers;
}

function persistCurrentUser(safeUser: User, remember: boolean) {
    if (remember) {
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safeUser));
        sessionStorage.removeItem(CURRENT_USER_KEY);
    } else {
        sessionStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safeUser));
        localStorage.removeItem(CURRENT_USER_KEY);
    }
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(() => {
        try {
            const savedUser = localStorage.getItem(CURRENT_USER_KEY) || sessionStorage.getItem(CURRENT_USER_KEY);
            if (!savedUser) return null;

            const parsedUser = JSON.parse(savedUser) as User;
            if (isLegacyDemoUser(parsedUser)) {
                localStorage.removeItem(CURRENT_USER_KEY);
                sessionStorage.removeItem(CURRENT_USER_KEY);
                return null;
            }
            return parsedUser;
        } catch {
            return null;
        }
    });

    useEffect(() => {
        try {
            getRegisteredUsers();
        } catch (error) {
            console.error('Không thể dọn dữ liệu tài khoản cũ.', error);
        }
    }, []);

    const login = async ({
                             email,
                             password,
                             remember = true
                         }: LoginCredentials): Promise<{ success: boolean; message?: string }> => {
        try {
            const registeredUsers = getRegisteredUsers();
            const normalizedEmail = email.trim().toLowerCase();

            const foundUser = registeredUsers.find(
                (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
            );

            if (!foundUser) {
                return {
                    success: false,
                    message: 'Email hoặc mật khẩu không chính xác. Vui lòng thử lại!'
                };
            }

            const safeUser: User = {
                id: foundUser.id,
                name: foundUser.name,
                email: foundUser.email,
                role: foundUser.role,
                avatar: foundUser.avatar,
                phone: foundUser.phone,
                createdAt: foundUser.createdAt,
                bio: foundUser.bio,
                favoriteSports: foundUser.favoriteSports,
                favoriteTeam: foundUser.favoriteTeam,
                location: foundUser.location
            };

            setUser(safeUser);
            persistCurrentUser(safeUser, remember);

            return { success: true };
        } catch {
            return {
                success: false,
                message: 'Đã xảy ra lỗi khi đăng nhập. Vui lòng thử lại!'
            };
        }
    };

    const register = async ({
                                name,
                                email,
                                password
                            }: RegisterCredentials): Promise<{ success: boolean; message?: string }> => {
        try {
            const trimmedName = name.trim();
            const normalizedEmail = email.trim().toLowerCase();

            if (!trimmedName || !normalizedEmail || !password) {
                return {
                    success: false,
                    message: 'Vui lòng nhập đầy đủ họ tên, email và mật khẩu!'
                };
            }

            const registeredUsers = getRegisteredUsers();
            const exists = registeredUsers.some((u) => u.email.toLowerCase() === normalizedEmail);
            if (exists) {
                return {
                    success: false,
                    message: 'Email này đã được sử dụng. Vui lòng chọn email khác!'
                };
            }

            const newUser: User & { password: string } = {
                id: 'user-' + Date.now(),
                name: trimmedName,
                email: normalizedEmail,
                password,
                role: 'user',
                createdAt: new Date().toISOString().split('T')[0],
                favoriteSports: []
            };

            registeredUsers.push(newUser);
            localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(registeredUsers));

            const safeUser: User = {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role,
                avatar: newUser.avatar,
                phone: newUser.phone,
                createdAt: newUser.createdAt,
                bio: newUser.bio,
                favoriteSports: newUser.favoriteSports,
                favoriteTeam: newUser.favoriteTeam,
                location: newUser.location
            };

            setUser(safeUser);
            persistCurrentUser(safeUser, true);

            return { success: true };
        } catch {
            return {
                success: false,
                message: 'Không thể tạo tài khoản. Vui lòng thử lại sau!'
            };
        }
    };

    const updateProfile = (data: UpdateProfileData): { success: boolean; message?: string } => {
        if (!user) {
            return { success: false, message: 'Bạn chưa đăng nhập.' };
        }

        try {
            const updatedUser: User = {
                ...user,
                name: data.name?.trim() || user.name,
                phone: data.phone !== undefined ? data.phone.trim() : user.phone,
                avatar: data.avatar?.trim() || user.avatar,
                bio: data.bio !== undefined ? data.bio.trim() : user.bio,
                favoriteSports: data.favoriteSports !== undefined ? data.favoriteSports : user.favoriteSports,
                favoriteTeam: data.favoriteTeam !== undefined ? data.favoriteTeam.trim() : user.favoriteTeam,
                location: data.location !== undefined ? data.location.trim() : user.location
            };

            setUser(updatedUser);

            if (localStorage.getItem(CURRENT_USER_KEY)) {
                localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedUser));
            }
            if (sessionStorage.getItem(CURRENT_USER_KEY)) {
                sessionStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedUser));
            }

            const list = getRegisteredUsers();
            const index = list.findIndex((u) => u.id === user.id || u.email.toLowerCase() === user.email.toLowerCase());
            if (index !== -1) {
                const currentPassword = list[index].password;
                list[index] = { ...list[index], ...updatedUser, password: currentPassword };
                localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(list));
            }

            const comments = getStoredComments();
            const hasUserComments = comments.some((c) => c.authorId === updatedUser.id);
            if (hasUserComments) {
                const syncedComments = comments.map((c) =>
                    c.authorId === updatedUser.id
                        ? { ...c, authorName: updatedUser.name, authorAvatar: updatedUser.avatar || c.authorAvatar }
                        : c
                );
                saveStoredComments(syncedComments);
            }

            return { success: true, message: 'Cập nhật thông tin thành công!' };
        } catch {
            return { success: false, message: 'Không thể cập nhật thông tin.' };
        }
    };

    const changePassword = (oldPass: string, newPass: string): { success: boolean; message?: string } => {
        if (!user) {
            return { success: false, message: 'Bạn chưa đăng nhập.' };
        }

        if (!newPass) {
            return { success: false, message: 'Mật khẩu mới không được để trống.' };
        }

        try {
            const list = getRegisteredUsers();
            const targetUser = list.find((u) => u.email.toLowerCase() === user.email.toLowerCase());
            if (!targetUser || targetUser.password !== oldPass) {
                return { success: false, message: 'Mật khẩu hiện tại không đúng.' };
            }

            targetUser.password = newPass;
            localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(list));

            return { success: true, message: 'Đổi mật khẩu thành công!' };
        } catch {
            return { success: false, message: 'Lỗi khi đổi mật khẩu.' };
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem(CURRENT_USER_KEY);
        sessionStorage.removeItem(CURRENT_USER_KEY);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated: !!user,
                login,
                register,
                updateProfile,
                changePassword,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}