import { GoogleGenerativeAI } from '@google/generative-ai';
import { InterviewDetails, Question } from '../context/InterviewContext';

export async function generateQuestionsWithGemini(details: InterviewDetails): Promise<Question[]> {
  try {
    const genAI = new GoogleGenerativeAI(details.geminiApiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `You are an expert interview coach and hiring manager. Generate 10-12 highly specific and personalized interview questions for the following candidate:

ROLE: ${details.role}
COMPANY: ${details.company}
RESUME CONTENT:
${details.resumeText}

REQUIREMENTS:
1. Questions must be SPECIFIC to this exact role and the candidate's background
2. Reference specific projects, technologies, or experiences mentioned in their resume
3. Include a mix of:
   - Technical questions relevant to their specific skills
   - Behavioral questions based on their actual experience
   - Role-specific scenario questions
   - Company/industry-specific questions
4. Questions should be challenging but fair for someone with their background
5. Avoid generic questions like "tell me about yourself"

RESPONSE FORMAT:
Return ONLY a JSON array of objects with this exact structure:
[
  {
    "text": "Based on your experience with [specific technology/project from resume], how would you approach...",
    "category": "Technical"
  },
  {
    "text": "I see you worked on [specific project]. Can you walk me through the biggest technical challenge you faced and how you solved it?",
    "category": "Project Experience"
  }
]

Categories should be one of: Technical, Behavioral, Project Experience, Problem Solving, Leadership, Company Specific, Industry Knowledge, Architecture/Design

Generate questions that demonstrate you've actually read and understood their resume.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Extract JSON from the response
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error('Invalid response format from AI');
    }

    const questionsData = JSON.parse(jsonMatch[0]);
    
    // Add IDs to questions
    const questions: Question[] = questionsData.map((q: any, index: number) => ({
      id: `gemini-q-${index + 1}`,
      text: q.text,
      category: q.category
    }));

    if (questions.length === 0) {
      throw new Error('No questions were generated');
    }

    return questions;
  } catch (error) {
    console.error('Error generating questions:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('API_KEY_INVALID') || error.message.includes('API key')) {
        throw new Error('Invalid Gemini API key. Please check your API key and try again.');
      } else if (error.message.includes('QUOTA_EXCEEDED')) {
        throw new Error('API quota exceeded. Please check your Gemini API usage limits.');
      } else if (error.message.includes('Invalid response format')) {
        throw new Error('AI generated an invalid response. Please try again.');
      }
    }
    
    throw new Error('Failed to generate personalized questions. Please check your API key and try again.');
  }
}