export type TarotTopicId = 'love' | 'career' | 'study' | 'money' | 'relationship' | 'self' | 'general';

export type TarotTopic = {
  id: TarotTopicId;
  label: string;
  description: string;
  icon: string;
};

export const tarotTopics: TarotTopic[] = [
  {
    id: 'love',
    label: '恋爱感情',
    description: '关系走向、暧昧状态、情绪与选择',
    icon: '♡'
  },
  {
    id: 'career',
    label: '事业工作',
    description: '职业机会、工作状态、发展方向',
    icon: '✦'
  },
  {
    id: 'study',
    label: '学业考试',
    description: '学习状态、考试趋势、行动建议',
    icon: '☿'
  },
  {
    id: 'money',
    label: '财富金钱',
    description: '收入机会、消费风险、资源流动',
    icon: '◈'
  },
  {
    id: 'relationship',
    label: '人际关系',
    description: '朋友、合作、社交压力与边界',
    icon: '☌'
  },
  {
    id: 'self',
    label: '自我成长',
    description: '内在状态、困惑来源、个人转变',
    icon: '☽'
  },
  {
    id: 'general',
    label: '综合指引',
    description: '当前整体能量与近期提醒',
    icon: '✧'
  }
];

export function findTarotTopic(id: string | null | undefined) {
  return tarotTopics.find((topic) => topic.id === id);
}
