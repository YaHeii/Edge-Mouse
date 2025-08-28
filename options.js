// options.js
const apiKeyInput = document.getElementById('apiKey');
const saveButton = document.getElementById('save');
const statusDiv = document.getElementById('status');

// 页面加载时，尝试读取并显示已保存的密钥
chrome.storage.sync.get(['geminiApiKey'], (result) => {
    if (result.geminiApiKey) {
        apiKeyInput.value = result.geminiApiKey;
    }
});

// 点击保存按钮时，保存密钥到 chrome.storage
saveButton.addEventListener('click', () => {
    const apiKey = apiKeyInput.value.trim();
    if (apiKey) {
        chrome.storage.sync.set({ geminiApiKey: apiKey }, () => {
            statusDiv.textContent = '密钥已保存！';
            setTimeout(() => {
                statusDiv.textContent = '';
            }, 2000);
        });
    }
});