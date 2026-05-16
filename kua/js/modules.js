/* ========================================
   modules.js - 所有测算模块
   包含：数字起卦、八字简测、姻缘测算、事业运势、流年占卜
   ======================================== */

/* ========================================
   梅花易数 - 核心工具
   ======================================== */
const Meihua = {
    /* 先天八卦对应数字 */
    BAGUA: ['','乾☰','兑☱','离☲','震☳','巽☴','坎☵','艮☶','坤☷'],
    BAGUA_NAME: ['','乾','兑','离','震','巽','坎','艮','坤'],
    BAGUA_WUXING: ['','金','金','火','木','木','水','土','土'],
    /* 地支时辰数 */
    DIZHI_HOUR: {
        '子时':1,'丑时':2,'寅时':3,'卯时':4,'辰时':5,'巳时':6,
        '午时':7,'未时':8,'申时':9,'酉时':10,'戌时':11,'亥时':12,
        '子时(23-01)':1,'丑时(01-03)':2,'寅时(03-05)':3,'卯时(05-07)':4,
        '辰时(07-09)':5,'巳时(09-11)':6,'午时(11-13)':7,'未时(13-15)':8,
        '申时(15-17)':9,'酉时(17-19)':10,'戌时(19-21)':11,'亥时(21-23)':12,
    },

    /**
     * 根据数字和时辰计算卦象
     * @param {number} num - 用户输入/随机数字
     * @param {number} hourNum - 时辰数 (1-12)
     * @returns {object} 卦象信息
     */
    calcGua(num, hourNum) {
        // 上卦 = 数字 ÷ 8 取余
        let upperRem = num % 8;
        if (upperRem === 0) upperRem = 8;
        // 下卦 = (数字 + 时辰数) ÷ 8 取余
        let lowerRem = (num + hourNum) % 8;
        if (lowerRem === 0) lowerRem = 8;
        // 动爻 = (数字 + 时辰数) ÷ 6 取余
        let changeLine = (num + hourNum) % 6;
        if (changeLine === 0) changeLine = 6;

        // 本卦
        const benUpper = upperRem;
        const benLower = lowerRem;
        // 变卦：动爻所在的卦，该爻变（阳变阴、阴变阳）
        // 简化处理：记录动爻位置和本卦信息，由AI解读
        const isUpperChange = changeLine > 3; // 4-6爻在上卦
        const bianUpper = isUpperChange ? this._changeTrigram(benUpper) : benUpper;
        const bianLower = isUpperChange ? benLower : this._changeTrigram(benLower);

        return {
            num,
            hourNum,
            upperRem,
            lowerRem,
            changeLine,
            benGua: `${this.BAGUA_NAME[benUpper]}上${this.BAGUA_NAME[benLower]}下`,
            benGuaSymbol: `${this.BAGUA[benUpper]} ${this.BAGUA[benLower]}`,
            bianGua: `${this.BAGUA_NAME[bianUpper]}上${this.BAGUA_NAME[bianLower]}下`,
            bianGuaSymbol: `${this.BAGUA[bianUpper]} ${this.BAGUA[bianLower]}`,
            benUpperWuxing: this.BAGUA_WUXING[benUpper],
            benLowerWuxing: this.BAGUA_WUXING[benLower],
            changeLineDesc: `第${changeLine}爻动`,
        };
    },

    /**
     * 变卦：简单翻转卦象（1↔8, 2↔7, 3↔6, 4↔5 不精确，由AI补充分析）
     */
    _changeTrigram(idx) {
        // 实际梅花易数中变爻需逐爻分析，这里简化处理
        const map = {1:4,2:3,3:2,4:1,5:8,6:7,7:6,8:5};
        return map[idx] || idx;
    },

    /**
     * 获取当前时辰地支名
     */
    getCurrentHourName() {
        const h = new Date().getHours();
        if (h >= 23 || h < 1) return '子时';
        if (h < 3) return '丑时';
        if (h < 5) return '寅时';
        if (h < 7) return '卯时';
        if (h < 9) return '辰时';
        if (h < 11) return '巳时';
        if (h < 13) return '午时';
        if (h < 15) return '未时';
        if (h < 17) return '申时';
        if (h < 19) return '酉时';
        if (h < 21) return '戌时';
        return '亥时';
    },
};


/* ========================================
   数字起卦模块
   ======================================== */
