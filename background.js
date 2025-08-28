async function getApiKey() {
    const data = await chrome.storage.sync.get('geminiApiKey');
    return data.geminiApiKey;
}
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log("后台脚本收到消息:", request);
    if (request.action === "processText") {
        callGeminiAPI(request.task, request.text).then(result => {
            sendResponse({ result: result });
        });
    }
    return true; // 必须返回 true, 因为 callGeminiAPI 是异步的
});
//TODO：大于20字不要进行添加
async function callGeminiAPI(task, text) {
    const apiKey = await getApiKey(); // 在调用前获取密钥

    if (!apiKey) {
        return "错误：未设置 Gemini API 密钥。请右键点击插件图标，进入“选项”页面进行设置。";
    }

    const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`;

    let prompt = "";
    if (task === 'translate') {
        prompt = `请将以下文本翻译成中文：\n\n"${text}"`;
    } else if (task === 'explain') {
        prompt = `请用简洁的中文解释以下术语或概念：\n\n"${text}"`;
    }

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                "contents": [{
                    "parts": [{
                        "text": prompt
                    }]
                }]
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        // 解析 Gemini 返回的文本
        return data.candidates[0].content.parts[0].text;
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        return "调用API时出错，请检查后台日志。";
    }
}

