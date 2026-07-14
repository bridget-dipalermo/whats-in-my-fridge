"use client";

import { useState } from "react";
import InlineNamePicker from "@/components/InlineNamePicker";

type Member = { id: string; name: string; color: string };

/** Wraps an add/upload control: shows a name picker in its place until someone's identified, then renders it. */
export default function IdentityGate({
  currentMember,
  members,
  children,
}: {
  currentMember: Member | null;
  members: Member[];
  children: React.ReactNode;
}) {
  const [member, setMember] = useState(currentMember);
  if (!member) {
    return <InlineNamePicker members={members} onChosen={setMember} />;
  }
  return <>{children}</>;
}
