"use client";

import { ChangeEvent, DragEvent, useMemo, useState } from "react";
import { AlertCircle, BadgeCheck, FileText, Loader2, LockKeyhole, RotateCcw, Shield, Upload } from "lucide-react";
import { AnalysisSection } from "@/components/AnalysisSection";
import { ChatPanel } from "@/components/ChatPanel";
import { uploadPolicy, type UploadResponse } from "@/lib/api";

export default function Home() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [result, setResult] = useState<UploadResponse | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const fileLabel = useMemo(() => {
    if (!selectedFile) return "PDF up to 15 MB";
    const size = `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB`;
    return `${selectedFile.name} - ${size}`;
  }, [selectedFile]);

  function handleFile(file: File | undefined) {
    if (!file) return;
    if (file.type !== "application/pdf") {
      setError("Please select a PDF file.");
      return;
    }
    setSelectedFile(file);
    setError("");
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    handleFile(event.target.files?.[0]);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(false);
    handleFile(event.dataTransfer.files[0]);
  }

  async function analyze() {
    if (!selectedFile) {
      setError("Choose a policy PDF first.");
      return;
    }
    setIsUploading(true);
    setError("");

    try {
      const response = await uploadPolicy(selectedFile);
      setResult(response);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setIsUploading(false);
    }
  }

  function reset() {
    setSelectedFile(null);
    setResult(null);
    setError("");
  }

  return (
    <main className="min-h-screen">
      <header className="border-b border-white/80 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-ink text-white shadow-soft">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-ink md:text-2xl">Insurance Policy Intelligence Assistant</h1>
              <p className="text-sm text-slate-500">AI summaries, coverage extraction, risk alerts, and policy chat</p>
            </div>
          </div>
          {result && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-ocean hover:text-ocean"
            >
              <RotateCcw className="h-4 w-4" />
              Analyze another PDF
            </button>
          )}
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-5 py-8 lg:grid-cols-[minmax(0,1fr)_420px]">
        <section className="space-y-6">
          {!result ? (
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-soft">
              <div className="grid gap-0 lg:grid-cols-[0.95fr_1.05fr]">
                <div className="bg-ink p-8 text-white">
                  <div className="mb-8 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm">
                    <BadgeCheck className="h-4 w-4 text-mint" />
                    5-hour hackathon demo ready
                  </div>
                  <h2 className="max-w-xl text-4xl font-bold leading-tight">
                    Turn dense insurance PDFs into decisions in minutes.
                  </h2>
                  <p className="mt-4 max-w-lg text-base leading-7 text-slate-200">
                    Upload a policy and get an executive summary, coverages, exclusions, waiting periods,
                    claim steps, risk alerts, and a plain-English explanation.
                  </p>
                  <div className="mt-8 grid gap-3 text-sm text-slate-100">
                    <div className="flex items-center gap-3">
                      <LockKeyhole className="h-4 w-4 text-mint" />
                      No database. Policy sessions stay in backend memory.
                    </div>
                    <div className="flex items-center gap-3">
                      <FileText className="h-4 w-4 text-mint" />
                      Built for text-based PDF policy documents.
                    </div>
                  </div>
                </div>

                <div className="p-8">
                  <label
                    onDragOver={(event) => {
                      event.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className={`flex min-h-[320px] cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 text-center transition ${
                      isDragging ? "border-ocean bg-mint" : "border-slate-200 bg-cloud hover:border-ocean"
                    }`}
                  >
                    <input type="file" accept="application/pdf" onChange={handleInputChange} className="sr-only" />
                    <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-lg bg-white shadow-sm">
                      <Upload className="h-8 w-8 text-ocean" />
                    </div>
                    <div className="text-lg font-semibold text-ink">Upload policy PDF</div>
                    <div className="mt-2 max-w-sm text-sm leading-6 text-slate-500">{fileLabel}</div>
                  </label>

                  {error && (
                    <div className="mt-4 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      {error}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => void analyze()}
                    disabled={isUploading}
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-ocean px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                  >
                    {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
                    {isUploading ? "Analyzing policy..." : "Generate Policy Intelligence"}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">Analyzed PDF</p>
                    <h2 className="mt-1 text-2xl font-bold text-ink">{result.filename}</h2>
                  </div>
                  <div className="flex flex-wrap gap-2 text-sm">
                    <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700">
                      {result.pages} pages
                    </span>
                    <span className="rounded-full bg-mint px-3 py-1 font-medium text-ocean">
                      {result.ai_powered ? "Gemini 2.5 Flash" : "Local demo mode"}
                    </span>
                  </div>
                </div>
              </div>
              <AnalysisSection analysis={result.analysis} />
            </>
          )}
        </section>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          {result ? (
            <ChatPanel policyId={result.policy_id} />
          ) : (
            <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-mint text-ocean">
                <Shield className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-semibold text-ink">Demo flow</h2>
              <ol className="mt-4 space-y-4 text-sm leading-6 text-slate-600">
                <li>1. Upload a text-based insurance policy PDF.</li>
                <li>2. Backend extracts text with PyMuPDF.</li>
                <li>3. Gemini returns structured policy intelligence.</li>
                <li>4. Ask follow-up questions in the policy chat.</li>
              </ol>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
