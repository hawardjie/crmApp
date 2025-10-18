export interface ContactInsight {
  engagement: 'high' | 'medium' | 'low'
  nextAction: string
  priority: number
  riskFactors: string[]
  opportunities: string[]
}

export interface DealScore {
  score: number
  confidence: 'high' | 'medium' | 'low'
  factors: {
    positive: string[]
    negative: string[]
  }
  recommendation: string
}

export async function generateContactInsights(contact: any): Promise<ContactInsight> {
  const insights: ContactInsight = {
    engagement: 'medium',
    nextAction: 'Follow up with email',
    priority: 5,
    riskFactors: [],
    opportunities: []
  }

  if (contact.activities?.length > 5) {
    insights.engagement = 'high'
    insights.priority = 8
    insights.opportunities.push('High engagement rate - good for upselling')
  } else if (contact.activities?.length < 2) {
    insights.engagement = 'low'
    insights.priority = 3
    insights.riskFactors.push('Low engagement - at risk of churning')
    insights.nextAction = 'Schedule a check-in call'
  }

  if (contact.deals?.some((deal: any) => deal.stage === 'negotiation')) {
    insights.priority = Math.max(insights.priority, 9)
    insights.nextAction = 'Focus on closing deal in negotiation'
  }

  if (contact.email?.includes('gmail.com') || contact.email?.includes('hotmail.com')) {
    insights.riskFactors.push('Personal email address - may not be decision maker')
  }

  if (contact.jobTitle?.toLowerCase().includes('ceo') || 
      contact.jobTitle?.toLowerCase().includes('founder') ||
      contact.jobTitle?.toLowerCase().includes('director')) {
    insights.opportunities.push('Senior role - potential for larger deals')
    insights.priority = Math.max(insights.priority, 7)
  }

  const daysSinceCreated = Math.floor((Date.now() - new Date(contact.createdAt).getTime()) / (1000 * 60 * 60 * 24))
  if (daysSinceCreated > 30 && !contact.activities?.length) {
    insights.riskFactors.push('No activity in over 30 days')
    insights.nextAction = 'Re-engagement campaign needed'
  }

  return insights
}

export async function scoreDeal(deal: any): Promise<DealScore> {
  let score = 50
  const factors = {
    positive: [] as string[],
    negative: [] as string[]
  }

  if (deal.value > 50000) {
    score += 20
    factors.positive.push('High value deal ($50k+)')
  } else if (deal.value < 5000) {
    score -= 10
    factors.negative.push('Low value deal (<$5k)')
  }

  if (deal.contact?.jobTitle?.toLowerCase().includes('ceo') || 
      deal.contact?.jobTitle?.toLowerCase().includes('founder')) {
    score += 15
    factors.positive.push('Decision maker involved')
  }

  if (deal.company?.size === '1000+') {
    score += 10
    factors.positive.push('Large enterprise client')
  } else if (deal.company?.size === '1-10') {
    score -= 5
    factors.negative.push('Very small company')
  }

  const daysSinceCreated = Math.floor((Date.now() - new Date(deal.createdAt).getTime()) / (1000 * 60 * 60 * 24))
  if (daysSinceCreated > 90) {
    score -= 15
    factors.negative.push('Deal has been open for over 90 days')
  }

  if (deal.activities?.length > 10) {
    score += 10
    factors.positive.push('High activity level')
  } else if (deal.activities?.length < 3) {
    score -= 10
    factors.negative.push('Low engagement')
  }

  if (deal.stage === 'negotiation') {
    score += 15
    factors.positive.push('In negotiation stage')
  } else if (deal.stage === 'prospect') {
    score -= 5
    factors.negative.push('Still in early prospect stage')
  }

  score = Math.max(0, Math.min(100, score))

  let confidence: 'high' | 'medium' | 'low' = 'medium'
  if (deal.activities?.length > 8 && deal.value > 10000) {
    confidence = 'high'
  } else if (deal.activities?.length < 3 || !deal.value) {
    confidence = 'low'
  }

  let recommendation = 'Continue nurturing'
  if (score >= 80) {
    recommendation = 'High priority - focus resources here'
  } else if (score >= 60) {
    recommendation = 'Good potential - maintain regular contact'
  } else if (score <= 30) {
    recommendation = 'Consider qualifying out or reducing effort'
  }

  return {
    score,
    confidence,
    factors,
    recommendation
  }
}