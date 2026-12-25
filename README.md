# DataLens

### Подытоги и иерархии в Pivot

В демо **OpenSource Demo** можно раскрыть группу **Electronics** и перейти от категории **Audio equipment** к отдельным товарам.

- [Открыть готовый пример и посмотреть товары](#pivot-view)
- [Найти редактор и проверить настройки](#pivot-editor)
- [Включить стрелку раскрытия у Electronics](#pivot-totals)
- [Создать иерархию из двух полей](#pivot-create)
- [Перетащить иерархию в «Строки» и сохранить чарт](#pivot-rows)
- [Разобраться, почему клик сортирует строки или ничего не меняет](#pivot-help)

[Другой вариант настройки Pivot со всеми категориями и двумя уровнями раскрытия](README-PIVOT.md).

### Prerequisites

[Install docker](https://docs.docker.com/engine/install/)

[Install docker compose plugin](https://docs.docker.com/compose/install/linux/) if it not already installed

### Start project in dev mode

#### In Docker mode (easy-mode):

On Linux systems:

```bash
git clone git@github.com:datalens-tech/datalens.git
cd datalens
./init.sh --ipv6 --docker-ipv6 --dev-light --dev-root --dev-ui
```

On macOS systems:

```bash
git clone git@github.com:datalens-tech/datalens.git
cd datalens
./init.sh --dev-light --dev-ui
```

#### Local mode:

Install Node.js >= v18.17.0 manually or via [node version manager](https://github.com/nvm-sh/nvm).

Start project in dev mode:

```bash
# Start backend for datalens:
git clone git@github.com:datalens-tech/datalens.git
cd datalens
docker compose -f docker-compose.dev.yaml up

# Start datalens ui in dev mode:
git clone git@github.com:datalens-tech/datalens-ui.git
cd ui
pnpm install --frozen-lockfile
pnpm run dev
```

Now you can open datalens in dev mode at [http://localhost:8080](http://localhost:8080)

### Credentials for postgres

Hostname:

```
pg-demo-connection
```

Port:

```
5432
```

Path to database:

```
demo
```

Username:

```
demo
```

Password:

```
demo
```
## Комментарий
Ключ (токен) для авторизации требуется передать в адресной строке, как `x-rpc-authorization=bW9iaWxlOjEyMzQ1`. Токен защифрован, как кодировка `base64`.

Во все внешние запросы прокидывается дополнительный заголовок: `X-Rpc-Authorization`.

Интерфейс взаимодействует с REST API https://github.com/akrasnov87/datalens-auth.

## Сборка
<pre>
docker login -u [username]
docker build -t akrasnov87/datalens-ui:1.65.0 .
docker push akrasnov87/datalens-ui:1.65.0
</pre>

Для сборки так же можно вызвать команду `npm run build:image` (предварительно проверить, что для файла `build.sh` есть права на выполнение `chmod +X build.sh`)

## Тестирование

В корне проекта создать файл `.env` и добавить туда строки:

<pre>
US_ENDPOINT="http://host.docker.internal:8030"
BI_API_ENDPOINT="http://host.docker.internal:8031"
BI_DATA_ENDPOINT="http://host.docker.internal:8032"
HC=1
PYTHON=python3
### TEMPLATE SECRETS BEGIN
APP_MODE=full
APP_ENV=development
APP_INSTALLATION=opensource
APP_DEV_MODE=1

### TEMPLATE SECRETS END
</pre>

Где:
* PYTHON - это команда для вызова python, используется для создания `.ods` файла (альтернатива `.xlsx`). По умолчанию хранится `python3` (см. src/server/configs/common.ts)

Выполняем команды:
<pre>
pnpm install
pnpm run dev
</pre>

Возможно потребуется выполнить команду `pnpm approve-builds` после `pnpm install`

### Новые параметры

* FETCHING_TIMEOUT_SEC=600 - таймаут в секундах для выполнения запроса;
* FLAT_TABLE_ROWS_LIMIT=1000000 - максимальное количество строк для табличных данных;
* UNITED_STORAGE_CONFIG_LOADED_TIMEOUT=10000 - таймаут на получение информации о связи двух таблиц по связанному ключу, по умолчанию занчение 10000 ms

## Получение последних изменений с главного репозитория yandex

<pre>
git remote add upstream https://github.com/datalens-tech/datalens-ui.git
git pull upstream main
</pre>

## Запуск через vscode

Создаём launch файл
<pre>
{
    // Use IntelliSense to learn about possible attributes.
    // Hover to view descriptions of existing attributes.
    // For more information, visit: https://go.microsoft.com/fwlink/?linkid=830387
    "version": "0.2.0",
    "configurations": [
        {
            "name": "Launch via npm",
            "type": "node",
            "request": "launch",
            "cwd": "${workspaceFolder}",
            "runtimeExecutable": "npm",
            "runtimeArgs": ["run", "dev"]
        }
    ]
}
</pre>

## Дополнительные зависимости

<pre>
npm install mkdir-recursive@^0.4.0
npm install path-to-regexp@^6.2.0
npm install puppeteer@^23.4.0
npm install express-openid-connect@^2.19.2
</pre>

## Running Puppeteer

На локальном компьютере должен быть установлен `google-chrome-stable`:
<pre>
sudo apt-get update \
    && apt-get install -y wget gnupg \
    && wget -q -O - https://dl-ssl.google.com/linux/linux_signing_key.pub | apt-key add - \
    && sh -c 'echo "deb [arch=amd64] http://dl.google.com/linux/chrome/deb/ stable main" >> /etc/apt/sources.list.d/google.list' \
    && apt-get update \
    && apt-get install -y google-chrome-stable fonts-ipafont-gothic fonts-wqy-zenhei fonts-thai-tlwg fonts-kacst fonts-freefont-ttf libxss1 \
      --no-install-recommends \
</pre>

Инструкция по запуску в контейнере [тут](https://github.com/puppeteer/puppeteer/blob/main/docs/troubleshooting.md#running-puppeteer-in-docker).

В файле `src\server\controllers\print-entry.ts` указывается путь к `google-chrome-stable`. Для определения этого пути используется команда: `which google-chrome-stable`.

## Ошибка в библиотеке express-openid-connect

При добавлении библиотеки `npm install express-openid-connect` компилятор будет выдвавать ошибку `npm run dev`. Чтобы устранить её была выполнена инструкция:

<pre>
npm install --save-dev patch-package

## Replace ResponseLike to ResponseLike.Options

## Create a patch:

npx patch-package @types/cacheable-request

# Add to your package.json scripts:

{
  "scripts": {
    "postinstall": "patch-package"
  }
}
</pre>

## rest.js

Чтобы найти файл, который отвечает за запросы `/api/run` нужно искать `const response = await axiosClient.request(requestConfig);`

## Авторы доработки

* Александр Краснов - https://github.com/akrasnov87
* Кирилл Автономов -  https://github.com/kirillva

<a name="pivot-view"></a>

## Как перейти от категории к товарам в сводной таблице DataLens

В этом примере **чарт** — сводная таблица, которую настраивают в редакторе.
**Дашборд** — страница, где посетитель пользуется готовой таблицей.
**Воркбук** — папка проекта, в которой находятся и чарт, и дашборд.

Чтобы посмотреть товары в готовой таблице, пройдите только первые четыре шага. Открывать редактор для этого не нужно.
Нажмите на любой снимок, чтобы рассмотреть его в полном размере.

### Как посмотреть товары на дашборде

**1. Откройте пример.** В меню слева выберите **Коллекции и воркбуки**.
Нажмите на название **OpenSource Demo**. В этой демоустановке воркбук доступен под учётной записью `master`.

[![Страница «Коллекции и воркбуки». Стрелка указывает на название OpenSource Demo.](docs/pics/pivot-workbook.png)](docs/pics/pivot-workbook.png)

В разделе **Дашборды** откройте **DataLens Demo**. В верхнем ряду вкладок выберите **Chart types**.
Прокрутите страницу вниз до заголовка **Pivot table**. Обычные таблицы под заголовком **Table** находятся чуть выше.

[![Вкладка Chart types на дашборде DataLens Demo.](docs/pics/pivot-chart-types.png)](docs/pics/pivot-chart-types.png)

**2. Раскройте группу.** Если видите только **Electronics** и **Итого Electronics**, группа свёрнута.
Нажмите маленькую стрелку **›** слева от слова **Electronics**. Появятся подкатегории.
Если подкатегории уже видны, переходите к шагу 3. Повторный клик по стрелке скроет их.

[![Маленькая стрелка слева от Electronics в строке сводной таблицы.](docs/pics/pivot-expand-electronics.png)](docs/pics/pivot-expand-electronics.png)

**3. Откройте товары.** В раскрытой группе найдите **Audio and video equipment** во втором столбце.
Правее, в третьем столбце `category_name_level_3`, нажмите один раз на текст **Audio equipment** под **Accessories**.
Цель клика — название категории в строке с данными под заголовком столбца.
На снимке цифра **1** отмечает раскрытие группы, цифра **2** — переход к товарам.

[![После раскрытия Electronics выберите Audio equipment в третьем столбце.](docs/pics/pivot-open-products.png)](docs/pics/pivot-open-products.png)

**4. Проверьте результат и вернитесь.** Третий столбец теперь называется **Product name**.
Над таблицей виден путь от **Audio equipment** к **Product name**. В демо видно два товара, в том числе **Microphone RITMIX RCM-101**, и строку **Итого Electronics**.
Такой переход к более подробному уровню называется *drilldown*.

Чтобы снова увидеть категории, нажмите **↑** в левом верхнем углу самой таблицы, рядом со стрелкой вниз.
После возврата **Electronics** останется раскрытой.

[![Товары в столбце Product name и кнопка возврата вверх над таблицей.](docs/pics/pivot-back-to-categories.png)](docs/pics/pivot-back-to-categories.png)

Если вы увидели товары и вернулись к категориям, всё работает. Если что-то пошло иначе, [найдите свой случай в таблице подсказок](#pivot-help) или проверьте настройки по шагам ниже.

<a name="pivot-editor"></a>

### Как открыть редактор и понять, чего не хватает

Вернитесь в **Коллекции и воркбуки → OpenSource Demo**.
Теперь нужен сам чарт. Введите `Pivot` в поле **Искать по названию** (1), выберите вкладку **Чарты** (2)
и нажмите **Charts: Pivot table** (3).

[![В воркбуке введите Pivot, выберите вкладку «Чарты», затем Charts: Pivot table.](docs/pics/pivot-find-pivot.png)](docs/pics/pivot-find-pivot.png)

В верхней строке редактора проверьте название **Charts: Pivot table**. Ниже расположены три области.

| Где смотреть | Что там находится |
| --- | --- |
| Слева, под **Датасет: Orders** | Доступные поля и сохранённые иерархии. Здесь их создают. |
| Посередине, под **Сводная таблица** | Настройки именно этого чарта. Здесь выбирают, что входит в **Строки**, **Столбцы** и **Показатели**. |
| Справа | Предпросмотр. Здесь можно раскрывать группы и проверять переходы до сохранения. |

**Почему раньше клик только сортировал таблицу.** Слева уже была **Новая иерархия** из трёх полей — **Product category 1**, **Product category 2** и **Product category 3**.
В секции **Строки** посередине оставались только два обычных поля. Чарт использовал их для группировки и сортировки.
Кроме того, в созданной иерархии отсутствовало поле с названием товара.

Исходная иерархия осталась в списке. Для перехода к товарам мы создали отдельную иерархию **Категория 3 → Товар**
и перетащили её в **Строки** под двумя обычными полями. Так при переходе к товарам первые два столбца остаются на месте.
На снимке слева видны обе иерархии, а справа в секции **Строки** — та, которую использует чарт.

[![Панель Orders и настройки сводной таблицы. Категория 3 → Товар есть и слева, и третьей в строках.](docs/pics/pivot-editor-layout.png)](docs/pics/pivot-editor-layout.png)

Сравните свою таблицу со снимком и выберите следующий шаг.

- У **Electronics** нет стрелки — [включите подытоги](#pivot-totals).
- **Категория 3 → Товар** отсутствует слева — [создайте иерархию](#pivot-create).
- **Категория 3 → Товар** есть только слева — [перетащите её в «Строки»](#pivot-rows).
- Иерархия уже третья в **Строках** — [проверьте переход в готовой таблице](#pivot-view).

<a name="pivot-totals"></a>

### Как включить стрелку раскрытия у Electronics

Стрелка сворачивает несколько строк в одну с общим итогом. Для этого таблице нужен подытог по группе.
В нашем примере **Electronics** относится к первой категории. Чтобы свернуть её подкатегории,
включите подытоги у **второй** категории.

1. В средней панели найдите **Строки**. Под **Product category 1** должна быть строка **Product category 2**.
2. Нажмите зелёный квадрат с буквой **T** на левом краю строки **Product category 2**. Ориентируйтесь на заголовок **Строки** в средней панели. Слева в списке полей тоже есть зелёные **T**.

[![Зелёный значок T на второй строке Product category 2 обведён красным.](docs/pics/pivot-click-T.png)](docs/pics/pivot-click-T.png)

3. В окне **Product category 2** найдите **Подытоги** (1). Щёлкните по переключателю, если он серый. Включённый переключатель синий.
4. Нажмите **Применить** (2). В предпросмотре у **Electronics** появится стрелка **›**.

[![Включённый переключатель «Подытоги» и кнопка «Применить» внизу справа.](docs/pics/pivot-subtotal-apply.png)](docs/pics/pivot-subtotal-apply.png)

Подытоги позволяют раскрыть группу. За переход от названия категории к списку товаров отвечает иерархия.
Если вы меняли только подытоги, [сохраните сам чарт](#pivot-save).

<a name="pivot-create"></a>

### Как создать иерархию из двух полей

**Сначала проверьте список слева.** Прокрутите панель **Orders** вниз до раздела **Иерархии**. В этом примере он расположен между **Measure Names** и **Показатели**.
Если раздела нет, можно создавать первую иерархию. Если **Категория 3 → Товар** уже есть,
нажмите на значок ветвления слева от её названия и сравните поля со снимком в шаге 4. Если оба поля стоят в нужном порядке, закройте окно кнопкой **Отменить** и [перейдите к подключению](#pivot-rows).

**1. Откройте меню.** В панели **Orders** нажмите **+** справа от поля **Поиск по имени и описанию** (1).
В меню между **Поле** и **Параметр** выберите **Иерархия** (2).

[![Плюс в панели датасета открывает меню с пунктом «Иерархия».](docs/pics/pivot-click-hierarchy.png)](docs/pics/pivot-click-hierarchy.png)

**2. Добавьте категорию.** В окне **Настройка иерархии** замените стандартное название на `Категория 3 → Товар` (1).
В левом поле поиска под словом **Доступно** введите `category_name_level_3` (2).
Нажмите на найденную строку под поиском (3). Проверьте, что поле появилось справа в списке **Выбрано**.

[![Название иерархии, поиск category_name_level_3 слева и строка результата, по которой нужно нажать.](docs/pics/pivot-choose-category.png)](docs/pics/pivot-choose-category.png)

**3. Добавьте товар.** В том же левом поле поиска замените текст на `Product name` (1).
Нажмите на найденную строку **Product name** (2). Первое поле останется справа.
Кнопка **Очистить** над правым списком удаляет выбранные поля, поэтому для смены запроса она не нужна.

[![Поиск Product name слева. Справа уже выбрано первое поле category_name_level_3.](docs/pics/pivot-choose-product.png)](docs/pics/pivot-choose-product.png)

**4. Проверьте порядок и сохраните иерархию.** Справа должно быть написано **Выбрано: 2**.

| Порядок | Поле | Когда его видно |
| --- | --- | --- |
| 1 | `category_name_level_3` | Сразу после раскрытия группы, например **Audio equipment** |
| 2 | `Product name` | После клика по категории, например **Microphone RITMIX RCM-101** |

Если порядок обратный, перетащите поле за точки слева от его названия.
Нажмите **Сохранить** внизу окна. В разделе **Иерархии** слева появится **одна** запись с двумя полями внутри.
Два поля дают один переход. Теперь нужно подключить эту запись к таблице.

[![Справа выбраны два поля в нужном порядке. Стрелка указывает на кнопку сохранения иерархии внизу окна.](docs/pics/pivot-save-hierarchy.png)](docs/pics/pivot-save-hierarchy.png)

<a name="pivot-rows"></a>

### Как подключить иерархию к чарту и сохранить результат

**1. Перетащите иерархию целиком.** В левой панели найдите **Иерархии → Категория 3 → Товар**.
Наведите мышь на название, зажмите левую кнопку и, удерживая её, ведите мышь вправо в секцию **Строки**.
Отпустите кнопку у нижнего края **Product category 2**.

[![Стрелка показывает, откуда взять иерархию слева и куда перенести её под Product category 2.](docs/pics/pivot-drag-hierarchy.png)](docs/pics/pivot-drag-hierarchy.png)

**2. Проверьте три строки.** Сверху вниз в секции **Строки** должны стоять следующие элементы.

1. **Product category 1** со значком **T**.
2. **Product category 2** со значком **T**.
3. **Категория 3 → Товар** со значком ветвления.

Если иерархия оказалась первой или второй, перетащите её вниз внутри секции **Строки**.
Поле **Product name** находится внутри иерархии. Добавлять его отдельной четвёртой строкой не нужно.

[![Правильный порядок в секции «Строки». Иерархия со значком ветвления стоит третьей.](docs/pics/pivot-rows-ready.png)](docs/pics/pivot-rows-ready.png)

Остальные настройки рабочего примера можно оставить без изменений.

| Секция | Что выбрано |
| --- | --- |
| **Столбцы** | **Delivery service**, затем **Order year** |
| **Показатели** | **Sales** |
| **Цвета** | **Sales** |
| **Фильтры** | `category_name_level_1` со значением **Electronics**. Поэтому видна одна основная категория. |

**3. Проверьте предпросмотр.** В таблице справа должен появиться заголовок `category_name_level_3`.
Раскройте **Electronics**, нажмите **Audio equipment** в третьем столбце и вернитесь стрелкой **↑**.
Если переход работает, сохраните чарт.

<a name="pivot-save"></a>

**4. Нажмите «Сохранить» в правом верхнем углу редактора.** Это вторая кнопка сохранения.
Первая запоминала состав иерархии, а эта сохраняет её положение в чарте.
Нажмите на саму надпись **Сохранить** в синей кнопке. Маленькая стрелка справа открывает меню.
Дождитесь надписи **Сохранено**.

[![Кнопка «Сохранить» в правом верхнем углу редактора, слева от кнопки со стрелкой вниз.](docs/pics/pivot-save-chart.png)](docs/pics/pivot-save-chart.png)

**5. Обновите уже открытую страницу дашборда** и повторите [проверку на вкладке Chart types](#pivot-view).
Если в другой вкладке остался старый редактор с несохранёнными правками, сначала сравните их с новой версией.
Сохранение старой вкладки поверх новой может вернуть прежнюю конфигурацию.

<a name="pivot-help"></a>

### Если результат отличается

| Что видно на экране | Что проверить |
| --- | --- |
| В списке нет **OpenSource Demo** | Проверьте учётную запись. В этой демоустановке у `user` список был пуст, а у `master` воркбук был виден. |
| Слева нет раздела **Иерархии** | Нажмите [**+** у поиска полей](docs/pics/pivot-click-hierarchy.png). Раздел появится после создания первой иерархии. |
| Появилось сообщение «Поле с таким именем уже существует» | Найдите существующую иерархию слева и проверьте её поля. Повторно создавать её не нужно. |
| Иерархия есть слева, а в таблице только два столбца категорий | [Перетащите её в «Строки»](#pivot-rows). В этой секции должно быть три элемента. |
| Видна только строка **Итого Electronics** | Нажмите стрелку **›** у **Electronics**. Если её нет, [включите подытоги](#pivot-totals). |
| При клике меняется сортировка | Нажмите на значение **Audio equipment** в третьем столбце. Клик по **Audio and video equipment** во втором столбце может вызвать сортировку. |
| В третьем столбце уже написано **Product name** | Вы на последнем уровне. Нажмите **↑** над таблицей для возврата. |
| В предпросмотре работает, на дашборде нет | Проверьте [кнопку вверху редактора](#pivot-save). Когда появится **Сохранено**, обновите дашборд. |
| При клике по **Accessories** видны товары из разных подкатегорий | В примере это название встречается в двух ветках. Переход отбирает товары по названию третьего уровня. Для первой проверки выберите **Audio equipment**. |
