export const WORDS = [
    // Animals
    'cat', 'dog', 'elephant', 'giraffe', 'lion', 'tiger', 'bear', 'monkey',
    'penguin', 'dolphin', 'shark', 'whale', 'octopus', 'butterfly', 'bee',

    // Objects
    'car', 'bicycle', 'airplane', 'boat', 'train', 'rocket', 'umbrella',
    'guitar', 'piano', 'camera', 'phone', 'computer', 'television', 'clock',

    // Food
    'pizza', 'burger', 'apple', 'banana', 'cake', 'cookie', 'ice cream',
    'sandwich', 'sushi', 'taco', 'donut', 'watermelon', 'strawberry',

    // Nature
    'tree', 'flower', 'sun', 'moon', 'star', 'cloud', 'rainbow', 'mountain',
    'ocean', 'river', 'volcano', 'island', 'beach', 'forest',

    // Buildings & Places
    'house', 'castle', 'bridge', 'tower', 'lighthouse', 'church', 'school',
    'hospital', 'museum', 'library', 'stadium', 'airport',

    // Sports & Activities
    'football', 'basketball', 'tennis', 'swimming', 'dancing', 'running',
    'skiing', 'surfing', 'camping', 'fishing', 'painting', 'reading',

    // Misc
    'crown', 'diamond', 'heart', 'star', 'key', 'lock', 'sword', 'shield',
    'magic wand', 'treasure chest', 'robot', 'alien', 'dragon', 'unicorn'
]

export function getRandomWord() {
    return WORDS[Math.floor(Math.random() * WORDS.length)]
}

export function getWordHint(word) {
    return word.split('').map(char => char === ' ' ? ' ' : '_').join(' ')
}
