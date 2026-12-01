import type { MySignup, SignupEventType, SignupRow, SignupWindow } from "../types/player";
import { apiRequest } from "./apiClient";

export interface OpenWindowInput {
  title: string;
  lineLimit?: number | null;
  goalkeeperLimit?: number | null;
  eventType?: SignupEventType;
  scheduledAt?: string | null;
  formatNotes?: string | null;
}

/** A lista de um evento específico, aberta ou não. */
export function getWindowForEvent(eventId: string): Promise<SignupWindow | null> {
  return apiRequest<SignupWindow | null>(`/signups/window/${eventId}`);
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

export function updateWindowLimits(
  windowId: string,
  lineLimit: number | null,
  goalkeeperLimit: number | null
): Promise<SignupWindow> {
  return apiRequest<SignupWindow>(`/signups/window/${windowId}/limits`, {
    method: "PATCH",
    body: JSON.stringify({ lineLimit, goalkeeperLimit }),
  });
}

export function updateWindowDetails(windowId: string, input: Partial<OpenWindowInput>): Promise<SignupWindow> {
  return apiRequest<SignupWindow>(`/signups/window/${windowId}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

/** Encerra a inscrição de um evento específico, não "a lista aberta". */
export function closeWindow(windowId: string): Promise<SignupWindow | null> {
  return apiRequest<SignupWindow | null>(`/signups/window/${windowId}/close`, { method: "POST" });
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

/** Admin adiciona quem confirmou pelo WhatsApp, sem conta. */
export function addGuest(windowId: string, name: string, wantsGoalkeeper: boolean): Promise<void> {
  return apiRequest<void>(`/signups/window/${windowId}/guests`, {
    method: "POST",
    body: JSON.stringify({ name, wantsGoalkeeper }),
  });
}

/** Tira alguém da lista de vez; o primeiro da fila sobe se abriu vaga. */
export function removeSignup(signupId: string): Promise<void> {
  return apiRequest<void>(`/signups/signups/${signupId}`, { method: "DELETE" });
}

export function getMySignup(windowId: string) {
  return apiRequest<MySignup | null>(`/signups/window/${windowId}/me`);
}

export function linkSignupToPlayer(signupId: string, playerKey: string | null): Promise<void> {
  return apiRequest<void>(`/signups/signups/${signupId}/link`, {
    method: "PATCH",
    body: JSON.stringify({ playerKey }),
  });
}
