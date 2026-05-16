/* ========================================
   qianwen.js - 签文库 & 每日求签逻辑
   包含32支签（上上8、上吉8、中平8、下下8）
   ======================================== */

const QIAN_DATA = {
    shangshang: [
        { number:"第一签", title:"龙腾四海", poem:["龙腾四海风云会","凤舞九天日月明","万事亨通皆如意","福禄双全庆太平"], jieshuo:{事业:"大吉大利，事业如日中天。贵人相助，机遇不断，宜积极进取，必能成就一番伟业。",感情:"姻缘天定，情投意合。单身者有望遇良缘，有情人终成眷属，家庭和睦美满。",财运:"财源广进，八方来财。投资理财皆有收益，正财偏财皆旺，宜把握时机。"} },
        { number:"第二签", title:"紫气东来", poem:["紫气东来满庭芳","祥云瑞霭绕华堂","心想事成皆遂愿","富贵荣华福寿长"], jieshuo:{事业:"鸿运当头，事业蒸蒸日上。领导赏识，同事支持，升迁加薪指日可待。",感情:"桃花运旺，异性缘佳。已有伴侣者感情升温，甜蜜恩爱，令人羡慕。",财运:"财运亨通，收入颇丰。适合开展新项目，扩大经营，必有丰厚回报。"} },
        { number:"第三签", title:"凤鸣朝阳", poem:["凤鸣朝阳天下晓","花开富贵满园春","贵人指引青云路","一举成名天下闻"], jieshuo:{事业:"才华得以施展，事业迎来新高峰。宜把握机遇，大胆创新，必获成功。",感情:"良缘将至，喜事临门。真诚相待，用心经营，必能收获美满爱情。",财运:"正财稳健，偏财可期。投资宜谨慎，但整体财运向好，可适当进取。"} },
        { number:"第四签", title:"月圆花好", poem:["月圆花好庆团圆","和风细雨润心田","家宅平安人康健","福星高照乐无边"], jieshuo:{事业:"工作顺利，得心应手。团队合作愉快，项目进展顺利，收获颇丰。",感情:"感情和谐，家庭幸福。单身者可多参加社交活动，有望遇见心仪之人。",财运:"财运平稳，收入稳定。宜守不宜攻，稳健理财为上策。"} },
        { number:"第五签", title:"鹏程万里", poem:["鹏程万里展宏图","扶摇直上九霄途","胸怀大志终得偿","功成名就耀门楣"], jieshuo:{事业:"事业运势极佳，有远大发展前景。适合创业或拓展新领域，前途无量。",感情:"桃花旺盛，魅力四射。主动出击，必能赢得芳心，收获甜蜜恋情。",财运:"大利投资创业，财源滚滚。眼光独到，决策英明，收益丰厚。"} },
        { number:"第六签", title:"春风得意", poem:["春风得意马蹄疾","一日看尽长安花","时来运转皆顺遂","喜事连连乐开花"], jieshuo:{事业:"运势大好，诸事顺遂。贵人运旺，逢凶化吉，遇难呈祥。",感情:"桃花朵朵开，爱情甜蜜。表白成功几率高，恋爱中感情升温。",财运:"财运极佳，意外之财可期。适合小额投资，会有惊喜收获。"} },
        { number:"第七签", title:"福禄双全", poem:["福禄双全降吉祥","三星高照满华堂","心想事成百业兴","家和业盛福满堂"], jieshuo:{事业:"事业有成，地位稳固。领导器重，下属拥护，工作得心应手。",感情:"家庭和睦，夫妻恩爱。子女孝顺，家宅平安，幸福美满。",财运:"财源广进，富贵盈门。正财偏财皆旺，可适当投资理财。"} },
        { number:"第八签", title:"吉星高照", poem:["吉星高照百事顺","鸿运当头万事兴","贵人相助化险夷","前程似锦步步升"], jieshuo:{事业:"贵人运极佳，遇事有人帮。事业稳步上升，发展前景广阔。",感情:"异性缘佳，魅力大增。单身者桃花运旺，有望脱单成功。",财运:"财运旺盛，收入增加。投资眼光精准，可适度进取。"} },
    ],
    shangji: [
        { number:"第九签", title:"柳暗花明", poem:["山重水复疑无路","柳暗花明又一村","坚持守候终有报","云开月现见光明"], jieshuo:{事业:"虽遇困难，但终能化解。坚持努力，贵人相助，事业渐入佳境。",感情:"感情中或有波折，但真心相待终能修成正果。耐心等待，缘分自来。",财运:"财运先抑后扬，初期或有小耗，后期必有回报。宜稳健理财。"} },
        { number:"第十签", title:"鸿雁传书", poem:["鸿雁传书喜讯来","佳音早报乐开怀","谋望求财皆遂意","贵人指引上高台"], jieshuo:{事业:"好消息将至，事业有新突破。把握机遇，积极行动，必有收获。",感情:"异地姻缘有望，或有久未联系之人传来佳音。保持联系，缘分自来。",财运:"财运不错，有意外收入。适合洽谈合作，签约顺利。"} },
        { number:"第十一签", title:"春暖花开", poem:["寒冬过尽春暖开","百花齐放满园来","时运亨通诸事顺","喜笑颜开福满怀"], jieshuo:{事业:"否极泰来，事业回暖。之前的付出开始收获，前景光明。",感情:"感情运势上升，误会化解，关系升温。单身者有望遇见心仪对象。",财运:"财运渐佳，收入稳定增长。适合长期投资，积少成多。"} },
        { number:"第十二签", title:"贵人相助", poem:["贵人相助渡难关","逢凶化吉保平安","守得云开见月明","苦尽甘来福自来"], jieshuo:{事业:"遇困难时有贵人相助，化险为夷。保持谦逊，广结善缘，事业顺利。",感情:"感情中需多包容理解，真诚相待必能化解矛盾，感情更进一步。",财运:"财运平稳，有贵人指点迷津。听取建议，谨慎投资，可有收益。"} },
        { number:"第十三签", title:"锦上添花", poem:["锦上添花花更艳","好上加好喜连连","天时地利人和聚","顺风顺水顺心田"], jieshuo:{事业:"事业顺风顺水，好事成双。把握机遇，乘胜追击，更上一层楼。",感情:"感情甜蜜，如胶似漆。适合求婚、订婚等喜事，成功率极高。",财运:"财运亨通，正财偏财皆旺。投资收益丰厚，可适当加码。"} },
        { number:"第十四签", title:"平步青云", poem:["平步青云上九天","扶摇直上展宏愿","功名利禄皆可期","飞黄腾达在眼前"], jieshuo:{事业:"升迁有望，事业腾飞。能力得到认可，责任加重，地位提升。",感情:"魅力大增，桃花运旺。主动出击，必能赢得芳心，收获爱情。",财运:"财运上升，收入增加。事业成功带来财富增长，正财运旺。"} },
        { number:"第十五签", title:"和合美满", poem:["和合美满乐融融","夫妻恩爱家道兴","儿女双全福禄寿","幸福安康到白头"], jieshuo:{事业:"团队合作愉快，人际关系和谐。工作氛围好，效率高，成果丰硕。",感情:"感情运势极佳，单身者有望脱单，有伴侣者感情升温，家庭和睦。",财运:"家庭财运旺，适合共同理财。量入为出，财富稳步积累。"} },
        { number:"第十六签", title:"守得云开", poem:["守得云开见月明","拨云见日现光明","坚持到底终有报","否极泰来喜相迎"], jieshuo:{事业:"困境即将过去，事业迎来转机。坚持不懈，必能收获成功。",感情:"感情中的困扰将得到解决。真诚沟通，相互理解，关系更加稳固。",财运:"财运先苦后甜，前期投入后期回报。耐心等待，必有收获。"} },
    ],
    zhongping: [
        { number:"第十七签", title:"静待时机", poem:["时运未到莫强求","静待时机再出手","守株待兔非良策","蓄势待发方长久"], jieshuo:{事业:"时机尚未成熟，宜韬光养晦，充实自己。等待机遇，一击即中。",感情:"姻缘未到，不宜操之过急。提升自我，缘分自来，切莫强求。",财运:"财运平平，宜守不宜攻。谨慎理财，避免冲动消费和投资。"} },
        { number:"第十八签", title:"脚踏实地", poem:["脚踏实地步步高","循序渐进莫心焦","千里之行始足下","稳扎稳打见成效"], jieshuo:{事业:"事业需稳扎稳打，不可急功近利。脚踏实地，循序渐进，终能成功。",感情:"感情需要经营，不可操之过急。真诚相待，用心培养，感情自然深厚。",财运:"财运平稳，适合储蓄积累。不宜投机取巧，稳健理财为上策。"} },
        { number:"第十九签", title:"明哲保身", poem:["明哲保身避是非","退一步海阔天空","忍一时风平浪静","静观其变待时机"], jieshuo:{事业:"职场中宜低调行事，远离是非。保存实力，等待时机，再图发展。",感情:"感情中避免争吵，相互包容。退一步海阔天空，忍让方能长久。",财运:"财运一般，不宜冒险投资。保守理财，避免借贷，量入为出。"} },
        { number:"第二十签", title:"随遇而安", poem:["随遇而安心自宽","得失随缘莫强攀","知足常乐人生福","平平淡淡亦是欢"], jieshuo:{事业:"工作状态稳定，无大起大落。保持平常心，做好本职工作即可。",感情:"感情平淡但稳定，珍惜眼前人。平淡中见真情，细水方能长流。",财运:"财运平平，收支平衡。知足常乐，合理消费，避免浪费。"} },
        { number:"第二十一签", title:"三思而行", poem:["三思而行莫冲动","深思熟虑再行动","谋定后动方无悔","谨慎行事保安宁"], jieshuo:{事业:"面临选择需谨慎，不可冲动行事。多方考虑，权衡利弊，再做决定。",感情:"感情中需理性思考，不可被冲动左右。慎重对待，避免后悔。",财运:"投资需谨慎，不可盲目跟风。充分调研，理性分析，再做决策。"} },
        { number:"第二十二签", title:"守旧待时", poem:["守旧待时莫变迁","安分守己度流年","时来运转终有日","守得初心见月圆"], jieshuo:{事业:"宜保持现状，不宜大变动。稳定发展，积累经验，等待更好时机。",感情:"感情稳定，不宜轻易改变。珍惜现有感情，用心经营，必能长久。",财运:"财运平稳，不宜大额投资。保守理财，储蓄为上，静待时机。"} },
        { number:"第二十三签", title:"广结善缘", poem:["广结善缘多行善","人缘和合事事安","贵人相助化险夷","积善之家有余庆"], jieshuo:{事业:"人际关系是关键，广结善缘，多行善事。贵人运佳，遇事有人帮。",感情:"多参加社交活动，扩大交际圈。真诚待人，必能遇见有缘人。",财运:"人脉即财脉，广结善缘带来财运。合作共赢，收益可期。"} },
        { number:"第二十四签", title:"养精蓄锐", poem:["养精蓄锐待时机","韬光养晦莫心急","磨刀不误砍柴工","厚积薄发创佳绩"], jieshuo:{事业:"目前宜学习充电，提升能力。蓄势待发，时机成熟必能大展宏图。",感情:"提升自我魅力，充实内在。缘分未到时修炼自我，缘分自来。",财运:"目前财运平平，宜储蓄积累。投资自我，提升技能，未来可期。"} },
    ],
    xiaxia: [
        { number:"第二十五签", title:"风雨飘摇", poem:["风雨飘摇路难行","乌云蔽日暗无光","守得初心终不悔","拨云见日待天晴"], jieshuo:{事业:"事业面临挑战，困难重重。保持信心，坚持努力，终能渡过难关。",感情:"感情中或有波折，需相互扶持。真心相待，共同面对，方能长久。",财运:"财运不佳，宜守不宜攻。谨慎理财，避免大额支出和投资。"} },
        { number:"第二十六签", title:"逆水行舟", poem:["逆水行舟用力撑","一篙松劲退千寻","坚持不懈终有报","苦尽甘来见光明"], jieshuo:{事业:"事业处于逆境，需加倍努力。坚持不懈，迎难而上，终能突破困境。",感情:"感情需用心经营，不可懈怠。多沟通多理解，共同克服困难。",财运:"财运低迷，开源节流。减少不必要开支，谨慎投资，保存实力。"} },
        { number:"第二十七签", title:"守株待兔", poem:["守株待兔空等待","坐吃山空终受害","主动出击寻机遇","勤劳致富方为上"], jieshuo:{事业:"不可消极等待，需主动出击。积极寻找机会，勤劳付出，方有收获。",感情:"感情中不可被动等待，需主动表达。勇敢追求，真诚打动对方。",财运:"财运不佳，不可依赖运气。勤劳工作，踏实赚钱，方为正道。"} },
        { number:"第二十八签", title:"镜花水月", poem:["镜花水月终是空","黄粱美梦一场梦","脚踏实地方为本","莫被虚幻误前程"], jieshuo:{事业:"不可好高骛远，需脚踏实地。认清现实，务实做事，方能成功。",感情:"感情中需认清现实，不可幻想。真诚相处，脚踏实地，感情方能长久。",财运:"不可贪图暴利，小心投资陷阱。脚踏实地赚钱，稳健理财为上。"} },
        { number:"第二十九签", title:"小人当道", poem:["小人当道是非多","口舌之争难避免","退一步海阔天空","忍一时风平浪静"], jieshuo:{事业:"职场中或有小人作祟，需谨慎言行。远离是非，专心做事，明哲保身。",感情:"感情中或有外界干扰，需相互信任。不听闲言碎语，坚定信念。",财运:"小心上当受骗，不可轻信他人。谨慎投资，保守理财为上策。"} },
        { number:"第三十签", title:"进退两难", poem:["进退两难心彷徨","左右为难费思量","静下心来寻出路","柳暗花明又一村"], jieshuo:{事业:"面临两难选择，需冷静思考。分析利弊，听取建议，慎重决定。",感情:"感情中或有纠结，需理清思路。跟随内心，做出无悔选择。",财运:"投资两难，不宜盲目决定。观望为主，等待时机，再做决策。"} },
        { number:"第三十一签", title:"劳碌奔波", poem:["劳碌奔波为谁忙","收获甚微心彷徨","调整方向寻新路","转变思路开新章"], jieshuo:{事业:"付出与收获不成正比，需反思调整。转变思路，寻找新方向，方有突破。",感情:"感情中付出较多，需调整心态。平衡付出与索取，关系方能长久。",财运:"劳心劳力收获少，需调整策略。开源节流，寻找新的收入来源。"} },
        { number:"第三十二签", title:"破财消灾", poem:["破财消灾免大祸","失小得大莫心疼","塞翁失马焉知福","因祸得福转乾坤"], jieshuo:{事业:"或有小损失，但能避免更大灾祸。看淡得失，调整心态，重新出发。",感情:"感情中或有小波折，但能避免更大矛盾。看开一些，因祸得福。",财运:"或有小额损失，但能避免更大破财。看淡金钱，调整心态，重新积累。"} },
    ],
};

