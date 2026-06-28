"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Plus, Search, FileText, Users, MoreHorizontal,
  Upload, LogOut, Pencil, Copy, Trash2, SortAsc, SortDesc, Clock,
} from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";
import type { Document } from "@/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { RenameDialog } from "./rename-dialog";
import { DeleteDialog } from "./delete-dialog";
import { ImportButton } from "./import-button";

type Tab = "owned" | "shared";
type SortField = "updatedAt" | "createdAt" | "title";

interface SharedDocument extends Document {
  owner: { id: string; email: string; name: string };
  permission: string;
}

interface User { id: string; email: string; name: string; }

interface DashboardShellProps { userId: string; }

export function DashboardShell({ userId }: DashboardShellProps) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("owned");
  const [ownedDocs, setOwnedDocs] = useState<Document[]>([]);
  const [sharedDocs, setSharedDocs] = useState<SharedDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortField>("updatedAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [user, setUser] = useState<User | null>(null);
  const [renameDoc, setRenameDoc] = useState<Document | null>(null);
  const [deleteDoc, setDeleteDoc] = useState<Document | null>(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then((j) => setUser(j.data));
  }, []);

  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ type: tab, sortBy, sortOrder, ...(search ? { search } : {}) });
      const res = await fetch(`/api/documents?${params}`);
      const json = await res.json();
      if (tab === "owned") setOwnedDocs(json.data || []);
      else setSharedDocs(json.data || []);
    } catch {
      toast.error("Failed to load documents");
    } finally {
      setLoading(false);
    }
  }, [tab, search, sortBy, sortOrder]);

  useEffect(() => {
    const timer = setTimeout(fetchDocuments, search ? 300 : 0);
    return () => clearTimeout(timer);
  }, [fetchDocuments, search]);

  const createDocument = async () => {
    setCreating(true);
    try {
      const res = await fetch("/api/documents", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      router.push(`/documents/${json.data.id}`);
    } catch {
      toast.error("Failed to create document");
      setCreating(false);
    }
  };

  const duplicateDocument = async (id: string) => {
    try {
      const res = await fetch(`/api/documents/${id}/duplicate`, { method: "POST" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      toast.success("Document duplicated");
      fetchDocuments();
    } catch {
      toast.error("Failed to duplicate document");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const docs = tab === "owned" ? ownedDocs : sharedDocs;

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar */}
      <div className="fixed inset-y-0 left-0 w-56 border-r border-border bg-card flex flex-col">
        <div className="p-4 border-b border-border">
          <a href="/" className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-foreground flex items-center justify-center">
              <span className="text-background text-xs font-bold">A</span>
            </div>
            <span className="font-semibold text-sm">AjaDocs</span>
          </a>
        </div>
        <nav className="flex-1 p-2 space-y-0.5">
          {(["owned", "shared"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors ${
                tab === t ? "bg-accent text-accent-foreground font-medium" : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              }`}
            >
              {t === "owned" ? <FileText className="h-4 w-4" /> : <Users className="h-4 w-4" />}
              {t === "owned" ? "My Documents" : "Shared With Me"}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-border">
          {user && (
            <div className="flex items-center gap-2 px-2 py-1.5 mb-1">
              <div className="w-6 h-6 rounded-full bg-foreground flex items-center justify-center flex-shrink-0">
                <span className="text-background text-xs font-semibold">{user.name[0].toUpperCase()}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate">{user.name}</p>
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-xs text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign out
          </button>
        </div>
      </div>

      {/* Main */}
      <div className="ml-56 flex flex-col min-h-screen">
        <div className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur px-6 py-3 flex items-center gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search documents…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-8 h-8 bg-muted border-0" />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground">
                {sortOrder === "desc" ? <SortDesc className="h-4 w-4" /> : <SortAsc className="h-4 w-4" />} Sort
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => { setSortBy("updatedAt"); setSortOrder("desc"); }}><Clock className="h-4 w-4" /> Last edited</DropdownMenuItem>
              <DropdownMenuItem onClick={() => { setSortBy("createdAt"); setSortOrder("desc"); }}><Clock className="h-4 w-4" /> Date created</DropdownMenuItem>
              <DropdownMenuItem onClick={() => { setSortBy("title"); setSortOrder("asc"); }}><SortAsc className="h-4 w-4" /> Title A–Z</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          {tab === "owned" && (
            <>
              <ImportButton onImport={fetchDocuments} />
              <Button size="sm" onClick={createDocument} disabled={creating}>
                <Plus className="h-4 w-4" /> New document
              </Button>
            </>
          )}
        </div>

        <div className="p-6">
          <h1 className="text-lg font-semibold mb-4">{tab === "owned" ? "My Documents" : "Shared With Me"}</h1>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="p-4 rounded-lg border border-border space-y-2">
                  <Skeleton className="h-4 w-3/4" /><Skeleton className="h-3 w-1/2" /><Skeleton className="h-3 w-1/3 mt-2" />
                </div>
              ))}
            </div>
          ) : docs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <FileText className="h-10 w-10 text-muted-foreground/40 mb-3" />
              <h3 className="text-sm font-medium mb-1">{search ? "No documents found" : tab === "owned" ? "No documents yet" : "Nothing shared with you yet"}</h3>
              <p className="text-xs text-muted-foreground">{search ? "Try a different search term" : tab === "owned" ? "Create your first document to get started" : "When someone shares a document with you, it will appear here"}</p>
              {!search && tab === "owned" && <Button size="sm" className="mt-4" onClick={createDocument} disabled={creating}><Plus className="h-4 w-4" /> New document</Button>}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {docs.map((doc) => (
                <DocumentCard
                  key={doc.id} doc={doc} isShared={tab === "shared"}
                  onRename={() => setRenameDoc(doc)} onDelete={() => setDeleteDoc(doc)}
                  onDuplicate={() => duplicateDocument(doc.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {renameDoc && <RenameDialog doc={renameDoc} open={!!renameDoc} onClose={() => setRenameDoc(null)} onSuccess={() => { setRenameDoc(null); fetchDocuments(); }} />}
      {deleteDoc && <DeleteDialog doc={deleteDoc} open={!!deleteDoc} onClose={() => setDeleteDoc(null)} onSuccess={() => { setDeleteDoc(null); fetchDocuments(); }} />}
    </div>
  );
}

function DocumentCard({ doc, isShared, onRename, onDelete, onDuplicate }: {
  doc: Document & { owner?: { name: string }; permission?: string };
  isShared: boolean; onRename: () => void; onDelete: () => void; onDuplicate: () => void;
}) {
  const router = useRouter();
  return (
    <div
      className="group relative p-4 rounded-lg border border-border bg-card hover:shadow-sm hover:border-foreground/20 transition-all cursor-pointer"
      onClick={() => router.push(`/documents/${doc.id}`)}
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
        {!isShared && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="opacity-0 group-hover:opacity-100 p-1 rounded-md hover:bg-accent transition-opacity" onClick={(e) => e.stopPropagation()}>
                <MoreHorizontal className="h-3.5 w-3.5 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
              <DropdownMenuItem onClick={onRename}><Pencil className="h-3.5 w-3.5" /> Rename</DropdownMenuItem>
              <DropdownMenuItem onClick={onDuplicate}><Copy className="h-3.5 w-3.5" /> Duplicate</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={onDelete}><Trash2 className="h-3.5 w-3.5" /> Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
      <h3 className="text-sm font-medium text-foreground truncate mb-1">{doc.title || "Untitled"}</h3>
      <p className="text-xs text-muted-foreground">{formatDate(doc.updatedAt)}</p>
      <div className="flex items-center gap-1.5 mt-2.5">
        {isShared ? (
          <Badge variant="secondary" className="text-xs">{(doc as { permission?: string }).permission || "viewer"}</Badge>
        ) : (
          <Badge variant="muted" className="text-xs">owner</Badge>
        )}
        {isShared && (doc as { owner?: { name: string } }).owner && (
          <span className="text-xs text-muted-foreground truncate">by {(doc as { owner: { name: string } }).owner.name}</span>
        )}
      </div>
    </div>
  );
}
