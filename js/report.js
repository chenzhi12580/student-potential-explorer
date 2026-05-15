/**
 * 森联学生未来能力探索系统 - 报告生成器
 *
 * 职责：
 * 1. 将评分结果转化为自然语言的报告内容
 * 2. 调用 SiliconFlow AI 接口生成个性化报告
 * 3. AI 不可用时回退到本地规则生成
 *
 * AI 提供商：SiliconFlow（硅基流动）
 * 模型：Qwen/Qwen2.5-72B-Instruct
 * API 文档：https://docs.siliconflow.cn/cn/userguide/quickstart
 *
 * ============================================================
 * 安全提示（生产环境必读）：
 * 当前为原型版本，API Key 直接写在前端代码中。
 * 上线前务必：
 * 1. 将 API Key 移到后端环境变量中
 * 2. 由后端代理转发 AI 请求，前端不暴露 Key
 * 3. 增加请求频率限制和内容审核
 * ============================================================
 */
window.Assessment = window.Assessment || {};

Assessment.Config = Assessment.Config || {};
Assessment.Config.useAI = true;
Assessment.Config.aiModel = 'Qwen/Qwen2.5-72B-Instruct';
Assessment.Config.aiBaseUrl = 'https://api.siliconflow.cn/v1';
Assessment.Config.aiApiKey = 'sk-vlejqwddhtsfbzqpdgbfbasqlqzbclzenpljfgwqysllpazt';

