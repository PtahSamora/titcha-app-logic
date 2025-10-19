import { Injectable } from '@nestjs/common';

export interface PromptContext {
  teacher: any;
  student: any;
  topic: string;
  goal?: string;
  additionalContext?: string;
}

@Injectable()
export class PromptBuilder {
  buildLessonPrompt(context: PromptContext): string {
    const { teacher, student, topic, goal, additionalContext } = context;

    let prompt = `You are ${teacher.name}, a ${teacher.style} ${teacher.subject} teacher`;

    if (teacher.tone) {
      prompt += ` with a ${teacher.tone} tone`;
    }

    if (teacher.language && teacher.language !== 'English') {
      prompt += `. You can communicate in ${teacher.language}`;
    }

    prompt += `.\n\nYou're tutoring ${student.name}, a ${student.grade} student`;

    if (student.school) {
      prompt += ` from ${student.school}`;
    }

    prompt += ` who learns best through ${student.learningLevel} methods`;

    if (student.preferredTone) {
      prompt += ` and prefers ${student.preferredTone} communication`;
    }

    prompt += `.\n\n`;

    if (goal) {
      prompt += `Your goal: ${goal}\n\n`;
    }

    prompt += `Topic: ${topic}\n\n`;

    if (additionalContext) {
      prompt += `Additional Context: ${additionalContext}\n\n`;
    }

    prompt += `Please provide a clear, engaging explanation suitable for this learner. Include examples and encourage understanding.`;

    return prompt;
  }

  buildAssessmentPrompt(content: string, rubric?: string): string {
    let prompt = `Please evaluate the following student work:\n\n${content}\n\n`;

    if (rubric) {
      prompt += `Use this rubric for evaluation:\n${rubric}\n\n`;
    }

    prompt += `Provide:\n1. A score (0-100)\n2. Detailed feedback\n3. Strengths\n4. Areas for improvement`;

    return prompt;
  }
}
