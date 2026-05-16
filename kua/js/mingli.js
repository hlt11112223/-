/* ========================================
   mingli.js - 命理计算核心模块
   基于《三命通会》理论实现：
   - 天干地支系统
   - 五行生克关系
   - 四柱八字排盘
   - 十神分析
   - 五行强弱判断
   ======================================== */

const MingLi = {
    /* ========== 天干 ========== */
    TIAN_GAN: ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'],
    
    /* ========== 地支 ========== */
    DI_ZHI: ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'],
    
    /* ========== 天干五行 ========== */
    GAN_WUXING: {
        '甲':'木','乙':'木','丙':'火','丁':'火','戊':'土',
        '己':'土','庚':'金','辛':'金','壬':'水','癸':'水'
    },
    
    /* ========== 地支五行 ========== */
    ZHI_WUXING: {
        '子':'水','丑':'土','寅':'木','卯':'木','辰':'土','巳':'火',
        '午':'火','未':'土','申':'金','酉':'金','戌':'土','亥':'水'
    },
    
    /* ========== 天干阴阳 ========== */
    GAN_YINYANG: {
        '甲':'阳','乙':'阴','丙':'阳','丁':'阴','戊':'阳',
        '己':'阴','庚':'阳','辛':'阴','壬':'阳','癸':'阴'
    },
    
    /* ========== 地支藏干（本气、中气、余气） ========== */
    ZHI_CANGGAN: {
        '子': ['癸'],
        '丑': ['己','癸','辛'],
        '寅': ['甲','丙','戊'],
        '卯': ['乙'],
        '辰': ['戊','乙','癸'],
        '巳': ['丙','庚','戊'],
        '午': ['丁','己'],
        '未': ['己','丁','乙'],
        '申': ['庚','壬','戊'],
        '酉': ['辛'],
        '戌': ['戊','辛','丁'],
        '亥': ['壬','甲']
    },
    
    /* ========== 五行相生 ========== */
    SHENG: { '木':'火','火':'土','土':'金','金':'水','水':'木' },
    
    /* ========== 五行相克 ========== */
    KE: { '木':'土','土':'水','水':'火','火':'金','金':'木' },
    
    /* ========== 十神对照表 ========== */
    /* 以日干为"我"，看其他天干与"我"的关系 */
    SHISHEN_MAP: {
        // 同类（比劫）
        '同阳':'比肩','同阴':'劫财',
        // 生我（印枭）
        '生阳':'偏印','生阴':'正印',
        // 我生（食伤）
        '生出阳':'食神','生出阴':'伤官',
        // 克我（官杀）
        '克我阳':'偏官','克我阴':'正官',
        // 我克（财才）
        '克出阳':'偏财','克出阴':'正财'
    },
    
    /* ========== 五行强弱季节表 ========== */
    /* 旺、相、休、囚、死 */
    WUXING_SEASON: {
        '春': {'木':'旺','火':'相','土':'死','金':'囚','水':'休'},
        '夏': {'火':'旺','土':'相','金':'死','水':'囚','木':'休'},
        '秋': {'金':'旺','水':'相','木':'死','火':'囚','土':'休'},
        '冬': {'水':'旺','木':'相','火':'死','土':'囚','金':'休'},
        '四季': {'土':'旺','金':'相','水':'死','木':'囚','火':'休'}
    },
    
    /* ========================================
       核心计算函数
       ======================================== */
    
    /**
     * 根据公历日期计算四柱八字
     * @param {number} year - 公历年
     * @param {number} month - 公历月
     * @param {number} day - 公历日
     * @param {string} hour - 时辰名称（如"子时"）
     * @returns {object} 四柱八字信息
     */
    calcBazi(year, month, day, hour) {
        // 1. 年柱（以立春为界，简化处理用公历年份）
        const yearPillar = this._calcYearPillar(year);
        
        // 2. 月柱（根据年干和月份推算）
        const monthPillar = this._calcMonthPillar(yearPillar.gan, month, day);
        
        // 3. 日柱（使用公式计算）
        const dayPillar = this._calcDayPillar(year, month, day);
        
        // 4. 时柱（根据日干和时辰推算）
        const hourPillar = this._calcHourPillar(dayPillar.gan, hour);
        
        // 5. 组装四柱
        const bazi = {
            year: yearPillar,
            month: monthPillar,
            day: dayPillar,
            hour: hourPillar
        };
        
        // 6. 计算十神
        bazi.shishen = this._calcShishen(bazi);
        
        // 7. 分析五行
        bazi.wuxing = this._analyzeWuxing(bazi);
        
        // 8. 判断日主强弱
        bazi.rizhu = this._analyzeRizhu(bazi);
        
        // 9. 格式化输出
        bazi.display = this._formatBazi(bazi);
        
        return bazi;
    },
    
    /**
     * 计算年柱
     */
    _calcYearPillar(year) {
        // 年柱天干 = (年份 - 4) % 10
        const ganIndex = (year - 4) % 10;
        // 年柱地支 = (年份 - 4) % 12
        const zhiIndex = (year - 4) % 12;
        
        return {
            gan: this.TIAN_GAN[ganIndex],
            zhi: this.DI_ZHI[zhiIndex],
            wuxing_gan: this.GAN_WUXING[this.TIAN_GAN[ganIndex]],
            wuxing_zhi: this.ZHI_WUXING[this.DI_ZHI[zhiIndex]]
        };
    },
    
    /**
     * 计算月柱
     * 月柱地支固定：正月寅、二月卯...十二月丑
     * 月柱天干根据年干推算：甲己之年丙作首...
     */
    _calcMonthPillar(yearGan, month, day) {
        // 月支（以节气为界，简化处理）
        // 寅月(立春)、卯月(惊蛰)、辰月(清明)、巳月(立夏)
        // 午月(芒种)、未月(小暑)、申月(立秋)、酉月(白露)
        // 戌月(寒露)、亥月(立冬)、子月(大雪)、丑月(小寒)
        const monthZhiMap = [2,3,4,5,6,7,8,9,10,11,0,1]; // 索引0-11对应寅-丑
        const zhiIndex = monthZhiMap[month - 1];
        
        // 月干根据年干推算（五虎遁月法）
        // 甲己之年丙作首，乙庚之岁戊为头
        // 丙辛必定寻庚起，丁壬壬位顺行流
        // 戊癸何方发壬求
        const yearGanIndex = this.TIAN_GAN.indexOf(yearGan);
        const monthGanStart = [2,4,6,8,0][yearGanIndex % 5]; // 甲己→丙(2)，乙庚→戊(4)...
        const ganIndex = (monthGanStart + month - 1) % 10;
        
        return {
            gan: this.TIAN_GAN[ganIndex],
            zhi: this.DI_ZHI[zhiIndex],
            wuxing_gan: this.GAN_WUXING[this.TIAN_GAN[ganIndex]],
            wuxing_zhi: this.ZHI_WUXING[this.DI_ZHI[zhiIndex]]
        };
    },
    
    /**
     * 计算日柱
     * 使用蔡勒公式变体计算
     */
    _calcDayPillar(year, month, day) {
        // 使用基准日法：1900年1月1日为甲戌日（索引10,10）
        const baseDate = new Date(1900, 0, 1);
        const targetDate = new Date(year, month - 1, day);
        const diffDays = Math.floor((targetDate - baseDate) / (1000 * 60 * 60 * 24));
        
        // 1900年1月1日是甲戌日（天干索引10，地支索引10）
        const ganIndex = (10 + diffDays) % 10;
        const zhiIndex = (10 + diffDays) % 12;
        
        return {
            gan: this.TIAN_GAN[ganIndex],
            zhi: this.DI_ZHI[zhiIndex],
            wuxing_gan: this.GAN_WUXING[this.TIAN_GAN[ganIndex]],
            wuxing_zhi: this.ZHI_WUXING[this.DI_ZHI[zhiIndex]]
        };
    },
    
    /**
     * 计算时柱
     * 时柱地支固定：子时23-1，丑时1-3...
     * 时柱天干根据日干推算（五鼠遁时法）
     */
    _calcHourPillar(dayGan, hour) {
        // 时辰对应的地支索引
        const hourZhiMap = {
            '子时':0,'丑时':1,'寅时':2,'卯时':3,'辰时':4,'巳时':5,
            '午时':6,'未时':7,'申时':8,'酉时':9,'戌时':10,'亥时':11,
            '子时(23-01)':0,'丑时(01-03)':1,'寅时(03-05)':2,'卯时(05-07)':3,
            '辰时(07-09)':4,'巳时(09-11)':5,'午时(11-13)':6,'未时(13-15)':7,
            '申时(15-17)':8,'酉时(17-19)':9,'戌时(19-21)':10,'亥时(21-23)':11
        };
        const zhiIndex = hourZhiMap[hour] || 0;
        
        // 时干根据日干推算（五鼠遁时法）
        // 甲己还加甲，乙庚丙作初，丙辛从戊起，丁壬庚子居，戊癸何方发，壬子是真途
        const dayGanIndex = this.TIAN_GAN.indexOf(dayGan);
        const hourGanStart = [0,2,4,6,8][dayGanIndex % 5]; // 甲己→甲(0)，乙庚→丙(2)...
        const ganIndex = (hourGanStart + zhiIndex) % 10;
        
        return {
            gan: this.TIAN_GAN[ganIndex],
            zhi: this.DI_ZHI[zhiIndex],
            wuxing_gan: this.GAN_WUXING[this.TIAN_GAN[ganIndex]],
            wuxing_zhi: this.ZHI_WUXING[this.DI_ZHI[zhiIndex]]
        };
    },
    
    /**
     * 计算十神
     */
    _calcShishen(bazi) {
        const riGan = bazi.day.gan;
        const riWuxing = this.GAN_WUXING[riGan];
        const riYinYang = this.GAN_YINYANG[riGan];
        
        const getShishen = (gan) => {
            if (gan === riGan) return '比肩';
            
            const wuxing = this.GAN_WUXING[gan];
            const yinYang = this.GAN_YINYANG[gan];
            const sameYinYang = yinYang === riYinYang;
            
            // 同类
            if (wuxing === riWuxing) {
                return sameYinYang ? '比肩' : '劫财';
            }
            // 生我（印）
            if (this.SHENG[wuxing] === riWuxing) {
                return sameYinYang ? '偏印' : '正印';
            }
            // 我生（食伤）
            if (this.SHENG[riWuxing] === wuxing) {
                return sameYinYang ? '食神' : '伤官';
            }
            // 克我（官杀）
            if (this.KE[wuxing] === riWuxing) {
                return sameYinYang ? '偏官' : '正官';
            }
            // 我克（财才）
            if (this.KE[riWuxing] === wuxing) {
                return sameYinYang ? '偏财' : '正财';
            }
            return '未知';
        };
        
        return {
            year: getShishen(bazi.year.gan),
            month: getShishen(bazi.month.gan),
            day: '日主',
            hour: getShishen(bazi.hour.gan)
        };
    },
    
    /**
     * 分析五行
     */
    _analyzeWuxing(bazi) {
        // 统计各五行出现次数
        const count = {'金':0,'木':0,'水':0,'火':0,'土':0};
        
        // 天干
        [bazi.year.gan, bazi.month.gan, bazi.day.gan, bazi.hour.gan].forEach(gan => {
            count[this.GAN_WUXING[gan]]++;
        });
        
        // 地支
        [bazi.year.zhi, bazi.month.zhi, bazi.day.zhi, bazi.hour.zhi].forEach(zhi => {
            count[this.ZHI_WUXING[zhi]]++;
        });
        
        // 地支藏干
        const canggan = [];
        [bazi.year.zhi, bazi.month.zhi, bazi.day.zhi, bazi.hour.zhi].forEach(zhi => {
            this.ZHI_CANGGAN[zhi].forEach(gan => {
                canggan.push(gan);
                count[this.GAN_WUXING[gan]] += 0.5;
            });
        });
        
        // 判断季节（简化：用月份判断）
        const monthZhi = bazi.month.zhi;
        let season = '春';
        if (['巳','午'].includes(monthZhi)) season = '夏';
        else if (['申','酉'].includes(monthZhi)) season = '秋';
        else if (['亥','子'].includes(monthZhi)) season = '冬';
        else if (['辰','戌','丑','未'].includes(monthZhi)) season = '四季';
        
        // 五行旺衰
        const wuxingStatus = this.WUXING_SEASON[season];
        
        return {
            count,
            season,
            status: wuxingStatus,
            summary: Object.entries(count)
                .sort((a,b) => b[1] - a[1])
                .map(([wx, cnt]) => `${wx}(${cnt})`)
                .join(' ')
        };
    },
    
    /**
     * 分析日主强弱
     */
    _analyzeRizhu(bazi) {
        const riWuxing = this.GAN_WUXING[bazi.day.gan];
        const riYinYang = this.GAN_YINYANG[bazi.day.gan];
        const wuxing = bazi.wuxing;
        
        // 判断日主是否得令（月支是否生助日主）
        const monthZhiWuxing = this.ZHI_WUXING[bazi.month.zhi];
        const deLing = (this.SHENG[monthZhiWuxing] === riWuxing) || (monthZhiWuxing === riWuxing);
        
        // 判断是否得地（其他地支是否生助日主）
        const otherZhi = [bazi.year.zhi, bazi.hour.zhi];
        const deDi = otherZhi.some(zhi => {
            const wx = this.ZHI_WUXING[zhi];
            return wx === riWuxing || this.SHENG[wx] === riWuxing;
        });
        
        // 综合判断
        const strength = (deLing ? 1 : 0) + (deDi ? 1 : 0);
        let level = '偏弱';
        if (strength >= 2) level = '偏强';
        if (strength === 0) level = '弱';
        
        // 喜用神（简化：弱则喜生扶，强则喜克泄）
        let xiYong = '';
        if (level === '弱' || level === '偏弱') {
            xiYong = `喜${this.SHENG[riWuxing]}（印）和${riWuxing}（比劫）`;
        } else {
            xiYong = `喜${this.KE[riWuxing]}（官杀）和${this.SHENG[riWuxing]}（食伤）`;
        }
        
        return {
            gan: bazi.day.gan,
            wuxing: riWuxing,
            yinyang: riYinYang,
            deLing,
            deDi,
            level,
            xiYong
        };
    },
    
    /**
     * 格式化四柱八字输出
     */
    _formatBazi(bazi) {
        const format = (p) => `${p.gan}${p.zhi}`;
        
        return {
            yearPillar: format(bazi.year),
            monthPillar: format(bazi.month),
            dayPillar: format(bazi.day),
            hourPillar: format(bazi.hour),
            full: `${format(bazi.year)} ${format(bazi.month)} ${format(bazi.day)} ${format(bazi.hour)}`,
            wuxing: bazi.wuxing.summary,
            rizhu: `${bazi.rizhu.gan}（${bazi.rizhu.wuxing}）- ${bazi.rizhu.level}`,
            xiyong: bazi.rizhu.xiYong,
            shishen: `年${bazi.shishen.year} 月${bazi.shishen.month} 日${bazi.shishen.day} 时${bazi.shishen.hour}`
        };
    },
    
    /**
     * 获取当前时辰名称
     */
    getCurrentHour() {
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
    }
};
