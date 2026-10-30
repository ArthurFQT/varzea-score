import type { SignupEventType, SignupRow, SignupWindow } from "../types/player";
import { apiRequest } from "./apiClient";

export interface OpenWindowInput {
  title: string;
  eventType?: SignupEventType;
  scheduledAt?: string | null;
  formatNotes?: string | null;
}

export function getOpenWindow(): Promise<SignupWindow | null> {
  return apiRequest<SignupWindow | null>("/signups/window");
}

export function openWindow(input: OpenWindowInput): Promise<SignupWindow> {
  return apiRequest<SignupWindow>("/signups/window", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateWindowDetails(windowId: string, input: Partial<OpenWindowInput>): Promise<SignupWindow> {
  return apiRequest<SignupWindow>(`/signups/window/${windowId}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function closeWindow(): Promise<void> {
  return apiRequest<void>("/signups/window/close", { method: "POST" });
}

export function listSignups(windowId: string): Promise<SignupRow[]> {
  return apiRequest<SignupRow[]>(`/signups/window/${windowId}/signups`);
}

export function confirmSignup(windowId: string, wantsGoalkeeper: boolean): Promise<void> {
  return apiRequest<void>(`/signups/window/${windowId}/confirm`, {
    method: "POST",
    body: JSON.stringify({ wantsGoalkeeper }),
  });
}

export function withdrawSignup(windowId: string): Promise<void> {
  return apiRequest<void>(`/signups/window/${windowId}/withdraw`, { method: "POST" });
}

export function getMySignup(windowId: string) {
  return apiRequest<{ wantsGoalkeeper: boolean; withdrawnAt: string | null } | null>(
    `/signups/window/${windowId}/me`
  );
}

export function linkSignupToPlayer(signupId: string, playerKey: string | null): Promise<void> {
  return apiRequest<void>(`/signups/signups/${signupId}/link`, {
    method: "PATCH",
    body: JSON.stringify({ playerKey }),
  });
}
