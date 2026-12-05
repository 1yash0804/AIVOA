import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

const API_BASE_URL = "http://localhost:8000/api";

const initialFormState = {
    id: null,
    deviation_id: "",
    title: "",
    api_product_name: "",
    batch_number: "",
    manufacturing_stage: "",
    equipment_id: "",
    occurrence_date: "",
    severity: "Major",
    problem_statement: "",
    immediate_containment: "",
    gmp_impact_assessment: "",
    five_whys: [],
    fishbone_6m: {
        man_personnel: [],
        machine_equipment: [],
        material_inputs: [],
        method_procedure: [],
        measurement_qc: [],
        environment_mother_nature: [],
    },
    root_causes: [],
    missing_evidence: [],
    capa_recommendations: [],
    source_type: "email",
    raw_source_excerpt: "",
    investigation_status: "DRAFT_AI_POPULATED",
    qa_reviewer_name: "",
    qa_review_notes: "",
};

const initialWelcomeMessages = [
    {
        role: "assistant",
        content:
            "Ready to process new API manufacturing deviations. You can paste the raw incident email, batch log, or upload a PDF investigation report. I will extract the data, run 5 Whys & 6M Fishbone analysis, and draft CAPA recommendations.",
    },
];

// =====================================================================
// ASYNC THUNKS (Connected to FastAPI + LangGraph + PostgreSQL)
// =====================================================================

export const fetchSampleIncidents = createAsyncThunk(
    "rca/fetchSamples",
    async (_, { rejectWithValue }) => {
        try {
            const res = await fetch(`${API_BASE_URL}/samples/incidents`);
            if (!res.ok) return rejectWithValue("Failed to load sample incidents");
            const data = await res.json();
            return data.samples || [];
        } catch (err) {
            return rejectWithValue(err.message);
        }
    }
);

export const ingestIncidentText = createAsyncThunk(
    "rca/ingestText",
    async ({ content, source_type = "email" }, { rejectWithValue }) => {
        try {
            const res = await fetch(`${API_BASE_URL}/copilot/ingest-text`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ content, source_type }),
            });
            if (!res.ok) {
                const err = await res.json();
                return rejectWithValue(err.detail || "AI extraction failed");
            }
            return await res.json();
        } catch (err) {
            return rejectWithValue(err.message);
        }
    }
);

export const ingestIncidentPdf = createAsyncThunk(
    "rca/ingestPdf",
    async (file, { rejectWithValue }) => {
        try {
            const formData = new FormData();
            formData.append("file", file);
            const res = await fetch(`${API_BASE_URL}/copilot/ingest-pdf`, {
                method: "POST",
                body: formData,
            });
            if (!res.ok) {
                const err = await res.json();
                return rejectWithValue(err.detail || "PDF extraction failed");
            }
            return await res.json();
        } catch (err) {
            return rejectWithValue(err.message);
        }
    }
);

export const sendCopilotRefinement = createAsyncThunk(
    "rca/copilotChat",
    async ({ message, current_rca }, { rejectWithValue }) => {
        try {
            const res = await fetch(`${API_BASE_URL}/copilot/chat`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message, current_rca }),
            });
            if (!res.ok) {
                const err = await res.json();
                return rejectWithValue(err.detail || "Copilot update failed");
            }
            return await res.json();
        } catch (err) {
            return rejectWithValue(err.message);
        }
    }
);

export const commitInvestigationToDb = createAsyncThunk(
    "rca/commitToDb",
    async (formPayload, { rejectWithValue }) => {
        try {
            const res = await fetch(`${API_BASE_URL}/investigations`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formPayload),
            });
            if (!res.ok) {
                const err = await res.json();
                return rejectWithValue(err.detail || "Failed to save investigation");
            }
            return await res.json();
        } catch (err) {
            return rejectWithValue(err.message);
        }
    }
);

export const fetchSavedInvestigations = createAsyncThunk(
    "rca/fetchSaved",
    async (_, { rejectWithValue }) => {
        try {
            const res = await fetch(`${API_BASE_URL}/investigations`);
            if (!res.ok) return rejectWithValue("Failed to load saved investigations");
            return await res.json();
        } catch (err) {
            return rejectWithValue(err.message);
        }
    }
);

