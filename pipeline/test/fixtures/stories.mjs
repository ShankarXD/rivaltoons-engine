const L = ['sloth', 'fox', 'panda', 'cat', 'frog', 'duck', 'bear', 'koala', 'otter', 'goat', 'owl'], R = ['cheetah', 'dog', 'raccoon', 'lion', 'hippo', 'crab', 'wolf', 'rabbit', 'shark', 'camel', 'moose'];
const themes = ['money', 'survival', 'luck', 'greed', 'speed', 'patience'];
export const STORIES = Array.from({ length: 30 }, (_, i) => ({
  id: `s${i}`, theme: themes[i % 6], dur: 12, labels: [`WISH${i}`, `WORK${i}`], cast: { left: L, right: R },
  hooks: [`Wait for the end of story ${i}`, 'Which side would you take?', `POV: you picked {L}`], captions: [`{Left} thought it was easy, part ${i}.`, `Everything changed for the {right}, part ${i}.`],
  tags: ['cartoon', 'choices', 'animation', 'mindset', 'plottwist', 'reels'], musicMood: 'phonk', sfx: [], coverT: 3, coverText: '{L} or {R}?',
}));
