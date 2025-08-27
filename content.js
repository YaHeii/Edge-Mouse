// content.js (已修正版本)

let floatingUI = null;

// 监听鼠标抬起事件
document.addEventListener('mouseup', function(event) {
    // 延迟一小段时间再获取选中文本，避免与其他脚本冲突
    setTimeout(() => {
        const selectedText = window.getSelection().toString().trim();

        // 如果之前有UI，先移除
        if (floatingUI && document.body.contains(floatingUI)) {
            document.body.removeChild(floatingUI);
            floatingUI = null;
        }

        // 如果选中了文本，则创建UI
        if (selectedText.length > 0) {
            createFloatingUI(event.pageX, event.pageY, selectedText);
        }
    }, 10); // 10毫秒的延迟
});

// 创建浮动UI的函数
function createFloatingUI(x, y, text) {
    floatingUI = document.createElement('div');
    floatingUI.id = 'gemini-floating-ui';
    floatingUI.innerHTML = `
        <button id="translate-btn">翻译</button>
        <button id="explain-btn">解释</button>
    `;
    document.body.appendChild(floatingUI);

    // 使用 pageX/pageY 定位，更准确
    floatingUI.style.left = `${x}px`;
    floatingUI.style.top = `${y + 10}px`;

    // 为“翻译”按钮添加点击事件
    document.getElementById('translate-btn').addEventListener('click', () => {
        showLoading();
        chrome.runtime.sendMessage({ action: "processText", task: "translate", text: text }, (response) => {
            if (chrome.runtime.lastError) {
                // 如果发生错误 (比如background.js没响应)
                displayResult("通信错误，请重载插件。");
                console.error(chrome.runtime.lastError.message);
            } else if (response && response.result) {
                displayResult(response.result);
            } else {
                displayResult("未能获取结果，请检查后台日志。");
            }
        });
    });

    // 为“解释”按钮添加点击事件
    document.getElementById('explain-btn').addEventListener('click', () => {
        showLoading();
        chrome.runtime.sendMessage({ action: "processText", task: "explain", text: text }, (response) => {
            if (chrome.runtime.lastError) {
                displayResult("通信错误，请重载插件。");
                console.error(chrome.runtime.lastError.message);
            } else if (response && response.result) {
                displayResult(response.result);
            } else {
                displayResult("未能获取结果，请检查后台日志。");
            }
        });
    });
}

// 显示加载状态的函数b
function showLoading() {
    if (floatingUI) {
        floatingUI.innerHTML = "正在思考...";
    }
}

// 显示最终结果的函数
function displayResult(resultText) {
   if (floatingUI) {
       // 使用 pre 标签可以更好地保留API返回的换行和格式
       floatingUI.innerHTML = `<div style="answerStyle">${resultText}</div>`;
   }
}