const Gua = {
    _randomNum: null,

    toggleMode() {
        const mode = document.querySelector('input[name="guaMode"]:checked').value;
        document.getElementById('guaManualInput').classList.toggle('hidden', mode !== 'manual');
        // 重置状态
        document.getElementById('guaRandomResult').classList.add('hidden');
        document.getElementById('btnGuaSubmit').classList.add('hidden');
        this._randomNum = null;
    },

    doRandom() {
        this._randomNum = Math.floor(Math.random() * 99) + 1; // 1-99
        document.getElementById('guaRandomNumber').textContent = this._randomNum;
        document.getElementById('guaRandomResult').classList.remove('hidden');
        document.getElementById('btnGuaSubmit').classList.remove('hidden');
        document.getElementById('guaRandomResult').classList.add('fade-in');
    },

    async submit(e) {
        e.preventDefault();
        const mode = document.querySelector('input[name="guaMode"]:checked').value;
        let num;
        if (mode === 'auto') {
            if (!this._randomNum) {
                alert('请先点击「诚心掷数」');
                return false;
            }
            num = this._randomNum;
        } else {
            const v = parseInt(document.getElementById('guaNumber').value);
            if (!v || v < 1 || v > 999) {
                alert('请输入1-999之间的数字');
                return false;
            }
            num = v;
        }

        const question = document.getElementById('guaQuestion').value.trim();
        const hourName = Meihua.getCurrentHourName();
        const hourNum = Meihua.DIZHI_HOUR[hourName] || 1;
        const gua = Meihua.calcGua(num, hourNum);
        const now = new Date();

        const systemPrompt = `你是一位精通梅花易数的周易大师，学贯古今，深谙易理。你将严格按照梅花易数的数字起卦方法，为用户解读卦象。`;

        const userPrompt = `
用户通过梅花易数·数字起卦法求测，起卦信息如下：

【起卦信息】
- 用户心中数字：${num}
- 起卦时辰：${hourName}（地支数：${hourNum}）
- 起卦时间：${now.getFullYear()}年${now.getMonth()+1}月${now.getDate()}日 ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}

【卦象计算】
- 上卦：${num} ÷ 8 余数 ${gua.upperRem} → ${gua.benGua.split('上')[0]}（五行属${gua.benUpperWuxing}）
- 下卦：(${num} + ${hourNum}) ÷ 8 余数 ${gua.lowerRem} → ${gua.benGua.split('下')[0].replace('上','')}（五行属${gua.benLowerWuxing}）
- 动爻：(${num} + ${hourNum}) ÷ 6 余数 ${gua.changeLine} → ${gua.changeLineDesc}
- 本卦：${gua.benGua} ${gua.benGuaSymbol}
- 变卦：${gua.bianGua} ${gua.bianGuaSymbol}

${question ? `【所问之事】${question}` : '用户未说明具体所问之事，请做总体运势解读。'}

请严格按照以下格式输出，使用Markdown格式：

## 卦象释义
（解释本卦和变卦的卦象含义，引经据典，说明卦辞）

## 吉凶判定
（综合判断此卦吉凶，给出总体评价）

## 事业启示
（对事业方面的启示和建议）

## 生活运势
（对日常生活、人际关系的影响）

## 近期宜忌
（最近适合做什么、需要注意什么，分「宜」和「忌」列出）

文案风格要求：
1. 使用古风文雅的措辞，贴合传统命理话术
2. 引用易经原文卦辞更佳
3. 结合五行生克关系分析
4. 既有传统韵味，又给出实际可操作的建议
5. 不少于500字
`;

        try {
            const result = await Api.chat(systemPrompt, userPrompt, '卦象推演中...');
            const record = {
                id: Storage.genId(),
                timestamp: Date.now(),
                date: Storage.today(),
                input: { num, question, hourName },
                gua,
                result,
            };
            Storage.addGuaRecord(record);
            this.showResult(record);
        } catch (err) {
            alert(err.message);
        }
        return false;
    },

    showResult(record) {
        const g = record.gua;
        const html = `
            <div class="result-header">
                <div class="gua-symbol">${g.benGuaSymbol}</div>
                <div class="result-title">${g.benGua}</div>
                <div class="result-subtitle">数字：${record.input.num} | 时辰：${record.input.hourName} | ${g.changeLineDesc}</div>
                <div class="result-subtitle mt-1">变卦：${g.bianGua} ${g.bianGuaSymbol}</div>
            </div>
            <div class="result-section">
                <div class="result-text">${record.result.replace(/\n/g,'<br>')}</div>
            </div>
            <div class="result-date">起卦时间：${Storage.formatDateTime(record.timestamp)}</div>
        `;
        App.showResultModal(html);
    },

    showHistory() {
        const records = Storage.getGuaRecords();
        if (!records.length) {
            App.showHistoryModal('<div class="history-empty">暂无起卦记录</div>');
            return;
        }
        const items = records.map(r => `
            <div class="history-item" onclick='Gua.showResult(${JSON.stringify(r).replace(/'/g,"&#39;")})'>
                <div class="history-item-date">${Storage.formatDate(r.date)}</div>
                <div class="history-item-info">
                    <div class="history-item-type">${r.gua.benGua}</div>
                    <div class="history-item-title">数字 ${r.input.num}</div>
                </div>
            </div>
        `).join('');
        App.showHistoryModal(`
            <h2 class="font-kai text-2xl text-vermillion text-center mb-6">起卦记录</h2>
            ${items}
            <button class="history-clear" onclick="if(confirm('确定清除所有起卦记录？')){Storage.clearByType('tjg_gua');App.closeModal('history');}">清除全部记录</button>
        `);
    },
};