/* 签文类型映射 */
const QIAN_TYPES = {
    shangshang: { name: '上上签', cls: 'qian-type-ss' },
    shangji:    { name: '上吉签', cls: 'qian-type-sj' },
    zhongping:  { name: '中平签', cls: 'qian-type-zp' },
    xiaxia:     { name: '下下签', cls: 'qian-type-xx' },
};

/* ========================================
   每日求签模块
   ======================================== */
const Daily = {
    /**
     * 随机抽签 - 概率分布：上上15%、上吉30%、中平40%、下下15%
     */
    drawOne() {
        const r = Math.random();
        let type;
        if (r < 0.15) type = 'shangshang';
        else if (r < 0.45) type = 'shangji';
        else if (r < 0.85) type = 'zhongping';
        else type = 'xiaxia';
        const list = QIAN_DATA[type];
        const qian = list[Math.floor(Math.random() * list.length)];
        return {
            id: Storage.genId(),
            date: Storage.today(),
            timestamp: Date.now(),
            type,
            ...qian,
        };
    },

    /**
     * 执行求签（含动画）
     */
    draw() {
        if (this._animating) return;
        // 检查今日是否已抽
        const today = Storage.getTodayQian();
        if (today) {
            this.showResult(today);
            return;
        }
        this._animating = true;
        const btn = document.getElementById('btnDraw');
        const btnText = document.getElementById('btnDrawText');
        const qiantong = document.getElementById('qiantong');
        const popped = document.getElementById('poppedStick');

        btn.disabled = true;
        btnText.textContent = '求签中...';
        popped.classList.remove('flying');
        popped.style.opacity = '0';

        // 摇晃
        qiantong.classList.add('shaking');

        setTimeout(() => {
            qiantong.classList.remove('shaking');
            popped.classList.add('flying');

            setTimeout(() => {
                const record = this.drawOne();
                Storage.addQianRecord(record);
                this.showResult(record);
                this._animating = false;
                btn.disabled = false;
                btnText.textContent = '诚心求签';
                this.updateUI();
            }, 600);
        }, 800);
    },

    /**
     * 展示签文结果
     */
    showResult(record) {
        const t = QIAN_TYPES[record.type];
        const giftBanner = record.gifted ? `
            <div class="gifted-banner">
                <div class="gifted-title">✦ 仙缘赠签 ✦</div>
                <div class="gifted-sub">阁下踏足此间，仙缘已至，特赠一签</div>
            </div>
        ` : '';
        const html = `
            ${giftBanner}
            <div class="result-header">
                <span class="qian-type ${record.gifted ? 'qian-type-xy' : t.cls}">${record.gifted ? '仙缘签' : t.name}</span>
                <div class="result-title">${record.number} · ${record.title}</div>
            </div>
            <div class="result-poem">
                ${record.poem.map(l => `<p>${l}</p>`).join('')}
            </div>
            <div class="result-section">
                <div class="result-section-title">事业运势</div>
                <div class="result-text">${record.jieshuo.事业}</div>
            </div>
            <div class="result-section">
                <div class="result-section-title">感情姻缘</div>
                <div class="result-text">${record.jieshuo.感情}</div>
            </div>
            <div class="result-section">
                <div class="result-section-title">财运亨通</div>
                <div class="result-text">${record.jieshuo.财运}</div>
            </div>
            <div class="result-date">求签日期：${Storage.formatDate(record.date)}</div>
        `;
        App.showResultModal(html);
    },

    /**
     * 查看今日签文
     */
    showToday() {
        const r = Storage.getTodayQian();
        if (r) this.showResult(r);
    },

    /**
     * 更新求签页面UI
     */
    updateUI() {
        const btn = document.getElementById('btnDraw');
        const done = document.getElementById('todayDone');
        if (Storage.getTodayQian()) {
            btn.classList.add('hidden');
            done.classList.remove('hidden');
        } else {
            btn.classList.remove('hidden');
            done.classList.add('hidden');
        }
    },

    /**
     * 显示历史签文
     */
    showHistory() {
        const records = Storage.getQianRecords();
        if (!records.length) {
            App.showHistoryModal('<div class="history-empty">暂无历史签文记录</div>');
            return;
        }
        const items = records.map(r => {
            const t = QIAN_TYPES[r.type];
            return `<div class="history-item" onclick="Daily.showResult(${JSON.stringify(r).replace(/"/g,'&quot;')})">
                <div class="history-item-date">${Storage.formatDate(r.date)}</div>
                <div class="history-item-info">
                    <div class="history-item-type">${t.name}</div>
                    <div class="history-item-title">${r.title}</div>
                </div>
            </div>`;
        }).join('');
        App.showHistoryModal(`
            <h2 class="font-kai text-2xl text-vermillion text-center mb-6">历史签文</h2>
            ${items}
            <button class="history-clear" onclick="if(confirm('确定清除所有签文记录？')){Storage.clearByType('tjg_qian');App.closeModal('history');}">清除全部签文</button>
        `);
    },
};
