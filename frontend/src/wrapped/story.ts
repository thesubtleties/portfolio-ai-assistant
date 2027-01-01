import { parseStory } from './parse-story';
import text from './story.md?raw';

export const story = parseStory(text);