/* ========================================
   八字简测模块
   ======================================== */
const Bazi = {
    async submit(e) {
        e.preventDefault();
        try {
            const year = parseInt(document.getElementById('baziYear').value);
            const month = parseInt(document.getElementById('baziMonth').value);
            const day = parseInt(document.getElementById('baziDay').value);
            const hour = document.getElementById('baziHour').value;
            const gender = document.querySelector('input[name="baziGender"]:checked')?.value;

            if (!year || !month || !day || !hour || !gender) {
                alert('请填写完整信息'); return false;
            }

            // 检查 MingLi 是否可用
            if (typeof MingLi === 'undefined') {
                alert('命理模块加载失败，请刷新页面重试');
                return false;
            }

            // 使用命理模块预计算四柱八字
            const bazi = MingLi.calcBazi(year, month, day, hour);
            const display = bazi.display;

            const systemPrompt = `你是一位精通八字命理的资深命理师，熟读《三命通会》《滴天髓》《子平真诠》《穷通宝鉴》等经典，擅长四柱八字排盘与命理分析。

分析时请严格遵循以下命理原则：
1. 以日干为"我"，分析十神关系
2. 判断日主强弱（得令、得地、得势）
3. 确定喜用神和忌神
4. 结合大运流年分析运势`;

            const userPrompt = `
请为以下命主进行八字详测：

【命主信息】
- 出生：${year}年${month}月${day}日 ${hour}
- 性别：${gender}

【已排四柱八字】
- 年柱：${display.yearPillar}（${bazi.year.wuxing_gan}）
- 月柱：${display.monthPillar}（${bazi.month.wuxing_gan}）
- 日柱：${display.dayPillar}（${bazi.day.wuxing_gan}）← 日主
- 时柱：${display.hourPillar}（${bazi.hour.wuxing_gan}）

【十神分布】
${display.shishen}

【五行统计】
${display.wuxing}

【日主状态】
${display.rizhu}

【喜用神】
${display.xiyong}

请基于以上排盘结果，进行深入命理分析。

请严格按照以下格式输出：

## 八字排盘
（确认四柱八字，分析天干地支组合）

## 命格分析
（分析日主强弱、命格特征、喜用神忌神）

## 性格特质
（根据日主和十神分析命主性格特点）

## 事业财运
（分析事业方向、财运特点，结合喜用神建议行业）

## 感情婚姻
（分析感情运势特征，配偶星分析）

## 健康提示
（根据五行偏枯分析需要注意的健康方面）

## 开运建议
（根据喜用神给出颜色、方位、行业、数字等建议）

文案要求：
1. 严格基于排盘结果分析，不凭空臆造
2. 使用《三命通会》等经典术语，配合通俗解释
3. 结合五行生克、十神关系进行分析
4. 不少于600字
`;

            const result = await Api.chat(systemPrompt, userPrompt, '八字排盘中...');
            const record = {
                id: Storage.genId(), timestamp: Date.now(), date: Storage.today(),
                input: { year, month, day, hour, gender },
                bazi: display,
                result,
            };
            Storage.addBaziRecord(record);
            this.showResult(record);
        } catch (err) {
            console.error('八字测算错误:', err);
            alert('测算出错: ' + err.message);
        }
        return false;
    },

    showResult(record) {
        const i = record.input;
        const html = `
            <div class="result-header">
                <div class="result-title">八字简测</div>
                <div class="result-subtitle">${i.year}年${i.month}月${i.day}日 ${i.hour} | ${i.gender}命</div>
            </div>
            <div class="result-section">
                <div class="result-text">${record.result.replace(/\n/g,'<br>')}</div>
            </div>
            <div class="result-date">测算时间：${Storage.formatDateTime(record.timestamp)}</div>
        `;
        App.showResultModal(html);
    },

    showHistory() {
        const records = Storage.getBaziRecords();
        if (!records.length) {
            App.showHistoryModal('<div class="history-empty">暂无八字测算记录</div>'); return;
        }
        const items = records.map(r => `
            <div class="history-item" onclick='Bazi.showResult(${JSON.stringify(r).replace(/'/g,"&#39;")})'>
                <div class="history-item-date">${Storage.formatDate(r.date)}</div>
                <div class="history-item-info">
                    <div class="history-item-type">八字简测</div>
                    <div class="history-item-title">${r.input.year}年${r.input.month}月${r.input.day}日</div>
                </div>
            </div>
        `).join('');
        App.showHistoryModal(`
            <h2 class="font-kai text-2xl text-vermillion text-center mb-6">八字记录</h2>
            ${items}
            <button class="history-clear" onclick="if(confirm('确定清除所有八字记录？')){Storage.clearByType('tjg_bazi');App.closeModal('history');}">清除全部记录</button>
        `);
    },
};


/* ========================================
   姻缘测算模块
   ======================================== */
