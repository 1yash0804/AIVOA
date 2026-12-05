import os
import json
from datetime import datetime, timezone
from typing import TypedDict, List, Dict, Any
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langchain_core.messages import SystemMessage, HumanMessage
from langgraph.graph import StateGraph, END

from schemas import (
    ExtractedDeviationContext,
    RCAReasoningOutput,
    CAPAPlanOutput,
    FiveWhysOnlyOutput,
    FishboneOnlyOutput,
    MissingEvidenceOnlyOutput,
)

load_dotenv()


def get_groq_llm(temperature: float = 0.1) -> ChatGroq:
    """Initialize the Groq LLM client with JSON mode and sufficient token headroom."""
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key or api_key == "gsk_your_key_here":
        raise ValueError(
            "GROQ_API_KEY is not configured. Please add your valid key to backend/.env"
        )
    model_name = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")
    return ChatGroq(
        api_key=api_key,
        model=model_name,
        temperature=temperature,
        max_tokens=16384,
    )

# =====================================================================
# 1. LANGGRAPH STATE DEFINITION
# =====================================================================

class RCAGraphState(TypedDict):
    raw_text: str
    source_type: str
    normalized_text: str
    deviation_context: Dict[str, Any]
    rca_reasoning: Dict[str, Any]
    capa_plan: Dict[str, Any]
    copilot_reply: str
    pipeline_trace: List[str]


# =====================================================================
# 2. LANGGRAPH WORKFLOW NODES
# =====================================================================

def ingest_and_normalize(state: RCAGraphState) -> RCAGraphState:
    """Node 1: Clean raw email, text, or extracted PDF content."""
    raw = state["raw_text"].strip()
    cleaned = "\n".join(line.strip() for line in raw.splitlines() if line.strip())
    trace = list(state.get("pipeline_trace", []))
    trace.append(
        f"Node 1 [Ingest]: Normalized {state['source_type'].upper()} input ({len(cleaned)} chars)."
    )
    return {
        **state,
        "normalized_text": cleaned,
        "pipeline_trace": trace,
    }


def extract_deviation_context(state: RCAGraphState) -> RCAGraphState:
    """Node 2: Extract API pharmaceutical batch & deviation metadata."""
    llm = get_groq_llm(temperature=0.0).with_structured_output(
        ExtractedDeviationContext
    )
    system_prompt = (
        "You are a Senior Pharmaceutical Quality Assurance Specialist in an Active "
        "Pharmaceutical Ingredient (API) manufacturing plant operating under ICH Q7 and "
        "21 CFR Part 211. Extract structured deviation details from the incident text. "
        "If no Deviation ID is mentioned, generate a realistic one like DEV-2026-042. "
        "Never fabricate batch numbers or equipment IDs—write 'Not specified in source' if absent."
    )
    extracted: ExtractedDeviationContext = llm.invoke(
        [
            SystemMessage(content=system_prompt),
            HumanMessage(content=f"Incident Document:\n\n{state['normalized_text']}"),
        ]
    )
    trace = list(state["pipeline_trace"])
    trace.append(
        f"Node 2 [Extraction]: Identified API '{extracted.api_product_name}' (Batch: {extracted.batch_number}, Severity: {extracted.severity})."
    )
    return {
        **state,
        "deviation_context": extracted.model_dump(),
        "pipeline_trace": trace,
    }


