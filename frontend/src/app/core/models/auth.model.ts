export type UserRole = 'User' | 'Admin';

export interface LoginRequestDto {
  email: string;
  password: string;
}

export interface LoginResponseDto {
  token: string;
  userId: number;
  role: UserRole;
}

export interface RegisterRequestDto {
  name: string;
  email: string;
  password: string;
  phone: string;
  role: 'User';
}

export interface RegisterResponseDto {
  message: string;
  userId: number;
}

export interface UserDto {
  userId: number;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
}