const Marriage = {
    async submit(e) {
        if (e) e.preventDefault();
        try {
            const mYear = parseInt(document.getElementById('mYear').value);
            const mMonth = parseInt(document.getElementById('mMonth').value);
            const mDay = parseInt(document.getElementById('mDay').value);
            const mHour = document.getElementById('mHour').value;
            const fYear = parseInt(document.getElementById('fYear').value);
            const fMonth = parseInt(document.getElementById('fMonth').value);
            const fDay = parseInt(document.getElementById('fDay').value);
            const fHour = document.getElementById('fHour').value;

            console.log('姻缘测算输入:', { mYear, mMonth, mDay, mHour, fYear, fMonth, fDay, fHour });

            if (!mYear||!mMonth||!mDay||!mHour||!fYear||!fMonth||!fDay||!fHour) {
                alert('请填写双方完整信息'); return false;
            }

            // 检查 MingLi 是否可用
            if (typeof MingLi === 'undefined') {
                alert('命理模块加载失败，请刷新页面重试');
                return false;
            }

            console.log('开始排盘...');
            // 双方排盘
            const mBazi = MingLi.calcBazi(mYear, mMonth, mDay, mHour);
            console.log('男方排盘完成:', mBazi);
            
            const fBazi = MingLi.calcBazi(fYear, fMonth, fDay, fHour);
            console.log('女方排盘完成:', fBazi);

            const systemPrompt = `你是一位精通合婚术的命理大师，熟读《三命通会》《神峰通考》等经典，擅长八字合婚、五行互补分析。

合婚分析要点：
1. 看双方日干五行是否相生相合
2. 看双方用神是否互补
3. 看双方日柱天干地支关系（天合地合为上等婚配）
4. 看五行是否互补（一方所喜恰是对方所忌）`;

            const userPrompt = `
请为以下两位缘主进行姻缘合盘测算：

【男方八字】
${mBazi.display.full}
日主：${mBazi.display.rizhu}
十神：${mBazi.display.shishen}
五行：${mBazi.display.wuxing}
喜用：${mBazi.display.xiyong}

【女方八字】
${fBazi.display.full}
日主：${fBazi.display.rizhu}
十神：${fBazi.display.shishen}
五行：${fBazi.display.wuxing}
喜用：${fBazi.display.xiyong}

请基于双方排盘结果进行姻缘合盘分析。

请严格按照以下格式输出：

## 双方八字
（确认双方四柱八字）

## 五行互补
（分析双方五行是否互补、日干关系、用神是否互补）

## 日柱关系
（分析日柱天干地支是否相合，如甲子配己丑为天合地合）

## 缘分评分
（给出缘分契合度评分，满分100分，详细说明评分依据）

## 性格契合
（根据双方十神分析性格是否相合、相处模式）

## 婚姻运势
（分析婚后生活、家庭运势、子女运）

## 注意事项
（相处中需要注意的问题和化解方法）

## 良辰建议
（适合婚嫁的年份或时机建议）

文案要求：
1. 严格基于双方排盘结果分析
2. 使用传统合婚术语，配合通俗解释
3. 既说好话也指出问题，客观分析
4. 不少于500字
`;

            const result = await Api.chat(systemPrompt, userPrompt, '姻缘合盘中...');
            const record = {
                id: Storage.genId(), timestamp: Date.now(), date: Storage.today(),
                input: { mYear,mMonth,mDay,mHour,fYear,fMonth,fDay,fHour },
                mBazi: mBazi.display,
                fBazi: fBazi.display,
                result,
            };
            Storage.addMarriageRecord(record);
            this.showResult(record);
        } catch (err) {
            console.error('姻缘测算错误:', err);
            alert('测算出错: ' + err.message);
        }
        return false;
    },

    showResult(record) {
        const i = record.input;
        const html = `
            <div class="result-header">
                <div class="result-title">姻缘合盘</div>
                <div class="result-subtitle">男：${i.mYear}年${i.mMonth}月${i.mDay}日 ${i.mHour} | 女：${i.fYear}年${i.fMonth}月${i.fDay}日 ${i.fHour}</div>
            </div>
            <div class="result-section">
                <div class="result-text">${record.result.replace(/\n/g,'<br>')}</div>
            </div>
            <div class="result-date">测算时间：${Storage.formatDateTime(record.timestamp)}</div>
        `;
        App.showResultModal(html);
    },

    showHistory() {
        const records = Storage.getMarriageRecords();
        if (!records.length) {
            App.showHistoryModal('<div class="history-empty">暂无姻缘测算记录</div>'); return;
        }
        const items = records.map(r => `
            <div class="history-item" onclick='Marriage.showResult(${JSON.stringify(r).replace(/'/g,"&#39;")})'>
                <div class="history-item-date">${Storage.formatDate(r.date)}</div>
                <div class="history-item-info">
                    <div class="history-item-type">姻缘测算</div>
                    <div class="history-item-title">${r.input.mYear}年 & ${r.input.fYear}年</div>
                </div>
            </div>
        `).join('');
        App.showHistoryModal(`
            <h2 class="font-kai text-2xl text-vermillion text-center mb-6">姻缘记录</h2>
            ${items}
            <button class="history-clear" onclick="if(confirm('确定清除所有姻缘记录？')){Storage.clearByType('tjg_marriage');App.closeModal('history');}">清除全部记录</button>
        `);
    },
};


