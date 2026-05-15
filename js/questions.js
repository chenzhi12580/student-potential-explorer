/**
 * 森联学生未来能力探索系统 - 题库数据
 *
 * 9个评分维度：
 *   practice    - 动手实践倾向
 *   visual      - 视觉审美倾向
 *   expression  - 表达传播倾向
 *   logic       - 逻辑拆解倾向
 *   tools       - 工具效率倾向
 *   organization- 组织推动倾向
 *   story       - 故事想象倾向
 *   business    - 商业敏感倾向
 *   persistence - 持续完成倾向
 */
window.Assessment = window.Assessment || {};

Assessment.Questions = {

  // ==================== 12道选择题 ====================
  multipleChoice: [
    {
      id: 1,
      text: '周末有一下午自由时间，你更可能做什么？',
      options: [
        { label: 'A', text: '自己研究一个感兴趣的软件、游戏或工具', scores: { practice: 2, tools: 1 } },
        { label: 'B', text: '画画、修图、拍照片，或者做一些好看的东西', scores: { visual: 2, practice: 1 } },
        { label: 'C', text: '看视频、写故事，或者想一些角色和剧情', scores: { story: 2, expression: 1 } },
        { label: 'D', text: '约朋友一起出去玩、聊天或做点事情', scores: { organization: 1, expression: 1 } }
      ]
    },
    {
      id: 2,
      text: '遇到一个没见过的新东西，你通常会怎么做？',
      options: [
        { label: 'A', text: '自己先试试，看能不能摸明白', scores: { practice: 2, logic: 1 } },
        { label: 'B', text: '先找教程或参考案例', scores: { tools: 1, visual: 1 } },
        { label: 'C', text: '先问会的人怎么做最快', scores: { expression: 1, tools: 1 } },
        { label: 'D', text: '如果不是必须用，可能先放一放', scores: {} }
      ]
    },
    {
      id: 3,
      text: '做一个作业或作品时，你更喜欢哪种方式？',
      options: [
        { label: 'A', text: '安静地自己完成', scores: { practice: 1, logic: 1 } },
        { label: 'B', text: '和别人讨论着完成', scores: { expression: 1, organization: 1 } },
        { label: 'C', text: '先做一个大概版本，再慢慢改', scores: { practice: 1, story: 1 } },
        { label: 'D', text: '先想清楚步骤，再开始做', scores: { logic: 2, persistence: 1 } }
      ]
    },
    {
      id: 4,
      text: '如果让你做一个作品，你更想做成什么样？',
      options: [
        { label: 'A', text: '一个真的能用、能玩的东西', scores: { practice: 2, logic: 1 } },
        { label: 'B', text: '一个有创意、有故事、有风格的东西', scores: { story: 2, visual: 1 } },
        { label: 'C', text: '一个看起来很高级、很漂亮的东西', scores: { visual: 2, business: 1 } },
        { label: 'D', text: '一个能帮别人解决麻烦的小工具', scores: { tools: 2, business: 1 } }
      ]
    },
    {
      id: 5,
      text: '老师布置一个开放作业，没有固定答案，你第一反应是？',
      options: [
        { label: 'A', text: '先想一个不一样的点子', scores: { story: 2, practice: 1 } },
        { label: 'B', text: '先找几个参考案例', scores: { visual: 1, tools: 1 } },
        { label: 'C', text: '先把步骤列出来', scores: { logic: 2, organization: 1 } },
        { label: 'D', text: '先问清楚评分标准', scores: { business: 1, logic: 1 } }
      ]
    },
    {
      id: 6,
      text: '你看到别人做一件事很慢、很麻烦时，你会怎么想？',
      options: [
        { label: 'A', text: '有没有更简单的方法', scores: { tools: 2, logic: 1 } },
        { label: 'B', text: '有没有工具能帮忙', scores: { tools: 2, practice: 1 } },
        { label: 'C', text: '这个流程能不能重新安排', scores: { organization: 2, logic: 1 } },
        { label: 'D', text: '我会直接上手帮他做完', scores: { practice: 2, expression: 1 } }
      ]
    },
    {
      id: 7,
      text: '小组活动里，你最自然会承担哪种角色？',
      options: [
        { label: 'A', text: '出主意的人', scores: { story: 2, business: 1 } },
        { label: 'B', text: '做东西的人', scores: { practice: 2, tools: 1 } },
        { label: 'C', text: '讲解展示的人', scores: { expression: 2, business: 1 } },
        { label: 'D', text: '安排分工的人', scores: { organization: 2, logic: 1 } },
        { label: 'E', text: '检查细节的人', scores: { persistence: 2, logic: 1 } }
      ]
    },
    {
      id: 8,
      text: '下面哪种事情最容易让你有成就感？',
      options: [
        { label: 'A', text: '做出一个别人能玩的东西', scores: { practice: 2, business: 1 } },
        { label: 'B', text: '做出一个好看的作品', scores: { visual: 2, persistence: 1 } },
        { label: 'C', text: '讲清楚一个别人不懂的问题', scores: { expression: 2, logic: 1 } },
        { label: 'D', text: '把一堆乱东西整理明白', scores: { logic: 2, organization: 1 } },
        { label: 'E', text: '让一件麻烦事变简单', scores: { tools: 2, business: 1 } },
        { label: 'F', text: '带着别人一起完成一件事', scores: { organization: 2, expression: 1 } }
      ]
    },
    {
      id: 9,
      text: '你更受不了哪种事？',
      options: [
        { label: 'A', text: '一直重复做同样的事', scores: { story: 1, tools: 1 } },
        { label: 'B', text: '规则太死，不能自己发挥', scores: { visual: 1, story: 1 } },
        { label: 'C', text: '事情太乱，没有步骤', scores: { logic: 1, organization: 1 } },
        { label: 'D', text: '要当众表达', scores: {} },
        { label: 'E', text: '要反复修改细节', scores: { practice: 1 } },
        { label: 'F', text: '做了半天没人看见成果', scores: { business: 1, expression: 1 } }
      ]
    },
    {
      id: 10,
      text: '你最羡慕哪类同学？',
      options: [
        { label: 'A', text: '会写代码、会做网站的人', scores: { logic: 2, practice: 1 } },
        { label: 'B', text: '会画画、审美好的人', scores: { visual: 2, story: 1 } },
        { label: 'C', text: '说话厉害、表达清楚的人', scores: { expression: 2, organization: 1 } },
        { label: 'D', text: '很会组织活动的人', scores: { organization: 2, business: 1 } },
        { label: 'E', text: '学东西特别快的人', scores: { tools: 1, logic: 1 } },
        { label: 'F', text: '很会赚钱、很会做生意的人', scores: { business: 2, organization: 1 } }
      ]
    },
    {
      id: 11,
      text: '你做一个作品时，最想让别人夸你什么？',
      options: [
        { label: 'A', text: '这个东西真有用', scores: { tools: 2, business: 1 } },
        { label: 'B', text: '这个东西真好看', scores: { visual: 2, persistence: 1 } },
        { label: 'C', text: '这个想法真有意思', scores: { story: 2, practice: 1 } },
        { label: 'D', text: '这个逻辑真清楚', scores: { logic: 2, expression: 1 } },
        { label: 'E', text: '你讲得真明白', scores: { expression: 2, organization: 1 } },
        { label: 'F', text: '你做得真完整', scores: { persistence: 2, organization: 1 } }
      ]
    },
    {
      id: 12,
      text: '假如让你办一个班级活动，你最想负责什么？',
      options: [
        { label: 'A', text: '想主题和玩法', scores: { story: 2, organization: 1 } },
        { label: 'B', text: '做海报和视觉', scores: { visual: 2, practice: 1 } },
        { label: 'C', text: '写主持词或介绍文案', scores: { expression: 2, story: 1 } },
        { label: 'D', text: '安排流程和时间', scores: { organization: 2, logic: 1 } },
        { label: 'E', text: '做报名表、统计表', scores: { tools: 1, logic: 1, persistence: 1 } },
        { label: 'F', text: '现场拍摄和剪视频', scores: { practice: 1, visual: 1, expression: 1 } }
      ]
    }
  ],

  // ==================== 3道开放题 ====================
  openEnded: [
    {
      id: 13,
      text: '你最近做过一件让自己挺有成就感的事是什么？简单说说为什么。',
      placeholder: '比如：我帮同学做了一个视频剪辑，虽然花了好几个小时但大家都说好看…',
      maxLength: 80
    },
    {
      id: 14,
      text: '你觉得自己在哪件事上比同龄人上手更快一点？',
      placeholder: '比如：我发现我学新软件特别快，别人还在看教程我已经能用了…',
      maxLength: 80
    },
    {
      id: 15,
      text: '如果让你做一个属于自己的小作品，你最想做什么？',
      placeholder: '比如：我想做一个属于自己的小游戏，或者拍一个系列短视频…',
      maxLength: 80
    }
  ],

  // ==================== 8类学生画像标签 ====================
  tagProfiles: {
    maker: {
      name: '动手造物型',
      color: '#3B82F6',
      description: '喜欢把想法做成真实作品。',
      suitable: '网页小游戏、机器人、智能硬件、互动作品。'
    },
    logic: {
      name: '逻辑技术型',
      color: '#8B5CF6',
      description: '喜欢研究规则、步骤、工具和原理。',
      suitable: '编程入门、数据分析、自动化工具、AI应用开发。'
    },
    visual: {
      name: '视觉创意型',
      color: '#EC4899',
      description: '喜欢画面、颜色、风格和设计感。',
      suitable: '海报设计、AI绘画、IP形象、短视频视觉。'
    },
    expression: {
      name: '表达传播型',
      color: '#F59E0B',
      description: '喜欢讲解、展示、写文案、影响别人。',
      suitable: '短视频脚本、演讲表达、内容创作、账号运营。'
    },
    tools: {
      name: '效率工具型',
      color: '#10B981',
      description: '喜欢让麻烦事变简单，讨厌重复劳动。',
      suitable: '学习助手、自动整理工具、表格工具、办公自动化。'
    },
    story: {
      name: '故事想象型',
      color: '#6366F1',
      description: '喜欢角色、世界观、剧情和设定。',
      suitable: '小说、漫画、游戏剧情、动画短片、IP故事。'
    },
    organization: {
      name: '组织推动型',
      color: '#14B8A6',
      description: '喜欢安排流程、带人完成事情。',
      suitable: '活动策划、项目管理、社群运营、团队作品。'
    },
    business: {
      name: '商业探索型',
      color: '#F97316',
      description: '容易想到谁会喜欢、谁会买、怎么卖。',
      suitable: '产品设计、创意商品、商业策划、项目路演。'
    }
  },

  // ==================== 维度中文名 ====================
  dimensionNames: {
    practice:     '动手实践',
    visual:       '视觉审美',
    expression:   '表达传播',
    logic:        '逻辑拆解',
    tools:        '工具效率',
    organization: '组织推动',
    story:        '故事想象',
    business:     '商业敏感',
    persistence:  '持续完成'
  },

  // 维度到标签的映射关系
  dimensionToTag: {
    practice:     'maker',
    logic:        'logic',
    visual:       'visual',
    expression:   'expression',
    tools:        'tools',
    story:        'story',
    organization: 'organization',
    business:     'business'
  },

  // 开放题关键词加分映射
  openEndedKeywords: {
    practice:     ['做', '制作', '搭建', '拼', '动手', '改造', '修', '组装', '模型', '机器人', '硬件', '手工', '编程', '代码', '程序', '游戏', '网站', '开发', '写代码'],
    visual:       ['画', '设计', '配色', '好看', '美观', '排版', '海报', '修图', '摄影', '拍照', '审美', '装饰', '风格', '色彩', '封面', 'UI', '界面'],
    expression:   ['讲', '说', '写', '表达', '演讲', '主持', '解说', '文案', '讲解', '分享', '展示', '汇报', '沟通', '聊天', '说服'],
    logic:        ['分析', '推理', '逻辑', '规律', '排序', '分类', '拆解', '流程', '步骤', '计划', '规划', '算法', '数学', '策略', '优化'],
    tools:        ['工具', '软件', '效率', '快捷', '自动', '简化', '批量', '整理', '表格', '快捷键', '模板', '辅助', '助手', '插件'],
    organization: ['组织', '安排', '分工', '协调', '带领', '团队', '策划', '活动', '管理', '负责', '统筹', '小组', '队长'],
    story:        ['故事', '角色', '剧情', '想象', '创意', '小说', '漫画', '动画', '设定', '世界观', '人物', '情节', '灵感', '虚构', '幻想'],
    business:     ['赚钱', '卖', '商业', '市场', '产品', '需求', '客户', '营销', '推广', '盈利', '生意', '创业', '价值', '变现', '品牌'],
    persistence:  ['坚持', '完成', '完整', '耐心', '细致', '认真', '打磨', '反复', '持续', '毅力', '不放弃', '跟进']
  }
};
