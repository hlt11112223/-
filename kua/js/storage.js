/* ========================================
   storage.js - 本地存储管理模块
   ======================================== */

const Storage = {
    getConfig() {
        try { return JSON.parse(localStorage.getItem('tjg_config')) || {}; }
        catch { return {}; }
    },
    saveConfig(cfg) { localStorage.setItem('tjg_config', JSON.stringify(cfg)); },

    _getList(key) {
        try { return JSON.parse(localStorage.getItem(key)) || []; }
        catch { return []; }
    },
    _saveList(key, list) { localStorage.setItem(key, JSON.stringify(list)); },
    _addRecord(key, record) {
        const list = this._getList(key);
        list.unshift(record);
        this._saveList(key, list);
    },
    _clearList(key) { localStorage.removeItem(key); },

    /* 每日求签 */
    getQianRecords() { return this._getList('tjg_qian'); },
    addQianRecord(r) { this._addRecord('tjg_qian', r); },
    getTodayQian() {
        const today = new Date().toISOString().slice(0, 10);
        return this.getQianRecords().find(r => r.date === today && !r.gifted);
    },
    hasGiftToday() {
        // 判断是否曾经赠过签（首次访问赠签，不是每天）
        return localStorage.getItem('tjg_gift_ever') === '1';
    },
    markGifted() {
        localStorage.setItem('tjg_gift_ever', '1');
    },

    /* 数字起卦 */
    getGuaRecords() { return this._getList('tjg_gua'); },
    addGuaRecord(r) { this._addRecord('tjg_gua', r); },

    /* 八字简测 */
    getBaziRecords() { return this._getList('tjg_bazi'); },
    addBaziRecord(r) { this._addRecord('tjg_bazi', r); },

    /* 姻缘测算 */
    getMarriageRecords() { return this._getList('tjg_marriage'); },
    addMarriageRecord(r) { this._addRecord('tjg_marriage', r); },

    /* 事业运势 */
    getCareerRecords() { return this._getList('tjg_career'); },
    addCareerRecord(r) { this._addRecord('tjg_career', r); },

    /* 流年占卜 */
    getYearlyRecords() { return this._getList('tjg_yearly'); },
    addYearlyRecord(r) { this._addRecord('tjg_yearly', r); },

    /* 学业前程 */
    getStudyRecords() { return this._getList('tjg_study'); },
    addStudyRecord(r) { this._addRecord('tjg_study', r); },

    /* 健康运势 */
    getHealthRecords() { return this._getList('tjg_health'); },
    addHealthRecord(r) { this._addRecord('tjg_health', r); },

    /* 抉择解惑 */
    getChoiceRecords() { return this._getList('tjg_choice'); },
    addChoiceRecord(r) { this._addRecord('tjg_choice', r); },

    /* 随心一问（中间占卜） */
    getAskRecords() { return this._getList('tjg_ask'); },
    addAskRecord(r) { this._addRecord('tjg_ask', r); },

    /* 全部历史 */
    getAllRecords() {
        const types = [
            { key: 'tjg_qian', type: '每日求签', icon: '☯' },
            { key: 'tjg_gua', type: '数字起卦', icon: '☰' },
            { key: 'tjg_bazi', type: '八字简测', icon: '㊣' },
            { key: 'tjg_marriage', type: '姻缘测算', icon: '囍' },
            { key: 'tjg_career', type: '事业运势', icon: '☰' },
            { key: 'tjg_yearly', type: '流年占卜', icon: '岁' },
            { key: 'tjg_study', type: '学业前程', icon: '文' },
            { key: 'tjg_health', type: '健康运势', icon: '寿' },
            { key: 'tjg_choice', type: '抉择解惑', icon: '决' },
            { key: 'tjg_ask', type: '随心一问', icon: '占' },
        ];
        let all = [];
        for (const t of types) {
            const list = this._getList(t.key);
            for (const r of list) {
                const displayType = r.gifted ? '仙缘赠签' : t.type;
                const displayIcon = r.gifted ? '✦' : t.icon;
                all.push({ ...r, _type: displayType, _icon: displayIcon, _key: t.key });
            }
        }
        all.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
        return all;
    },

    clearByType(key) { this._clearList(key); },
    clearAll() {
        ['tjg_qian','tjg_gua','tjg_bazi','tjg_marriage','tjg_career',
         'tjg_yearly','tjg_study','tjg_health','tjg_choice','tjg_ask']
            .forEach(k => localStorage.removeItem(k));
    },

    genId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); },
    now() { return new Date().toISOString(); },
    today() { return new Date().toISOString().slice(0, 10); },
    formatDate(d) {
        if (!d) return '';
        const dt = new Date(d);
        return `${dt.getFullYear()}年${dt.getMonth()+1}月${dt.getDate()}日`;
    },
    formatDateTime(d) {
        if (!d) return '';
        const dt = new Date(d);
        const pad = n => String(n).padStart(2,'0');
        return `${dt.getFullYear()}年${dt.getMonth()+1}月${dt.getDate()}日 ${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
    }
};
