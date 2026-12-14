"use client";

import { useEffect, useState } from "react";
import { LinkList, type ListState } from "@/ui/LinkList";
import { ShortenForm } from "@/ui/ShortenForm";

// Pide una página del listado (GET /api/links, plan VS-003 §5.2). Siempre lleva "?" (§5.4, punto 1).
async function fetchLinks(query: string): Promise<ListState | "unauthorized"> {
  try {
    const response = await fetch(`/api/links?${query}`);
    const body = await response.json().catch(() => null);
    if (response.status === 401) return "unauthorized";
    if (response.status !== 200 || !body) return { kind: "failed" };
    return { kind: "loaded", links: body.links, page: body.page, pageCount: body.pageCount };
  } catch {
    return { kind: "failed" };
  }
}

export function AdminPanel() {
  const [list, setList] = useState<ListState>({ kind: "loading" });

  // Al abrir: pide lo que haya después de "?" en la dirección, o la página 1 (§5.4, punto 1).
  useEffect(() => {
    let current = true;
    fetchLinks(window.location.search.slice(1) || "page=1").then((result) => {
      if (!current) return;
      if (result === "unauthorized") window.location.assign("/login");
      else setList(result);
    });
    return () => {
      current = false;
    };
  }, []);

  return (
    <>
      <ShortenForm />
      <LinkList state={list} />
    </>
  );
}
