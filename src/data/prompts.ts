export type Prompt = {
  id: string;
  question: string;
  answer: string;
};

export const promptQuestions = [
  'The way to win me over is',
  'A perfect Sunday looks like',
  'I am weirdly good at',
  'Two truths and a lie',
  'My most controversial opinion is',
  'The best trip I took was',
  'I geek out on',
  'We will get along if',
];

const sample = (question: string, answer: string): Prompt => ({ id: question, question, answer });

export const personPrompts: Record<string, Prompt[]> = {
  mina: [
    sample('A perfect Sunday looks like', 'Farmers market, a long walk, and cooking too much pasta.'),
    sample('We will get along if', 'You can be quiet in the same room without it being awkward.'),
  ],
  sasha: [
    sample('I am weirdly good at', 'Parallel parking on the first try.'),
    sample('The best trip I took was', 'A slow train across Portugal with one backpack.'),
  ],
  andre: [sample('I geek out on', 'Vinyl pressings and the people who engineer them.')],
  priya: [sample('The way to win me over is', 'Remember the small thing I said last week.')],
  jonah: [sample('My most controversial opinion is', 'Breakfast is the best meal for a first date.')],
  hana: [sample('A perfect Sunday looks like', 'Pottery class, then ramen with whoever is free.')],
  mateo: [sample('Two truths and a lie', 'I have run a marathon, I can juggle, I have never been on a boat.')],
  river: [sample('We will get along if', 'You like early mornings and cold water.')],
};
