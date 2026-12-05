import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    ShieldCheck,
    Sparkles,
    CheckCircle2,
    XCircle,
    AlertTriangle,
    Plus,
    GitBranch,
    Grid,
    Save,
    Loader2,
    ClipboardCheck,
    RotateCcw,
} from "lucide-react";
import {
    updateField,
    updateWhyStep,
    addWhyStep,
    updateFishboneCategory,
    updateRootCause,
    addRootCause,
    toggleEvidenceResolved,
    updateCapaItem,
    addCapaItem,
    commitInvestigationToDb,
    fetchSavedInvestigations,
    resetWorkspace,
} from "../store/rcaSlice";

const FISHBONE_CATEGORIES = [
    { key: "machine_equipment",      label: "Machine / Equipment" },
    { key: "method_procedure",       label: "Method / SOP & Batch Record" },
    { key: "material_inputs",        label: "Material / Solvents & Reagents" },
    { key: "man_personnel",          label: "Man / Operator & Training" },
    { key: "measurement_qc",         label: "Measurement / QC Analytical" },
    { key: "environment_mother_nature", label: "Environment / HVAC & Utilities" },
];

/* ── Shared input base classes ─────────────────────────────────────────── */
const inputCls =
    "w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 " +
    "px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 " +
    "focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-400 " +
    "focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900 transition";

const textareaCls =
    "w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 " +
    "px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-100 leading-relaxed placeholder-slate-400 dark:placeholder-slate-500 " +
    "focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-400 " +
    "focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900 transition";

