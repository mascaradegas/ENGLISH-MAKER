/**
 * Predefined Missions (Game Files) for WordQuest
 * These serve as high-quality starting content for the application.
 */

export const PREDEFINED_MISSIONS = [
    // --- VOCABULARY ---
    {
        id: 'voc-lvl-1', title: 'Vocabulary Level 1', category: 'vocabulary', templateId: 'multiple-choice', questions: [
            { id: 'v1_q1', text: 'Synonym of "Large"', options: ['Tiny', 'Small', 'Huge', 'Narrow'], correctAnswer: 2 },
            { id: 'v1_q2', text: 'Antonym of "Fast"', options: ['Quick', 'Slow', 'Rapid', 'Swift'], correctAnswer: 1 }
        ]
    },
    {
        id: 'voc-lvl-2', title: 'Vocabulary Level 2', category: 'vocabulary', templateId: 'multiple-choice', questions: [
            { id: 'v2_q1', text: 'Synonym of "Happy"', options: ['Sad', 'Joyful', 'Angry', 'Bored'], correctAnswer: 1 },
            { id: 'v2_q2', text: 'Antonym of "Strong"', options: ['Weak', 'Powerful', 'Brave', 'Sturdy'], correctAnswer: 0 }
        ]
    },
    {
        id: 'voc-lvl-3', title: 'Vocabulary Level 3', category: 'vocabulary', templateId: 'multiple-choice', questions: [
            { id: 'v3_q1', text: 'Synonym of "Intelligent"', options: ['Smart', 'Dull', 'Slow', 'Quiet'], correctAnswer: 0 },
            { id: 'v3_q2', text: 'Antonym of "Ancient"', options: ['Old', 'Modern', 'Classic', 'Aged'], correctAnswer: 1 }
        ]
    },
    {
        id: 'voc-lvl-4', title: 'Vocabulary Level 4', category: 'vocabulary', templateId: 'multiple-choice', questions: [
            { id: 'v4_q1', text: 'Synonym of "Courageous"', options: ['Timid', 'Brave', 'Weak', 'Scared'], correctAnswer: 1 },
            { id: 'v4_q2', text: 'Antonym of "Generous"', options: ['Kind', 'Selfish', 'Giving', 'Charitable'], correctAnswer: 1 }
        ]
    },
    {
        id: 'voc-lvl-5', title: 'Vocabulary Level 5', category: 'vocabulary', templateId: 'multiple-choice', questions: [
            { id: 'v5_q1', text: 'Synonym of "Meticulous"', options: ['Careless', 'Thorough', 'Messy', 'Fast'], correctAnswer: 1 },
            { id: 'v5_q2', text: 'Antonym of "Obstinate"', options: ['Stubborn', 'Flexible', 'Firm', 'Rigid'], correctAnswer: 1 }
        ]
    },

    // --- GRAMMAR ---
    {
        id: 'gra-lvl-1', title: 'Grammar Level 1', category: 'grammar', templateId: 'sentence-gap', questions: [
            { id: 'g1_q1', text: 'I ___ to the park yesterday.', options: ['go', 'goes', 'going'], correctAnswer: 'went' },
            { id: 'g1_q2', text: 'She ___ a book right now.', options: ['read', 'reads', 'readed'], correctAnswer: 'is reading' }
        ]
    },
    {
        id: 'gra-lvl-2', title: 'Grammar Level 2', category: 'grammar', templateId: 'sentence-gap', questions: [
            { id: 'g2_q1', text: 'They ___ been playing for hours.', options: ['has', 'is', 'was'], correctAnswer: 'have' },
            { id: 'g2_q2', text: 'Neither of them ___ ready.', options: ['are', 'were', 'be'], correctAnswer: 'is' }
        ]
    },
    {
        id: 'gra-lvl-3', title: 'Grammar Level 3', category: 'grammar', templateId: 'sentence-gap', questions: [
            { id: 'g3_q1', text: 'By the time we arrived, they ___.', options: ['left', 'leave', 'leaves'], correctAnswer: 'had left' },
            { id: 'g3_q2', text: 'If I ___ you, I would take the job.', options: ['was', 'am', 'be'], correctAnswer: 'were' }
        ]
    },
    {
        id: 'gra-lvl-4', title: 'Grammar Level 4', category: 'grammar', templateId: 'sentence-gap', questions: [
            { id: 'g4_q1', text: 'Hardly ___ I finished speaking when she interrupted.', options: ['did', 'do', 'was'], correctAnswer: 'had' },
            { id: 'g4_q2', text: 'It is essential that he ___ on time.', options: ['is', 'was', 'being'], correctAnswer: 'be' }
        ]
    },
    {
        id: 'gra-lvl-5', title: 'Grammar Level 5', category: 'grammar', templateId: 'sentence-gap', questions: [
            { id: 'g5_q1', text: 'Lately, there ___ many changes in the city.', options: ['was', 'is', 'has been'], correctAnswer: 'have been' },
            { id: 'g5_q2', text: 'Not only ___ she sing, but she also dances.', options: ['do', 'is', 'can'], correctAnswer: 'does' }
        ]
    },

    // --- SPELLING ---
    {
        id: 'spe-lvl-1', title: 'Spelling Level 1', category: 'spelling', templateId: 'word-jumble', questions: [
            { id: 's1_q1', text: 'A small house.', options: [], correctAnswer: 'CABIN' },
            { id: 's1_q2', text: 'A wild animal.', options: [], correctAnswer: 'TIGER' }
        ]
    },
    {
        id: 'spe-lvl-2', title: 'Spelling Level 2', category: 'spelling', templateId: 'word-jumble', questions: [
            { id: 's2_q1', text: 'To build something.', options: [], correctAnswer: 'CREATE' },
            { id: 's2_q2', text: 'A type of fruit.', options: [], correctAnswer: 'ORANGE' }
        ]
    },
    {
        id: 'spe-lvl-3', title: 'Spelling Level 3', category: 'spelling', templateId: 'word-jumble', questions: [
            { id: 's3_q1', text: 'Something that is not clear.', options: [], correctAnswer: 'OBSCURE' },
            { id: 's3_q2', text: 'A musical instrument.', options: [], correctAnswer: 'TRUMPET' }
        ]
    },
    {
        id: 'spe-lvl-4', title: 'Spelling Level 4', category: 'spelling', templateId: 'word-jumble', questions: [
            { id: 's4_q1', text: 'A state of extreme happiness.', options: [], correctAnswer: 'EUPHORIA' },
            { id: 's4_q2', text: 'To happen at the same time.', options: [], correctAnswer: 'COINCIDE' }
        ]
    },
    {
        id: 'spe-lvl-5', title: 'Spelling Level 5', category: 'spelling', templateId: 'word-jumble', questions: [
            { id: 's5_q1', text: 'Extremely detailed and complicated.', options: [], correctAnswer: 'INTRICATE' },
            { id: 's5_q2', text: 'To spread information widely.', options: [], correctAnswer: 'DISSEMINATE' }
        ]
    },

    // --- ACCURACY ---
    {
        id: 'acc-lvl-1', title: 'Accuracy Level 1', category: 'accuracy', templateId: 'flash-match', questions: [
            { id: 'a1_q1', text: 'Target Word', options: ['Cat', 'Car', 'Can', 'Cap'], correctAnswer: 'Cat' },
            { id: 'a1_q2', text: 'Target Word', options: ['Blue', 'Blur', 'Blow', 'Bell'], correctAnswer: 'Blue' }
        ]
    },
    {
        id: 'acc-lvl-2', title: 'Accuracy Level 2', category: 'accuracy', templateId: 'flash-match', questions: [
            { id: 'a2_q1', text: 'Target Word', options: ['Spring', 'String', 'Strong', 'Strap'], correctAnswer: 'Spring' },
            { id: 'a2_q2', text: 'Target Word', options: ['Mountain', 'Mountainous', 'Mount', 'Mound'], correctAnswer: 'Mountain' }
        ]
    },
    {
        id: 'acc-lvl-3', title: 'Accuracy Level 3', category: 'accuracy', templateId: 'flash-match', questions: [
            { id: 'a3_q1', text: 'Target Word', options: ['Artificial', 'Articulate', 'Artifact', 'Artisan'], correctAnswer: 'Artificial' },
            { id: 'a3_q2', text: 'Target Word', options: ['Challenge', 'Chamber', 'Channel', 'Champion'], correctAnswer: 'Challenge' }
        ]
    },
    {
        id: 'acc-lvl-4', title: 'Accuracy Level 4', category: 'accuracy', templateId: 'flash-match', questions: [
            { id: 'a4_q1', text: 'Target Word', options: ['Bureaucracy', 'Burglary', 'Buffer', 'Bullet'], correctAnswer: 'Bureaucracy' },
            { id: 'a4_q2', text: 'Target Word', options: ['Infrastructure', 'Instruction', 'Instrument', 'Installation'], correctAnswer: 'Infrastructure' }
        ]
    },
    {
        id: 'acc-lvl-5', title: 'Accuracy Level 5', category: 'accuracy', templateId: 'flash-match', questions: [
            { id: 'a5_q1', text: 'Target Word', options: ['Synchronous', 'Synonym', 'Synergy', 'Synthetic'], correctAnswer: 'Synchronous' },
            { id: 'a5_q2', text: 'Target Word', options: ['Acquiesce', 'Acquire', 'Acquit', 'Acrid'], correctAnswer: 'Acquiesce' }
        ]
    }
];
