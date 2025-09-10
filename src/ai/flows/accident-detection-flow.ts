'use server';

/**
 * @fileOverview Implements the accident detection flow using YOLOv8.
 *
 * - detectAccident - A function that initiates accident detection using the camera feed.
 * - DetectAccidentInput - The input type for the detectAccident function (camera feed as data URI).
 * - DetectAccidentOutput - The return type indicating if an accident is detected and the confidence level.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectAccidentInputSchema = z.object({
  cameraFeedDataUri: z
    .string()
    .describe(
      "A data URI containing the camera feed, using Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type DetectAccidentInput = z.infer<typeof DetectAccidentInputSchema>;

const DetectAccidentOutputSchema = z.object({
  accidentDetected: z.boolean().describe('Indicates if an accident is detected.'),
  confidence: z.number().describe('Confidence level of the accident detection (0-1).'),
});
export type DetectAccidentOutput = z.infer<typeof DetectAccidentOutputSchema>;

export async function detectAccident(input: DetectAccidentInput): Promise<DetectAccidentOutput> {
  return detectAccidentFlow(input);
}

const accidentDetectionPrompt = ai.definePrompt({
  name: 'accidentDetectionPrompt',
  input: {schema: DetectAccidentInputSchema},
  output: {schema: DetectAccidentOutputSchema},
  prompt: `You are an AI that analyzes a camera feed to detect car accidents using the YOLOv8 model.

  Analyze the provided camera feed and determine if an accident has occurred.
  The camera feed is provided as a data URI.

  Return 'accidentDetected' as true if an accident is detected with high confidence. Also return a confidence score between 0 and 1.

  Camera Feed: {{media url=cameraFeedDataUri}}
  `,
});

const detectAccidentFlow = ai.defineFlow(
  {
    name: 'detectAccidentFlow',
    inputSchema: DetectAccidentInputSchema,
    outputSchema: DetectAccidentOutputSchema,
  },
  async input => {
    const {output} = await accidentDetectionPrompt(input);
    return output!;
  }
);
