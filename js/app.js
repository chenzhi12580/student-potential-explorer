/**
 * 森联学生未来能力探索系统 - 主控制器
 *
 * 管理页面流转、用户交互、状态管理
 */
window.Assessment = window.Assessment || {};

Assessment.App = (function () {

  // ==================== 应用状态 ====================
  var state = {
    currentStep: 'home',          // home | question | open | analyzing | result
    currentQuestionIndex: 0,      // 当前选择题索引 (0-11)
    currentOpenIndex: 0,          // 当前开放题索引 (0-2)
    choiceAnswers: [],            // [{questionId, optionIndex}]
    openAnswers: ['', '', ''],    // 开放题文本答案
    report: null                  // 最终报告数据
  };

  var totalQuestions = 12;
  var totalOpen = 3;

  // ==================== 初始化 ====================
  function init() {
    showStep('home');
    bindGlobalEvents();
  }

  function bindGlobalEvents() {
    document.getElementById('btn-start').addEventListener('click', startTest);
    document.getElementById('btn-prev-choice').addEventListener('click', prevChoiceQuestion);
    document.getElementById('btn-prev-open').addEventListener('click', prevOpenQuestion);
    document.getElementById('btn-restart').addEventListener('click', restartTest);
  }

  // ==================== 页面步骤管理 ====================
  function showStep(step) {
    var steps = ['home', 'question', 'open', 'analyzing', 'result'];
    steps.forEach(function (s) {
      var el = document.getElementById('step-' + s);
      if (el) {
        el.style.display = (s === step) ? 'block' : 'none';
      }
    });

    state.currentStep = step;
    window.scrollTo(0, 0);

    if (step === 'question') {
      renderChoiceQuestion();
    } else if (step === 'open') {
      renderOpenQuestion();
    }
  }

  // ==================== 选择题渲染 ====================
  function startTest() {
    state.choiceAnswers = [];
    state.openAnswers = ['', '', ''];
    state.currentQuestionIndex = 0;
    state.currentOpenIndex = 0;
    state.report = null;
    showStep('question');
  }

  function renderChoiceQuestion() {
    var idx = state.currentQuestionIndex;
    var questions = Assessment.Questions.multipleChoice;
    var q = questions[idx];

    // 更新进度
    var progress = ((idx + 1) / (totalQuestions + totalOpen)) * 100;
    updateProgress(progress);
    updateStepText('选择题 ' + (idx + 1) + ' / ' + totalQuestions);

    // 渲染题目
    var container = document.getElementById('choice-container');
    var html = '<div class="question-card fade-in">';
    html += '<div class="question-number">第 ' + (idx + 1) + ' 题</div>';
    html += '<h2 class="question-text">' + escapeHtml(q.text) + '</h2>';
    html += '<div class="options-list">';

    q.options.forEach(function (opt, i) {
      var selected = isChoiceSelected(q.id, i);
      html += '<div class="option-item' + (selected ? ' selected' : '') + '" data-qid="' + q.id + '" data-oidx="' + i + '">';
      html += '<span class="option-label">' + opt.label + '</span>';
      html += '<span class="option-text">' + escapeHtml(opt.text) + '</span>';
      html += '</div>';
    });

    html += '</div></div>';
    container.innerHTML = html;

    // 绑定选项点击事件
    var optionItems = container.querySelectorAll('.option-item');
    optionItems.forEach(function (item) {
      item.addEventListener('click', function () {
        handleChoiceSelect(
          parseInt(this.getAttribute('data-qid')),
          parseInt(this.getAttribute('data-oidx'))
        );
      });
    });

    // 显示/隐藏上一步按钮
    document.getElementById('btn-prev-choice').style.display = idx > 0 ? 'inline-flex' : 'none';
  }

  function isChoiceSelected(questionId, optionIndex) {
    return state.choiceAnswers.some(function (a) {
      return a.questionId === questionId && a.optionIndex === optionIndex;
    });
  }

  function handleChoiceSelect(questionId, optionIndex) {
    // 更新或添加答案
    var existing = state.choiceAnswers.findIndex(function (a) {
      return a.questionId === questionId;
    });

    if (existing !== -1) {
      state.choiceAnswers[existing].optionIndex = optionIndex;
    } else {
      state.choiceAnswers.push({ questionId: questionId, optionIndex: optionIndex });
    }

    // 添加选中动画
    var items = document.querySelectorAll('.option-item');
    items.forEach(function (item) {
      item.classList.remove('selected');
      if (parseInt(item.getAttribute('data-oidx')) === optionIndex) {
        item.classList.add('selected');
      }
    });

    // 延迟后自动进入下一题
    setTimeout(function () {
      if (state.currentQuestionIndex < totalQuestions - 1) {
        state.currentQuestionIndex++;
        renderChoiceQuestion();
      } else {
        // 选择题完成，进入开放题
        state.currentOpenIndex = 0;
        showStep('open');
      }
    }, 350);
  }

  function prevChoiceQuestion() {
    if (state.currentQuestionIndex > 0) {
      state.currentQuestionIndex--;
      renderChoiceQuestion();
    }
  }

  // ==================== 开放题渲染 ====================
  function renderOpenQuestion() {
    var idx = state.currentOpenIndex;
    var questions = Assessment.Questions.openEnded;
    var q = questions[idx];

    var progress = ((totalQuestions + idx + 1) / (totalQuestions + totalOpen)) * 100;

    // 开放题使用独立的进度条元素
    var barOpen = document.getElementById('progress-bar-open');
    var textOpen = document.getElementById('progress-text-open');
    var stepTextOpen = document.getElementById('step-text-open');
    if (barOpen) barOpen.style.width = progress + '%';
    if (textOpen) textOpen.textContent = Math.round(progress) + '%';
    if (stepTextOpen) stepTextOpen.textContent = '自由回答 ' + (idx + 1) + ' / ' + totalOpen;

    var container = document.getElementById('open-container');
    var html = '<div class="question-card fade-in">';
    html += '<div class="question-number">自由回答 ' + (idx + 1) + '</div>';
    html += '<h2 class="question-text">' + escapeHtml(q.text) + '</h2>';
    html += '<div class="open-input-wrap">';
    html += '<textarea class="open-textarea" id="open-textarea" maxlength="' + q.maxLength + '" placeholder="' + escapeHtml(q.placeholder) + '">' + escapeHtml(state.openAnswers[idx] || '') + '</textarea>';
    html += '<div class="char-count"><span id="char-current">' + (state.openAnswers[idx] || '').length + '</span> / ' + q.maxLength + ' 字</div>';
    html += '</div>';
    html += '<button class="btn btn-primary btn-next-open" id="btn-next-open">';
    html += (idx < totalOpen - 1) ? '下一题' : '提交，生成报告';
    html += '</button>';
    html += '</div>';
    container.innerHTML = html;

    var textarea = document.getElementById('open-textarea');
    var charCurrent = document.getElementById('char-current');

    textarea.addEventListener('input', function () {
      charCurrent.textContent = this.value.length;
      state.openAnswers[idx] = this.value;
    });

    document.getElementById('btn-next-open').addEventListener('click', function () {
      state.openAnswers[idx] = textarea.value;
      if (idx < totalOpen - 1) {
        state.currentOpenIndex++;
        renderOpenQuestion();
      } else {
        startAnalysis();
      }
    });

    // 显示/隐藏上一步
    document.getElementById('btn-prev-open').style.display = (idx > 0 || state.currentQuestionIndex > 0) ? 'inline-flex' : 'none';
  }

  function prevOpenQuestion() {
    if (state.currentOpenIndex > 0) {
      state.currentOpenIndex--;
      renderOpenQuestion();
    } else if (state.currentQuestionIndex > 0) {
      state.currentQuestionIndex = totalQuestions - 1;
      showStep('question');
    }
  }

  // ==================== 分析阶段 ====================
  async function startAnalysis() {
    showStep('analyzing');
    startAnalysisAnimation();

    // 确保选择题答案按题目顺序排列且完整
    var orderedAnswers = [];
    for (var i = 0; i < totalQuestions; i++) {
      var qId = Assessment.Questions.multipleChoice[i].id;
      var found = state.choiceAnswers.find(function (a) { return a.questionId === qId; });
      if (found) {
        orderedAnswers.push(found);
      }
    }

    // 运行评分（本地即时完成）
    var scoringResult = Assessment.Scoring.runFullScoring(orderedAnswers, state.openAnswers);

    // AI 生成报告与最少等待时间并行执行
    var minDelay = delay(2500);

    try {
      state.report = await Assessment.Report.generateReport(scoringResult, orderedAnswers, state.openAnswers);
    } catch (e) {
      console.error('报告生成失败：', e);
      state.report = Assessment.Report.generateLocalReport(scoringResult, orderedAnswers, state.openAnswers);
    }

    // 确保动画至少播放 2.5 秒
    await minDelay;

    stopAnalysisAnimation();
    showStep('result');
    renderResult();
  }

  function startAnalysisAnimation() {
    var texts = [
      '正在分析你的选择倾向…',
      '正在计算能力维度…',
      '正在匹配学习路径…',
      '正在生成你的未来能力画像…',
      '即将完成…'
    ];

    var textEl = document.getElementById('analysis-text');
    var textIdx = 0;

    function nextText() {
      if (state.currentStep !== 'analyzing') return;
      textIdx = (textIdx + 1) % texts.length;
      textEl.textContent = texts[textIdx];
    }

    state._analysisInterval = setInterval(nextText, 1200);
    textEl.textContent = texts[0];
  }

  function stopAnalysisAnimation() {
    if (state._analysisInterval) {
      clearInterval(state._analysisInterval);
      state._analysisInterval = null;
    }
  }

  // ==================== 结果页渲染 ====================
  function renderResult() {
    if (!state.report) return;

    var report = state.report;

    // 渲染标签
    renderTags(report);

    // 渲染结论
    document.getElementById('result-conclusion').innerHTML = report.conclusion.map(function (c) {
      return '<p>' + escapeHtml(c) + '</p>';
    }).join('');

    // 渲染能力维度
    renderDimensions(report.scores);

    // 渲染证据
    document.getElementById('result-evidence').innerHTML = '<p>' + escapeHtml(report.evidence).replace(/\n/g, '<br>') + '</p>';

    // 渲染推荐项目
    renderProjects(report.projects);

    // 渲染风险
    document.getElementById('result-risks').innerHTML = report.risks.map(function (r) {
      return '<div class="risk-item"><span class="risk-icon">!</span><span>' + escapeHtml(r) + '</span></div>';
    }).join('');

    // 渲染给学生的话
    document.getElementById('result-student-msg').innerHTML = '<p>' + escapeHtml(report.messageToStudent) + '</p>';

    // 渲染给家长的话
    document.getElementById('result-parent-msg').innerHTML = '<p>' + escapeHtml(report.messageToParent) + '</p>';

    // 渲染课程路径
    renderCoursePath(report.coursePath);

    // 绑定标签页切换
    bindTabSwitch();
  }

  function renderTags(report) {
    var container = document.getElementById('result-tags');
    var html = '';
    report.tags.forEach(function (tagKey) {
      var profile = Assessment.Questions.tagProfiles[tagKey];
      if (profile) {
        html += '<div class="tag-card" style="border-color:' + profile.color + '">';
        html += '<div class="tag-name" style="color:' + profile.color + '">' + escapeHtml(profile.name) + '</div>';
        html += '<div class="tag-desc">' + escapeHtml(profile.description) + '</div>';
        html += '<div class="tag-suitable">' + escapeHtml(profile.suitable) + '</div>';
        html += '</div>';
      }
    });
    container.innerHTML = html;
  }

  function renderDimensions(scores) {
    var container = document.getElementById('result-dimensions');
    var dimNames = Assessment.Questions.dimensionNames;
    var maxScore = Math.max.apply(null, Object.keys(scores).map(function (k) { return scores[k]; }));
    if (maxScore === 0) maxScore = 1;

    var html = '';
    var dims = Assessment.Scoring.DIMENSIONS;

    dims.forEach(function (dim) {
      var score = scores[dim] || 0;
      var pct = Math.round((score / maxScore) * 100);
      var barColor = pct > 70 ? '#3B82F6' : (pct > 40 ? '#60A5FA' : '#CBD5E1');

      html += '<div class="dimension-row">';
      html += '<div class="dim-label">' + escapeHtml(dimNames[dim]) + '</div>';
      html += '<div class="dim-bar-wrap">';
      html += '<div class="dim-bar" style="width:' + pct + '%;background:' + barColor + '"></div>';
      html += '</div>';
      html += '<div class="dim-score">' + score + '</div>';
      html += '</div>';
    });

    container.innerHTML = html;
  }

  function renderProjects(projects) {
    var container = document.getElementById('result-projects');
    var html = '';
    projects.forEach(function (p, i) {
      html += '<div class="project-card">';
      html += '<div class="project-num">' + (i + 1) + '</div>';
      html += '<div class="project-info">';
      html += '<div class="project-name">' + escapeHtml(p.name) + '</div>';
      html += '<div class="project-desc">' + escapeHtml(p.desc) + '</div>';
      html += '</div>';
      html += '</div>';
    });
    container.innerHTML = html;
  }

  function renderCoursePath(coursePath) {
    var container = document.getElementById('result-course-path');
    var steps = [
      { key: 'entry', label: '入门阶段', icon: '1' },
      { key: 'advanced', label: '进阶阶段', icon: '2' },
      { key: 'showcase', label: '成果展示', icon: '3' }
    ];

    var html = '<div class="course-path">';
    steps.forEach(function (step, i) {
      html += '<div class="course-step">';
      html += '<div class="course-step-num">' + step.icon + '</div>';
      html += '<div class="course-step-content">';
      html += '<div class="course-step-label">' + step.label + '</div>';
      html += '<div class="course-step-text">' + escapeHtml(coursePath[step.key]) + '</div>';
      html += '</div>';
      if (i < steps.length - 1) {
        html += '<div class="course-step-connector"></div>';
      }
      html += '</div>';
    });
    html += '</div>';
    container.innerHTML = html;
  }

  // ==================== 标签页切换 ====================
  var _tabSwitchBound = false;

  function bindTabSwitch() {
    if (_tabSwitchBound) return;
    _tabSwitchBound = true;

    var tabs = document.querySelectorAll('.result-tab');
    var panels = document.querySelectorAll('.result-panel');

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var target = this.getAttribute('data-tab');
        tabs.forEach(function (t) { t.classList.remove('active'); });
        panels.forEach(function (p) { p.classList.remove('active'); });
        this.classList.add('active');
        document.getElementById('panel-' + target).classList.add('active');
      });
    });
  }

  // ==================== 重新测试 ====================
  function restartTest() {
    stopAnalysisAnimation();
    _tabSwitchBound = false;
    state.choiceAnswers = [];
    state.openAnswers = ['', '', ''];
    state.currentQuestionIndex = 0;
    state.currentOpenIndex = 0;
    state.report = null;
    showStep('home');
  }

  // ==================== UI 辅助函数 ====================
  function updateProgress(pct) {
    var bar = document.getElementById('progress-bar');
    var text = document.getElementById('progress-text');
    if (bar) bar.style.width = pct + '%';
    if (text) text.textContent = Math.round(pct) + '%';
  }

  function updateStepText(text) {
    var el = document.getElementById('step-text');
    if (el) el.textContent = text;
  }

  function escapeHtml(str) {
    if (!str) return '';
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function delay(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  // ==================== DOM Ready ====================
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return {
    getState: function () { return state; },
    restart: restartTest
  };

})();
