export type SpreadPosition = {
  id: 'past' | 'present' | 'future';
  name: string;
  hint: string;
};

export const threeCardSpread: SpreadPosition[] = [
  { id: 'past', name: '过去', hint: '影响当前局面的起点' },
  { id: 'present', name: '现在', hint: '你正在面对的核心能量' },
  { id: 'future', name: '未来', hint: '顺着当前趋势可能抵达的方向' }
];
