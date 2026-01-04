export type Rating = "Positive" | "Mostly Positive" | "Good" | "Mixed" | "Moderate" | "Unknown" | "Mostly Negative" | "Concerning" | "Negative" | "Poor";

export function ratingToScore(rating: string): number {
    const map: Record<string, number> = {
        Positive: 90,
        'Mostly Positive': 75,
        Good: 80,
        Mixed: 50,
        Moderate: 45,
        Unknown: 40,
        'Mostly Negative': 30,
        Concerning: 25,
        Negative: 15,
        Poor: 10
    }
    return map[rating] || 50
}

export function getScoreStyle(score: number) {
    if (score >= 80) return {
        color: 'emerald',
        label: 'Elite',
        text: 'text-emerald-500',
        bg: 'bg-emerald-500/10',
        border: 'border-emerald-500/20',
        hex: '#10b981'
    }
    if (score >= 60) return {
        color: 'emerald',
        label: 'Ethical',
        text: 'text-emerald-400',
        bg: 'bg-emerald-400/10',
        border: 'border-emerald-400/20',
        hex: '#34d399'
    }
    if (score >= 40) return {
        color: 'amber',
        label: 'Moderate',
        text: 'text-amber-500',
        bg: 'bg-amber-500/10',
        border: 'border-amber-500/20',
        hex: '#f59e0b'
    }
    if (score >= 20) return {
        color: 'orange',
        label: 'Concerning',
        text: 'text-orange-500',
        bg: 'bg-orange-500/10',
        border: 'border-orange-500/20',
        hex: '#f97316'
    }
    return {
        color: 'rose',
        label: 'Critical',
        text: 'text-rose-500',
        bg: 'bg-rose-500/10',
        border: 'border-rose-500/20',
        hex: '#f43f5e'
    }
}

export function getExternalScoreColor(val: string | number): string {
    const s = String(val).toUpperCase();
    if (['A', 'A-', 'TARGETS VALIDATED', 'CERTIFIED'].includes(s)) return 'text-emerald-500';
    if (['B', 'B-', 'COMMITTED'].includes(s)) return 'text-emerald-400';
    if (['C', 'C-'].includes(s)) return 'text-amber-500';
    if (['D', 'D-'].includes(s)) return 'text-orange-500';
    if (['F'].includes(s)) return 'text-rose-500';

    const num = parseFloat(s);
    if (!isNaN(num)) {
        if (num >= 80) return 'text-emerald-500';
        if (num >= 60) return 'text-emerald-400';
        if (num >= 40) return 'text-amber-500';
        if (num >= 20) return 'text-orange-500';
        return 'text-rose-500';
    }

    return 'text-white';
}

export const categoryConfig: Record<string, { label: string; emoji: string; color: string; bg: string; description: string }> = {
    labor_ethics: { label: 'Labor Ethics', emoji: '👷', color: '#10b981', bg: 'bg-emerald-500/10', description: 'Worker treatment & rights' },
    consumer_protection: { label: 'Consumer Protection', emoji: '🛒', color: '#f97316', bg: 'bg-orange-500/10', description: 'Product safety & marketing' },
    communities: { label: 'Communities', emoji: '🌍', color: '#f59e0b', bg: 'bg-amber-500/10', description: 'Community & cultural impact' },
    environment: { label: 'Environment', emoji: '🌱', color: '#059669', bg: 'bg-emerald-600/10', description: 'Environmental footprint' },
    lobbying_influence: { label: 'Lobbying & Influence', emoji: '🏛️', color: '#6366f1', bg: 'bg-indigo-500/10', description: 'Political spend & leadership' },
    security_privacy: { label: 'Security & Privacy', emoji: '🛡️', color: '#3b82f6', bg: 'bg-blue-500/10', description: 'Cybersecurity & data privacy' },
    supply_chain: { label: 'Supply Chain', emoji: '📦', color: '#f59e0b', bg: 'bg-amber-600/10', description: 'Global sourcing & labor rights' }
}

export const categoryMapping: Record<string, string> = {
    workers: 'labor_ethics', labor: 'labor_ethics', employee_treatment: 'labor_ethics', labor_practices: 'labor_ethics',
    consumers: 'consumer_protection', consumer_safety: 'consumer_protection',
    communities_culture: 'communities', cultural_impact: 'communities',
    environment: 'environment', sustainability: 'environment',
    governance_lobbying: 'lobbying_influence', lobbying: 'lobbying_influence', political_spend: 'lobbying_influence',
    cybersecurity: 'security_privacy', privacy: 'security_privacy', data_security: 'security_privacy', cyber_security: 'security_privacy',
    supply_chain: 'supply_chain', sourcing: 'supply_chain', modern_slavery: 'supply_chain'
}

export type EthicalFramework = 'balanced' | 'labor' | 'environment' | 'governance';

export const ETHICAL_FRAMEWORKS: Record<EthicalFramework, { label: string; description: string; weights: Record<string, number> }> = {
    balanced: {
        label: "Balanced Standard",
        description: "Equal weighting across all ethical pillars.",
        weights: { labor_ethics: 1, consumer_protection: 1, communities: 1, environment: 1, lobbying_influence: 1, security_privacy: 1, supply_chain: 1 }
    },
    labor: {
        label: "Worker Advocacy",
        description: "Heavy focus on labor rights, strikes, and fair pay.",
        weights: { labor_ethics: 2, consumer_protection: 0.5, communities: 1, environment: 0.5, lobbying_influence: 0.5, security_privacy: 0.5, supply_chain: 1.5 }
    },
    environment: {
        label: "Eco-Centric",
        description: "Prioritizes carbon footprint, pollution, and sustainability.",
        weights: { labor_ethics: 0.5, consumer_protection: 0.5, communities: 0.5, environment: 2.5, lobbying_influence: 0.5, security_privacy: 0.5, supply_chain: 1 }
    },
    governance: {
        label: "Governance Watch",
        description: "Focus on political lobbying, corruption, and leadership.",
        weights: { labor_ethics: 0.5, consumer_protection: 0.5, communities: 1, environment: 0.5, lobbying_influence: 2.5, security_privacy: 0.5, supply_chain: 0.5 }
    }
}
