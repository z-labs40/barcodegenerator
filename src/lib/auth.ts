'use client';

import { User } from './types';
import { apiFetch, saveToken, clearToken, getToken } from './api';

const USER_KEY = 'lab_auth_user';

interface AuthResponse {
  success: boolean;
  token?: string;
  user: User;
}

export async function adminLogin(
  username: string,
  password: string
): Promise<{ user: User; token: string } | null> {
  try {
    const res = await apiFetch<AuthResponse>('/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    if (res.token) {
      saveToken(res.token);
      localStorage.setItem(USER_KEY, JSON.stringify(res.user));
    }
    return res.token ? { user: res.user, token: res.token } : null;
  } catch {
    return null;
  }
}

export async function viewerLogin(
  username: string,
  password: string
): Promise<{ user: User; token: string } | null> {
  try {
    const res = await apiFetch<AuthResponse>('/auth/viewer/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    if (res.token) {
      saveToken(res.token);
      localStorage.setItem(USER_KEY, JSON.stringify(res.user));
    }
    return res.token ? { user: res.user, token: res.token } : null;
  } catch {
    return null;
  }
}

export async function viewerSignup(
  username: string,
  password: string
): Promise<boolean> {
  try {
    const res = await apiFetch<AuthResponse>('/auth/viewer/signup', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    return true;
  } catch {
    return false;
  }
}

export function logout() {
  clearToken();
  if (typeof window !== 'undefined') localStorage.removeItem(USER_KEY);
}

export function getSession(): { user: User; token: string } | null {
  if (typeof window === 'undefined') return null;
  const token = getToken();
  const userRaw = localStorage.getItem(USER_KEY);
  if (!token || !userRaw) return null;
  try {
    const user = JSON.parse(userRaw) as User;
    return { user, token };
  } catch {
    return null;
  }
}

export function isAdmin(): boolean {
  return getSession()?.user.role === 'admin';
}
