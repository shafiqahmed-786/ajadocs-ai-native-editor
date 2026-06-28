import { redirect, notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getDocumentById } from "../../../../../../server/src/repositories/document.repository";
import { EditorShell } from "@/components/EditorLayout";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const session = await getSession();
  if (!session) return { title: "AjaDocs" };

  const doc = await getDocumentById(id, session.userId);
  return { title: doc ? `${doc.title} — AjaDocs` : "Document — AjaDocs" };
}

export default async function DocumentPage({ params }: PageProps) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { id } = await params;
  const doc = await getDocumentById(id, session.userId);

  if (!doc) notFound();

  return <EditorShell document={doc} userId={session.userId} />;
}
