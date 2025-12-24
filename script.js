let savedTexts = JSON.parse(localStorage.getItem('distinctiveTexts')) || [];

// 1. وظيفة الوضع الليلي
function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    document.getElementById('themeToggle').innerText = isDark ? "☀️ الوضع النهاري" : "🌙 الوضع الليلي";
}

// 2. تحديث الخط والحجم
function updateStyles() {
    const res = document.getElementById('result');
    res.style.fontFamily = document.getElementById('fontFamily').value;
    res.style.fontSize = document.getElementById('fontSizeRange').value + 'px';
}

// 3. تحليل الصور (OCR)
async function processImage() {
    const loader = document.getElementById('ocrStatus');
    const file = document.getElementById('imageInput').files[0];
    if (!file) return alert("اختر صورة أولاً");

    loader.style.display = 'block';
    try {
        const worker = await Tesseract.createWorker('ara');
        const ret = await worker.recognize(file);
        document.getElementById('inputText').value = ret.data.text;
        await worker.terminate();
        colorizeText();
    } catch (e) { alert("خطأ في معالجة الصورة"); }
    loader.style.display = 'none';
}

// 4. تلوين النص (المنطق الأساسي)
function colorizeText() {
    const text = document.getElementById('inputText').value;
    const mode = document.getElementById('coloringMode').value;
    const cDefault = document.getElementById('charColor').value;
    const madColor = document.getElementById('mad').value;
    
    const colors = {
        '\u064E': document.getElementById('fatha').value,
        '\u064F': document.getElementById('damma').value,
        '\u0650': document.getElementById('kasra').value,
        '\u064B': document.getElementById('tanwinF').value,
        '\u064C': document.getElementById('tanwinD').value,
        '\u064D': document.getElementById('tanwinK').value
    };

    let html = "";
    const chars = Array.from(text);

    for (let i = 0; i < chars.length; i++) {
        let char = chars[i];
        let next = chars[i+1];
        if (char === '\u0651') continue;

        if (next && colors[next]) {
            let col = colors[next];
            if (mode === 'both') html += `<span style="color:${col}">${char}${next}</span>`;
            else html += `<span style="color:${col}">${char}</span><span style="color:${cDefault}">${next}</span>`;
            i++;
        } else if (['ا','و','ي','ى'].includes(char)) {
            html += `<span style="color:${madColor}">${char}</span>`;
        } else {
            html += `<span style="color:${cDefault}">${char}</span>`;
        }
    }
    document.getElementById('result').innerHTML = html;
    updateStyles();
}

// 5. النسخ للوورد (حل مشكلة اللون الأسود)
async function copyToWord() {
    const res = document.getElementById('result');
    const styledHtml = `<div dir="rtl" style="text-align:right; font-family:serif;">${res.innerHTML}</div>`;
    const blob = new Blob([styledHtml], { type: 'text/html' });
    const data = [new ClipboardItem({ 'text/html': blob })];
    await navigator.clipboard.write(data);
    alert("✅ تم النسخ! الصق في Word.");
}

// 6. الحفظ والأرشفة
function saveText() {
    const h = document.getElementById('result').innerHTML;
    if (!h) return;
    savedTexts.push({ h, d: new Date().toLocaleTimeString() });
    localStorage.setItem('distinctiveTexts', JSON.stringify(savedTexts));
    renderSaved();
}

function renderSaved() {
    const list = document.getElementById('savedList');
    list.innerHTML = savedTexts.map((item, idx) => `
        <div style="background:#f0f0f0; padding:10px; margin-top:5px; border-radius:8px; display:flex; justify-content:space-between; color:black">
            <span>${item.h.substring(0, 30)}...</span>
            <button onclick="savedTexts.splice(${idx},1); renderSaved();" style="background:red; font-size:0.6rem">حذف</button>
        </div>
    `).reverse().join('');
}
renderSaved();