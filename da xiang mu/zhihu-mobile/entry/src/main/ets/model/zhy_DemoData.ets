// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-09 10:33:00  模型：MiMo-V2.6-Pro  功能：离线演示数据（后端不可达时页面自动降级展示，保证 DevEco 预览/演示不空白）
import { zhy_Answer, zhy_Question, zhy_Topic } from './zhy_Api';

export const zhy_demoTopics: zhy_Topic[] = [
  { id: 1, name: '前端开发' },
  { id: 2, name: 'JavaScript' },
  { id: 3, name: '人工智能' },
  { id: 4, name: '职场' },
  { id: 5, name: '生活方式' }
];

export const zhy_demoQuestions: zhy_Question[] = [
  {
    id: 1, title: '如何系统学习 HTML、CSS 和 JavaScript？', content: '刚入门网页设计，感觉知识点很杂，应该按什么顺序学习？有没有推荐的练习项目？',
    votes: 128, views: 2048, answer_count: 12, author_name: '张浩扬', author_avatar: 'avatar_01.jpg',
    topic_id: 1, topic_name: '前端开发', created_at: '2026-12-01 09:30:00'
  },
  {
    id: 2, title: 'Flexbox 和 Grid 布局应该怎么选？', content: '做响应式页面时，什么时候用 Flexbox、什么时候用 Grid？两者的区别和适用场景是什么？',
    votes: 96, views: 1560, answer_count: 8, author_name: '小明', author_avatar: 'avatar_02.jpg',
    topic_id: 1, topic_name: '前端开发', created_at: '2026-12-02 14:20:00'
  },
  {
    id: 3, title: 'JavaScript 闭包到底是什么？', content: '看了很多文章还是不理解闭包，能不能用最简单的例子说明闭包的原理和实际用途？',
    votes: 210, views: 3600, answer_count: 21, author_name: '前端小白', author_avatar: 'avatar_03.jpg',
    topic_id: 2, topic_name: 'JavaScript', created_at: '2026-12-03 10:15:00'
  },
  {
    id: 4, title: '大模型时代，普通人该怎么学习 AI？', content: 'AI 工具越来越多，非计算机专业的人应该从哪里入手？需要学编程吗？',
    votes: 188, views: 4200, answer_count: 16, author_name: 'AI 爱好者', author_avatar: 'avatar_04.jpg',
    topic_id: 3, topic_name: '人工智能', created_at: '2026-12-04 16:40:00'
  },
  {
    id: 5, title: '第一份工作应该看重薪资还是成长？', content: '拿到了两个 offer，一个薪资高但技术栈旧，一个薪资低但团队技术氛围好，很纠结。',
    votes: 152, views: 2890, answer_count: 14, author_name: '应届生小李', author_avatar: 'avatar_05.jpg',
    topic_id: 4, topic_name: '职场', created_at: '2026-12-05 20:10:00'
  },
  {
    id: 6, title: '如何保持长期自律的学习状态？', content: '总是三分钟热度，制定了计划坚持不了几天，有没有科学的方法？',
    votes: 88, views: 1320, answer_count: 9, author_name: '早起的鸟', author_avatar: 'avatar_02.jpg',
    topic_id: 5, topic_name: '生活方式', created_at: '2026-12-06 08:05:00'
  }
];

export const zhy_demoAnswers: zhy_Answer[] = [
  {
    id: 1, question_id: 1, content: '建议按 HTML → CSS → JavaScript 的顺序学习，每学一个知识点就做小练习巩固，最后做一个完整的综合项目（比如课程大作业这样的网站）。',
    votes: 42, author_name: '张浩扬', author_avatar: 'avatar_01.jpg', created_at: '2026-12-01 10:00:00'
  },
  {
    id: 2, question_id: 1, content: '推荐边学边做：MDN 文档 + 仿写喜欢的网站页面，遇到问题先自己搜索，实在不会再提问，进步最快。',
    votes: 28, author_name: '小明', author_avatar: 'avatar_02.jpg', created_at: '2026-12-01 11:30:00'
  },
  {
    id: 3, question_id: 3, content: '闭包 = 函数 + 它能访问的外部变量。最典型的用途是封装私有变量和做计数器。理解了"函数在定义时记住环境"这一句话就懂了。',
    votes: 66, author_name: '前端小白', author_avatar: 'avatar_03.jpg', created_at: '2026-12-03 12:00:00'
  },
  {
    id: 4, question_id: 4, content: '先学会用 AI 工具解决实际问题（写文案、做表格、辅助学习），再根据兴趣了解一点提示词写法，不一定要学编程。',
    votes: 51, author_name: 'AI 爱好者', author_avatar: 'avatar_04.jpg', created_at: '2026-12-04 18:20:00'
  }
];

// 离线搜索：按标题/内容过滤
export function zhy_demoSearch(zhy_keyword: string): zhy_Question[] {
  return zhy_demoQuestions.filter((zhy_q: zhy_Question): boolean => {
    return zhy_q.title.indexOf(zhy_keyword) >= 0 || zhy_q.content.indexOf(zhy_keyword) >= 0;
  });
}
