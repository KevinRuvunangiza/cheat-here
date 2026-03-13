import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import {
  TbPlus, TbLoader2, TbArrowLeft, TbCopy, TbCheck, TbTrash,
  TbBrackets, TbQuote, TbUpload,
} from "react-icons/tb";
import { useAuth } from "../context/AuthContext";
import { posthog } from "../lib/posthog";
import { stagger } from "../animations/variants";
import {
  type ReferenceListSummary, type ReferenceList, type PersistedCitation,
  fetchLists, fetchList, renameList, removeList, removeCitationFromList,
} from "../lib/referenceList";
import SEO from "../components/SEO";
import CreditsCard from "../components/dashboard/CreditCard";
import ListCard from "../components/dashboard/ListCard";
import EditListModal from "../components/dashboard/EditListModal";
import ConfirmModal from "../components/dashboard/ConfirmModal";
import FadeUp from "../components/ui/Fadeup";

// ─── Section label ────────────────────────────────────────────────────────────

function SectionLabel({ children, count }: { children: string; count?: number }) {
  return (
    <div className="flex items-center gap-3 mb-5 sm:mb-6">
      <div className="h-px w-8 flex-shrink-0" style={{ background: "rgba(255,255,255,0.08)" }} />
      <span className="text-[11px] font-semibold uppercase" style={{ color: "rgba(255,255,255,0.2)", fontFamily: "ui-monospace, monospace", letterSpacing: "0.12em" }}>
        {children}
      </span>
      {count !== undefined && (
        <span className="text-[10px] px-2 py-0.5 rounded-full" style={{ background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.25)", border: "1px solid rgba(255,255,255,0.07)", fontFamily: "ui-monospace, monospace" }}>
          {count}
        </span>
      )}
    </div>
  );
}

// ─── Citation row ──────────────────────────────────────────────────────────────

function CitationRow({
  citation, index, copiedKey, onCopyFull, onCopyInline, onDelete,
}: {
  citation:      PersistedCitation;
  index:         number;
  copiedKey:     string | null;
  onCopyFull:    () => void;
  onCopyInline:  () => void;
  onDelete:      () => void;
}) {
  const isFull   = copiedKey === `f-${index}`;
  const isInline = copiedKey === `i-${index}`;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6, scale: 0.98 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-xl overflow-hidden"
      style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.06)" }}
    >
      {/* Row header */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
        <div className="flex items-center gap-2">
          <span className="text-base leading-none">{citation.icon}</span>
          <span className="text-[10px] font-semibold uppercase" style={{ color: "rgba(255,255,255,0.25)", fontFamily: "ui-monospace, monospace", letterSpacing: "0.08em" }}>
            {citation.type}
          </span>
          <span className="text-[9px] px-1.5 py-0.5 rounded-md" style={{ background: "rgba(74,222,128,0.07)", color: "rgba(74,222,128,0.5)", border: "1px solid rgba(74,222,128,0.12)", fontFamily: "ui-monospace, monospace" }}>
            {citation.style.replace("_", " ")}
          </span>
        </div>

        <div className="flex items-center gap-1.5 ml-auto flex-wrap">
          <motion.button
            onClick={onCopyInline}
            className="flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium"
            style={{ maxWidth: 130, background: isInline ? "rgba(74,222,128,0.12)" : "rgba(255,255,255,0.04)", color: isInline ? "#4ade80" : "rgba(255,255,255,0.35)", border: `1px solid ${isInline ? "rgba(74,222,128,0.2)" : "rgba(255,255,255,0.07)"}`, fontFamily: "ui-monospace, monospace", overflow: "hidden", transition: "all 0.15s ease" }}
            whileTap={{ scale: 0.94 }}
            title="Copy inline citation"
          >
            <TbBrackets size={11} className="flex-shrink-0" />
            <span className="truncate">{isInline ? "Copied!" : citation.inlineCitation}</span>
          </motion.button>

          <motion.button
            onClick={onCopyFull}
            className="w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0"
            style={{ background: isFull ? "rgba(74,222,128,0.12)" : "rgba(255,255,255,0.04)", border: `1px solid ${isFull ? "rgba(74,222,128,0.2)" : "rgba(255,255,255,0.07)"}`, color: isFull ? "#4ade80" : "rgba(255,255,255,0.4)", transition: "all 0.15s ease" }}
            whileTap={{ scale: 0.9 }}
            title="Copy full reference"
          >
            {isFull ? <TbCheck size={13} /> : <TbCopy size={13} />}
          </motion.button>

          <motion.button
            onClick={onDelete}
            className="w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.25)" }}
            whileHover={{ background: "rgba(239,68,68,0.08)", borderColor: "rgba(239,68,68,0.2)", color: "rgba(252,165,165,0.9)" }}
            whileTap={{ scale: 0.9 }}
            transition={{ duration: 0.12 }}
            title="Remove from list"
          >
            <TbTrash size={13} />
          </motion.button>
        </div>
      </div>

      {/* Citation text */}
      <div className="px-3.5 py-3">
        <p
          className="text-[12px] leading-relaxed"
          style={{ color: "rgba(255,255,255,0.65)", fontFamily: "'DM Sans', sans-serif" }}
          dangerouslySetInnerHTML={{ __html: citation.html }}
        />
      </div>
    </motion.div>
  );
}