/* ========================================
   事业运势模块
   ======================================== */
const Career = {
    async submit(e) {
        e.preventDefault();
        const year = parseInt(document.getElementById('careerYear').value);
        const month = parseInt(document.getElementById('careerMonth').value);
        const gender = document.querySelector('input[name="careerGender"]:checked')?.value;
        const job = document.getElementById('careerJob').value.trim();
        const direction = document.getElementById('careerDir').value;

        if (!year||!month||!gender||!direction) {
            alert('请填写完整信息'); return false;
        }

        // 排年柱和月柱
        const yearPillar = MingLi._calcYearPillar(year);
        const monthPillar = MingLi._calcMonthPillar(yearPillar.gan, month, 15);

        const systemPrompt = `你是一位精通命理的职业规划师，熟读《三命通会》《穷通宝鉴》，融合传统八字命理与现代职业发展理论，为求测者指点事业迷津。

分析要点：
1. 看年柱、月柱的十神组合，判断事业格局
2. 看五行喜忌，建议适合的行业方向
3. 结合当前流年，分析事业运势`;

        const userPrompt = `
请为以下求测者分析事业运势：

【求测者信息】
- 出生：${year}年${month}月
- 性别：${gender}
- 当前行业：${job || '未提供'}
- 想问方向：${direction}

【已排部分八字】
- 年柱：${yearPillar.gan}${yearPillar.zhi}（${yearPillar.wuxing_gan}）
- 月柱：${monthPillar.gan}${monthPillar.zhi}（${monthPillar.wuxing_gan}）

年柱代表祖业根基，月柱代表事业宫位。请基于此分析事业格局。

请严格按照以下格式输出：

## 命格与事业
（分析年柱、月柱十神组合对事业的影响）

## 当前运势
（结合当前流年干支分析事业运势阶段）

## 事业建议
（针对所问方向给出具体建议）

## 贵人方位
（分析有利于事业的方位、属相等）

## 注意事项
（事业发展中需要注意的风险和陷阱）

## 转运建议
（提升事业运势的方法和建议）

文案要求：
1. 严格基于排盘结果分析
2. 融合命理术语和实际建议
3. 针对用户具体问题给出分析
4. 不少于400字
`;

        try {
            const result = await Api.chat(systemPrompt, userPrompt, '事业推演中...');
            const record = {
                id: Storage.genId(), timestamp: Date.now(), date: Storage.today(),
                input: { year, month, gender, job, direction },
                bazi: `${yearPillar.gan}${yearPillar.zhi} ${monthPillar.gan}${monthPillar.zhi}`,
                result,
            };
            Storage.addCareerRecord(record);
            this.showResult(record);
        } catch (err) { alert(err.message); }
        return false;
    },

    showResult(record) {
        const i = record.input;
        const html = `
            <div class="result-header">
                <div class="result-title">事业运势</div>
                <div class="result-subtitle">${i.year}年${i.month}月生 | ${i.gender} | ${i.direction}</div>
            </div>
            <div class="result-section">
                <div class="result-text">${record.result.replace(/\n/g,'<br>')}</div>
            </div>
            <div class="result-date">测算时间：${Storage.formatDateTime(record.timestamp)}</div>
        `;
        App.showResultModal(html);
    },

    showHistory() {
        const records = Storage.getCareerRecords();
        if (!records.length) {
            App.showHistoryModal('<div class="history-empty">暂无事业测算记录</div>'); return;
        }
        const items = records.map(r => `
            <div class="history-item" onclick='Career.showResult(${JSON.stringify(r).replace(/'/g,"&#39;")})'>
                <div class="history-item-date">${Storage.formatDate(r.date)}</div>
                <div class="history-item-info">
                    <div class="history-item-type">事业运势</div>
                    <div class="history-item-title">${r.input.direction}</div>
                </div>
            </div>
        `).join('');
        App.showHistoryModal(`
            <h2 class="font-kai text-2xl text-vermillion text-center mb-6">事业记录</h2>
            ${items}
            <button class="history-clear" onclick="if(confirm('确定清除所有事业记录？')){Storage.clearByType('tjg_career');App.closeModal('history');}">清除全部记录</button>
        `);
    },
};


/* ========================================
   流年占卜模块
   ======================================== */
