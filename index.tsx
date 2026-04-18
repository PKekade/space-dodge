
/**
 * TalentLens AI - Vanilla JS Orchestration
 * Handles API calls to FastAPI backend and DOM manipulation.
 */

// --- Global State ---
let evaluationsCount = 0;

// --- DOM Elements ---
const jdTitleInput = document.getElementById('jd-title') as HTMLInputElement;
const jdContentInput = document.getElementById('jd-content') as HTMLTextAreaElement;
const resumeUpload = document.getElementById('resume-upload') as HTMLInputElement;
const resultsContainer = document.getElementById('results-container') as HTMLDivElement;
const emptyState = document.getElementById('empty-state') as HTMLDivElement;
const loadingState = document.getElementById('loading-state') as HTMLDivElement;
const resultsCountBadge = document.getElementById('results-count') as HTMLSpanElement;
const errorMessage = document.getElementById('error-message') as HTMLDivElement;

// --- Helper: Render Score Color ---
function getScoreColorClass(score: number): string {
    if (score >= 80) return 'bg-green-100 text-green-700 border-green-200';
    if (score >= 60) return 'bg-amber-100 text-amber-700 border-amber-200';
    return 'bg-red-100 text-red-700 border-red-200';
}

// --- API Service ---
async function evaluateCandidate(title: string, content: string, file: File) {
    const formData = new FormData();
    formData.append("jd_title", title);
    formData.append("jd_content", content);
    formData.append("resume", file);

    const response = await fetch("http://localhost:8000/evaluate", {
        method: "POST",
        body: formData,
    });

    if (!response.ok) {
        const err = await response.json();
        throw new Error(err.detail || "Evaluation failed");
    }

    return await response.json();
}