// ─── List detail view ──────────────────────────────────────────────────────────

function ListDetailView({
  listSummary,
  onBack,
  onListChanged,
}: {
  listSummary:   ReferenceListSummary;
  onBack:        () => void;
  onListChanged: (updated?: ReferenceListSummary) => void;
}) {
  const navigate = useNavigate();
  const [list,         setList]         = useState<ReferenceList | null>(null);
  const [loading,      setLoading]      = useState(true);
  const [copiedKey,    setCopiedKey]    = useState<string | null>(null);
  const [deleteIdx,    setDeleteIdx]    = useState<number | null>(null);
  const [deleting,     setDeleting]     = useState(false);
  const [copyAllDone,  setCopyAllDone]  = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchList(listSummary.id).then((data) => {
      if (!cancelled) { setList(data); setLoading(false); }
    });
    return () => { cancelled = true; };
  }, [listSummary.id]);

  const copy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleCopyAll = async () => {
    if (!list?.citations.length) return;
    const sorted = [...list.citations].sort((a, b) => a.plainText.localeCompare(b.plainText, "en", { sensitivity: "base" }));
    await navigator.clipboard.writeText(sorted.map((c) => c.plainText).join("\n\n"));
    setCopyAllDone(true);
    setTimeout(() => setCopyAllDone(false), 2500);
    posthog.capture("List_Copy_All", { list_id: listSummary.id, citation_count: list.citations.length });
  };

  const handleDeleteConfirm = async () => {
    if (deleteIdx === null || !list) return;
    setDeleting(true);
    const updated = await removeCitationFromList(list.id, deleteIdx);
    if (updated !== null) {
      setList((prev) => prev ? { ...prev, citations: updated } : prev);
      onListChanged({ ...listSummary, citation_count: updated.length });
    }
    setDeleteIdx(null);
    setDeleting(false);
    posthog.capture("List_Citation_Deleted", { list_id: list.id });
  };

  // Load this list's citations back into the Referencer
  const handleLoadIntoReferencer = () => {
    if (!list?.citations.length) return;
    posthog.capture("List_Loaded_Into_Referencer", { list_id: list.id, citation_count: list.citations.length });
    // Store in sessionStorage so ReferencerPage can pick it up
    sessionStorage.setItem("cheathere_load_list", JSON.stringify({
      listId:    list.id,
      listName:  list.name,
      citations: list.citations,
    }));
    navigate("/referencer");
  };

  const citations = list?.citations ?? [];

  return (
    <>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
        <div>
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-[12px] mb-3 transition-colors"
            style={{ color: "rgba(255,255,255,0.3)", fontFamily: "ui-monospace, monospace", background: "none", border: "none", padding: 0, cursor: "pointer" }}
            onMouseEnter={(e) => ((e.target as HTMLElement).style.color = "rgba(255,255,255,0.6)")}
            onMouseLeave={(e) => ((e.target as HTMLElement).style.color = "rgba(255,255,255,0.3)")}
          >
            <TbArrowLeft size={13} /> Back to lists
          </button>

          <h1
            className="font-black text-white leading-none mb-1.5"
            style={{ fontSize: "clamp(22px, 4vw, 40px)", letterSpacing: "-0.035em", fontFamily: "'DM Sans', sans-serif" }}
          >
            {listSummary.name}
          </h1>
          <p className="text-[12px]" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "ui-monospace, monospace" }}>
            {loading ? "Loading…" : `${citations.length} reference${citations.length !== 1 ? "s" : ""}`}
          </p>
        </div>

        {/* Action bar */}
        {!loading && citations.length > 0 && (
          <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
            {/* Load into Referencer */}
            <motion.button
              onClick={handleLoadIntoReferencer}
              className="flex items-center gap-2 px-4 h-9 rounded-xl text-[12px] font-semibold flex-shrink-0"
              style={{ background: "rgba(74,222,128,0.12)", color: "#4ade80", border: "1px solid rgba(74,222,128,0.2)", fontFamily: "'DM Sans', sans-serif" }}
              whileHover={{ background: "rgba(74,222,128,0.2)" }}
              whileTap={{ scale: 0.97 }}
              title="Load these references back into the Referencer to edit or add more"
            >
              <TbUpload size={13} /> Load into Referencer
            </motion.button>

            {/* Copy All */}
            <motion.button
              onClick={handleCopyAll}
              className="flex items-center gap-2 px-4 h-9 rounded-xl text-[12px] font-semibold flex-shrink-0"
              style={{ background: copyAllDone ? "rgba(74,222,128,0.15)" : "rgba(255,255,255,0.06)", color: copyAllDone ? "#4ade80" : "rgba(255,255,255,0.6)", border: `1px solid ${copyAllDone ? "rgba(74,222,128,0.25)" : "rgba(255,255,255,0.09)"}`, fontFamily: "'DM Sans', sans-serif", transition: "all 0.15s ease" }}
              whileHover={{ background: "rgba(74,222,128,0.1)", color: "#4ade80" }}
              whileTap={{ scale: 0.97 }}
            >
              {copyAllDone ? <><TbCheck size={13} /> Copied!</> : <><TbCopy size={13} /> Copy All A–Z</>}
            </motion.button>
          </div>
        )}
      </div>

      {/* Body */}
      {loading ? (
        <div className="flex items-center justify-center py-28">
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}>
            <TbLoader2 size={22} style={{ color: "rgba(255,255,255,0.2)" }} />
          </motion.div>
        </div>
      ) : citations.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4 rounded-2xl" style={{ border: "1px dashed rgba(255,255,255,0.07)" }}>
          <span className="text-4xl">📋</span>
          <div className="text-center">
            <p className="font-semibold text-white text-[14px] mb-1" style={{ fontFamily: "'DM Sans', sans-serif" }}>
              This list is empty
            </p>
            <p className="text-[12px]" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "ui-monospace, monospace" }}>
              Generate references in the Referencer and save them to this list.
            </p>
          </div>
          <Link to="/referencer" style={{ textDecoration: "none" }}>
            <motion.div
              className="flex items-center gap-2 px-4 h-9 rounded-xl text-[12px] font-semibold"
              style={{ background: "#4ade80", color: "#030a05", fontFamily: "'DM Sans', sans-serif" }}
              whileHover={{ boxShadow: "0 0 20px rgba(74,222,128,0.25)" }}
              whileTap={{ scale: 0.97 }}
            >
              <TbQuote size={13} /> Go to Referencer
            </motion.div>
          </Link>
        </div>
      ) : (
        <AnimatePresence mode="popLayout">
          <div className="space-y-2">
            {citations.map((c, i) => (
              <CitationRow
                key={`${i}-${c.savedAt}`}
                citation={c}
                index={i}
                copiedKey={copiedKey}
                onCopyFull={() => copy(`f-${i}`, c.plainText)}
                onCopyInline={() => copy(`i-${i}`, c.inlineCitation)}
                onDelete={() => setDeleteIdx(i)}
              />
            ))}
          </div>
        </AnimatePresence>
      )}

      <ConfirmModal
        isOpen={deleteIdx !== null}
        onClose={() => setDeleteIdx(null)}
        onConfirm={handleDeleteConfirm}
        loading={deleting}
        title="Remove this reference?"
        subtitle="It will be permanently removed from this list. This can't be undone."
      />
    </>
  );
}