def perform_rca_reasoning(state: RCAGraphState) -> RCAGraphState:
    """Node 3: Perform 5 Whys, 6M Fishbone, Root Cause Hypotheses & Evidence Gap Analysis."""
    llm = get_groq_llm(temperature=0.1).with_structured_output(RCAReasoningOutput)
    ctx = state["deviation_context"]
    system_prompt = (
        "You are a Lead Pharmaceutical RCA Investigator for API manufacturing. "
        "Using the deviation context and raw incident report, perform a thorough cGMP RCA:\n"
        "1. Construct a logical 5-Whys causal chain grounded strictly in available facts.\n"
        "2. Populate all 6 categories of an Ishikawa (6M) Fishbone diagram.\n"
        "3. Propose potential Primary Root Causes and Contributing Factors. CRITICAL GMP RULE: "
        "Set verification_status to 'AI_SUGGESTED_UNVERIFIED' on every single root cause because "
        "AI hypotheses require human QA verification against objective evidence.\n"
        "4. Identify Missing Evidence / data gaps (e.g., calibration certificates, SCADA trends, "
        "HPLC/GC raw chromatograms, preventive maintenance work orders, operator training records) "
        "needed before closing the investigation."
    )
    user_prompt = (
        f"Extracted Deviation Context:\n{json.dumps(ctx, indent=2)}\n\n"
        f"Full Incident Report:\n{state['normalized_text']}"
    )
    reasoning: RCAReasoningOutput = llm.invoke(
        [
            SystemMessage(content=system_prompt),
            HumanMessage(content=user_prompt),
        ]
    )

    reasoning_dict = reasoning.model_dump()
    # Hard guardrail: enforce unverified status on all AI-generated causes
    for rc in reasoning_dict["root_causes"]:
        rc["verification_status"] = "AI_SUGGESTED_UNVERIFIED"

    trace = list(state["pipeline_trace"])
    trace.append(
        f"Node 3 [RCA Reasoning]: Built {len(reasoning_dict['five_whys'])}-step 5 Whys, "
        f"6M Fishbone, {len(reasoning_dict['root_causes'])} candidate root causes, and "
        f"{len(reasoning_dict['missing_evidence'])} evidence gaps."
    )
    return {
        **state,
        "rca_reasoning": reasoning_dict,
        "pipeline_trace": trace,
    }


def generate_capa_plan(state: RCAGraphState) -> RCAGraphState:
    """Node 4: Recommend Corrective and Preventive Actions (ICH Q10)."""
    llm = get_groq_llm(temperature=0.1).with_structured_output(CAPAPlanOutput)
    ctx = state["deviation_context"]
    rca = state["rca_reasoning"]
    system_prompt = (
        "You are a Pharmaceutical CAPA Review Board Advisor (ICH Q10). Based on the "
        "deviation context, candidate root causes, and missing evidence, recommend targeted "
        "Corrective Actions (fixing the immediate nonconformity) and Preventive Actions "
        "(eliminating systemic recurrence across other API equipment/products). "
        "Provide a clear cGMP rationale and measurable effectiveness verification criteria."
    )
    user_prompt = (
        f"Deviation Context:\n{json.dumps(ctx, indent=2)}\n\n"
        f"Candidate Root Causes:\n{json.dumps(rca['root_causes'], indent=2)}\n\n"
        f"Missing Evidence:\n{json.dumps(rca['missing_evidence'], indent=2)}"
    )
    capa_output: CAPAPlanOutput = llm.invoke(
        [
            SystemMessage(content=system_prompt),
            HumanMessage(content=user_prompt),
        ]
    )
    trace = list(state["pipeline_trace"])
    trace.append(
        f"Node 4 [CAPA Engine]: Generated {len(capa_output.capa_recommendations)} Corrective & Preventive Actions."
    )
    return {
        **state,
        "capa_plan": capa_output.model_dump(),
        "pipeline_trace": trace,
    }


def compose_copilot_reply(state: RCAGraphState) -> RCAGraphState:
    """Node 5: Generate conversational AIVOA Copilot summary for the right-hand chat panel."""
    ctx = state["deviation_context"]
    rca = state["rca_reasoning"]
    capa = state["capa_plan"]

    reply = (
        f"Incident parsed successfully. I've extracted the API batch details for "
        f"{ctx['api_product_name']} (Batch {ctx['batch_number']}), mapped the 5 Whys & "
        f"6M Fishbone analysis, identified {len(rca['root_causes'])} provisional root cause(s) "
        f"and {len(rca['missing_evidence'])} evidence gap(s), and drafted "
        f"{len(capa['capa_recommendations'])} CAPA recommendations. "
        f"Please review and confirm the suggested causes on the left before committing."
    )
    trace = list(state["pipeline_trace"])
    trace.append("Node 5 [Copilot]: Form auto-population payload ready.")
    return {
        **state,
        "copilot_reply": reply,
        "pipeline_trace": trace,
    }


