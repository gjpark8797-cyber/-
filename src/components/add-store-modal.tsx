"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { createStore } from "@/app/data/actions";
import { FIELD_LABELS, NUMERIC_FIELDS } from "@/lib/types";
import type { StorePerformanceInput } from "@/lib/types";

const FIELDS = Object.keys(FIELD_LABELS) as (keyof StorePerformanceInput)[];

export function AddStoreModal() {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setError(null);

    startTransition(async () => {
      const result = await createStore(formData);
      if (result.ok) {
        formRef.current?.reset();
        setOpen(false);
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-full bg-accent px-4 py-2 text-xs font-bold text-white hover:opacity-90"
      >
        + 매장 추가
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-surface p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-extrabold">매장 추가</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full px-2 py-1 text-sm text-muted hover:bg-surface-2"
              >
                닫기
              </button>
            </div>

            <form ref={formRef} onSubmit={handleSubmit} className="grid grid-cols-2 gap-3">
              {FIELDS.map((field) => (
                <label key={field} className="flex flex-col gap-1 text-xs">
                  <span className="font-semibold text-muted">
                    {FIELD_LABELS[field]}
                    {field === "store_code" || field === "store_name" ? " *" : ""}
                  </span>
                  <input
                    name={field}
                    type={(NUMERIC_FIELDS as readonly string[]).includes(field) ? "number" : "text"}
                    step="any"
                    defaultValue={
                      field === "store_type" ? "직영" : (NUMERIC_FIELDS as readonly string[]).includes(field) ? "0" : ""
                    }
                    className="rounded-lg border border-border bg-surface px-2.5 py-2 text-xs outline-none focus:border-accent"
                  />
                </label>
              ))}

              {error ? <p className="col-span-2 text-xs font-semibold text-crit">{error}</p> : null}

              <button
                type="submit"
                disabled={pending}
                className="col-span-2 mt-2 rounded-full bg-accent py-2.5 text-sm font-bold text-white hover:opacity-90 disabled:opacity-50"
              >
                {pending ? "저장 중…" : "저장"}
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