// ─── Empty state ───────────────────────────────────────────────────────────────

function EmptyLists({ onCreate }: { onCreate: () => void }) {
  return (
    <FadeUp>
      <div className="flex flex-col items-center justify-center py-24 sm:py-32 gap-5 rounded-2xl" style={{ border: "1px dashed rgba(255,255,255,0.07)" }}>
        <span className="text-5xl">📁</span>
        <div className="text-center">
          <p className="font-black text-white text-[18px] mb-1.5" style={{ fontFamily: "'DM Sans', sans-serif", letterSpacing: "-0.03em" }}>
            No lists yet
          </p>
          <p className="text-[12px]" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "ui-monospace, monospace" }}>
            Head to the Referencer and save your first list.
          </p>
        </div>
        <div className="flex gap-2.5">
          <Link to="/referencer" style={{ textDecoration: "none" }}>
            <motion.div
              className="flex items-center gap-2 px-5 h-10 rounded-xl text-[13px] font-semibold"
              style={{ background: "#4ade80", color: "#030a05", fontFamily: "'DM Sans', sans-serif" }}
              whileHover={{ boxShadow: "0 0 24px rgba(74,222,128,0.25)" }}
              whileTap={{ scale: 0.97 }}
            >
              <TbQuote size={14} /> Go to Referencer
            </motion.div>
          </Link>
          <motion.button
            onClick={onCreate}
            className="flex items-center gap-2 px-5 h-10 rounded-xl text-[13px] font-semibold"
            style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.6)", border: "1px solid rgba(255,255,255,0.09)", fontFamily: "'DM Sans', sans-serif" }}
            whileHover={{ background: "rgba(255,255,255,0.1)" }}
            whileTap={{ scale: 0.97 }}
          >
            <TbPlus size={14} /> New Empty List
          </motion.button>
        </div>
      </div>
    </FadeUp>
  );
}

