import { templateRegistry } from '../TemplateRegistry';
import { MultipleChoiceTemplate } from './MultipleChoice/MultipleChoiceTemplate';
import { WordJumbleTemplate } from './WordJumble/WordJumbleTemplate';
import { SentenceGapTemplate } from './SentenceGap/SentenceGapTemplate';
import { FlashMatchTemplate } from './FlashMatch/FlashMatchTemplate';

templateRegistry.register('multiple-choice', MultipleChoiceTemplate);
templateRegistry.register('word-jumble', WordJumbleTemplate);
templateRegistry.register('sentence-gap', SentenceGapTemplate);
templateRegistry.register('flash-match', FlashMatchTemplate);

export {
    MultipleChoiceTemplate,
    WordJumbleTemplate,
    SentenceGapTemplate,
    FlashMatchTemplate
};