// Helper to check if all AI root causes have been reviewed by QA
function recomputeStatus(form) {
    if (form.investigation_status === "QA_APPROVED") return "QA_APPROVED";
    if (!form.root_causes || form.root_causes.length === 0) {
        return "DRAFT_AI_POPULATED";
    }
    const hasUnverified = form.root_causes.some(
        (rc) => rc.verification_status === "AI_SUGGESTED_UNVERIFIED"
    );
    return hasUnverified ? "DRAFT_AI_POPULATED" : "READY_TO_COMMIT";
}

// =====================================================================
// REDUX SLICE
// =====================================================================

const rcaSlice = createSlice({
    name: "rca",
    initialState: {
        form: initialFormState,
        chatMessages: initialWelcomeMessages,
        isPopulated: false,
        isThinking: false,
        isSaving: false,
        samples: [],
        savedInvestigations: [],
        toast: null,
    },
    reducers: {
        // Add user's message bubble immediately when they hit Send in Copilot
        addUserBubble: (state, action) => {
            state.chatMessages.push({
                role: "user",
                content: action.payload,
            });
        },
        // Manual input bar edits on the left form
        updateField: (state, action) => {
            const { field, value } = action.payload;
            state.form[field] = value;
        },
        updateWhyStep: (state, action) => {
            const { index, field, value } = action.payload;
            if (state.form.five_whys[index]) {
                state.form.five_whys[index][field] = value;
            }
        },
        addWhyStep: (state) => {
            const nextNum = state.form.five_whys.length + 1;
            state.form.five_whys.push({
                level: nextNum,
                question: `Why #${nextNum}?`,
                answer: "",
                evidence_ref: "Added manually by QA",
            });
        },
        updateFishboneCategory: (state, action) => {
            const { category, lines } = action.payload;
            state.form.fishbone_6m[category] = lines;
        },
        updateRootCause: (state, action) => {
            const { index, updates } = action.payload;
            if (state.form.root_causes[index]) {
                state.form.root_causes[index] = {
                    ...state.form.root_causes[index],
                    ...updates,
                };
                state.form.investigation_status = recomputeStatus(state.form);
            }
        },
        addRootCause: (state) => {
            const nextId = `RC-${state.form.root_causes.length + 1}`;
            state.form.root_causes.push({
                id: nextId,
                category: "Method",
                cause_type: "Contributing Factor",
                description: "",
                supporting_evidence: "Added manually by QA Investigator",
                confidence: "Medium",
                verification_status: "QA_CONFIRMED",
            });
            state.form.investigation_status = recomputeStatus(state.form);
        },
        toggleEvidenceResolved: (state, action) => {
            const idx = action.payload;
            if (state.form.missing_evidence[idx]) {
                state.form.missing_evidence[idx].resolved =
                    !state.form.missing_evidence[idx].resolved;
            }
        },
        updateCapaItem: (state, action) => {
            const { index, updates } = action.payload;
            if (state.form.capa_recommendations[index]) {
                state.form.capa_recommendations[index] = {
                    ...state.form.capa_recommendations[index],
                    ...updates,
                };
            }
        },
        addCapaItem: (state) => {
            const nextId = `CAPA-${state.form.capa_recommendations.length + 1}`;
            state.form.capa_recommendations.push({
                id: nextId,
                action_type: "Preventive Action",
                title: "",
                description: "",
                rationale: "",
                owner_role: "Quality Assurance",
                target_timeline: "30 Days",
                effectiveness_check: "",
            });
        },
        loadSavedRecord: (state, action) => {
            const rec = action.payload;
            state.form = { ...initialFormState, ...rec };
            state.isPopulated = true;
            state.chatMessages =
                rec.copilot_messages && rec.copilot_messages.length > 0
                    ? rec.copilot_messages
                    : [
                        ...initialWelcomeMessages,
                        {
                            role: "assistant",
                            content: `Loaded saved investigation ${rec.deviation_id} (${rec.api_product_name}) from PostgreSQL.`,
                        },
                    ];
            state.toast = {
                type: "success",
                text: `Loaded ${rec.deviation_id} from PostgreSQL`,
            };
        },
        resetWorkspace: (state) => {
            state.form = initialFormState;
            state.chatMessages = initialWelcomeMessages;
            state.isPopulated = false;
            state.toast = null;
        },
        clearToast: (state) => {
            state.toast = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Samples
            .addCase(fetchSampleIncidents.fulfilled, (state, action) => {
                state.samples = action.payload;
            })
            // Ingest Text / Email
            .addCase(ingestIncidentText.pending, (state) => {
                state.isThinking = true;
            })
            .addCase(ingestIncidentText.fulfilled, (state, action) => {
                state.isThinking = false;
                state.isPopulated = true;
                const data = action.payload;
                state.form = { ...initialFormState, ...data };
                const replyText =
                    data.copilot_messages?.[0]?.content ||
                    "Incident parsed successfully. All RCA fields have been populated.";
                state.chatMessages.push({ role: "assistant", content: replyText });
            })
            .addCase(ingestIncidentText.rejected, (state, action) => {
                state.isThinking = false;
                state.chatMessages.push({
                    role: "assistant",
                    content: `Error analyzing incident: ${action.payload}`,
                });
            })
            // Ingest PDF
            .addCase(ingestIncidentPdf.pending, (state) => {
                state.isThinking = true;
            })
            .addCase(ingestIncidentPdf.fulfilled, (state, action) => {
                state.isThinking = false;
                state.isPopulated = true;
                const data = action.payload;
                state.form = { ...initialFormState, ...data };
                const replyText =
                    data.copilot_messages?.[0]?.content ||
                    "PDF report parsed successfully and mapped into the RCA form.";
                state.chatMessages.push({ role: "assistant", content: replyText });
            })
            .addCase(ingestIncidentPdf.rejected, (state, action) => {
                state.isThinking = false;
                state.chatMessages.push({
                    role: "assistant",
                    content: `PDF upload error: ${action.payload}`,
                });
            })
            // Conversational Refinement in Copilot
            .addCase(sendCopilotRefinement.pending, (state) => {
                state.isThinking = true;
            })
            .addCase(sendCopilotRefinement.fulfilled, (state, action) => {
                state.isThinking = false;
                const { copilot_reply, updated_form } = action.payload;
                state.form = {
                    ...state.form,
                    ...updated_form,
                };
                state.form.investigation_status = recomputeStatus(state.form);
                state.chatMessages.push({
                    role: "assistant",
                    content: copilot_reply,
                });
            })
            .addCase(sendCopilotRefinement.rejected, (state, action) => {
                state.isThinking = false;
                state.chatMessages.push({
                    role: "assistant",
                    content: `Could not apply update: ${action.payload}`,
                });
            })
            // Commit / Save to PostgreSQL
            .addCase(commitInvestigationToDb.pending, (state) => {
                state.isSaving = true;
            })
            .addCase(commitInvestigationToDb.fulfilled, (state, action) => {
                state.isSaving = false;
                state.form = { ...state.form, ...action.payload };
                state.toast = {
                    type: "success",
                    text: `Saved investigation ${action.payload.deviation_id} to PostgreSQL!`,
                };
            })
            .addCase(commitInvestigationToDb.rejected, (state, action) => {
                state.isSaving = false;
                state.toast = {
                    type: "error",
                    text: `Save failed: ${action.payload}`,
                };
            })
            // Load saved list
            .addCase(fetchSavedInvestigations.fulfilled, (state, action) => {
                state.savedInvestigations = action.payload;
            });
    },
});

export const {
    addUserBubble,
    updateField,
    updateWhyStep,
    addWhyStep,
    updateFishboneCategory,
    updateRootCause,
    addRootCause,
    toggleEvidenceResolved,
    updateCapaItem,
    addCapaItem,
    loadSavedRecord,
    resetWorkspace,
    clearToast,
} = rcaSlice.actions;

export default rcaSlice.reducer;