// ─── Dashboard page ────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [lists,        setLists]        = useState<ReferenceListSummary[]>([]);
  const [listsLoading, setListsLoading] = useState(true);
  const [activeList,   setActiveList]   = useState<ReferenceListSummary | null>(null);

  const [createOpen,   setCreateOpen]   = useState(false);
  const [renameTarget, setRenameTarget] = useState<ReferenceListSummary | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ReferenceListSummary | null>(null);
  const [deleting,     setDeleting]     = useState(false);

  // Auth guard
  useEffect(() => {
    if (!authLoading && !user) navigate("/", { replace: true });
  }, [user, authLoading, navigate]);

  // Fetch lists
  const loadLists = useCallback(async () => {
    if (!user) return;
    setListsLoading(true);
    const data = await fetchLists(user.id);
    setLists(data);
    setListsLoading(false);
  }, [user]);

  useEffect(() => { void loadLists(); }, [loadLists]);

  // Keep activeList summary fresh
  useEffect(() => {
    if (activeList) {
      const fresh = lists.find((l) => l.id === activeList.id);
      if (fresh) setActiveList(fresh);
    }
  }, [lists]); // eslint-disable-line

  // ── CRUD ──────────────────────────────────────────────────────────────────

  const handleCreate = async (name: string) => {
    if (!user) return;
    // createList creates an empty list — usually users save from the Referencer
    // but we still allow blank list creation from the dashboard
    const { createList } = await import("../lib/referenceList");
    const newList = await createList(user.id, name);
    if (newList) {
      setLists((prev) => [newList, ...prev]);
      posthog.capture("List_Created", { name_length: name.length, from: "dashboard" });
    }
  };

  const handleRename = async (name: string) => {
    if (!renameTarget) return;
    const ok = await renameList(renameTarget.id, name);
    if (ok) {
      setLists((prev) => prev.map((l) => l.id === renameTarget.id ? { ...l, name } : l));
      posthog.capture("List_Renamed", { list_id: renameTarget.id });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const ok = await removeList(deleteTarget.id);
    if (ok) {
      setLists((prev) => prev.filter((l) => l.id !== deleteTarget.id));
      if (activeList?.id === deleteTarget.id) setActiveList(null);
      posthog.capture("List_Deleted", { list_id: deleteTarget.id, citation_count: deleteTarget.citation_count });
    }
    setDeleteTarget(null);
    setDeleting(false);
  };

  const handleOpenList = (list: ReferenceListSummary) => {
    setActiveList(list);
    posthog.capture("List_Opened", { list_id: list.id, citation_count: list.citation_count });
  };

  const handleListChanged = (updated?: ReferenceListSummary) => {
    if (updated) {
      setLists((prev) => prev.map((l) => l.id === updated.id ? updated : l));
      setActiveList(updated);
    } else {
      void loadLists();
    }
  };

  const initials = user?.email?.slice(0, 2).toUpperCase() ?? "??";

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}>
          <TbLoader2 size={24} style={{ color: "rgba(255,255,255,0.2)" }} />
        </motion.div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="relative min-h-screen pt-20 sm:pt-24 pb-20 px-4 sm:px-6 lg:px-12">
      <SEO
        title="Dashboard"
        description="Your saved reference lists and AI credits."
        canonicalUrl="https://cheathere.co.za/dashboard"
      />

      {/* Ambient glow */}
      <div
        className="absolute pointer-events-none"
        style={{ top: 0, left: "50%", transform: "translateX(-50%)", width: 700, height: 400, background: "radial-gradient(ellipse, rgba(74,222,128,0.04) 0%, transparent 70%)", filter: "blur(60px)" }}
      />

      <div className="relative max-w-7xl mx-auto">
        <AnimatePresence mode="wait">
          {activeList ? (
            // ── DETAIL VIEW ────────────────────────────────────────────────────
            <motion.div
              key={`detail-${activeList.id}`}
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              <ListDetailView
                listSummary={activeList}
                onBack={() => setActiveList(null)}
                onListChanged={handleListChanged}
              />
            </motion.div>
          ) : (
            // ── OVERVIEW ───────────────────────────────────────────────────────
            <motion.div
              key="overview"
              initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* Page header */}
              <FadeUp className="mb-8 sm:mb-10">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold flex-shrink-0"
                        style={{ background: "rgba(74,222,128,0.15)", border: "1px solid rgba(74,222,128,0.3)", color: "#4ade80", fontFamily: "ui-monospace, monospace" }}
                      >
                        {initials}
                      </div>
                      <span className="text-[11px]" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "ui-monospace, monospace" }}>
                        {user.email}
                      </span>
                    </div>
                    <h1
                      className="font-black text-white leading-none mb-2"
                      style={{ fontSize: "clamp(28px, 5vw, 52px)", letterSpacing: "-0.04em", fontFamily: "'DM Sans', sans-serif" }}
                    >
                      Your Dashboard.
                    </h1>
                    <p className="text-[14px] sm:text-[15px]" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "'DM Sans', sans-serif" }}>
                      All your reference lists. All in one place.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
                    <Link to="/referencer" style={{ textDecoration: "none" }}>
                      <motion.div
                        className="flex items-center gap-2 px-4 h-10 rounded-xl text-[13px] font-semibold flex-shrink-0"
                        style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.7)", border: "1px solid rgba(255,255,255,0.09)", fontFamily: "'DM Sans', sans-serif", letterSpacing: "-0.01em" }}
                        whileHover={{ background: "rgba(255,255,255,0.1)" }}
                        whileTap={{ scale: 0.97 }}
                      >
                        <TbQuote size={14} /> Referencer
                      </motion.div>
                    </Link>

                    <motion.button
                      onClick={() => setCreateOpen(true)}
                      className="flex items-center gap-2 px-5 h-10 rounded-xl text-[13px] font-semibold flex-shrink-0"
                      style={{ background: "#4ade80", color: "#030a05", fontFamily: "'DM Sans', sans-serif", letterSpacing: "-0.01em", boxShadow: "0 0 0 1px rgba(74,222,128,0.5)" }}
                      whileHover={{ boxShadow: "0 0 28px rgba(74,222,128,0.3), 0 0 0 1px rgba(74,222,128,0.6)" }}
                      whileTap={{ scale: 0.97 }}
                      transition={{ duration: 0.15 }}
                    >
                      <TbPlus size={15} strokeWidth={2.5} /> New List
                    </motion.button>
                  </div>
                </div>
              </FadeUp>

              {/* Credits card */}
              <div className="mb-10 sm:mb-12">
                <CreditsCard />
              </div>

              {/* Lists grid */}
              <FadeUp delay={0.08}>
                <SectionLabel count={listsLoading ? undefined : lists.length}>
                  Reference Lists
                </SectionLabel>
              </FadeUp>

              {listsLoading ? (
                <div className="flex items-center justify-center py-28">
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}>
                    <TbLoader2 size={22} style={{ color: "rgba(255,255,255,0.2)" }} />
                  </motion.div>
                </div>
              ) : lists.length === 0 ? (
                <EmptyLists onCreate={() => setCreateOpen(true)} />
              ) : (
                <motion.div variants={stagger} initial="hidden" animate="visible" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                  {lists.map((list, i) => (
                    <ListCard
                      key={list.id}
                      list={list}
                      index={i}
                      onOpen={handleOpenList}
                      onRename={setRenameTarget}
                      onDelete={setDeleteTarget}
                    />
                  ))}
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Modals */}
      <EditListModal isOpen={createOpen}      onClose={() => setCreateOpen(false)}   onConfirm={handleCreate} mode="create" />
      <EditListModal isOpen={!!renameTarget}  onClose={() => setRenameTarget(null)}  onConfirm={handleRename} initialName={renameTarget?.name} mode="rename" />
      <ConfirmModal  isOpen={!!deleteTarget}  onClose={() => setDeleteTarget(null)}  onConfirm={handleDelete} loading={deleting} title="Delete this list?" subtitle="All references inside will be permanently deleted. This can't be undone." />
    </div>
  );
}