def build_rca_workflow():
    """Compile the 5-node LangGraph DAG."""
    workflow = StateGraph(RCAGraphState)
    workflow.add_node("ingest_and_normalize", ingest_and_normalize)
    workflow.add_node("extract_deviation_context", extract_deviation_context)
    workflow.add_node("perform_rca_reasoning", perform_rca_reasoning)
    workflow.add_node("generate_capa_plan", generate_capa_plan)
    workflow.add_node("compose_copilot_reply", compose_copilot_reply)

    workflow.set_entry_point("ingest_and_normalize")
    workflow.add_edge("ingest_and_normalize", "extract_deviation_context")
    workflow.add_edge("extract_deviation_context", "perform_rca_reasoning")
    workflow.add_edge("perform_rca_reasoning", "generate_capa_plan")
    workflow.add_edge("generate_capa_plan", "compose_copilot_reply")
    workflow.add_edge("compose_copilot_reply", END)

    return workflow.compile()


# Compiled singleton graph
rca_workflow = build_rca_workflow()


# =====================================================================
# 3. FOCUSED COPILOT TOOL HELPERS (For Dedicated Swagger Endpoints)
# =====================================================================

def run_full_rca_pipeline(
    raw_text: str, source_type: str = "email", initial_trace: List[str] = None
) -> Dict[str, Any]:
    """Execute the end-to-end LangGraph pipeline and format the full RCA form state."""
    initial_state: RCAGraphState = {
        "raw_text": raw_text,
        "source_type": source_type,
        "normalized_text": "",
        "deviation_context": {},
        "rca_reasoning": {},
        "capa_plan": {},
        "copilot_reply": "",
        "pipeline_trace": initial_trace or [],
    }
    final_state = rca_workflow.invoke(initial_state)

    ctx = final_state["deviation_context"]
    rca = final_state["rca_reasoning"]
    capa = final_state["capa_plan"]
    now_iso = datetime.now(timezone.utc).isoformat()

    return {
        **ctx,
        "five_whys": rca["five_whys"],
        "fishbone_6m": rca["fishbone_6m"],
        "root_causes": rca["root_causes"],
        "missing_evidence": rca["missing_evidence"],
        "capa_recommendations": capa["capa_recommendations"],
        "source_type": source_type,
        "raw_source_excerpt": final_state["normalized_text"][:2500],
        "investigation_status": "DRAFT_AI_POPULATED",
        "qa_reviewer_name": "",
        "qa_review_notes": "",
        "pipeline_trace": final_state["pipeline_trace"],
        "copilot_messages": [
            {
                "role": "assistant",
                "content": final_state["copilot_reply"],
                "timestamp": now_iso,
            }
        ],
    }


def generate_five_whys_only(
    problem_statement: str, api_product_name: str, batch_number: str, extra: str = ""
) -> List[Dict[str, Any]]:
    llm = get_groq_llm(temperature=0.1).with_structured_output(FiveWhysOnlyOutput)
    res: FiveWhysOnlyOutput = llm.invoke(
        [
            SystemMessage(
                content="You are an API Pharma RCA Expert. Generate a deep, evidence-oriented 5-Whys analysis."
            ),
            HumanMessage(
                content=f"API: {api_product_name} | Batch: {batch_number}\nProblem: {problem_statement}\nContext: {extra}"
            ),
        ]
    )
    return [step.model_dump() for step in res.five_whys]


def generate_fishbone_only(
    problem_statement: str, api_product_name: str, equipment_id: str, extra: str = ""
) -> Dict[str, List[str]]:
    llm = get_groq_llm(temperature=0.1).with_structured_output(FishboneOnlyOutput)
    res: FishboneOnlyOutput = llm.invoke(
        [
            SystemMessage(
                content="You are an API Pharma RCA Expert. Populate a thorough 6M Ishikawa Fishbone diagram."
            ),
            HumanMessage(
                content=f"API: {api_product_name} | Equipment: {equipment_id}\nProblem: {problem_statement}\nContext: {extra}"
            ),
        ]
    )
    return res.fishbone_6m.model_dump()


