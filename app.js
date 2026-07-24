// =========================================================================
// APP.JS — Модуль взаимодействия с формами и пользовательским интерфейсом
// =========================================================================

// 1. Инициализация UI-событий при загрузке
document.addEventListener('DOMContentLoaded', () => {
    setupFormListeners();
});

// 2. Обработка отправки формы добавления слова/концепта
async function handleFormSubmit(event) {
    event.preventDefault();
    
    const form = event.target;
    const submitBtn = form.querySelector('.submit-btn');
    showAutosaveStatus('process');
    submitBtn.disabled = true;

    // Генерируем уникальный Concept_ID
    const conceptId = 'C_' + Date.now();
    const langId = form.querySelector('#form-lang-select').value;
    const wordText = form.querySelector('#input-word').value.trim();

    try {
        // ШАГ 1: Создаём запись в ядрах — таблица CONCEPTS
        await sendToDatabase('concepts', {
            ID: conceptId,
            Concept_Name: wordText,
            Description: form.querySelector('#textarea-comment').value.trim() || null
        });

        // ШАГ 2: Собираем данные и создаём карточку слова в WORDS
        const wordData = {
            Concept_ID: conceptId,
            Lang_ID: langId,
            Word: wordText,
            Transcription: form.querySelector('#input-transcription').value.trim() || null,
            Variations: form.querySelector('#input-variations').value.trim() || null,
            Association: form.querySelector('#input-association').value.trim() || null,
            Image_URL: form.querySelector('#input-image-url').value.trim() || null,
            Folder: form.querySelector('#form-folder-select')?.value || null,
            Comment: form.querySelector('#textarea-comment').value.trim() || null
        };

        // Сохраняем слово
        await sendToDatabase('words', wordData);

        // ШАГ 3: Собираем и сохраняем динамические примеры (если заполнено)
        const exampleRows = form.querySelectorAll('.example-form-row');
        
        for (const row of Array.from(exampleRows)) {
            const exText = row.querySelector('.ex-text-input').value.trim();
            if (!exText) continue;

            // 3.1. Создаем запись примера в EXAMPLES
            const exampleData = {
                Lang_ID: langId,
                Example_Text: exText,
                Example_Transcription: row.querySelector('.ex-transc-input')?.value.trim() || null,
                Example_Translation: row.querySelector('.ex-trans-input')?.value.trim() || null,
                Example_Comment: row.querySelector('.ex-comment-input')?.value.trim() || null,
                Example_Font: row.querySelector('.ex-font-select')?.value || null
            };

            const savedExample = await sendToDatabase('examples', exampleData);
            
            // 3.2. Связываем пример с текущим концептом в связующей таблице CONCEPT_EXAMPLES
            if (savedExample && savedExample[0]) {
                await sendToDatabase('concept_examples', {
                    Concept_ID: conceptId,
                    Example_ID: savedExample[0].id,
                    Is_Primary: true
                });
            }
        }

        showAutosaveStatus('success');
        form.reset();
        clearDynamicExamples();
        
        // Обновляем глобальное приложение и перерисовываем списки
        if (typeof window.initApp === 'function') {
            await window.initApp(); 
        }
        
    } catch (error) {
        console.error('Ошибка сохранения данных в Supabase:', error);
        showAutosaveStatus('error');
    } finally {
        submitBtn.disabled = false;
    }
}

// 3. Прямой сетевой транспорт для связи с Supabase
// =========================================================================
// ОТЛАДКА И ИНИЦИАЛИЗАЦИЯ БАЗЫ ДАННЫХ
// =========================================================================

console.log('🔍 [app.js] Скрипт app.js начинает загрузку...');

async function sendToDatabase(tableName, payload) {
    console.log(`🚀 [sendToDatabase] Попытка отправки в таблицу "${tableName}":`, payload);

    if (!window.supabaseClient) {
        console.error('❌ [sendToDatabase] Ошибка: window.supabaseClient не инициализирован!');
        alert('Ошибка: Клиент базы данных не инициализирован!');
        throw new Error('Клиент Supabase не найден');
    }

    const payloadArray = Array.isArray(payload) ? payload : [payload];
    
    const { data, error } = await window.supabaseClient
        .from(tableName)
        .insert(payloadArray)
        .select();

    if (error) {
        console.error(`❌ [sendToDatabase] Ошибка Supabase при записи в "${tableName}":`, error);
        throw error;
    }

    console.log(`✅ [sendToDatabase] Успешная запись в "${tableName}":`, data);
    return data;
}

// Принудительный глобальный экспорт при загрузке скрипта
window.sendToDatabase = sendToDatabase;
console.log('📌 [app.js] Функция window.sendToDatabase успешно зарегистрирована!', window.sendToDatabase);

// 4. Отрисовка интерфейса на основе единого window.APP_STATE
function renderLanguageList() {
    const container = document.querySelector('.languages-list');
    if (!container) return;
    container.innerHTML = '';

    const languages = window.APP_STATE?.languages || [];

    if (languages.length === 0) {
        container.innerHTML = '<div class="empty-notify">Список языков пуст</div>';
        return;
    }

    languages.forEach(lang => {
        const card = document.createElement('div');
        card.className = 'lang-card';
        card.style.setProperty('--card-primary-font', lang.Script_Font_1 || 'inherit');

        card.innerHTML = `
            <div class="lang-card-main">
                <div class="select-lang-trigger" onclick="selectLanguage('${lang.ID}')">
                    <span class="lang-card-name">${lang.Language_Name}</span>
                    <span class="lang-card-code">[${lang.Language_Code}]</span>
                    <div class="lang-card-meta">Слов: ${lang.Words_Count || 0} | Изучено: ${lang.Mastered_Percentage || 0}%</div>
                </div>
                <button class="play-btn" onclick="startTest('${lang.ID}')">Play</button>
            </div>
        `;
        container.appendChild(card);
    });
}

// Заполнение выпадающих списков языков в формах
function populateLanguageSelects() {
    const select = document.getElementById('form-lang-select');
    if (!select) return;
    
    const languages = window.APP_STATE?.languages || [];
    
    select.innerHTML = '<option value="" disabled selected>Выберите язык...</option>';
    languages.forEach(lang => {
        const opt = document.createElement('option');
        opt.value = lang.ID;
        opt.textContent = `${lang.Language_Name} (${lang.Language_Code})`;
        select.appendChild(opt);
    });
}

// 5. Вспомогательные функции управления UI
function showAutosaveStatus(state) {
    const statusEl = document.querySelector('.autosave-status');
    if (!statusEl) return;
    statusEl.className = `autosave-status ${state}`;
    if (state === 'process') statusEl.textContent = 'Сохранение в Supabase...';
    if (state === 'success') statusEl.textContent = 'Успешно сохранено!';
    if (state === 'error') statusEl.textContent = 'Ошибка сохранения';
}

function setupFormListeners() {
    const form = document.getElementById('add-word-form');
    if (form) form.addEventListener('submit', handleFormSubmit);
}

function clearDynamicExamples() {
    const container = document.getElementById('dynamic-examples-container');
    if (container) container.innerHTML = '';
}

// Делаем функции доступными глобально
window.sendToDatabase = sendToDatabase;
window.renderLanguageList = renderLanguageList;
window.populateLanguageSelects = populateLanguageSelects;
window.sendToDatabase = sendToDatabase;