// --- UI Logic: Create Result Card ---
function createResultCard(evalData: any) {
    const card = document.createElement('div');
    card.className = "bg-white rounded-xl border border-slate-200 shadow-md overflow-hidden animate-fadeIn mb-8";
    
    const cardId = `card-${Math.random().toString(36).substr(2, 9)}`;
    
    card.innerHTML = `
        <div class="p-6 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
            <div>
                <h3 class="text-xl font-bold text-slate-900">${evalData.candidateName}</h3>
                <p class="text-sm text-slate-500 italic mt-1">${evalData.alignmentReasoning}</p>
            </div>
            <div class="px-4 py-2 rounded-full border font-bold text-lg ${getScoreColorClass(evalData.overallScore)}">
                ${evalData.overallScore}%
            </div>
        </div>

        <div class="p-6 space-y-8">
            <!-- Agent Orchestration Log -->
            <section class="bg-slate-50 rounded-lg border border-slate-200 p-4">
                <button id="toggle-${cardId}" class="flex items-center justify-between w-full text-xs font-bold text-slate-500 uppercase tracking-widest hover:text-indigo-600 transition-colors">
                    <span>Agent Orchestration Log (Transparency)</span>
                    <span id="toggle-label-${cardId}">+ View Reasoning</span>
                </button>
                <div id="log-${cardId}" class="hidden mt-4 space-y-3">
                    <div class="text-[11px] leading-relaxed">
                        <p class="text-indigo-600 font-bold mb-1">[AGENT: SCRUTINIZER]</p>
                        <p class="text-slate-600 pl-3 border-l-2 border-indigo-200">${evalData.agentReasoningLog.scrutinizerNotes}</p>
                    </div>
                    <div class="text-[11px] leading-relaxed">
                        <p class="text-red-600 font-bold mb-1">[AGENT: CRITIC]</p>
                        <p class="text-slate-600 pl-3 border-l-2 border-red-200">${evalData.agentReasoningLog.criticNotes}</p>
                    </div>
                    <div class="text-[11px] leading-relaxed">
                        <p class="text-emerald-600 font-bold mb-1">[AGENT: STRATEGIST]</p>
                        <p class="text-slate-600 pl-3 border-l-2 border-emerald-200">${evalData.agentReasoningLog.strategistNotes}</p>
                    </div>
                </div>
            </section>

            <!-- Breakdown -->
            <section>
                <h4 class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Scoring Breakdown</h4>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    ${['Technical', 'Experience', 'Culture Fit'].map((label, idx) => {
                        const scores = [evalData.scoringBreakdown.technicalSkills, evalData.scoringBreakdown.experienceDepth, evalData.scoringBreakdown.culturalFitPotential];
                        const colors = ['bg-indigo-600', 'bg-emerald-500', 'bg-amber-500'];
                        return `
                            <div class="space-y-1">
                                <div class="flex justify-between text-xs font-semibold mb-1">
                                    <span>${label}</span>
                                    <span>${scores[idx]}%</span>
                                </div>
                                <div class="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                    <div class="${colors[idx]} h-full" style="width: ${scores[idx]}%"></div>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </section>

            ${evalData.keywordAnalysis.stuffingDetected ? `
                <div class="p-4 bg-red-50 border border-red-100 rounded-lg">
                    <div class="flex items-center space-x-2 text-red-700 mb-2">
                        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                        <span class="font-bold text-sm uppercase tracking-tight">Agent Alert: Trickery Detected</span>
                    </div>
                    <p class="text-xs text-red-800 font-medium mb-2">${evalData.keywordAnalysis.justification}</p>
                    <div class="flex flex-wrap gap-1">
                        ${evalData.keywordAnalysis.suspiciousKeywords.map((k: string) => `<span class="px-2 py-0.5 bg-red-100 text-red-700 text-[10px] font-bold rounded uppercase">${k}</span>`).join('')}
                    </div>
                </div>
            ` : ''}

            <!-- Strengths -->
            <section>
                <h4 class="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">Verified Strengths</h4>
                <div class="flex flex-wrap gap-2">
                    ${evalData.keyStrengths.map((s: string) => `<span class="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-md text-sm border border-indigo-100">${s}</span>`).join('')}
                </div>
            </section>

            <!-- Gaps -->
            <section>
                <h4 class="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">Critical Gaps</h4>
                <div class="grid gap-3">
                    ${evalData.gapsAndInconsistencies.map((gap: any) => `
                        <div class="p-4 bg-amber-50 rounded-lg border border-amber-100 flex items-start">
                            <div class="flex-1">
                                <p class="text-sm font-bold text-amber-900">${gap.point}</p>
                                <p class="text-xs text-amber-700 mt-1"><span class="font-semibold">Impact:</span> ${gap.impact}</p>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </section>

            <!-- Questions -->
            <section>
                <h4 class="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">Strategic Questions</h4>
                <div class="space-y-4">
                    ${evalData.interviewQuestions.map((q: any) => `
                        <div class="p-4 border border-slate-100 rounded-lg hover:border-indigo-200 transition-colors bg-white group">
                            <span class="text-[10px] font-bold bg-indigo-100 px-2 py-0.5 rounded text-indigo-700 uppercase tracking-tighter">TARGET: ${q.targetSkill}</span>
                            <p class="text-slate-800 font-medium mt-2">"${q.question}"</p>
                            <p class="text-xs text-slate-500 italic mt-1">${q.probeReason}</p>
                        </div>
                    `).join('')}
                </div>
            </section>
        </div>
    `;

    // Toggle reasoning logic
    const toggleBtn = card.querySelector(`#toggle-${cardId}`);
    const logSection = card.querySelector(`#log-${cardId}`);
    const toggleLabel = card.querySelector(`#toggle-label-${cardId}`);
    
    toggleBtn?.addEventListener('click', () => {
        const isHidden = logSection?.classList.contains('hidden');
        if (isHidden) {
            logSection?.classList.remove('hidden');
            toggleLabel!.textContent = '− Hide';
        } else {
            logSection?.classList.add('hidden');
            toggleLabel!.textContent = '+ View Reasoning';
        }
    });

    return card;
}

// --- Event Handlers ---
resumeUpload?.addEventListener('change', async (e: Event) => {
    const files = (e.target as HTMLInputElement).files;
    if (!files || files.length === 0) return;

    const title = jdTitleInput.value.trim();
    const content = jdContentInput.value.trim();

    if (!title || !content) {
        alert("Please enter a Job Title and Requirements first!");
        (e.target as HTMLInputElement).value = '';
        return;
    }

    // Prepare UI
    emptyState.classList.add('hidden');
    loadingState.classList.remove('hidden');
    errorMessage.classList.add('hidden');

    try {
        for (const file of Array.from(files)) {
            const data = await evaluateCandidate(title, content, file);
            
            // Append result to top
            const card = createResultCard(data);
            resultsContainer.insertBefore(card, loadingState.nextSibling);
            
            evaluationsCount++;
            resultsCountBadge.textContent = `${evaluationsCount} Results`;
        }
    } catch (err: any) {
        errorMessage.textContent = `Error: ${err.message || "Failed to process resumes. Make sure main.py is running."}`;
        errorMessage.classList.remove('hidden');
        if (evaluationsCount === 0) emptyState.classList.remove('hidden');
    } finally {
        loadingState.classList.add('hidden');
        (e.target as HTMLInputElement).value = '';
    }
});