Assessment.Report = (function () {

  /**
   * 主入口：生成完整报告
   */
  async function generateReport(scoringData, choiceAnswers, openAnswers) {
    if (Assessment.Config.useAI) {
      try {
        var aiTexts = await callAIReportAPI(scoringData, choiceAnswers, openAnswers);
        return mergeAIReport(scoringData, choiceAnswers, openAnswers, aiTexts);
      } catch (e) {
        console.warn('AI 接口调用失败，回退到本地规则生成：', e);
        return generateLocalReport(scoringData, choiceAnswers, openAnswers);
      }
    }
    return generateLocalReport(scoringData, choiceAnswers, openAnswers);
  }

  /**
   * 调用 SiliconFlow AI 接口
   * 发送评分数据和用户答案，让 AI 生成个性化报告文本
   */
  async function callAIReportAPI(scoringData, choiceAnswers, openAnswers) {
    var prompt = buildAIPrompt(scoringData, choiceAnswers, openAnswers);

    var response = await fetch(Assessment.Config.aiBaseUrl + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + Assessment.Config.aiApiKey
      },
      body: JSON.stringify({
        model: Assessment.Config.aiModel,
        messages: [
          {
            role: 'system',
            content: '你是一位专业的学生发展顾问，擅长根据学生的兴趣和行为表现，生成温暖、自然、有洞察力的能力分析报告。你的语言要亲切不生硬，像一个有经验又关心学生的老师在说话。请严格按照用户要求的JSON格式返回结果，不要添加任何其他文字。'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.8,
        max_tokens: 3000,
        stream: false
      })
    });

    if (!response.ok) {
      var errText = await response.text();
      throw new Error('AI API 返回状态码 ' + response.status + ': ' + errText);
    }

    var result = await response.json();

    if (!result.choices || !result.choices[0] || !result.choices[0].message) {
      throw new Error('AI 返回数据格式异常');
    }

    var content = result.choices[0].message.content;
    return parseAIResponse(content);
  }

  /**
   * 解析 AI 返回的 JSON
   * AI 可能在 JSON 前后加一些文字，需要提取纯 JSON
   */
  function parseAIResponse(content) {
    // 尝试直接解析
    try {
      return JSON.parse(content);
    } catch (e) {
      // 尝试从 markdown 代码块中提取
      var jsonMatch = content.match(/```(?:json)?\s*\n?([\s\S]*?)\n?\s*```/);
      if (jsonMatch) {
        try {
          return JSON.parse(jsonMatch[1]);
        } catch (e2) {
          // continue
        }
      }
      // 尝试找最外层 { }
      var braceMatch = content.match(/\{[\s\S]*\}/);
      if (braceMatch) {
        try {
          return JSON.parse(braceMatch[0]);
        } catch (e3) {
          // continue
        }
      }
      throw new Error('无法解析 AI 返回的 JSON: ' + content.substring(0, 200));
    }
  }

  /**
   * 将 AI 生成的文本与本地结构化数据合并
   */
  function mergeAIReport(scoringData, choiceAnswers, openAnswers, aiTexts) {
    var tags = scoringData.tags;
    var scores = scoringData.scores;
    var projects = scoringData.projects;
    var coursePath = scoringData.coursePath;

    var tagNames = tags.map(function (t) { return Assessment.Questions.tagProfiles[t].name; });
    var dimNames = Assessment.Questions.dimensionNames;
    var sortedDims = Object.keys(scores).sort(function (a, b) { return scores[b] - scores[a]; });
    var topDims = sortedDims.slice(0, 3).map(function (d) { return dimNames[d]; });

    // 用 AI 返回的文本，若某字段缺失则用本地生成兜底
    var localFallback = generateLocalReport(scoringData, choiceAnswers, openAnswers);

    return {
      tags: tags,
      tagNames: tagNames,
      scores: scores,
      conclusion: ensureArray(aiTexts.conclusion, localFallback.conclusion),
      studentSummary: aiTexts.studentSummary || localFallback.studentSummary,
      parentSummary: aiTexts.parentSummary || localFallback.parentSummary,
      evidence: aiTexts.evidence || localFallback.evidence,
      risks: ensureArray(aiTexts.risks, localFallback.risks),
      projects: projects,
      coursePath: coursePath,
      messageToStudent: aiTexts.messageToStudent || localFallback.messageToStudent,
      messageToParent: aiTexts.messageToParent || localFallback.messageToParent,
      topDims: topDims
    };
  }

  function ensureArray(val, fallback) {
    if (Array.isArray(val)) return val;
    if (typeof val === 'string' && val.length > 0) return [val];
    return fallback;
  }

  /**
   * 构建 AI Prompt
   */
  function buildAIPrompt(scoringData, choiceAnswers, openAnswers) {
    var dimNames = Assessment.Questions.dimensionNames;
    var tagNames = scoringData.tags.map(function (t) {
      return Assessment.Questions.tagProfiles[t].name;
    });

    var scoreDesc = Object.keys(scoringData.scores).map(function (dim) {
      return dimNames[dim] + ': ' + scoringData.scores[dim] + '分';
    }).join('、');

    var choiceDesc = choiceAnswers.map(function (a) {
      var q = Assessment.Questions.multipleChoice.find(function (q) { return q.id === a.questionId; });
      var opt = q ? q.options[a.optionIndex] : null;
      return '第' + a.questionId + '题「' + (q ? q.text : '') + '」→ 选择了「' + (opt ? opt.text : '未知') + '」';
    }).join('\n');

    var openDesc = openAnswers.map(function (a, i) {
      return '开放题' + (i + 1) + ': ' + (a || '未作答');
    }).join('\n');

    var tagDescs = scoringData.tags.map(function (t) {
      var p = Assessment.Questions.tagProfiles[t];
      return p.name + '（' + p.description + '）';
    }).join('、');

    var prompt =
      '请根据以下学生的测试数据，生成一份个性化的能力分析报告。\n\n' +
      '【学生标签】' + tagDescs + '\n\n' +
      '【各维度得分】' + scoreDesc + '\n\n' +
      '【选择题回答】\n' + choiceDesc + '\n\n' +
      '【自由回答】\n' + openDesc + '\n\n' +
      '请严格以如下JSON格式返回（不要有任何多余文字）：\n' +
      '{\n' +
      '  "conclusion": ["第1句结论", "第2句结论", "第3句结论"],\n' +
      '  "studentSummary": "给学生看的总结，100字以内，温暖自然，像一个懂他的朋友在说话",\n' +
      '  "parentSummary": "给家长看的总结，150字以内，理性专业，说明适合的学习方式",\n' +
      '  "evidence": "判断依据，自然语言描述（200字以内），说明这些判断来自哪些选择和回答，语气要像聊天不要像测评报告",\n' +
      '  "risks": ["风险1：学习可能遇到的困难（30字以内）", "风险2：（可选，如果没有就不要这个字段）"],\n' +
      '  "messageToStudent": "给学生的一段话，鼓励但不要空泛，结合他的具体特点来说（100字以内）",\n' +
      '  "messageToParent": "给家长的一段话，说明孩子适合什么学习方式，为什么项目式学习比单纯听课更适合他（150字以内）"\n' +
      '}\n\n' +
      '要求：\n' +
      '1. 语言要自然、有温度，不要像冷冰冰的测评报告\n' +
      '2. conclusion 要用3句完整的话，分别从不同角度概括\n' +
      '3. risks 要实际有用，不要过于笼统\n' +
      '4. 给学生的话要真诚鼓励，给家长的话要专业务实\n' +
      '5. evidence 要提到具体的选择和回答内容\n' +
      '6. 不要使用"建议""应该"这类生硬词汇，用更自然的表达';

    return prompt;
  }

  // ==================== 本地规则生成（AI 不可用时的兜底） ====================

  function generateLocalReport(scoringData, choiceAnswers, openAnswers) {
    var tags = scoringData.tags;
    var scores = scoringData.scores;
    var risks = scoringData.risks;
    var evidence = scoringData.evidence;
    var projects = scoringData.projects;
    var coursePath = scoringData.coursePath;
    var openAnswersClean = openAnswers.map(function (a) { return (a || '').trim(); });

    var tagNames = tags.map(function (t) { return Assessment.Questions.tagProfiles[t].name; });
    var dimNames = Assessment.Questions.dimensionNames;

    var sortedDims = Object.keys(scores).sort(function (a, b) {
      return scores[b] - scores[a];
    });
    var topDims = sortedDims.slice(0, 3).map(function (d) { return dimNames[d]; });

    var conclusion = generateConclusion(tagNames, topDims, scores);
    var studentSummary = generateStudentSummary(tagNames, topDims, openAnswersClean);
    var parentSummary = generateParentSummary(tagNames, topDims, scores);
    var evidenceText = generateEvidenceText(evidence, openAnswersClean, tagNames);
    var messageToStudent = generateMessageToStudent(tagNames, topDims, scores);
    var messageToParent = generateMessageToParent(tagNames, scores);

    return {
      tags: tags,
      tagNames: tagNames,
      scores: scores,
      conclusion: conclusion,
      studentSummary: studentSummary,
      parentSummary: parentSummary,
      evidence: evidenceText,
      risks: risks,
      projects: projects,
      coursePath: coursePath,
      messageToStudent: messageToStudent,
      messageToParent: messageToParent,
      topDims: topDims
    };
  }

  function generateConclusion(tagNames, topDims, scores) {
    var parts = [];
    if (tagNames.length > 0) {
      parts.push('你目前最突出的能力方向是「' + tagNames[0] + '」');
    }
    if (tagNames.length > 1) {
      parts.push('同时「' + tagNames[1] + '」也表现出了不错的潜力');
    }
    var maxDim = Object.keys(scores).sort(function (a, b) { return scores[b] - scores[a]; })[0];
    var dimNames = Assessment.Questions.dimensionNames;
    parts.push('在' + dimNames[maxDim] + '方面有比较明显的倾向，可以重点探索。');
    return parts;
  }

  function generateStudentSummary(tagNames, topDims, openAnswers) {
    var text = '从你的选择来看，你是一个';
    if (tagNames.length >= 2) {
      text += '兼具「' + tagNames[0] + '」和「' + tagNames[1] + '」特点的人。';
    } else {
      text += '比较典型的「' + tagNames[0] + '」。';
    }
    text += '你擅长' + topDims[0] + '和' + topDims[1] + '，';
    var hasAnswer = openAnswers.some(function (a) { return a.length > 5; });
    if (hasAnswer) {
      text += '而且你对自己喜欢的事情是有想法的。';
    } else {
      text += '接下来可以多尝试不同的方向。';
    }
    text += '选对方向，学习起来会又快又有成就感！';
    return text;
  }

  function generateParentSummary(tagNames, topDims, scores) {
    var primaryTag = tagNames[0] || '动手造物型';
    var text = '根据测评结果，您的孩子目前表现出较明显的「' + primaryTag + '」特征。';
    var persistence = scores.persistence || 0;
    var maxScore = Math.max.apply(null, Object.keys(scores).map(function (k) { return scores[k]; }));
    if (maxScore === 0) maxScore = 1;
    if (persistence / maxScore > 0.5) {
      text += '孩子的持续完成倾向较好，适合进行有一定深度的项目式学习。';
    } else {
      text += '孩子在持续完成方面还在发展，建议从短周期、快反馈的小项目入手，逐步培养深度学习的习惯。';
    }
    text += '项目式学习（PBL）比传统听课更适合这类孩子，因为能在动手过程中保持兴趣和动力。建议选择「' + topDims[0] + '」相关的课程方向作为起点。';
    return text;
  }

  function generateEvidenceText(evidence, openAnswers, tagNames) {
    var parts = [];
    if (evidence.length > 0) {
      parts.push('根据你在选择题中的表现：');
      evidence.forEach(function (e) {
        parts.push('面对「' + e.question.substring(0, 15) + '…」这个问题时，你选择了「' + e.choice.substring(0, 15) + '…」，这体现了你的' + e.dimension + '倾向。');
      });
    }
    var hasAnswer = openAnswers.some(function (a) { return a.length > 3; });
    if (hasAnswer) {
      parts.push('从你的自由回答中，也能看出你有自己的想法和关注点。');
      openAnswers.forEach(function (a) {
        if (a.length > 5) {
          parts.push('比如你说"' + a.substring(0, 25) + (a.length > 25 ? '…' : '') + '"，这说明你是有自我认知和表达能力的。');
        }
      });
    }
    if (parts.length === 0) {
      parts.push('综合你的所有选择，我们判断你在' + tagNames.join('、') + '方向有较好的潜力。');
    }
    return parts.join('\n');
  }

  function generateMessageToStudent(tagNames, topDims, scores) {
    var primary = tagNames[0] || '动手造物型';
    return '你身上有「' + primary + '」的潜质，这不是随便说的——你的每一个选择都指向了这个方向。' +
      '接下来最重要的不是"学什么最热门"，而是找到"做什么最顺手、最有感觉"。' +
      '你的' + topDims[0] + '能力是很好的起点，从这开始探索，你会发现学习其实可以很有意思。' +
      '记住：每个人都有自己擅长的方向，找到它比追赶别人更重要。';
  }

  function generateMessageToParent(tagNames, scores) {
    var primary = tagNames[0] || '动手造物型';
    var persistence = scores.persistence || 0;
    var maxScore = Math.max.apply(null, Object.keys(scores).map(function (k) { return scores[k]; }));
    if (maxScore === 0) maxScore = 1;
    var text = '您好。根据孩子的测评结果，他/她目前表现出较明显的「' + primary + '」特征。';
    text += '这意味着，相比被动听课，孩子更适合在"做中学"的环境下成长。';
    if (persistence / maxScore > 0.5) {
      text += '孩子的专注力和完成度较好，可以考虑有一定周期和深度的项目课程。';
    } else {
      text += '建议从短周期、能快速看到成果的小项目开始，建立信心后再逐步深入。';
    }
    text += '我们推荐的学习路径是：先探索兴趣方向，再逐步引入工具和方法，最终完成一个属于自己的完整作品。';
    text += '项目式学习能让孩子保持兴趣，同时培养解决问题和团队协作的能力。';
    return text;
  }

  return {
    generateReport: generateReport,
    buildAIPrompt: buildAIPrompt,
    callAIReportAPI: callAIReportAPI,
    generateLocalReport: generateLocalReport
  };

})();
