# My Cloud - Облачное хранилище

My Cloud — [это дипломный проект](https://github.com/netology-code/fpy-diplom/blob/main/README.md), созданный в рамках профессии «Fullstack-разработчик на Python».

Приложение позволяет пользователям загружать, скачивать, переименовывать файлы и делиться ими через публичные ссылки. Администраторы получают расширенные возможности: управление пользователями, а также просмотр и администрирование любых файловых хранилищ.

**Стек технологий**:
- для бэкенда использовались **Django** и **PostgreSQL**
- для фронтенда — **React** и **Redux Toolkit**. 
Сборка проекта выполнена с помощью **Vite**, а для создания адаптивного дизайна применён **Bootstrap**.


## Оглавление
- [Детальная структура проекта](#детальная-структура-проекта)
    - [Backend](#mycloudbackend)
    - [Frontend](#mycloudfrontend)
- [Инструкция по развёртыванию и запуску](#инструкция-по-развёртыванию-и-запуску)
    - [Шаг 1: Подготовка сервера](#шаг-1-подготовка-сервера)
    - [Шаг 2: Установка и настройка PostgreSQL](#шаг-2-установка-и-настройка-postgresql)
    - [Шаг 3: Установка Python, pip, venv](#шаг-3-установка-python-pip-venv)
    - [Шаг 4: Настройка проекта Django](#шаг-4-настройка-проекта-django)
    - [Шаг 5: Настройка и сборка фронтенда (React/Vite)](#шаг-5-настройка-и-сборка-фронтенда-reactvite)
    - [Шаг 6: Настройка Gunicorn](#шаг-6-настройка-gunicorn)
    - [Шаг 7: Настройка Nginx](#шаг-7-настройка-nginx)
    - [Шаг 8: Финальная настройка прав](#шаг-8-финальная-настройка-прав)
    - [Шаг 9: Использование приложения](#шаг-9-использование-приложения)

---

## Детальная структура проекта

Проект разделён на два основных модуля: 
- `backend` (серверная часть на Django) 
- `frontend` (клиентская часть на React). 

Ниже приведено подробное описание структуры папок и ключевых файлов.

---
### `MYCLOUD/backend/`
Серверная часть приложения, реализованная на Python с использованием фреймворка Django.

#### `manage.py`
Стандартный скрипт управления Django-проектом. Используется для запуска сервера, применения миграций, создания суперпользователя и других административных задач.

#### `requirements.txt`
Файл зависимостей Python. Содержит список всех библиотек, необходимых для работы бэкенда (Django, DRF, psycopg2 и др.).

#### `.env` и `.env.example`
Файлы конфигурации окружения. Содержат секретные ключи, настройки базы данных, параметры администратора( создаеться админ и суперпользователь в Django) и другие чувствительные данные. 
Файл `.env.example` служит шаблоном для создания `.env`.

#### `mycloud/`
Основной Django-проект (ядро приложения).

*   **`settings.py`**: Главный файл настроек Django. Здесь определяются база данных, установленные приложения, middleware, статические и медиа-файлы, настройки REST Framework и логирования.
*   **`urls.py`**: Главный роутер URL-адресов. Включает пути к админке, API приложений `accounts` и `storage`, а также к документации API (Swagger/Redoc).
*   **`wsgi.py` / `asgi.py`**: Точки входа для WSGI/ASGI-серверов.

#### `accounts/`
Django-приложение, отвечающее за управление пользователями (регистрация, аутентификация, права администратора).

*   **`models.py`**: Определяет кастомную модель пользователя `User`, наследующуюся от `AbstractUser`, с дополнительными полями `full_name` и `storage_path`.
*   **`serializers.py`**: Сериализаторы для валидации данных при регистрации, входе и отображении списка пользователей.
*   **`permissions.py`**: Кастомное разрешение `IsAdmin`, которое проверяет, является ли пользователь администратором (`is_staff`).
*   **`views/`**: Содержит представления (ViewSets и APIViews) для регистрации, входа, выхода и управления пользователями.
    *   `auth.py`: Представления для регистрации (`RegisterView`), входа (`LoginView`) и выхода (`LogoutView`).
    *   `users.py`: `UsersViewSet` для CRUD-операций над пользователями и действия `toggle_admin`.
*   **`urls.py`**: Роутинг для эндпоинтов, связанных с пользователями.
*   **`admin.py`**: Регистрация модели `User` в Django Admin с настраиваемым отображением.
*   **`signals.py`**: Сигнал, который автоматически генерирует и сохраняет уникальный путь `storage_path` для каждого нового пользователя.
*   **`migrations/`**: Папка с миграциями базы данных для приложения `accounts`, включая миграцию `0002_seed_admin.py`для создания начального администратора.

#### `storage/`
Django-приложение, отвечающее за работу с файловым хранилищем.

*   **`models.py`**: Определяет модели `FileAsset` (информация о файле) и `PublicLink` (публичная ссылка на файл).
*   **`serializers.py`**: Сериализаторы для файлов (`FileAssetSerializer`, `FileUploadSerializer`) и публичных ссылок (`PublicLinkSerializer`).
*   **`permissions.py`**: Кастомное разрешение `IsOwnerOrAdmin`, которое позволяет пользователю работать только со своими файлами, а администратору — со всеми.
*   **`views/`**: Содержит представления для работы с файлами и публичными ссылками.
    *   `files.py`: `FileAssetViewSet` с действиями для загрузки, скачивания, публикации и отзыва ссылок на файлы.
    *   `public.py`: Представление `public_download` для скачивания файлов по публичной ссылке без аутентификации.
*   **`urls.py`**: Роутинг для эндпоинтов, связанных с файлами и публичными ссылками.
*   **`admin.py`**: Регистрация моделей `FileAsset` и `PublicLink` в Django Admin.
*   **`migrations/`**: Папка с миграциями базы данных для приложения `storage`.

#### `media/`
Директория, в которую Django загружает все файлы пользователей. 
Путь к этой директории определяется в настройках (`MEDIA_ROOT`).


#### `staticfiles/`
Директория, в которую будут собираться все статические файлы (CSS, JS) для продакшена.
Создается автоматически командой `python manage.py collectstatic --noinput`.

---

### `MYCLOUD/frontend/`
Клиентская часть приложения, реализованная на JavaScript с использованием React,
Redux Toolkit и React Router и Bootstrap для стилизации и адаптивной верстки компонентов.

####  `package.json`
Файл конфигурации проекта Node.js. Содержит список зависимостей и скриптов (например для запуска `dev`, сборки `build`), а также метаданные проекта.

#### `vite.config.js`
Конфигурационный файл сборщика Vite. Подключает плагин для React.

#### `index.html`
Главная HTML-страница приложения. Содержит точку монтирования React-приложения (`<div id="root"></div>`).

#### `src/`
Исходный код фронтенда.

*   **`main.jsx`**: Точка входа приложения. Монтирует корневой компонент `App` в DOM, оборачивая его в провайдеры `Provider` (Redux) и `BrowserRouter` (React Router). Также импортирует стили Bootstrap.
*   **`App.jsx`**: Корневой компонент приложения. Определяет маршрутизацию с помощью `Routes` и `Route`. Оборачивает защищенные маршруты (`/dashboard`, `/admin`) в компоненты `RequireAuth` и `RequireAdmin`.
*   **`store/`**: Конфигурация хранилища Redux.
    *   `index.js`: Создает и экспортирует store.
    *   `authSlice.js`: Слайс Redux для управления состоянием аутентификации пользователя (логин, логаут, сохранение в localStorage).
*   **`components/`**: UI-компоненты.
    *   `Navbar.jsx`: Навигационная панель, которая динамически меняется в зависимости от того, авторизован пользователь или нет.
    *   `Protected.jsx`: Компоненты `RequireAuth` и `RequireAdmin` для защиты маршрутов.
    *   `FileRow.jsx`: Компонент строки таблицы для отображения файла и его действий (скачать, редактировать, удалить и т.д.).
    *   `UserRow.jsx`: Компонент строки таблицы для отображения пользователя и его действий (просмотор хранилищя,удалить, изменить права).
    *   `CreateUserModal.jsx`: Модальное окно для создания нового пользователя (доступно администратору).
    *   `Spinner.jsx`, `Toast.jsx`, `NotFound.jsx`: Вспомогательные компоненты для отображения загрузки, уведомлений и страницы 404.
*   **`pages/`**: Компоненты страниц приложения.
    *   `Home.jsx`: Главная страница с описанием и кнопками для входа/регистрации.
    *   `Login.jsx`, `Register.jsx`: Страницы для входа и регистрации пользователя.
    *   `Dashboard.jsx`: Основная страница пользователя для управления файлами.
    *   `AdminPanel.jsx`: Страница администратора для управления пользователями.
*   **`api/`**: Модули для взаимодействия с бэкендом.
    *   `axios.js`: Настраивает экземпляр Axios с базовым URL и перехватчиком для CSRF-токенов.
    *   `csrf.js`: Утилиты для получения и обеспечения наличия CSRF-токена.
*   **`utils/`**: Вспомогательные функции.
    *   `fileUtils.js`: Функции для форматирования размера файла (`formatFileSize`) и даты (`formatDate`).
    *   `userValidationAndSubmit.js`: Функции для валидации формы пользователя (`validateUserForm`) и отправки данных регистрации (`submitRegistrationForm`).
*   **`assets/`**: Статические ресурсы, логотип приложения (`MyCloud.svg`).
*   **`App.css`, `index.css`**: Глобальные стили приложения.

---

## Инструкция по развёртыванию и запуску

Для развёртывания проекта понадобится сервер с ОС Ubuntu.

---

### Шаг 1: Подготовка сервера

1. Перейдите в панель Облака Рег.ру. Затем нажмите **Новый ресурс > Сервер**.
2. Выберите операционную систему **Ubuntu**.
3. Выберите vCPU и тип диска, подобрав подходящий тариф.
4. Выберите ближайший к вам регион для размещения сервера.
5. Добавьте SSH-ключ (с помощью программы `puttygen.exe` для генерации ключей RSA и DSA) и укажите название вашего сервера.
6. Подключитесь к вашему VPS по SSH и обновите систему:

```bash
ssh root@ваш_ip_адрес

sudo apt update && sudo apt upgrade -y
# Дополнительные утилиты
sudo apt install -y git curl build-essential
```

---

### Шаг 2: Установка и настройка PostgreSQL

```bash
# Установка
sudo apt install -y postgresql postgresql-contrib libpq-dev
# Запуск службы postgresql
sudo systemctl start postgresql
# Выполняем psql из-под пользователя postgres
sudo -u postgres psql
```

Внутри `psql` выполните команды:

```sql
CREATE DATABASE mycloud;
CREATE USER mycloud WITH PASSWORD 'mycloud123';
ALTER ROLE mycloud SET client_encoding TO 'utf8';
ALTER ROLE mycloud SET default_transaction_isolation TO 'read committed';
ALTER ROLE mycloud SET timezone TO 'UTC';
GRANT ALL PRIVILEGES ON DATABASE mycloud TO mycloud;
ALTER DATABASE mycloud OWNER TO mycloud;
\q
```

---

### Шаг 3: Установка Python, pip, venv

```bash
sudo apt install -y python3 python3-pip python3-venv python3-dev
# Проверим, что установилось
python3 --version
```

---

### Шаг 4: Настройка проекта Django

Клонируйте репозиторий и настройте виртуальное окружение:

```bash
# Создаем директорию, где будем хранить наш проект
cd /var/
sudo mkdir www
cd www
sudo mkdir mycloud
cd mycloud

# URL на репозиторий
git clone https://github.com/pingAST/MYCLOUD.git .

cd backend/mycloud

```
Создайте файл `.env`, выполнив команду `cp .env.example .env`. В созданном файле `.env` замените значения на свои.
```bash

# Создаёт виртуальное окружение и активирует его
python3 -m venv .venv
source .venv/bin/activate # выйти из .env `deactivate`

# Устанавливаем зависимости
pip install -r requirements.txt
pip install gunicorn psycopg2-binary
```


После того, как вы ввели свои значения, примените миграции и соберите статику:

```bash
python manage.py migrate

python manage.py collectstatic --noinput
```

Проверьте, что Django работает:

```bash 
python manage.py runserver 0.0.0.0:8000
```

Откройте в браузере `http://ваш_ip_адрес:8000/admin` — должна открыться админка Django.

---

### Шаг 5: Настройка и сборка фронтенда (React/Vite)

Перейдите в папку фронтенда и установите Node.js:

```bash
cd frontend
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo bash -
sudo apt-get install -y nodejs
```

Установите зависимости:

```bash
npm install
echo "VITE_API_BASE_URL=http://ваш_ip_адрес/api/" > .env
cat .env
npm run build
```

После сборки появится папка `dist/`. Скопируйте её содержимое в директорию, которую будет обслуживать Nginx:

```bash
cd ..
mkdir -p static/frontend
cp -r frontend/dist/* static/frontend/
```

---

### Шаг 6: Настройка Gunicorn

Gunicorn будет запускать ваше Django-приложение как сервис.

Создайте systemd-сервис:

```bash
sudo nano /etc/systemd/system/gunicorn.service
```

Вставьте следующее содержимое:

```ini
[Unit]
Description=gunicorn daemon for MyCloud
After=network.target

[Service]
User=www-data
Group=www-data
WorkingDirectory=/var/www/mycloud/backend/mycloud
ExecStart=/var/www/mycloud/backend/mycloud/.venv/bin/gunicorn --access-logfile - --workers 3 --bind unix:/var/www/mycloud/backend/mycloud/mycloud.sock mycloud.wsgi:application
ExecReload=/bin/kill -s HUP $MAINPID
KillMode=mixed
TimeoutStopSec=5
PrivateTmp=true
Environment="PATH=/var/www/mycloud/backend/mycloud/.venv/bin"

[Install]
WantedBy=multi-user.target
```

Включите и запустите сервис:

```bash
sudo systemctl daemon-reload
sudo systemctl start gunicorn
sudo systemctl status gunicorn
```

---

### Шаг 7: Настройка Nginx

Nginx будет выступать в роли веб-сервера и прокси для Gunicorn.

```bash
sudo apt install -y nginx
sudo ufw allow 'Nginx Full'
```

Создайте конфигурацию сайта:

```bash
sudo nano /etc/nginx/sites-available/mycloud
```

Вставьте следующее содержимое (замените `ваш_ip_адрес` на реальный IP или домен):

```nginx
server {
    listen 80;
    server_name ваш_ip_адрес;

    client_max_body_size 100M;

    # Обслуживание React-фронтенда
    location / {
        root /var/www/mycloud/static/frontend;
        try_files $uri $uri/ /index.html;
    }

    # Статические файлы Django (админка, CSS, JS)
    location /static/ {
        alias /var/www/mycloud/backend/mycloud/staticfiles/;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Загруженные пользователем файлы
    location /media/ {
        alias /var/www/mycloud/backend/mycloud/media/;
        expires 1y;
    }

    # Проксирование API-запросов к Django
    location /api/ {
        include proxy_params;
        proxy_pass http://unix:/var/www/mycloud/backend/mycloud/mycloud.sock;
    }

    # Проксирование админки Django
    location /admin/ {
        include proxy_params;
        proxy_pass http://unix:/var/www/mycloud/backend/mycloud/mycloud.sock;
    }

    # Проксирование публичных ссылок на файлы
    location /api/public/ {
        include proxy_params;
        proxy_pass http://unix:/var/www/mycloud/backend/mycloud/mycloud.sock;
    }
}
```

Активируйте конфигурацию:

```bash
sudo ln -s /etc/nginx/sites-available/mycloud /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default  # Удаляем дефолтный сайт
sudo nginx -t  # Проверка конфигурации
sudo systemctl reload nginx
```

---

### Шаг 8: Финальная настройка прав

Установите правильные права для директории, чтобы приложение работало от пользователя `www-data`:

```bash
sudo chown -R www-data:www-data /var/www/mycloud
sudo chmod -R 755 /var/www/mycloud
```

Перезапустите сервисы:

```bash
sudo systemctl restart gunicorn
sudo systemctl reload nginx
```

---

## Шаг 9: Использование приложения

После успешного деплоя:

1. Перейдите на `http://ваш_ip_адрес`.
2. Зарегистрируйтесь или войдите как администратор (данные указаны в файле `.env`).
3. Администратор может управлять пользователями через панель `/admin`.
4. Пользователи могут загружать/скачивать файлы, создавать публичные ссылки, переименовывать файлы и добавлять комментарии.

Приложение готово к использованию!

> **Внимание!**: 
>* Если сайт работает по HTTP, браузер может предупреждать о его небезопасности.
>* Чтобы избавиться от предупреждений и обеспечить полную функциональность, надо настроеть домен и HTTPS-сертификат.