export default function RcaFormWorkspace() {
    const dispatch = useDispatch();
    const { form, isPopulated, isSaving } = useSelector((state) => state.rca);
    const [causalTab, setCausalTab] = useState("5whys");

    const unverifiedCount = (form.root_causes || []).filter(
        (rc) => rc.verification_status === "AI_SUGGESTED_UNVERIFIED"
    ).length;

    const isReadyToCommit =
        isPopulated &&
        (form.investigation_status === "READY_TO_COMMIT" ||
            form.investigation_status === "QA_APPROVED" ||
            unverifiedCount === 0);

    const handleCommit = async (e) => {
        e.preventDefault();
        if (!form.deviation_id || !form.api_product_name) return;

        const payload = {
            ...form,
            title:
                form.title ||
                `Deviation RCA — ${form.api_product_name} (${form.batch_number})`,
            problem_statement:
                form.problem_statement || "API Manufacturing Deviation Investigation",
            investigation_status: isReadyToCommit
                ? form.qa_reviewer_name?.trim()
                    ? "QA_APPROVED"
                    : "READY_TO_COMMIT"
                : "DRAFT_AI_POPULATED",
        };

        await dispatch(commitInvestigationToDb(payload));
        dispatch(fetchSavedInvestigations());
    };

    return (
        <div className="max-w-4xl mx-auto px-8 py-7 pb-20">

            {/* ── Header ───────────────────────────────────────────────── */}
            <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                        Root Cause Analysis (RCA)
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        API Manufacturing Quality Assurance Module
                    </p>
                </div>

                <div className="flex items-center gap-2.5">
                    {isPopulated && (
                        <button
                            type="button"
                            onClick={() => dispatch(resetWorkspace())}
                            title="Clear form and start a new investigation"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                        >
                            <RotateCcw className="w-3.5 h-3.5" /> Reset
                        </button>
                    )}

                    {/* Status pill */}
                    {!isPopulated ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                            <span className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500" />
                            Awaiting Incident Input
                        </span>
                    ) : form.investigation_status === "QA_APPROVED" ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            QA Approved & Committed
                        </span>
                    ) : isReadyToCommit ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            Ready to Commit
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-400">
                            <span className="w-2 h-2 rounded-full bg-amber-500" />
                            Verify {unverifiedCount} AI Cause(s)
                        </span>
                    )}
                </div>
            </div>

            <form onSubmit={handleCommit} className="space-y-8 mt-6">

                {/* ── SECTION 1: DEVIATION & API BATCH IDENTIFICATION ──── */}
                <section className="space-y-4">
                    <SectionHeading>1. Deviation & API Batch Identification</SectionHeading>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormInput label="Deviation ID"                  placeholder="e.g. DEV-2026-089"                       value={form.deviation_id}        onChange={(v) => dispatch(updateField({ field: "deviation_id",        value: v }))} />
                        <FormInput label="Occurrence Date & Time"        placeholder="e.g. November 23, 2026 06:40 AM"         value={form.occurrence_date}     onChange={(v) => dispatch(updateField({ field: "occurrence_date",     value: v }))} />
                        <FormInput label="API Product Name"              placeholder="e.g. Atorvastatin Calcium Trihydrate"    value={form.api_product_name}    onChange={(v) => dispatch(updateField({ field: "api_product_name",    value: v }))} />
                        <FormInput label="Batch / Lot Number"            placeholder="e.g. ATV-26-089"                         value={form.batch_number}        onChange={(v) => dispatch(updateField({ field: "batch_number",        value: v }))} />
                        <FormInput label="Manufacturing / Synthesis Stage" placeholder="e.g. Stage 4 Vacuum Tray Drying"      value={form.manufacturing_stage} onChange={(v) => dispatch(updateField({ field: "manufacturing_stage", value: v }))} />
                        <FormInput label="Equipment / Reactor Tag ID"    placeholder="e.g. VTD-04 / GLR-102"                  value={form.equipment_id}        onChange={(v) => dispatch(updateField({ field: "equipment_id",        value: v }))} />
                    </div>
                </section>

                {/* ── SECTION 2: DEVIATION SUMMARY & CONTAINMENT ───────── */}
                <section className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <SectionHeading>2. Deviation Summary & Containment</SectionHeading>

                    <FormInput
                        label="Investigation Title"
                        placeholder="Concise summary of the API quality deviation"
                        value={form.title}
                        onChange={(v) => dispatch(updateField({ field: "title", value: v }))}
                    />

                    <div>
                        <FormLabel>Problem Statement</FormLabel>
                        <textarea
                            rows={3}
                            placeholder="AI will extract the objective 5W1H deviation description..."
                            value={form.problem_statement}
                            onChange={(e) => dispatch(updateField({ field: "problem_statement", value: e.target.value }))}
                            className={textareaCls}
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <FormLabel>Immediate Containment Actions</FormLabel>
                            <textarea
                                rows={2}
                                placeholder="Quarantine hold, equipment lock-out..."
                                value={form.immediate_containment}
                                onChange={(e) => dispatch(updateField({ field: "immediate_containment", value: e.target.value }))}
                                className={textareaCls}
                            />
                        </div>
                        <div>
                            <FormLabel>cGMP Quality Impact Assessment</FormLabel>
                            <textarea
                                rows={2}
                                placeholder="Batch purity, impurity profile, and patient safety impact..."
                                value={form.gmp_impact_assessment}
                                onChange={(e) => dispatch(updateField({ field: "gmp_impact_assessment", value: e.target.value }))}
                                className={textareaCls}
                            />
                        </div>
                    </div>
                </section>

                {/* ── SECTION 3: STRUCTURED RCA (5 WHYS & 6M FISHBONE) ── */}
                <section className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <SectionHeading>3. Structured Root Cause Analysis</SectionHeading>

                        {/* Tab toggle */}
                        <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-1 text-xs font-medium">
                            <button
                                type="button"
                                onClick={() => setCausalTab("5whys")}
                                className={`flex items-center gap-1.5 px-3 py-1 rounded-md transition ${
                                    causalTab === "5whys"
                                        ? "bg-white dark:bg-slate-700 text-indigo-700 dark:text-indigo-300 shadow-sm"
                                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                                }`}
                            >
                                <GitBranch className="w-3.5 h-3.5" /> 5 Whys Analysis
                            </button>
                            <button
                                type="button"
                                onClick={() => setCausalTab("fishbone")}
                                className={`flex items-center gap-1.5 px-3 py-1 rounded-md transition ${
                                    causalTab === "fishbone"
                                        ? "bg-white dark:bg-slate-700 text-indigo-700 dark:text-indigo-300 shadow-sm"
                                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                                }`}
                            >
                                <Grid className="w-3.5 h-3.5" /> 6M Fishbone Diagram
                            </button>
                        </div>
                    </div>

                    {causalTab === "5whys" ? (
                        <div className="space-y-3">
                            {(form.five_whys || []).length === 0 && (
                                <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-700 p-5 text-center text-xs text-slate-400 dark:text-slate-500">
                                    Paste an incident or drop a PDF in AIVOA Copilot to auto-generate the 5 Whys causal chain.
                                </div>
                            )}

                            {(form.five_whys || []).map((step, idx) => (
                                <div key={idx} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3.5 space-y-2 text-xs shadow-sm">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-bold text-indigo-600 dark:text-indigo-400">Why #{step.level}</span>
                                        <input
                                            type="text"
                                            value={step.evidence_ref || ""}
                                            onChange={(e) => dispatch(updateWhyStep({ index: idx, field: "evidence_ref", value: e.target.value }))}
                                            placeholder="Evidence reference..."
                                            className="text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-2 py-0.5 w-60 focus:outline-none focus:border-indigo-400 dark:focus:border-indigo-500"
                                        />
                                    </div>
                                    <input
                                        type="text"
                                        value={step.question}
                                        onChange={(e) => dispatch(updateWhyStep({ index: idx, field: "question", value: e.target.value }))}
                                        className="w-full font-semibold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-400"
                                    />
                                    <textarea
                                        rows={2}
                                        value={step.answer}
                                        onChange={(e) => dispatch(updateWhyStep({ index: idx, field: "answer", value: e.target.value }))}
                                        className="w-full text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-400"
                                    />
                                </div>
                            ))}

                            {isPopulated && (
                                <button type="button" onClick={() => dispatch(addWhyStep())} className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300">
                                    <Plus className="w-3.5 h-3.5" /> Add Why Step
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
                            {FISHBONE_CATEGORIES.map(({ key, label }) => {
                                const lines = form.fishbone_6m?.[key] || [];
                                return (
                                    <div key={key} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3.5 space-y-1.5 shadow-sm">
                                        <label className="block font-bold text-slate-700 dark:text-slate-200">{label}</label>
                                        <textarea
                                            rows={3}
                                            value={lines.join("\n")}
                                            onChange={(e) => dispatch(updateFishboneCategory({ category: key, lines: e.target.value.split("\n") }))}
                                            placeholder="One contributing factor per line..."
                                            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 text-slate-700 dark:text-slate-300 placeholder-slate-400 dark:placeholder-slate-500 leading-relaxed focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-400"
                                        />
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* ── SECTION 4: AI ROOT CAUSE & EVIDENCE ──────────────── */}
                <section className="rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900 p-5 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-indigo-900 dark:text-indigo-200 font-bold text-sm">
                            <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                            <span>AI Copilot Root Cause & Evidence Analysis</span>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1.5 text-xs">
                                <span className="text-slate-600 dark:text-slate-400 font-medium">Severity (Suggested):</span>
                                <select
                                    value={form.severity}
                                    onChange={(e) => dispatch(updateField({ field: "severity", value: e.target.value }))}
                                    className="rounded-lg border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-800 px-2.5 py-1 font-semibold text-slate-800 dark:text-slate-200 focus:outline-none"
                                >
                                    <option value="Critical">Critical</option>
                                    <option value="Major">Major</option>
                                    <option value="Minor">Minor</option>
                                </select>
                            </div>

                            {isPopulated && (
                                <button type="button" onClick={() => dispatch(addRootCause())} className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-200">
                                    <Plus className="w-3.5 h-3.5" /> Add Cause
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Candidate root causes */}
                    <div className="space-y-3">
                        <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Identified Root Causes & Contributing Factors (Human Verification Required)
                        </div>

                        {(form.root_causes || []).length === 0 && (
                            <div className="rounded-xl bg-white/80 dark:bg-slate-800/60 border border-indigo-100 dark:border-indigo-900 p-4 text-xs text-slate-500 dark:text-slate-400">
                                AI-suggested root causes and missing evidence gaps will appear here once an incident is analyzed.
                            </div>
                        )}

                        {(form.root_causes || []).map((rc, idx) => {
                            const isConfirmed = rc.verification_status === "QA_CONFIRMED";
                            const isRejected  = rc.verification_status === "REJECTED";

                            return (
                                <div
                                    key={rc.id || idx}
                                    className={`rounded-xl bg-white dark:bg-slate-900 border p-4 space-y-2.5 text-xs shadow-sm transition ${
                                        isConfirmed
                                            ? "border-emerald-300 dark:border-emerald-700 ring-1 ring-emerald-100 dark:ring-emerald-900"
                                            : isRejected
                                            ? "border-slate-200 dark:border-slate-700 opacity-60"
                                            : "border-indigo-200 dark:border-indigo-800"
                                    }`}
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold text-indigo-700 dark:text-indigo-400">{rc.id}</span>
                                            <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                                                {rc.cause_type} • {rc.category}
                                            </span>
                                            <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                                Confidence: <strong className="text-slate-700 dark:text-slate-300">{rc.confidence}</strong>
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-1.5">
                                            {rc.verification_status === "AI_SUGGESTED_UNVERIFIED" && (
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800 font-semibold text-[11px] mr-1">
                                                    <AlertTriangle className="w-3 h-3" /> Unverified Suggestion
                                                </span>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => dispatch(updateRootCause({ index: idx, updates: { verification_status: "QA_CONFIRMED" } }))}
                                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold transition ${
                                                    isConfirmed ? "bg-emerald-600 text-white" : "bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900"
                                                }`}
                                            >
                                                <CheckCircle2 className="w-3.5 h-3.5" /> Confirm
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => dispatch(updateRootCause({ index: idx, updates: { verification_status: "REJECTED" } }))}
                                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold transition ${
                                                    isRejected ? "bg-rose-600 text-white" : "bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900"
                                                }`}
                                            >
                                                <XCircle className="w-3.5 h-3.5" /> Reject
                                            </button>
                                        </div>
                                    </div>

                                    <textarea
                                        rows={2}
                                        value={rc.description}
                                        onChange={(e) => dispatch(updateRootCause({ index: idx, updates: { description: e.target.value } }))}
                                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-800 dark:text-slate-200 font-medium focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-400"
                                    />

                                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                        <strong className="text-slate-700 dark:text-slate-300">Supporting Evidence:</strong>{" "}
                                        {rc.supporting_evidence}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Missing evidence checklist */}
                    {(form.missing_evidence || []).length > 0 && (
                        <div className="space-y-2 pt-2 border-t border-indigo-100 dark:border-indigo-900">
                            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                Missing Evidence & Additional Data Needed
                            </div>
                            <div className="space-y-2">
                                {form.missing_evidence.map((ev, idx) => (
                                    <label
                                        key={ev.id || idx}
                                        className="flex items-start gap-2.5 rounded-xl bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900 p-3 text-xs cursor-pointer hover:border-indigo-300 dark:hover:border-indigo-700 transition"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={!!ev.resolved}
                                            onChange={() => dispatch(toggleEvidenceResolved(idx))}
                                            className="mt-0.5 rounded border-slate-300 dark:border-slate-600 text-indigo-600 focus:ring-indigo-500"
                                        />
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <span className={`font-semibold ${ev.resolved ? "line-through text-slate-400 dark:text-slate-600" : "text-slate-800 dark:text-slate-200"}`}>
                                                    {ev.artifact_needed}
                                                </span>
                                                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400">
                                                    {ev.priority}
                                                </span>
                                            </div>
                                            <p className="text-slate-500 dark:text-slate-400 mt-0.5">{ev.rationale}</p>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>
                    )}
                </section>

                {/* ── SECTION 5: AI CAPA RECOMMENDATIONS ───────────────── */}
                <section className="rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900 p-5 space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-indigo-900 dark:text-indigo-200 font-bold text-sm">
                            <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                            <span>AI Copilot CAPA Recommendations</span>
                        </div>
                        {isPopulated && (
                            <button type="button" onClick={() => dispatch(addCapaItem())} className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-200">
                                <Plus className="w-3.5 h-3.5" /> Add CAPA
                            </button>
                        )}
                    </div>

                    {(form.capa_recommendations || []).length === 0 && (
                        <div className="rounded-xl bg-white/80 dark:bg-slate-800/60 border border-indigo-100 dark:border-indigo-900 p-4 text-xs text-slate-500 dark:text-slate-400">
                            Corrective and Preventive Actions (CAPA) with cGMP explanations will populate automatically here.
                        </div>
                    )}

                    <div className="space-y-3 text-xs">
                        {(form.capa_recommendations || []).map((capa, idx) => (
                            <div key={capa.id || idx} className="rounded-xl bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900 p-4 space-y-2.5 shadow-sm">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <span className="font-bold text-slate-900 dark:text-white">{capa.id}</span>
                                        <select
                                            value={capa.action_type}
                                            onChange={(e) => dispatch(updateCapaItem({ index: idx, updates: { action_type: e.target.value } }))}
                                            className={`rounded-md px-2 py-0.5 font-semibold border text-[11px] ${
                                                capa.action_type === "Corrective Action"
                                                    ? "bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800"
                                                    : "bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800"
                                            }`}
                                        >
                                            <option value="Corrective Action">Corrective Action</option>
                                            <option value="Preventive Action">Preventive Action</option>
                                        </select>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <input
                                            type="text"
                                            value={capa.owner_role}
                                            onChange={(e) => dispatch(updateCapaItem({ index: idx, updates: { owner_role: e.target.value } }))}
                                            placeholder="Owner Dept"
                                            className="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-2 py-1 text-[11px] w-36 focus:outline-none focus:border-indigo-400"
                                        />
                                        <input
                                            type="text"
                                            value={capa.target_timeline}
                                            onChange={(e) => dispatch(updateCapaItem({ index: idx, updates: { target_timeline: e.target.value } }))}
                                            placeholder="Timeline"
                                            className="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-2 py-1 text-[11px] w-24 focus:outline-none focus:border-indigo-400"
                                        />
                                    </div>
                                </div>

                                <input
                                    type="text"
                                    value={capa.title}
                                    onChange={(e) => dispatch(updateCapaItem({ index: idx, updates: { title: e.target.value } }))}
                                    className="w-full font-bold text-slate-800 dark:text-white bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-400"
                                />

                                <textarea
                                    rows={2}
                                    value={capa.description}
                                    onChange={(e) => dispatch(updateCapaItem({ index: idx, updates: { description: e.target.value } }))}
                                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-700 dark:text-slate-300 focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-400"
                                />

                                <div className="rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-100 dark:border-slate-700 p-2.5 text-[11px] text-slate-600 dark:text-slate-400 space-y-1">
                                    <div>
                                        <strong className="text-slate-700 dark:text-slate-300">Explanation: </strong>
                                        {capa.rationale}
                                    </div>
                                    <div>
                                        <strong className="text-slate-700 dark:text-slate-300">Effectiveness Check: </strong>
                                        {capa.effectiveness_check}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* ── SECTION 6: QA SIGN-OFF ────────────────────────────── */}
                <section className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <SectionHeading>6. Qualified Person / QA Reviewer Sign-Off</SectionHeading>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <FormInput
                            label="QA Investigator Name"
                            placeholder="e.g. Dr. R. Verma, QA Lead"
                            value={form.qa_reviewer_name}
                            onChange={(v) => dispatch(updateField({ field: "qa_reviewer_name", value: v }))}
                        />
                        <div className="md:col-span-2">
                            <FormInput
                                label="QA Review Conclusion & Disposition Notes"
                                placeholder="Enter QA verification summary prior to committing to database..."
                                value={form.qa_review_notes}
                                onChange={(v) => dispatch(updateField({ field: "qa_review_notes", value: v }))}
                            />
                        </div>
                    </div>
                </section>

                {/* ── COMMIT BUTTON ─────────────────────────────────────── */}
                <div className="pt-2">
                    <button
                        type="submit"
                        disabled={!isPopulated || isSaving}
                        className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-600 text-white font-semibold text-sm py-3.5 px-6 shadow-sm transition"
                    >
                        {isSaving ? (
                            <><Loader2 className="w-4 h-4 animate-spin" /> Saving Investigation to PostgreSQL...</>
                        ) : isReadyToCommit ? (
                            <><ClipboardCheck className="w-4 h-4" /> Commit & Save Verified RCA Investigation</>
                        ) : (
                            <><Save className="w-4 h-4" /> Save Draft RCA Investigation</>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}

/* ── Shared sub-components ───────────────────────────────────────────────── */

function SectionHeading({ children }) {
    return (
        <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            {children}
        </h2>
    );
}

function FormLabel({ children }) {
    return (
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            {children}
        </label>
    );
}

function FormInput({ label, value, onChange, placeholder = "" }) {
    return (
        <div>
            <FormLabel>{label}</FormLabel>
            <input
                type="text"
                value={value || ""}
                placeholder={placeholder}
                onChange={(e) => onChange(e.target.value)}
                className={
                    "w-full rounded-xl border border-slate-200 dark:border-slate-700 " +
                    "bg-white dark:bg-slate-800 " +
                    "px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-100 " +
                    "placeholder-slate-400 dark:placeholder-slate-500 " +
                    "focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-400 " +
                    "focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900 transition"
                }
            />
        </div>
    );
}
