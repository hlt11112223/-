/* ========================================
   api.js - OpenAI API 请求封装模块
   统一处理所有AI测算请求、错误处理、加载状态
   ======================================== */

const Api = {
    /**
     * 获取当前配置的API信息
     */
    getConfig() {
        const cfg = Storage.getConfig();
        return {
            apiKey: cfg.apiKey || '',
            baseUrl: (cfg.baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, ''),
            model: cfg.model || 'gpt-4o-mini',
        };
    },

    /**
     * 检查是否已配置API Key
     */
    isConfigured() {
        return !!this.getConfig().apiKey;
    },

    /**
     * 调用OpenAI Chat Completion接口
     * @param {string} systemPrompt - 系统提示词
     * @param {string} userPrompt - 用户提示词
     * @param {string} loadingText - 加载提示文案
     * @returns {Promise<string>} AI返回的文本内容
     */
    async chat(systemPrompt, userPrompt, loadingText = '天机推演中...') {
        const { apiKey, baseUrl, model } = this.getConfig();

        if (!apiKey) {
            throw new Error('请先在设置中填写您的 OpenAI API Key');
        }

        // 显示加载
        this.showLoading(loadingText);

        try {
            const response = await fetch(`${baseUrl}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`,
                },
                body: JSON.stringify({
                    model: model,
                    messages: [
                        { role: 'system', content: systemPrompt },
                        { role: 'user', content: userPrompt },
                    ],
                    temperature: 0.8,
                    max_tokens: 2000,
                }),
            });

            if (!response.ok) {
                const errText = await response.text().catch(() => '');
                let errMsg = `HTTP ${response.status}`;
                try {
                    const errData = JSON.parse(errText);
                    errMsg = errData?.error?.message || errData?.message || errMsg;
                } catch {}
                if (response.status === 401) {
                    throw new Error('API Key 无效，请检查后重新输入');
                }
                if (response.status === 429) {
                    throw new Error('请求过于频繁，请稍后再试');
                }
                // 显示完整错误便于排查
                throw new Error(`接口请求失败 (${response.status})：${errMsg}`);
            }

            const data = await response.json();
            const content = data?.choices?.[0]?.message?.content;
            if (!content) {
                throw new Error('接口返回内容为空，请重试');
            }
            return content.trim();

        } catch (err) {
            if (err.name === 'TypeError' && err.message.includes('fetch')) {
                throw new Error('网络连接失败，请检查网络或API地址是否正确');
            }
            throw err;
        } finally {
            this.hideLoading();
        }
    },

    /**
     * 显示加载提示
     */
    showLoading(text) {
        const el = document.getElementById('loadingTip');
        const textEl = document.getElementById('loadingTipText');
        if (textEl) textEl.textContent = text || '天机推演中...';
        if (el) el.classList.remove('hidden');
    },

    /**
     * 隐藏加载提示
     */
    hideLoading() {
        const el = document.getElementById('loadingTip');
        if (el) el.classList.add('hidden');
    },
};
