"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE_NAME = "fridge_member";
const ONE_YEAR = 60 * 60 * 24 * 365;

type CurrentMember = { id: string; name: string; color: string };

export async function getCurrentMember(): Promise<CurrentMember | null> {
  const store = await cookies();
  const raw = store.get(COOKIE_NAME)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as CurrentMember;
  } catch {
    return null;
  }
}

export async function setCurrentMember(member: CurrentMember): Promise<void> {
  const store = await cookies();
  store.set(COOKIE_NAME, JSON.stringify(member), {
    maxAge: ONE_YEAR,
    path: "/",
    sameSite: "lax",
  });
}

export async function clearCurrentMember(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function switchMember(): Promise<void> {
  await clearCurrentMember();
  redirect("/");
}
