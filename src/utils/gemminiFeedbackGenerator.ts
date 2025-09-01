import { GoogleGenerativeAI } from '@google/generative-ai';
import { Question, InterviewDetails } from '../context/InterviewContext';

export async function generateFeedbackWithGemini(
  question: Question,
  answer: string,
  details: InterviewDetails | null
) {
  if (!details?.geminiApiKey) {
    throw new Error('Gemini API key not available');
  }

  try {
    const genAI = new GoogleGenerativeAI(details.geminiApiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `You are an expert interview coach providing detailed feedback on a candidate's interview answer.

CONTEXT:
Role: ${details.role}
Company: ${details.company}
Question Category: ${question.category}

QUESTION: ${question.text}

CANDIDATE'S ANSWER: ${answer}

CANDIDATE'S BACKGROUND (for context):
${details.resumeText.substring(0, 1000)}...

Provide detailed, constructive feedback on this answer. Consider:
1. Relevance to the question and role
2. Use of specific examples and details
3. Technical accuracy (if applicable)
4. Communication clarity and structure
5. Demonstration of relevant skills/experience
6. Areas where the answer could be stronger

RESPONSE FORMAT:
Return ONLY a JSON object with this exact structure:
{
  "strengths": ["Specific strength 1", "Specific strength 2", "Specific strength 3"],
  "weaknesses": ["Specific improvement area 1", "Specific improvement area 2"],
  "score": 7.5,
  "detailedFeedback": "A comprehensive paragraph explaining the overall assessment and specific recommendations for improvement."
}

Score should be 1-10 (can include decimals like 7.5).
Be specific and actionable in your feedback.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Extract JSON from the response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Invalid feedback response format');
    }

    const feedbackData = JSON.parse(jsonMatch[0]);
    
    return {
      strengths: feedbackData.strengths || ['Provided a relevant response'],
      weaknesses: feedbackData.weaknesses || ['Consider adding more specific examples'],
      score: Math.round((feedbackData.score || 5) * 2) / 2, // Round to nearest 0.5
      detailedFeedback: feedbackData.detailedFeedback || 'No detailed feedback available'
    };
  } catch (error) {
    console.error('Error generating feedback:', error);
    
    // Fallback to basic feedback if API fails
    return generateBasicFeedback(question, answer);
  }
}

function generateBasicFeedback(question: Question, answer: string) {
  const wordCount = answer.trim().split(/\s+/).filter(word => word.length > 0).length;
  const strengths: string[] = [];
  const weaknesses: string[] = [];
  let score = 5;

  if (wordCount < 20) {
    weaknesses.push('Answer is too brief - consider providing more detail and examples');
    score -= 2;
  } else if (wordCount >= 50 && wordCount <= 150) {
    strengths.push('Good answer length with appropriate detail');
    score += 1;
  }

  const hasExamples = /example|instance|time when|situation|project|experience/i.test(answer);
  if (hasExamples) {
    strengths.push('Provided specific examples to support your points');
    score += 1;
  } else {
    weaknesses.push('Consider using specific examples from your experience');
    score -= 1;
  }

  if (strengths.length === 0) {
    strengths.push('Provided a relevant response to the question');
  }
  
  if (weaknesses.length === 0) {
    weaknesses.push('Consider adding more specific details');
  }

  return {
    strengths,
    weaknesses,
    score: Math.max(1, Math.min(10, score)),
    detailedFeedback: 'Basic feedback generated due to API limitations.'
  };
}