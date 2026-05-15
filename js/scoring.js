/**
 * 森联学生未来能力探索系统 - 评分引擎
 *
 * 负责计算维度分数、选择标签、识别风险、生成证据
 */
window.Assessment = window.Assessment || {};

Assessment.Scoring = (function () {

  var DIMENSIONS = [
    'practice', 'visual', 'expression', 'logic',
    'tools', 'organization', 'story', 'business', 'persistence'
  ];

  /**
   * 计算选择题得分
   * @param {Array} answers - 用户的选择题答案 [{questionId, optionIndex}]
   * @returns {Object} 各维度总分
   */
  function calculateChoiceScores(answers) {
    var scores = {};
    DIMENSIONS.forEach(function (d) { scores[d] = 0; });

    var questions = Assessment.Questions.multipleChoice;

    answers.forEach(function (answer) {
      var question = questions.find(function (q) { return q.id === answer.questionId; });
      if (!question) return;
      var option = question.options[answer.optionIndex];
      if (!option || !option.scores) return;

      Object.keys(option.scores).forEach(function (dim) {
        if (scores[dim] !== undefined) {
          scores[dim] += option.scores[dim];
        }
      });
    });

    return scores;
  }

  /**
   * 分析开放题，基于关键词加分
   * @param {Array} openAnswers - 3道开放题的文本答案
   * @param {Object} currentScores - 当前已有的选择题分数
   * @returns {Object} 加分后的总分数和匹配到的关键词列表
   */
  function analyzeOpenEnded(openAnswers, currentScores) {
    var scores = {};
    DIMENSIONS.forEach(function (d) { scores[d] = currentScores[d] || 0; });

    var keywords = Assessment.Questions.openEndedKeywords;
    var matchedKeywords = [];

    openAnswers.forEach(function (text) {
      if (!text || typeof text !== 'string') return;
      var cleaned = text.trim();

      Object.keys(keywords).forEach(function (dim) {
        keywords[dim].forEach(function (kw) {
          if (cleaned.indexOf(kw) !== -1) {
            scores[dim] = (scores[dim] || 0) + 1;
            matchedKeywords.push({ dimension: dim, keyword: kw, text: cleaned.substring(0, 30) });
          }
        });
      });
    });

    return { scores: scores, matchedKeywords: matchedKeywords };
  }

  /**
   * 选择最终标签（最多3个）
   * 排除 persistence 维度，取其余8个维度中得分最高的
   * @param {Object} scores - 各维度分数
   * @returns {Array} 最多3个标签 key
   */
  function selectTags(scores) {
    var tagDimensions = ['practice', 'visual', 'expression', 'logic', 'tools', 'organization', 'story', 'business'];

    var sorted = tagDimensions.map(function (dim) {
      return { dimension: dim, tag: Assessment.Questions.dimensionToTag[dim], score: scores[dim] || 0 };
    }).sort(function (a, b) { return b.score - a.score; });

    var tags = [];
    var threshold = sorted[0].score * 0.6;

    for (var i = 0; i < sorted.length && tags.length < 3; i++) {
      if (sorted[i].score >= Math.max(threshold, 3)) {
        tags.push(sorted[i].tag);
      }
    }

    if (tags.length === 0 && sorted.length > 0) {
      tags.push(sorted[0].tag);
    }

    return tags;
  }

  /**
   * 识别风险项
   * @param {Object} scores - 各维度分数
   * @returns {Array} 风险描述列表
   */
  function identifyRisks(scores) {
    var risks = [];
    var maxScore = Math.max.apply(null, DIMENSIONS.map(function (d) { return scores[d] || 0; }));
    if (maxScore === 0) maxScore = 1;

    if ((scores.persistence || 0) / maxScore < 0.3) {
      risks.push('容易三分钟热度，需要将大目标拆成小里程碑来保持动力。');
    }
    if ((scores.visual || 0) / maxScore < 0.25 && (scores.persistence || 0) / maxScore < 0.3) {
      risks.push('可能不太喜欢反复打磨细节，建议选择"快速出成果"类型的项目。');
    }
    if ((scores.expression || 0) / maxScore < 0.25) {
      risks.push('表达和展示方面可以多练习，这会让你的作品更容易被看见。');
    }
    if ((scores.logic || 0) / maxScore < 0.25 && (scores.organization || 0) / maxScore < 0.3) {
      risks.push('计划和拆解能力有待加强，建议先从有明确步骤的小项目开始。');
    }
    if ((scores.practice || 0) / maxScore < 0.3 && (scores.story || 0) / maxScore > 0.6) {
      risks.push('想法很多但落地较少，建议选择能快速动手的小项目来积累成就感。');
    }

    if (risks.length === 0) {
      risks.push('目前各方面比较均衡，可以多尝试不同方向来找到最感兴趣的。');
    }

    return risks.slice(0, 2);
  }

  /**
   * 生成选择题的证据文本
   * @param {Array} answers - 选择题答案
   * @param {Array} tags - 选中的标签
   * @returns {Array} 证据描述
   */
  function generateChoiceEvidence(answers, tags) {
    var evidence = [];
    var questions = Assessment.Questions.multipleChoice;
    var dimNames = Assessment.Questions.dimensionNames;

    answers.forEach(function (answer) {
      var question = questions.find(function (q) { return q.id === answer.questionId; });
      if (!question) return;
      var option = question.options[answer.optionIndex];
      if (!option) return;

      var topDims = Object.keys(option.scores || {}).sort(function (a, b) {
        return (option.scores[b] || 0) - (option.scores[a] || 0);
      });

      if (topDims.length > 0 && option.scores[topDims[0]] >= 2) {
        var dim = topDims[0];
        var relatedTag = Assessment.Questions.dimensionToTag[dim];
        if (relatedTag && tags.indexOf(relatedTag) !== -1) {
          evidence.push({
            question: question.text,
            choice: option.text,
            dimension: dimNames[dim] || dim
          });
        }
      }
    });

    return evidence.slice(0, 5);
  }

  /**
   * 推荐适合的项目类型
   * @param {Array} tags - 学生标签
   * @returns {Array} 推荐项目列表
   */
  function recommendProjects(tags) {
    var projectMap = {
      maker: [
        { name: '互动小网页', desc: '做一个有交互功能的网页作品，可以分享给朋友体验。' },
        { name: '智能硬件小发明', desc: '用传感器和主板做一个能解决实际问题的小装置。' }
      ],
      logic: [
        { name: '自动化小工具', desc: '写一个能自动完成重复任务的程序，比如自动整理文件。' },
        { name: '数据分析小报告', desc: '用真实数据做一份分析报告，发现有趣的规律。' }
      ],
      visual: [
        { name: '个人品牌视觉包', desc: '设计一套属于自己的Logo、配色和海报。' },
        { name: 'AI创意海报', desc: '用AI工具辅助完成一组主题海报设计。' }
      ],
      expression: [
        { name: '一分钟知识短视频', desc: '选一个你懂的话题，拍一段讲解短视频。' },
        { name: '兴趣主题公众号', desc: '做一个围绕自己兴趣的内容账号，练习写作和传播。' }
      ],
      tools: [
        { name: '学习效率工具箱', desc: '搭建一套自己的学习辅助工具，比如复习提醒、笔记模板。' },
        { name: '自动整理小助手', desc: '做一个能帮你分类、归档文件的自动化小工具。' }
      ],
      story: [
        { name: '互动故事小作品', desc: '设计一个有选项的互动故事，让读者自己选择剧情走向。' },
        { name: '角色设定集', desc: '创造一组角色，设计他们的性格、背景和关系。' }
      ],
      organization: [
        { name: '班级活动策划案', desc: '完整策划一次班级活动，包括主题、流程、分工和预算。' },
        { name: '小组项目管理实战', desc: '带领一个小团队完成一个短期项目，体验完整的项目周期。' }
      ],
      business: [
        { name: '创意产品小策划', desc: '设计一个产品的方案，包括目标用户、卖点和推广方式。' },
        { name: '校园小集市', desc: '策划一次校园义卖或创意市集活动，体验真实的交易。' }
      ]
    };

    var projects = [];
    var usedTags = tags.slice();

    tags.forEach(function (tag) {
      if (projectMap[tag]) {
        projects.push(projectMap[tag][0]);
      }
    });

    while (projects.length < 3) {
      var added = false;
      var allKeys = Object.keys(projectMap);
      for (var i = 0; i < allKeys.length; i++) {
        if (usedTags.indexOf(allKeys[i]) === -1) {
          projects.push(projectMap[allKeys[i]][0]);
          usedTags.push(allKeys[i]);
          added = true;
          break;
        }
      }
      if (!added) {
        projects.push({ name: '个人作品集网页', desc: '做一个展示自己所有作品的个人网站。' });
      }
    }

    return projects.slice(0, 3);
  }

  /**
   * 生成推荐课程路径
   * @param {Array} tags - 学生标签
   * @returns {Object} 课程路径
   */
  function generateCoursePath(tags) {
    var pathMap = {
      maker: {
        entry: '创意编程入门：从拖拽编程到写第一行代码，做出可互动的小作品。',
        advanced: '项目实战进阶：选择网页游戏、智能硬件或互动装置方向，完成一个完整项目。',
        showcase: '成果路演展示：将项目打磨为可展示的完整作品，进行项目路演和演示。'
      },
      logic: {
        entry: '逻辑思维与编程基础：学习编程思维，掌握变量、循环、条件等核心概念。',
        advanced: '数据处理与自动化实战：用编程解决真实问题，处理数据、自动化流程。',
        showcase: '技术项目展示：完成一个技术项目并撰写技术文档，进行展示和讲解。'
      },
      visual: {
        entry: '视觉设计基础：学习配色、排版、构图的基本原则，动手做第一张海报。',
        advanced: 'AI辅助创意设计：学会使用AI绘画工具，结合手动设计完成专业级作品。',
        showcase: '个人作品展览：完成一套主题作品集，在线上或线下进行展示。'
      },
      expression: {
        entry: '内容创作入门：学习写脚本、拍视频、做内容的基本方法。',
        advanced: '短视频与表达实战：策划并制作系列短视频，练习公众表达和内容运营。',
        showcase: '个人频道运营：建立自己的内容平台，积累作品和粉丝。'
      },
      tools: {
        entry: '效率工具探索：了解各类能提升学习和生活效率的数字化工具。',
        advanced: '自动化工具开发：学习用编程制作自己的效率工具，解决实际需求。',
        showcase: '工具分享与优化：将工具打磨完善，分享给同学使用并持续迭代。'
      },
      story: {
        entry: '故事创作入门：学习角色设计、剧情构建和世界观搭建的基本方法。',
        advanced: '互动叙事与多媒体创作：将故事与多媒体工具结合，制作互动小说或漫画。',
        showcase: '原创IP展示：完成一个原创故事作品，进行展示和分享。'
      },
      organization: {
        entry: '项目管理与团队协作入门：学习活动策划、时间管理和团队分工的基本方法。',
        advanced: '实战项目带领：负责一个小型项目或活动，体验完整的策划到执行流程。',
        showcase: '项目成果汇报：整理项目过程和成果，进行总结展示和复盘。'
      },
      business: {
        entry: '商业思维启蒙：了解产品、用户、市场的基本概念，培养商业直觉。',
        advanced: '产品策划与路演实战：从零策划一个产品方案，学习展示和说服的技巧。',
        showcase: '创业路演模拟：完成一份完整的商业计划并进行路演展示。'
      }
    };

    var primaryTag = tags[0] || 'maker';
    return pathMap[primaryTag] || pathMap.maker;
  }

  /**
   * 完整评分流程
   * @param {Array} choiceAnswers - 选择题答案
   * @param {Array} openAnswers - 开放题答案
   * @returns {Object} 完整评分结果
   */
  function runFullScoring(choiceAnswers, openAnswers) {
    var choiceScores = calculateChoiceScores(choiceAnswers);
    var openResult = analyzeOpenEnded(openAnswers, choiceScores);
    var finalScores = openResult.scores;
    var tags = selectTags(finalScores);
    var risks = identifyRisks(finalScores);
    var evidence = generateChoiceEvidence(choiceAnswers, tags);
    var projects = recommendProjects(tags);
    var coursePath = generateCoursePath(tags);

    return {
      scores: finalScores,
      tags: tags,
      risks: risks,
      evidence: evidence,
      matchedKeywords: openResult.matchedKeywords,
      projects: projects,
      coursePath: coursePath
    };
  }

  return {
    calculateChoiceScores: calculateChoiceScores,
    analyzeOpenEnded: analyzeOpenEnded,
    selectTags: selectTags,
    identifyRisks: identifyRisks,
    generateChoiceEvidence: generateChoiceEvidence,
    recommendProjects: recommendProjects,
    generateCoursePath: generateCoursePath,
    runFullScoring: runFullScoring,
    DIMENSIONS: DIMENSIONS
  };

})();
