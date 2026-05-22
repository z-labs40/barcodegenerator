'use client';

import { User } from './types';

const AUTH_KEY = 'lab_auth_token';

const USERS_KEY = 'lab_users_db';

function getUsers() {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(USERS_KEY);
  if (stored) return JSON.parse(stored);
  
  // Seed with default users if empty
  const defaultUsers = [
    { id: 'u1', username: 'admin', password: 'admin123', role: 'admin' },
    { id: 'u2', username: 'viewer', password: 'viewer123', role: 'viewer' },
  ];
  localStorage.setItem(USERS_KEY, JSON.stringify(defaultUsers));
  return defaultUsers;
}

export function login(username: string, password: string): { user: User; token: string } | null {
  const users = getUsers();
  const found = users.find((u: any) => u.username === username && u.password === password);
  if (!found) return null;
  const user: User = { id: found.id, username: found.username, role: found.role as any };
  // Simple base64 "token" — replace with real JWT in production
  const token = btoa(JSON.stringify({ ...user, exp: Date.now() + 24 * 60 * 60 * 1000 }));
  localStorage.setItem(AUTH_KEY, token);
  return { user, token };
}

export function signup(username: string, password: string): { user: User; token: string } | null {
  const users = getUsers();
  if (users.some((u: any) => u.username === username)) return null; // Username exists
  
  const newUser = { id: `u${Date.now()}`, username, password, role: 'viewer' };
  users.push(newUser);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  
  return login(username, password);
}

export function logout() {
  localStorage.removeItem(AUTH_KEY);
}

export function getSession(): { user: User; token: string } | null {
  if (typeof window === 'undefined') return null;
  const token = localStorage.getItem(AUTH_KEY);
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token)) as User & { exp: number };
    if (payload.exp < Date.now()) { logout(); return null; }
    return { user: { id: payload.id, username: payload.username, role: payload.role }, token };
  } catch { return null; }
}

export function isAdmin(): boolean {
  return getSession()?.user.role === 'admin';
}
