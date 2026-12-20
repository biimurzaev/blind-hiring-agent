import { Suspense } from "react";
import Link from "next/link";
import { ShieldCheck, ShieldAlert, ArrowLeft } from "lucide-react";
import { verifySignedReport } from "@/lib/verified-link";
import { ResultsCard } from "@/components/ResultsCard";

interface VerifyPageProps {
  searchParams: Promise<{ token?: string }>;
}

async function VerifyContent({ searchParams }: VerifyPageProps) {
  const params = await searchParams;
  const token = params.token || "";
  const verification = verifySignedReport(token);

  if (verification.valid && verification.payload) {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50/70 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-6 w-6 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <h1 className="text-lg font-extrabold text-emerald-950">
                Cryptographically Verified Blind Defense Link
              </h1>
              <p className="text-xs text-emerald-800 mt-0.5">
                HMAC-SHA256 signature is valid. Scores and Authorship Confidence have not been
                altered since evaluation on{" "}
                {new Date(verification.payload.evaluatedAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
                .
              </p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-700 px-3 py-1 text-xs font-bold text-white shrink-0 self-start sm:self-center">
            TAMPER-EVIDENT PROOF
          </span>
        </div>

        <ResultsCard result={verification.payload} hideShareActions />
      </div>
    );
  }

  return (
    <div className="rounded-2xl border-2 border-rose-200 bg-rose-50 p-8 text-center space-y-3">
      <ShieldAlert className="h-10 w-10 text-rose-600 mx-auto" />
      <h1 className="text-xl font-extrabold text-rose-950">
        Invalid or Tampered Verification Link
      </h1>
      <p className="text-sm text-rose-800 max-w-md mx-auto">
        {verification.reason ||
          "This Verified Blind Defense Link failed cryptographic verification."}
      </p>
      <div className="pt-2">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Complete a Sandbox Task to Generate a Valid Link
        </Link>
      </div>
    </div>
  );
}

export default function VerifyPage({ searchParams }: VerifyPageProps) {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 space-y-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back to BlindProof
      </Link>

      <Suspense
        fallback={
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Verifying cryptographic signature...
          </div>
        }
      >
        <VerifyContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
