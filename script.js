document.addEventListener('DOMContentLoaded', () => {
    // Получение ссылок на ключевые элементы DOM
    const loginForm = document.getElementById('login-form');
    const logoutButton = document.getElementById('logout-button');
    const loginContainer = document.getElementById('login-container');
    const dashboardContainer = document.getElementById('dashboard-container');
    const errorMessage = document.getElementById('error-message');
    const welcomeMessage = document.getElementById('welcome-message');

    let users = [];

    /**
     * Асинхронная функция для загрузки данных пользователей из users.json.
     */
    async function loadUsers() {
        try {
            // ИЗМЕНЕНИЕ ЗДЕСЬ: используем 'users.json'
            const response = await fetch('users.json');
            if (!response.ok) {
                // Используем оператор '+' для избежания проблем с редактором
                throw new Error('HTTP error! status: ' + response.status);
            }
            users = await response.json();
            console.log('Пользователи успешно загружены.');
        } catch (error) {
            console.error('Критическая ошибка при загрузке данных:', error);
            // Отображение критической ошибки
            errorMessage.textContent = 'Ошибка загрузки данных. Проверьте файл users.json.';
            errorMessage.style.display = 'block';
            // Блокировка кнопки входа
            document.getElementById('login-button').disabled = true;
        }
    }

    /**
     * Функция переключения на экран личного кабинета.
     * @param {Object} user - Объект с данными авторизованного пользователя.
     */
    function showDashboard(user) {
        // Используем оператор '+' для избежания проблем с редактором
        welcomeMessage.textContent = 'Добро пожаловать, ' + user.name + '!';

        // Переключение видимости контейнеров
        loginContainer.classList.add('hidden');
        loginContainer.classList.remove('active');
        dashboardContainer.classList.remove('hidden');
        dashboardContainer.classList.add('active');

        // Сброс формы и ошибки
        loginForm.reset();
        errorMessage.style.display = 'none';
    }

    /**
     * Функция переключения на экран входа (выход).
     */
    function showLogin() {
        // Очистка сохраненных данных
        sessionStorage.removeItem('loggedInUser');

        // Возврат на экран входа
        dashboardContainer.classList.add('hidden');
        dashboardContainer.classList.remove('active');
        loginContainer.classList.remove('hidden');
        loginContainer.classList.add('active');
    }

    /**
     * Проверяет наличие сохраненной сессии пользователя при старте.
     */
    function checkLoginStatus() {
        const loggedInUser = sessionStorage.getItem('loggedInUser');
        if (loggedInUser && users.length > 0) {
            try {
                const user = JSON.parse(loggedInUser);
                // Дополнительная проверка, что пользователь все еще существует в массиве
                const validUser = users.find(u => u.username === user.username);
                if (validUser) {
                    showDashboard(validUser);
                } else {
                    sessionStorage.removeItem('loggedInUser'); // Удалить невалидные данные
                }
            } catch (e) {
                console.error('Ошибка парсинга данных пользователя:', e);
                sessionStorage.removeItem('loggedInUser');
            }
        }
    }

    // 1. Обработчик формы входа
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Скрываем предыдущее сообщение об ошибке
        errorMessage.style.display = 'none';
        
        const usernameInput = document.getElementById('username').value.trim();
        const passwordInput = document.getElementById('password').value.trim();
        
        if (users.length === 0) {
             errorMessage.textContent = 'Данные пользователей не загружены. Проверьте файл users.json.';
             errorMessage.style.display = 'block';
             return;
        }

        // Поиск пользователя
        const user = users.find(u => 
            u.username === usernameInput && u.password === passwordInput
        );

        if (user) {
            // Успешный вход
            sessionStorage.setItem('loggedInUser', JSON.stringify(user));
            showDashboard(user);
        } else {
            // Неверные данные: отображаем сообщение об ошибке
            errorMessage.textContent = 'Неверный логин или пароль.';
            errorMessage.style.display = 'block';
        }
    });

    // 2. Обработчик кнопки «Выйти»
    logoutButton.addEventListener('click', showLogin);

    // 3. Инициализация: загрузка данных и проверка статуса
    loadUsers().then(checkLoginStatus);
});