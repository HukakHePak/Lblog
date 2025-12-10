
---

#### 🚀 (Типа) Быстрый старт
1. Клонируй проект:hom
   ```bash
   git clone <repo-url>
   cd <project>
   ```

2. Создай `.env` файл:
   ```env
   APP_NAME=Laravel
   APP_ENV=local
   APP_KEY=base64:...
   APP_DEBUG=true
   APP_URL=http://localhost:8080

   DB_CONNECTION=mysql
   DB_HOST=db
   DB_PORT=3306
   DB_DATABASE=laravel
   DB_USERNAME=laravel
   DB_PASSWORD=secret
   DB_ROOT_PASSWORD=rootsecret
   ```

3. Запусти контейнеры:
   - **Первый запуск (с пересборкой образов):**
     ```bash
     docker-compose up -d --build
     ```
   - **Обычный запуск (если образы уже собраны и Dockerfile/compose не менялись):**
     ```bash
     docker-compose up -d
     ```

4. Установи PHP‑зависимости, сгенерируй ключ и прогони миграции одной командой:
   ```bash
   docker-compose exec app sh -c "composer install && php artisan key:generate && php artisan migrate"
   ```

5. Установи и собери фронтенд‑ассеты:
   - Установка зависимостей:
     ```bash
     docker-compose exec app npm install
     ```
   - Разовая сборка:
     ```bash
     docker-compose exec app npm run build
     ```
   - Для разработки с hot‑reload:
     ```bash
     docker-compose exec app npm run dev
     ```

6. Открой приложение:  
   👉 [http://localhost:8080](http://localhost:8080)

---

#### ⚠️ Типичные ошибки и решения
- **`Access denied for user 'laravel'`** → проверь `.env`, пересоздай контейнеры.  
- **`ViteManifestNotFoundException`** → собери ассеты через `npm run build`.  
- 403 Forbidden при доступе к `/storage/...`
   Символическая ссылка `public/storage` указывает на абсолютный путь хоста, который недоступен внутри контейнера. Решение — использовать относительную ссылку или создать её из контейнера/хоста:
      ```bash
      docker-compose exec app php artisan storage:link
      ```
---