"use server";

import { revalidatePath, updateTag } from "next/cache";
import { isValidObjectId } from "mongoose";
import { guard } from "./shared";
import { ContactMessage } from "@/models/ContactMessage";
import { Feedback } from "@/models/Feedback";
import { TAGS } from "@/lib/data/public";

export async function setMessageStatus(id: string, status: "new" | "read" | "archived") {
  await guard();
  if (!isValidObjectId(id) || !["new", "read", "archived"].includes(status)) return;
  await ContactMessage.findByIdAndUpdate(id, { status });
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
}

export async function deleteMessage(id: string) {
  await guard();
  if (isValidObjectId(id)) await ContactMessage.findByIdAndDelete(id);
  revalidatePath("/admin/messages");
}

export async function setFeedbackHidden(id: string, hidden: boolean) {
  await guard();
  if (!isValidObjectId(id)) return;
  await Feedback.findByIdAndUpdate(id, { hidden });
  updateTag(TAGS.feedback);
  revalidatePath("/admin/feedback");
}

export async function deleteFeedback(id: string) {
  await guard();
  if (isValidObjectId(id)) await Feedback.findByIdAndDelete(id);
  updateTag(TAGS.feedback);
  revalidatePath("/admin/feedback");
}
