// ─────────────────────────────────────────────
// ArchBattle — Mermaid Diagram Renderer
// ─────────────────────────────────────────────

// ─── Initialize Mermaid ───────────────────────
document.addEventListener('DOMContentLoaded', () => {
    if (typeof mermaid !== 'undefined') {
        mermaid.initialize({
            startOnLoad: false,
            theme:       'dark',
            themeVariables: {
                primaryColor:       '#1a1a2e',
                primaryTextColor:   '#f0f0ff',
                primaryBorderColor: '#2a2a3a',
                lineColor:          '#5a5a7a',
                secondaryColor:     '#16161f',
                tertiaryColor:      '#111118',
                background:         '#0a0a0f',
                nodeBorder:         '#3a3a5a',
                clusterBkg:         '#16161f',
                titleColor:         '#f0f0ff',
                edgeLabelBackground:'#16161f',
                fontFamily:         'JetBrains Mono, monospace'
            },
            flowchart: {
                htmlLabels:  true,
                curve:       'basis',
                rankSpacing: 60,
                nodeSpacing: 40
            }
        });
    }
});

// ─── Render Diagram ───────────────────────────
async function renderDiagram(containerId, mermaidCode) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!mermaidCode || mermaidCode.trim() === '') {
        container.innerHTML = `
            <p style="color:var(--text-muted); font-size:0.85rem;">
                No diagram available
            </p>`;
        return;
    }

    try {
        const cleanCode = cleanMermaidCode(mermaidCode);
        const diagramId = `diagram-${containerId}-${Date.now()}`;

        container.innerHTML = `
            <div class="diagram-loading" style="
                display:flex; align-items:center;
                gap:10px; color:var(--text-muted);
                font-size:0.85rem; padding:20px;">
                <div class="spinner spinner-sm"></div>
                Rendering diagram...
            </div>`;

        const { svg } = await mermaid.render(diagramId, cleanCode);

        container.innerHTML = svg;

        const svgEl = container.querySelector('svg');
        if (svgEl) {
            svgEl.style.maxWidth  = '100%';
            svgEl.style.height    = 'auto';
            svgEl.style.minHeight = '180px';
        }

    } catch (err) {
        console.error('Mermaid render error:', err);
        container.innerHTML = renderFallbackDiagram(mermaidCode);
    }
}

// ─── Clean Mermaid Code ───────────────────────
function cleanMermaidCode(code) {
    let cleaned = code.trim();

    // Remove markdown code fences
    cleaned = cleaned
        .replace(/```mermaid/gi, '')
        .replace(/```/g, '')
        .trim();

    // Remove [DIAGRAM] tags if they leaked through
    cleaned = cleaned
        .replace(/\[DIAGRAM\]/gi, '')
        .replace(/\[\/DIAGRAM\]/gi, '')
        .trim();

    // Fix parentheses inside node labels — Mermaid cannot parse A[Text(SubText)]
    // Replace A[Text(SubText)] with A[Text SubText]
    cleaned = cleaned.replace(/\[([^\]]*)\(([^\)]*)\)([^\]]*)\]/g, '[$1 $2$3]');

    // Fix node IDs that contain special characters — replace with safe versions
    cleaned = cleaned.replace(/\(([^)]+)\)/g, '[$1]');

    // Ensure it starts with graph TD
    if (!cleaned.match(/^(graph|flowchart|sequenceDiagram|classDiagram)/i)) {
        cleaned = 'graph TD\n' + cleaned;
    }

    return cleaned;
}

// ─── Fallback Diagram (if Mermaid fails) ──────
function renderFallbackDiagram(rawCode) {
    return `
        <div style="
            background: var(--bg-primary);
            border-radius: var(--radius-sm);
            padding: 16px;
            overflow: auto;">
            <p style="
                color: var(--text-muted);
                font-size: 0.75rem;
                margin-bottom: 8px;
                text-transform: uppercase;
                letter-spacing: 0.05em;">
                Raw Architecture
            </p>
            <pre style="
                font-family: var(--font-mono);
                font-size:   0.78rem;
                color:       var(--text-secondary);
                white-space: pre-wrap;
                line-height: 1.6;">
${escapeHtml(rawCode)}
            </pre>
        </div>`;
}

// ─── Escape HTML ──────────────────────────────
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}