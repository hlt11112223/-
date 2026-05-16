/* ========================================
   app.js - 主控制器
   开机动画、仙缘赠签、随心一问、页面导航
   ======================================== */

const App = {
    _currentPage: 'home',

    /* ========================================
       开机动画（八卦阵）
       三阶段：慢旋6s → 加速发光4s → 金光爆发3s ≈ 13秒
       ======================================== */
    async runBootAnimation() {
        const overlay = document.getElementById('bootOverlay');
        if (!overlay) return;

        // 今天已看过则跳过（但赠签逻辑独立）
        const last = localStorage.getItem('tjg_boot_date');
        const today = new Date().toISOString().slice(0, 10);
        if (last === today) {
            overlay.style.display = 'none';
            document.getElementById('baguaBg').classList.add('visible');
            return;
        }

        // 阶段1：缓慢旋转 6秒
        overlay.classList.add('phase-1');
        await this._wait(6000);

        // 阶段2：加速发光 4秒
        overlay.classList.remove('phase-1');
        overlay.classList.add('phase-2');
        await this._wait(4000);

        // 阶段3：金光爆发 3秒
        overlay.classList.remove('phase-2');
        overlay.classList.add('phase-3');
        await this._wait(3000);

        localStorage.setItem('tjg_boot_date', today);
        overlay.classList.add('hide');
        await this._wait(1500);
        overlay.style.display = 'none';

        // 显示常驻八卦背景
        document.getElementById('baguaBg').classList.add('visible');

        // 赠签逻辑已移到 init() 中统一处理
    },

    /* ========================================
       仙缘赠签
       ======================================== */
    showGiftPrompt() {
        if (Storage.hasGiftToday()) return;
        const prompt = document.getElementById('giftPrompt');
        if (prompt) prompt.classList.add('show');
    },

    acceptGift() {
        const prompt = document.getElementById('giftPrompt');
        if (prompt) { prompt.classList.remove('show'); setTimeout(() => prompt.style.display = 'none', 400); }

        const record = Daily.drawOne();
        record.gifted = true;
        record.giftNote = '仙缘赠签';
        Storage.addQianRecord(record);
        Storage.markGifted(); // 标记已赠过，不再重复触发

        setTimeout(() => Daily.showResult(record), 500);
    },

    /* ========================================
       随心一问 - 占卜功能
       ======================================== */
    openAsk() {
        const modal = document.getElementById('askModal');
        if (modal) { modal.classList.add('show'); document.getElementById('askInput').value = ''; }
        // 播放灵气特效
        this.playQiBurst();
    },

    closeAsk() {
        const modal = document.getElementById('askModal');
        if (modal) modal.classList.remove('show');
    },

    async submitAsk() {
        const input = document.getElementById('askInput');
        const question = input.value.trim();
        if (!question) { alert('请说出你的疑虑'); return; }

        this.closeAsk();

        const systemPrompt = `你是一位精通周易八卦的仙道大师，学贯古今，深谙易理。用户通过「随心一问」向你求测，你需要结合周易卦理、命理智慧，给出古风文雅、有仙气的解答。`;

        const userPrompt = `
用户通过「随心一问」求测，问题如下：

${question}

请结合周易卦理，为用户给出解答。

请严格按照以下格式输出：

## 卦理分析
（根据所问之事，起卦分析，引用易经卦辞）

## 问题剖析
（分析用户问题的核心所在）

## 运势指引
（给出方向性的指引和建议）

## 宜忌提示
（分「宜」和「忌」列出）

## 仙缘寄语
（给出一段古风、仙气的寄语，有命理感）

文案要求：
1. 古风文雅，有仙气飘飘的感觉
2. 引用易经原文卦辞更佳
3. 既有命理感，又给出实际建议
4. 不少于400字
`;

        try {
            const result = await Api.chat(systemPrompt, userPrompt, '卦理推演中...');
            const record = {
                id: Storage.genId(), timestamp: Date.now(), date: Storage.today(),
                input: { question },
                result,
            };
            Storage.addAskRecord(record);

            const html = `
                <div class="result-header">
                    <div class="result-title">随心一问</div>
                    <div class="result-subtitle">所问：${question}</div>
                </div>
                <div class="result-section">
                    <div class="result-text">${result.replace(/\n/g,'<br>')}</div>
                </div>
                <div class="result-date">问卜时间：${Storage.formatDateTime(record.timestamp)}</div>
            `;
            this.showResultModal(html);
        } catch (err) { alert(err.message); }
    },

    /* ========================================
       灵气扩散特效
       ======================================== */
    playQiBurst() {
        const burst = document.getElementById('qiBurst');
        if (!burst) return;
        burst.classList.remove('active');
        void burst.offsetWidth;
        burst.classList.add('active');
        setTimeout(() => burst.classList.remove('active'), 1000);
    },

    /* ========================================
       仙气粒子
       ======================================== */
    initParticles() {
        const container = document.getElementById('particles');
        if (!container) return;
        for (let i = 0; i < 25; i++) {
            const p = document.createElement('div');
            p.className = 'particle';
            p.style.left = Math.random() * 100 + '%';
            p.style.animationDuration = (10 + Math.random() * 15) + 's';
            p.style.animationDelay = (Math.random() * 12) + 's';
            const size = (2 + Math.random() * 3) + 'px';
            p.style.width = size;
            p.style.height = size;
            p.style.background = Math.random() > 0.4
                ? 'radial-gradient(circle,rgba(100,180,255,.6),transparent)'
                : 'radial-gradient(circle,rgba(201,169,110,.5),transparent)';
            container.appendChild(p);
        }
    },

    /* ========================================
       页面导航
       ======================================== */
    navigate(page) {
        // 隐藏所有页面
        document.querySelectorAll('.page').forEach(p => {
            if (p.classList.contains('active')) {
                p.style.opacity = '0';
                setTimeout(() => { p.classList.remove('active'); p.style.opacity = ''; }, 300);
            }
        });

        setTimeout(() => {
            const target = document.getElementById('page' + page.charAt(0).toUpperCase() + page.slice(1));
            if (target) {
                target.classList.add('active');
                target.classList.add('fade-in');
                setTimeout(() => target.classList.remove('fade-in'), 500);
            }
            this._currentPage = page;
            if (page === 'daily') Daily.updateUI();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 300);
    },

    goHome() { this.navigate('home'); },

    /* ========================================
       弹窗管理
       ======================================== */
    showResultModal(html) {
        document.getElementById('resultBody').innerHTML = html;
        this._showModal('result');
    },

    showHistoryModal(html) {
        document.getElementById('historyBody').innerHTML = html;
        this._showModal('history');
    },

    _showModal(name) {
        const modal = document.getElementById('modal' + name.charAt(0).toUpperCase() + name.slice(1));
        if (modal) { modal.classList.remove('hidden'); requestAnimationFrame(() => modal.classList.add('show')); document.body.style.overflow = 'hidden'; }
    },

    closeModal(name) {
        const modal = document.getElementById('modal' + name.charAt(0).toUpperCase() + name.slice(1));
        if (modal) { modal.classList.remove('show'); setTimeout(() => { modal.classList.add('hidden'); document.body.style.overflow = ''; }, 300); }
    },

    /* ========================================
       设置
       ======================================== */
    showSettings() {
        const cfg = Storage.getConfig();
        document.getElementById('cfgApiKey').value = cfg.apiKey || '';
        document.getElementById('cfgBaseUrl').value = cfg.baseUrl || '';
        const std = ['gpt-4o-mini','gpt-4o','gpt-4-turbo','gpt-3.5-turbo'];
        if (cfg.model && !std.includes(cfg.model)) {
            document.getElementById('cfgModel').value = 'custom';
            document.getElementById('cfgCustomModel').value = cfg.model;
            document.getElementById('customModelWrap').classList.remove('hidden');
        } else {
            document.getElementById('cfgModel').value = cfg.model || 'gpt-4o-mini';
            document.getElementById('cfgCustomModel').value = '';
            document.getElementById('customModelWrap').classList.add('hidden');
        }
        document.getElementById('testResult').classList.add('hidden');
        this._showModal('settings');
    },

    toggleCustomModel() {
        document.getElementById('customModelWrap').classList.toggle('hidden', document.getElementById('cfgModel').value !== 'custom');
    },

    async testApi() {
        const btn = event.target;
        const result = document.getElementById('testResult');
        btn.disabled = true; btn.textContent = '测试中...'; result.classList.add('hidden');
        const cfg = {
            apiKey: document.getElementById('cfgApiKey').value.trim(),
            baseUrl: document.getElementById('cfgBaseUrl').value.trim(),
            model: document.getElementById('cfgModel').value === 'custom' ? document.getElementById('cfgCustomModel').value.trim() : document.getElementById('cfgModel').value,
        };
        Storage.saveConfig(cfg);
        try {
            const res = await fetch(`${(cfg.baseUrl || 'https://api.openai.com/v1').replace(/\/+$/,'')}/chat/completions`, {
                method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${cfg.apiKey}` },
                body: JSON.stringify({ model: cfg.model, messages: [{ role: 'user', content: '你好' }], max_tokens: 50 }),
            });
            if (res.ok) { result.className = 'mt-2 p-2 rounded-lg text-sm font-song bg-green-50 text-green-800 border border-green-200'; result.textContent = '连接成功！'; }
            else { const t = await res.text().catch(()=>''); let m = `HTTP ${res.status}`; try { m = JSON.parse(t)?.error?.message || m; } catch{} result.className = 'mt-2 p-2 rounded-lg text-sm font-song bg-red-50 text-red-800 border border-red-200'; result.textContent = `失败 (${res.status})：${m}`; }
        } catch (err) { result.className = 'mt-2 p-2 rounded-lg text-sm font-song bg-red-50 text-red-800 border border-red-200'; result.textContent = `网络错误：${err.message}`; }
        result.classList.remove('hidden'); btn.disabled = false; btn.textContent = '测试连接';
    },

    saveSettings() {
        const ms = document.getElementById('cfgModel').value;
        const cfg = {
            apiKey: document.getElementById('cfgApiKey').value.trim(),
            baseUrl: document.getElementById('cfgBaseUrl').value.trim(),
            model: ms === 'custom' ? document.getElementById('cfgCustomModel').value.trim() : ms,
        };
        if (!cfg.model) { alert('请选择模型'); return; }
        Storage.saveConfig(cfg);
        this.closeModal('settings');
    },

    /* ========================================
       历史记录
       ======================================== */
    showHistory() {
        const all = Storage.getAllRecords();
        if (!all.length) { this.showHistoryModal('<div class="history-empty">暂无任何记录</div>'); return; }
        const types = ['每日求签','仙缘赠签','数字起卦','八字简测','姻缘测算','事业运势','流年占卜','学业前程','健康运势','抉择解惑','随心一问'];
        const tabs = types.map(t => `<button class="history-tab" onclick="App.filterHistory('${t}')">${t}</button>`).join('');
        const items = all.map(r => `
            <div class="history-item" data-type="${r._type}" onclick="App.viewRecord('${r._key}','${r.id}')">
                <div class="history-item-date">${r._icon} ${Storage.formatDate(r.date || r.timestamp)}</div>
                <div class="history-item-info">
                    <div class="history-item-type">${r._type}</div>
                    <div class="history-item-title">${this._getTitle(r)}</div>
                </div>
            </div>
        `).join('');
        this.showHistoryModal(`
            <h2 class="font-kai text-xl text-center mb-3" style="color:rgba(100,180,255,.9)">历史记录</h2>
            <div class="history-tabs"><button class="history-tab active" onclick="App.filterHistory('all')">全部</button>${tabs}</div>
            <div id="historyItems">${items}</div>
            <button class="history-clear" onclick="if(confirm('确定清除所有记录？')){Storage.clearAll();App.closeModal('history');}">清除全部</button>
        `);
    },

    filterHistory(type) {
        const items = document.querySelectorAll('#historyItems .history-item');
        const tabs = document.querySelectorAll('.history-tab');
        tabs.forEach(t => t.classList.remove('active'));
        event.target.classList.add('active');
        items.forEach(item => { item.style.display = (type === 'all' || item.dataset.type === type) ? '' : 'none'; });
    },

    viewRecord(key, id) {
        const map = {
            tjg_qian: [Storage.getQianRecords, Daily.showResult],
            tjg_gua: [Storage.getGuaRecords, Gua.showResult],
            tjg_bazi: [Storage.getBaziRecords, Bazi.showResult],
            tjg_marriage: [Storage.getMarriageRecords, Marriage.showResult],
            tjg_career: [Storage.getCareerRecords, Career.showResult],
            tjg_yearly: [Storage.getYearlyRecords, Yearly.showResult],
            tjg_study: [Storage.getStudyRecords, Study.showResult],
            tjg_health: [Storage.getHealthRecords, Health.showResult],
            tjg_choice: [Storage.getChoiceRecords, Choice.showResult],
            tjg_ask: [Storage.getAskRecords, null],
        };
        const m = map[key];
        if (!m) return;
        const records = m[0].call(Storage);
        const record = records.find(r => r.id === id);
        if (!record) return;
        this.closeModal('history');
        setTimeout(() => {
            if (m[1]) { m[1](record); }
            else {
                // 随心一问
                const html = `
                    <div class="result-header"><div class="result-title">随心一问</div><div class="result-subtitle">所问：${record.input.question}</div></div>
                    <div class="result-section"><div class="result-text">${record.result.replace(/\n/g,'<br>')}</div></div>
                    <div class="result-date">问卜时间：${Storage.formatDateTime(record.timestamp)}</div>
                `;
                this.showResultModal(html);
            }
        }, 300);
    },

    _getTitle(r) {
        switch (r._key) {
            case 'tjg_qian': return (r.gifted ? '✦ ' : '') + (r.title || '');
            case 'tjg_gua': return `数字 ${r.input?.num || ''}`;
            case 'tjg_bazi': return `${r.input?.year || ''}年生`;
            case 'tjg_marriage': return `${r.input?.mYear || ''} & ${r.input?.fYear || ''}`;
            case 'tjg_career': return r.input?.direction || '';
            case 'tjg_yearly': return `${r.input?.target || ''}年`;
            case 'tjg_study': return `${r.input?.level || ''} · ${r.input?.direction || ''}`;
            case 'tjg_health': return r.input?.focus || '';
            case 'tjg_choice': return r.input?.type || '';
            case 'tjg_ask': return r.input?.question?.slice(0, 15) || '';
            default: return '';
        }
    },

    /* ========================================
       工具
       ======================================== */
    _wait(ms) { return new Promise(r => setTimeout(r, ms)); },

    /* ========================================
       初始化
       ======================================== */
    init() {
        const overlay = document.getElementById('loadingOverlay') || document.getElementById('bootOverlay');
        const app = document.getElementById('app') || document.querySelector('.page.active');

        this.initParticles();

        // 运行开机动画（内部会判断是否跳过）
        this.runBootAnimation();

        // 无论动画是否跳过，都检查赠签（延迟等动画结束或跳过后执行）
        setTimeout(() => {
            if (!Storage.hasGiftToday()) {
                this.showGiftPrompt();
            }
        }, 2000);

        // 点击弹窗背景关闭
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', e => { if (e.target === modal) this.closeModal(modal.id.replace('modal','').toLowerCase()); });
        });

        // ESC关闭
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape') {
                ['result','history','settings'].forEach(n => {
                    const m = document.getElementById('modal' + n.charAt(0).toUpperCase() + n.slice(1));
                    if (m && !m.classList.contains('hidden')) this.closeModal(n);
                });
                this.closeAsk();
            }
        });

        Daily.updateUI();

        if (!Api.isConfigured()) {
            setTimeout(() => {
                const tip = document.createElement('div');
                tip.className = 'fixed bottom-4 left-1/2 -translate-x-1/2 z-[2000] px-4 py-2 rounded-lg font-song text-xs cursor-pointer';
                tip.style.cssText = 'background:rgba(10,22,40,.95);color:rgba(100,180,255,.6);border:1px solid rgba(100,180,255,.15);';
                tip.innerHTML = '首次使用请设置 API Key';
                tip.onclick = () => { App.showSettings(); tip.remove(); };
                document.body.appendChild(tip);
                setTimeout(() => { if (tip.parentNode) { tip.style.transition = 'opacity 1s'; tip.style.opacity = '0'; setTimeout(() => tip.remove(), 1000); } }, 8000);
            }, 3000);
        }
    },
};

document.addEventListener('DOMContentLoaded', () => App.init());
