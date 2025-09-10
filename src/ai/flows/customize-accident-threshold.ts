'use server';

/**
 * @fileOverview Flow for customizing the accident detection threshold.
 *
 * - customizeAccidentThreshold - A function that updates the accident detection threshold.
 * - CustomizeAccidentThresholdInput - The input type for the customizeAccidentThreshold function.
 * - CustomizeAccidentThresholdOutput - The return type for the customizeAccidentThreshold function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CustomizeAccidentThresholdInputSchema = z.object({
  threshold: z
    .number()
    .min(0)
    .max(1)
    .describe("The new accident detection threshold.  Value should be between 0 and 1, where 1 means only the most certain accidents will trigger the SOS, and 0 means that even low confidence detections will trigger the SOS."),
});
export type CustomizeAccidentThresholdInput = z.infer<
  typeof CustomizeAccidentThresholdInputSchema
>;

const CustomizeAccidentThresholdOutputSchema = z.object({
  success: z.boolean().describe('Indicates whether the threshold was successfully updated.'),
});
export type CustomizeAccidentThresholdOutput = z.infer<
  typeof CustomizeAccidentThresholdOutputSchema
>;

export async function customizeAccidentThreshold(
  input: CustomizeAccidentThresholdInput
): Promise<CustomizeAccidentThresholdOutput> {
  return customizeAccidentThresholdFlow(input);
}

const customizeAccidentThresholdFlow = ai.defineFlow(
  {
    name: 'customizeAccidentThresholdFlow',
    inputSchema: CustomizeAccidentThresholdInputSchema,
    outputSchema: CustomizeAccidentThresholdOutputSchema,
  },
  async input => {
    // Here, instead of calling an LLM, we would update the threshold in our
    // application's configuration or database.  For now, just return success.
    // In a real implementation, you would likely want to handle errors here.
    console.log(`Threshold updated to ${input.threshold}`);
    return {success: true};
  }
);
