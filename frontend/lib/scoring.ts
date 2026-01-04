import { ETHICAL_FRAMEWORKS, EthicalFramework } from './ethics'

/**
 * Frontend Weighted Scoring Utility
 * 
 * Applies framework-specific weights to assessment scores for display purposes.
 * This mirrors the backend scoring.py logic to ensure consistency.
 */

export interface WeightedScores {
    framework: EthicalFramework
    category_scores: Record<string, number>
    overall_score: number
    raw_overall_score: number
    weights_applied: Record<string, number>
}

export interface Assessment {
    overall_score: number
    ethics_breakdown?: Record<string, {
        score: number
        rating?: string
        one_liner?: string
        [key: string]: unknown
    }>
    weighted_scores?: WeightedScores
    applied_framework?: string
    [key: string]: unknown
}

/**
 * Get framework weights for a specific framework.
 */
export function getFrameworkWeights(framework: EthicalFramework): Record<string, number> {
    return ETHICAL_FRAMEWORKS[framework]?.weights || ETHICAL_FRAMEWORKS.balanced.weights
}

/**
 * Apply framework-specific weights to category scores and recalculate overall score.
 * 
 * This function:
 * 1. Extracts category scores from ethics_breakdown
 * 2. Applies framework weight multipliers
 * 3. Normalizes weighted scores to 0-100 range
 * 4. Recalculates overall score as weighted average
 * 5. Returns updated assessment with weighted scores
 */
export function applyFrameworkWeights(
    assessment: Assessment,
    framework: EthicalFramework = 'balanced'
): Assessment {
    if (!assessment || !assessment.ethics_breakdown) {
        console.warn('Invalid assessment structure - missing ethics_breakdown')
        return assessment
    }

    const weights = getFrameworkWeights(framework)
    const ethicsBreakdown = assessment.ethics_breakdown

    // Extract raw scores
    const rawScores: Record<string, number> = {}
    for (const [category, data] of Object.entries(ethicsBreakdown)) {
        if (data && typeof data === 'object' && 'score' in data) {
            rawScores[category] = data.score
        }
    }

    if (Object.keys(rawScores).length === 0) {
        console.warn('No category scores found in ethics_breakdown')
        return assessment
    }

    // Apply weights
    const weightedScores: Record<string, number> = {}
    let totalWeightedScore = 0
    let totalWeight = 0

    for (const [category, rawScore] of Object.entries(rawScores)) {
        const weight = weights[category] || 1.0

        // Weighted score calculation
        const weightedScore = rawScore * weight
        weightedScores[category] = weightedScore

        // For overall calculation
        totalWeightedScore += weightedScore
        totalWeight += weight
    }

    // Calculate weighted overall score (normalized)
    const weightedOverall = totalWeight > 0
        ? totalWeightedScore / totalWeight
        : assessment.overall_score || 50

    // Create updated assessment
    const updatedAssessment: Assessment = {
        ...assessment,
        overall_score: Math.round(weightedOverall * 10) / 10, // Round to 1 decimal
        weighted_scores: {
            framework,
            category_scores: weightedScores,
            overall_score: Math.round(weightedOverall * 10) / 10,
            raw_overall_score: assessment.overall_score || 50,
            weights_applied: weights
        },
        applied_framework: framework
    }

    return updatedAssessment
}

/**
 * Calculate weighted overall score from category scores.
 */
export function calculateWeightedOverallScore(
    categoryScores: Record<string, number>,
    framework: EthicalFramework = 'balanced'
): number {
    const weights = getFrameworkWeights(framework)

    let totalWeightedScore = 0
    let totalWeight = 0

    for (const [category, score] of Object.entries(categoryScores)) {
        const weight = weights[category] || 1.0
        totalWeightedScore += score * weight
        totalWeight += weight
    }

    return totalWeight > 0 ? totalWeightedScore / totalWeight : 50
}

/**
 * Check if an assessment has weighted scores already applied.
 */
export function hasWeightedScores(assessment: Assessment): boolean {
    return !!(assessment.weighted_scores && assessment.applied_framework)
}

/**
 * Get the current framework from an assessment, or default to balanced.
 */
export function getAssessmentFramework(assessment: Assessment): EthicalFramework {
    return (assessment.applied_framework as EthicalFramework) || 'balanced'
}

/**
 * Compare scores across different frameworks.
 * Useful for showing how framework selection affects the overall score.
 */
export function compareFrameworks(assessment: Assessment): Record<EthicalFramework, number> {
    const results: Record<string, number> = {}

    const frameworks: EthicalFramework[] = ['balanced', 'labor', 'environment', 'governance']

    for (const framework of frameworks) {
        const weighted = applyFrameworkWeights(assessment, framework)
        results[framework] = weighted.overall_score
    }

    return results as Record<EthicalFramework, number>
}
