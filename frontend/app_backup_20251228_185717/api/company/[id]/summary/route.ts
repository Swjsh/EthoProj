import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs/promises';
import { existsSync } from 'fs';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: rawId } = await params;
    const id = rawId.toLowerCase(); // Normalize to lowercase
    const logsDir = path.join(process.cwd(), '..', 'logs');
    const assessmentPath = path.join(logsDir, `${id}_assessment.json`);
    
    // Also check for capitalized version (Starbucks vs starbucks)
    const capitalizedId = rawId.charAt(0).toUpperCase() + rawId.slice(1).toLowerCase();
    const assessmentPathCap = path.join(logsDir, `${capitalizedId}_assessment.json`);
    
    const verificationPath = path.join(logsDir, `${id}_verification.json`);
    const reportPath = path.join(logsDir, `${id}_report.md`);

    // Find the assessment file (try both cases)
    let actualPath = assessmentPath;
    if (!existsSync(assessmentPath) && existsSync(assessmentPathCap)) {
      actualPath = assessmentPathCap;
    }
    
    console.log('DEBUG: Looking for assessment at:', actualPath);
    console.log('DEBUG: File exists:', existsSync(actualPath));

    try {
      // Load assessment (main data)
      const assessmentData = await fs.readFile(actualPath, 'utf-8');
      console.log('DEBUG: Read assessment data, length:', assessmentData.length);
      let assessment;
      try {
        assessment = JSON.parse(assessmentData);
        console.log('DEBUG: Parsed assessment for:', assessment.company_name);
      } catch (parseError) {
        console.error('DEBUG: JSON parse error:', parseError);
        throw parseError;
      }
      
      // Check if this is a template or full analysis
      const isTemplate = assessment.is_template === true;
      const analysisType = isTemplate ? 'template' : 'full';

      // Try to load verification data for additional context
      let verification = null;
      try {
        const verificationData = await fs.readFile(verificationPath, 'utf-8');
        verification = JSON.parse(verificationData);
      } catch {
        // Verification file not found, continue without it
      }

      // Try to load report for summary extraction
      let reportSummary = null;
      try {
        const reportData = await fs.readFile(reportPath, 'utf-8');
        // Extract first paragraph after "## Bottom Line" as summary
        const bottomLineMatch = reportData.match(/## Bottom Line\n([\s\S]*?)(?=\n##|$)/);
        if (bottomLineMatch) {
          reportSummary = bottomLineMatch[1].trim().slice(0, 500);
        }
      } catch {
        // Report file not found, continue without it
      }

      // Build sources from verification data
      const sources: string[] = [];
      if (verification?.official_sources) {
        verification.official_sources.forEach((s: { url: string; source_name: string }) => {
          sources.push(`${s.source_name}: ${s.url}`);
        });
      }

      // Calculate ethics score from breakdown ratings (NOT verification_score which measures data quality)
      let overallScore = assessment.overall_score;
      if (!overallScore && assessment.ethics_breakdown) {
        const ratingToScore: Record<string, number> = {
          'Positive': 85, 'Mostly Positive': 70, 'Good': 75,
          'Mixed': 50, 'Moderate': 45,
          'Mostly Negative': 30, 'Concerning': 25,
          'Negative': 15, 'Poor': 10,
          'Unknown': 50
        };
        const scores = Object.values(assessment.ethics_breakdown).map((v: unknown) => {
          const breakdown = v as { rating?: string };
          return ratingToScore[breakdown?.rating || 'Unknown'] || 50;
        });
        overallScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
      }
      // Fallback based on overall_ethics_rating string
      if (!overallScore && assessment.overall_ethics_rating) {
        const ratingMap: Record<string, number> = {
          'Positive': 85, 'Mostly Positive': 70, 'Good': 75,
          'Mixed': 45, 'Moderate': 45,
          'Mostly Negative': 30, 'Concerning': 25,
          'Negative': 15, 'Poor': 10
        };
        overallScore = ratingMap[assessment.overall_ethics_rating] || 50;
      }

      // Build response with fallbacks for missing data
      return NextResponse.json({
        // Company identifier
        company: assessment.company_name || id,
        company_name: assessment.company_name || id,
        
        // Core score - use what we have
        overall_score: overallScore || 50,
        overall_ethics_rating: assessment.overall_ethics_rating || 'Under Investigation',
        ethics_confidence: assessment.ethics_confidence || 'Low',
        
        // Summary/verdict
        headline_verdict: assessment.headline_verdict || reportSummary || 'Analysis in progress...',
        human_cost_summary: assessment.human_cost_summary || reportSummary,
        short_summary: assessment.short_summary || reportSummary,
        
        // Category scores (if available)
        category_scores: assessment.category_scores || assessment.ethics_breakdown ? 
          Object.fromEntries(
            Object.entries(assessment.ethics_breakdown || {}).map(([k, v]: [string, unknown]) => {
              const breakdown = v as { rating?: string };
              const rating = breakdown?.rating || 'Unknown';
              // Convert rating string to score
              const ratingToScore: Record<string, number> = {
                'Positive': 85,
                'Mostly Positive': 70,
                'Mixed': 50,
                'Mostly Negative': 35,
                'Negative': 20,
                'Unknown': 50
              };
              return [k, ratingToScore[rating] || 50];
            })
          ) : null,
        
        // Ethics breakdown (detailed)
        ethics_breakdown: assessment.ethics_breakdown,
        
        // Findings
        verified_findings: assessment.verified_findings,
        key_evidence: assessment.key_evidence,
        key_findings: assessment.key_evidence_bullets || assessment.controversies,
        unverified_leads: assessment.unverified_leads,
        
        // Tags/labels
        ethics_tags: assessment.ethics_tags,
        controversies: assessment.controversies,
        reddit_concerns: assessment.reddit_concerns,
        
        // Sources
        sources: sources.length > 0 ? sources : null,
        sources_used: assessment.sources_used || (verification ? {
          government: verification.regulatory_sources || 0,
          court: verification.legal_sources || 0,
          journalism: verification.news_sources || 0,
          reddit_leads: verification.reddit_sources_count || 0
        } : null),
        
        // Verification metadata
        verification_score: verification?.verification_score || assessment.verification_score,
        official_sources_count: verification?.official_sources?.length || assessment.official_sources_count || 0,
        verified_claims: assessment.verified_claims || verification?.verified_claims || [],
        
        // Analysis type (template vs full)
        is_template: isTemplate,
        analysis_type: analysisType,
        template_note: isTemplate ? assessment.template_note : null,
        
        // Card copy for homepage
        card_label: assessment.card_label || assessment.overall_ethics_rating || 'Analysis Pending',
        card_body: assessment.card_body || assessment.short_summary || reportSummary || 'Click to view detailed analysis'
      });
    } catch {
      return NextResponse.json(
        { error: 'Company not found or not yet analyzed' },
        { status: 404 }
      );
    }
  } catch (error) {
    console.error('Summary error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