const Yearly = {
    async submit(e) {
        e.preventDefault();
        const year = parseInt(document.getElementById('yearlyYear').value);
        const month = parseInt(document.getElementById('yearlyMonth').value);
        const day = parseInt(document.getElementById('yearlyDay').value);
        const gender = document.querySelector('input[name="yearlyGender"]:checked')?.value;
        const target = document.getElementById('yearlyTarget').value;
        const focuses = Array.from(document.querySelectorAll('input[name="yearlyFocus"]:checked')).map(c => c.value);

        if (!year||!month||!day||!gender) {
            alert('请填写完整信息'); return false;
        }

        // 排八字
        const bazi = MingLi.calcBazi(year, month, day, MingLi.getCurrentHour());
        // 流年干支
        const yearPillar = MingLi._calcYearPillar(parseInt(target));

        const systemPrompt = `你是一位精通流年运势分析的命理大师，熟读《三命通会》《渊海子平》，擅长结合八字与流年干支，分析岁运吉凶。

分析要点：
1. 看流年天干地支与日主的十神关系
2. 看流年与原局的刑冲合害
3. 看大运流年组合对命局的影响`;

        const userPrompt = `
请为以下命主进行流年运势占卜：

【命主八字】
${bazi.display.full}
日主：${bazi.display.rizhu}
五行：${bazi.display.wuxing}
喜用：${bazi.display.xiyong}

【流年信息】
- 占卜年份：${target}年
- 流年干支：${yearPillar.gan}${yearPillar.zhi}（${yearPillar.wuxing_gan}）
- 关注领域：${focuses.length ? focuses.join('、') : '整体运势'}

请分析流年干支对命主八字的影响。

请严格按照以下格式输出：

## 流年干支
（分析${target}年${yearPillar.gan}${yearPillar.zhi}的五行属性，与日主的关系）

## 与命局关系
（分析流年与原局的十神关系、刑冲合害）

## 整体运势
（分析该年整体运势走向）

${focuses.includes('事业') || !focuses.length ? '## 事业运势\n（分析该年事业发展趋势、机遇与挑战）\n\n' : ''}
${focuses.includes('财运') || !focuses.length ? '## 财运分析\n（分析该年财运特点、投资建议）\n\n' : ''}
${focuses.includes('感情') || !focuses.length ? '## 感情运势\n（分析该年感情桃花运势）\n\n' : ''}
${focuses.includes('健康') || !focuses.length ? '## 健康提醒\n（分析该年需要关注的健康问题）\n\n' : ''}

## 月运提示
（指出该年运势最好的几个月和需要注意的月份）

## 开运锦囊
（根据喜用神给出该年的开运方法和注意事项）

文案要求：
1. 严格基于八字排盘和流年干支分析
2. 结合五行生克、十神关系
3. 给出具体的月份提示
4. 不少于500字
`;

        try {
            const result = await Api.chat(systemPrompt, userPrompt, '流年推演中...');
            const record = {
                id: Storage.genId(), timestamp: Date.now(), date: Storage.today(),
                input: { year, month, day, gender, target, focuses },
                bazi: bazi.display,
                result,
            };
            Storage.addYearlyRecord(record);
            this.showResult(record);
        } catch (err) { alert(err.message); }
        return false;
    },

    showResult(record) {
        const i = record.input;
        const html = `
            <div class="result-header">
                <div class="result-title">${record.input.target}年流年运势</div>
                <div class="result-subtitle">${i.year}年${i.month}月${i.day}日生 | ${i.gender}命 | 关注：${i.focuses.length ? i.focuses.join('、') : '整体'}</div>
            </div>
            <div class="result-section">
                <div class="result-text">${record.result.replace(/\n/g,'<br>')}</div>
            </div>
            <div class="result-date">占卜时间：${Storage.formatDateTime(record.timestamp)}</div>
        `;
        App.showResultModal(html);
    },

    showHistory() {
        const records = Storage.getYearlyRecords();
        if (!records.length) {
            App.showHistoryModal('<div class="history-empty">暂无流年占卜记录</div>'); return;
        }
        const items = records.map(r => `
            <div class="history-item" onclick='Yearly.showResult(${JSON.stringify(r).replace(/'/g,"&#39;")})'>
                <div class="history-item-date">${Storage.formatDate(r.date)}</div>
                <div class="history-item-info">
                    <div class="history-item-type">流年占卜</div>
                    <div class="history-item-title">${r.input.target}年运势</div>
                </div>
            </div>
        `).join('');
        App.showHistoryModal(`
            <h2 class="font-kai text-xl text-center mb-4" style="color:rgba(100,180,255,.9)">流年记录</h2>
            ${items}
            <button class="history-clear" onclick="if(confirm('确定清除所有流年记录？')){Storage.clearByType('tjg_yearly');App.closeModal('history');}">清除全部记录</button>
        `);
    },
};


/* ========================================
   学业前程模块
   ======================================== */