def detect_missing_evidence_only(
    problem_statement: str, api_product_name: str, batch_number: str, extra: str = ""
) -> List[Dict[str, Any]]:
    llm = get_groq_llm(temperature=0.1).with_structured_output(MissingEvidenceOnlyOutput)
    res: MissingEvidenceOnlyOutput = llm.invoke(
        [
            SystemMessage(
                content="You are a cGMP QA Auditor. Identify specific missing batch records, instrument logs, or QC data needed to complete this RCA."
            ),
            HumanMessage(
                content=f"API: {api_product_name} | Batch: {batch_number}\nProblem: {problem_statement}\nContext: {extra}"
            ),
        ]
    )
    return [item.model_dump() for item in res.missing_evidence]


def generate_capa_only(
    deviation_id: str,
    api_product_name: str,
    problem_statement: str,
    root_causes: List[Dict[str, Any]],
    missing_evidence: List[Dict[str, Any]],
) -> List[Dict[str, Any]]:
    llm = get_groq_llm(temperature=0.1).with_structured_output(CAPAPlanOutput)
    res: CAPAPlanOutput = llm.invoke(
        [
            SystemMessage(
                content="You are a Pharmaceutical CAPA Review Board Specialist (ICH Q10). Generate Corrective and Preventive Actions with rationale and effectiveness checks."
            ),
            HumanMessage(
                content=(
                    f"Deviation: {deviation_id} | API: {api_product_name}\n"
                    f"Problem: {problem_statement}\n"
                    f"Root Causes: {json.dumps(root_causes)}\n"
                    f"Missing Evidence: {json.dumps(missing_evidence)}"
                )
            ),
        ]
    )
    return [c.model_dump() for c in res.capa_recommendations]


def run_copilot_chat_refinement(
    user_message: str, current_rca: Dict[str, Any]
) -> Dict[str, Any]:
    """
    Conversational AIVOA Copilot handler: takes the user's chat instruction and current form JSON,
    updates only the relevant form sections via Groq JSON mode, and returns a Copilot reply + updated form.
    """
    llm = get_groq_llm(temperature=0.15).bind(
        response_format={"type": "json_object"}
    )
    system_prompt = (
        "You are AIVOA Copilot, an AI Quality Investigation Assistant for API Pharmaceutical Manufacturing. "
        "The user is viewing an RCA form on the left and chatting with you on the right. "
        "Determine which top-level fields in 'current_rca' need to change based on the user's instruction.\n"
        "STRICT RULES:\n"
        "1. Return ONLY valid JSON with two top-level keys: 'copilot_reply' (string) and 'changed_fields' (object).\n"
        "2. Inside 'changed_fields', include ONLY the top-level keys from 'current_rca' that actually changed "
        "(for list fields like five_whys, root_causes, missing_evidence, or capa_recommendations, return the full updated list for that key).\n"
        "3. Do NOT overwrite any root cause where verification_status is 'QA_CONFIRMED' unless explicitly instructed.\n"
        "4. Any newly added root cause MUST have verification_status set to 'AI_SUGGESTED_UNVERIFIED'."
    )
    response = llm.invoke(
        [
            SystemMessage(content=system_prompt),
            HumanMessage(
                content=(
                    f"User Message: {user_message}\n\n"
                    f"Current RCA Form JSON:\n{json.dumps(current_rca)}"
                )
            ),
        ]
    )

    raw_text = response.content.strip()
    if raw_text.startswith("```"):
        raw_text = raw_text.split("```")[1]
        if raw_text.startswith("json"):
            raw_text = raw_text[4:]
    parsed = json.loads(raw_text.strip())

    changed_fields = parsed.get("changed_fields", {})
    updated_form = {**current_rca, **changed_fields}
    copilot_reply = parsed.get(
        "copilot_reply",
        "I have updated the RCA investigation form based on your instructions.",
    )

    # Append conversation turn to copilot_messages
    messages = list(updated_form.get("copilot_messages", []))
    now_iso = datetime.now(timezone.utc).isoformat()
    messages.append({"role": "user", "content": user_message, "timestamp": now_iso})
    messages.append(
        {"role": "assistant", "content": copilot_reply, "timestamp": now_iso}
    )
    updated_form["copilot_messages"] = messages

    return {
        "copilot_reply": copilot_reply,
        "updated_form": updated_form,
    }