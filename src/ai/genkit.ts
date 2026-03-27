import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

export const ai = genkit({
  plugins: [googleAI()],
  // Upgraded to Gemini 1.5 Pro to utilize your professional subscription
  model: 'googleai/gemini-1.5-pro',
});