const Study = {
    async submit(e) {
        e.preventDefault();
        const year = document.getElementById('studyYear').value;
        const month = document.getElementById('studyMonth').value;
        const gender = document.querySelector('input[name="studyGender"]:checked')?.value;
        const level = document.getElementById('studyLevel').value;
        const direction = document.getElementById('studyDir').value;

        if (!year||!month||!gender||!level||!direction) {
            alert('请填写完整信息'); return false;
        }

        const systemPrompt = `你是一位精通学业运势的命理师，融合传统命理学与教育心理学，为求测者分析学业前程。`;

        const userPrompt = `
请为以下求测者分析学业前程：

【求测者信息】
- 出生年份：${year}年
- 出生月份：${month}月
- 性别：${gender}
- 当前阶段：${level}
- 想问方向：${direction}

请结合命理分析，给出学业运势解读。

请严格按照以下格式输出：

## 命格与学业
（分析命格特征对学业的影响，如文昌星、印星等）

## 学业天赋
（分析学习天赋、擅长科目、思维方式）

## 当前运势
（分析当前学业运势阶段）

## 考试运势
（针对${level}的考试运势分析）

## 开运建议
（提升学业运的方法，如文昌位、幸运颜色等）

文案要求：
1. 融合命理术语和实际建议
2. 针对${level}阶段给出具体分析
3. 不少于400字
`;

        try {
            const result = await Api.chat(systemPrompt, userPrompt, '学业推演中...');
            const record = {
                id: Storage.genId(), timestamp: Date.now(), date: Storage.today(),
                input: { year, month, gender, level, direction },
                result,
            };
            Storage.addStudyRecord(record);
            this.showResult(record);
        } catch (err) { alert(err.message); }
        return false;
    },

    showResult(record) {
        const i = record.input;
        const html = `
            <div class="result-header">
                <div class="result-title">学业前程</div>
                <div class="result-subtitle">${i.year}年${i.month}月生 | ${i.gender} | ${i.level} | ${i.direction}</div>
            </div>
            <div class="result-section">
                <div class="result-text">${record.result.replace(/\n/g,'<br>')}</div>
            </div>
            <div class="result-date">测算时间：${Storage.formatDateTime(record.timestamp)}</div>
        `;
        App.showResultModal(html);
    },

    showHistory() {
        const records = Storage.getStudyRecords();
        if (!records.length) {
            App.showHistoryModal('<div class="history-empty">暂无学业测算记录</div>'); return;
        }
        const items = records.map(r => `
            <div class="history-item" onclick='Study.showResult(${JSON.stringify(r).replace(/'/g,"&#39;")})'>
                <div class="history-item-date">${Storage.formatDate(r.date)}</div>
                <div class="history-item-info">
                    <div class="history-item-type">学业前程</div>
                    <div class="history-item-title">${r.input.level} · ${r.input.direction}</div>
                </div>
            </div>
        `).join('');
        App.showHistoryModal(`
            <h2 class="font-kai text-xl text-center mb-4" style="color:rgba(100,180,255,.9)">学业记录</h2>
            ${items}
            <button class="history-clear" onclick="if(confirm('确定清除所有学业记录？')){Storage.clearByType('tjg_study');App.closeModal('history');}">清除全部记录</button>
        `);
    },
};


/* ========================================
   健康运势模块
   ======================================== */
const Health = {
    async submit(e) {
        e.preventDefault();
        const year = document.getElementById('healthYear').value;
        const month = document.getElementById('healthMonth').value;
        const day = document.getElementById('healthDay').value;
        const gender = document.querySelector('input[name="healthGender"]:checked')?.value;
        const focus = document.getElementById('healthFocus').value;

        if (!year||!month||!day||!gender||!focus) {
            alert('请填写完整信息'); return false;
        }

        const systemPrompt = `你是一位精通中医五行与命理的养生大师，擅长结合八字五行分析健康运势，给出养生调理建议。`;

        const userPrompt = `
请为以下命主分析健康运势：

【命主信息】
- 出生：${year}年${month}月${day}日
- 性别：${gender}
- 关注方面：${focus}

请结合八字五行分析健康运势。

请严格按照以下格式输出：

## 五行与健康
（分析命主五行属性与身体健康的关系）

## 体质特点
（分析命主体质特征、先天优势与不足）

## 脏腑关注
（根据五行分析需要重点关注的脏腑）

## 时令养生
（当前季节的养生建议）

## 注意事项
（需要特别注意的健康问题）

## 开运养生
（提升健康运的方法，如饮食、运动、方位等）

文案要求：
1. 结合中医五行理论与命理分析
2. 给出具体可操作的养生建议
3. 不少于400字
`;

        try {
            const result = await Api.chat(systemPrompt, userPrompt, '健康推演中...');
            const record = {
                id: Storage.genId(), timestamp: Date.now(), date: Storage.today(),
                input: { year, month, day, gender, focus },
                result,
            };
            Storage.addHealthRecord(record);
            this.showResult(record);
        } catch (err) { alert(err.message); }
        return false;
    },

    showResult(record) {
        const i = record.input;
        const html = `
            <div class="result-header">
                <div class="result-title">健康运势</div>
                <div class="result-subtitle">${i.year}年${i.month}月${i.day}日生 | ${i.gender} | ${i.focus}</div>
            </div>
            <div class="result-section">
                <div class="result-text">${record.result.replace(/\n/g,'<br>')}</div>
            </div>
            <div class="result-date">测算时间：${Storage.formatDateTime(record.timestamp)}</div>
        `;
        App.showResultModal(html);
    },

    showHistory() {
        const records = Storage.getHealthRecords();
        if (!records.length) {
            App.showHistoryModal('<div class="history-empty">暂无健康测算记录</div>'); return;
        }
        const items = records.map(r => `
            <div class="history-item" onclick='Health.showResult(${JSON.stringify(r).replace(/'/g,"&#39;")})'>
                <div class="history-item-date">${Storage.formatDate(r.date)}</div>
                <div class="history-item-info">
                    <div class="history-item-type">健康运势</div>
                    <div class="history-item-title">${r.input.focus}</div>
                </div>
            </div>
        `).join('');
        App.showHistoryModal(`
            <h2 class="font-kai text-xl text-center mb-4" style="color:rgba(100,180,255,.9)">健康记录</h2>
            ${items}
            <button class="history-clear" onclick="if(confirm('确定清除所有健康记录？')){Storage.clearByType('tjg_health');App.closeModal('history');}">清除全部记录</button>
        `);
    },
};


/* ========================================
   抉择解惑模块
   ======================================== */
const Choice = {
    async submit(e) {
        e.preventDefault();
        const year = document.getElementById('choiceYear').value;
        const month = document.getElementById('choiceMonth').value;
        const gender = document.querySelector('input[name="choiceGender"]:checked')?.value;
        const desc = document.getElementById('choiceDesc').value.trim();
        const type = document.getElementById('choiceType').value;

        if (!year||!month||!gender||!desc||!type) {
            alert('请填写完整信息'); return false;
        }

        const systemPrompt = `你是一位精通周易决策的命理大师，擅长通过卦象分析帮助求测者做出正确抉择，化解进退两难之困。`;

        const userPrompt = `
请为以下求测者解惑抉择：

【求测者信息】
- 出生：${year}年${month}月
- 性别：${gender}
- 抉择类型：${type}

【面临的抉择】
${desc}

请结合命理与周易卦理，为求测者分析利弊、指引方向。

请严格按照以下格式输出：

## 卦象分析
（根据所问之事起卦分析，给出卦象解读）

## 现状剖析
（分析求测者当前处境和困局根源）

## 各方利弊
（分析不同选择的利弊得失）

## 命理指引
（结合命格特征给出方向性建议）

## 宜忌提示
（明确指出宜做什么、忌做什么）

## 最终建议
（给出综合建议和行动指南）

文案要求：
1. 既讲命理也讲道理，理论与实际结合
2. 给出明确可操作的建议
3. 不少于500字
`;

        try {
            const result = await Api.chat(systemPrompt, userPrompt, '推演抉择中...');
            const record = {
                id: Storage.genId(), timestamp: Date.now(), date: Storage.today(),
                input: { year, month, gender, desc, type },
                result,
            };
            Storage.addChoiceRecord(record);
            this.showResult(record);
        } catch (err) { alert(err.message); }
        return false;
    },

    showResult(record) {
        const i = record.input;
        const html = `
            <div class="result-header">
                <div class="result-title">抉择解惑</div>
                <div class="result-subtitle">${i.year}年${i.month}月生 | ${i.gender} | ${i.type}</div>
            </div>
            <div style="margin:1rem 0;padding:.8rem;background:rgba(100,180,255,.04);border:1px solid rgba(100,180,255,.08);border-radius:.5rem">
                <div style="font-family:楷体;font-size:.85rem;color:rgba(100,180,255,.7);margin-bottom:.3rem">所问之事：</div>
                <div style="font-family:宋体;font-size:.85rem;color:rgba(200,220,240,.7);line-height:1.6">${i.desc}</div>
            </div>
            <div class="result-section">
                <div class="result-text">${record.result.replace(/\n/g,'<br>')}</div>
            </div>
            <div class="result-date">测算时间：${Storage.formatDateTime(record.timestamp)}</div>
        `;
        App.showResultModal(html);
    },

    showHistory() {
        const records = Storage.getChoiceRecords();
        if (!records.length) {
            App.showHistoryModal('<div class="history-empty">暂无抉择记录</div>'); return;
        }
        const items = records.map(r => `
            <div class="history-item" onclick='Choice.showResult(${JSON.stringify(r).replace(/'/g,"&#39;")})'>
                <div class="history-item-date">${Storage.formatDate(r.date)}</div>
                <div class="history-item-info">
                    <div class="history-item-type">抉择解惑</div>
                    <div class="history-item-title">${r.input.type}</div>
                </div>
            </div>
        `).join('');
        App.showHistoryModal(`
            <h2 class="font-kai text-xl text-center mb-4" style="color:rgba(100,180,255,.9)">抉择记录</h2>
            ${items}
            <button class="history-clear" onclick="if(confirm('确定清除所有抉择记录？')){Storage.clearByType('tjg_choice');App.closeModal('history');}">清除全部记录</button>
        `);
    },
};
