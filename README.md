# Кошелёк для Redmi Watch 6

**Кошелёк** хранит карты лояльности и показывает их QR-коды и штрихкоды на часах. Приложение написано для Xiaomi Vela.

## Предпросмотр

<p>
  <img src="docs/images/cards.png" alt="Список карт" width="172">
  <img src="docs/images/stores.png" alt="Каталог магазинов" width="172">
  <img src="docs/images/editor.png" alt="Редактор карты" width="172">
  <img src="docs/images/qr.png" alt="Полноэкранный QR-код" width="172">
</p>

Изображения сделаны в браузерном предпросмотре собранных страниц при разрешении 432 × 514. QR в предпросмотре размещён с минимальными полями. Использованы демонстрационные данные.

## Возможности

- Карты с произвольным названием и полноэкранный показ кода.
- Шаблоны магазинов России, Украины и Беларуси, а также BILLA и Kaufland.
- 15 форматов: QR, Data Matrix, Aztec, PDF417, Code 128, Code 39, Code 93, EAN-13, EAN-8, EAN-5, UPC-A, ITF-14, Interleaved 2 of 5, Codabar и MSI.
- Проверка длины, допустимых символов и контрольной цифры для поддерживаемых форматов. У отдельных шаблонов есть подсказки и правила преобразования номера карты.
- Экранная клавиатура с русской, английской и цифровой раскладками.

## Установка

Скачайте `Wallet-Redmi-Watch-6-v1.0.0.rpk` из раздела **Releases** или соберите его из исходников.

### Gadgetbridge на Android

1. Подключите Redmi Watch 6 к Gadgetbridge.
2. Откройте скачанный RPK через Gadgetbridge и подтвердите установку на выбранных часах.
3. Откройте «Кошелёк» из списка приложений на часах.

[Поддержка Redmi Watch 6 в Gadgetbridge](https://gadgetbridge.org/gadgets/wearables/xiaomi/#redmi-watch-6) · [Установка файлов RPK](https://gadgetbridge.org/basics/topics/xiaomi-protobuf/)

### AstroBox

1. Подключите Redmi Watch 6 в AstroBox.
2. В разделе устройства откройте список мини-приложений, нажмите «+» и выберите локальный RPK. В настольной версии также можно перетащить файл в окно AstroBox.
3. Если автоматическая отправка отключена, запустите передачу в очереди AstroBox.

[Скачать AstroBox](https://astrobox.online/en/downloads/) · [Установка локального RPK](https://softdocs.tech/software/astrobox/docs/local-resource-install/) · [Список устройств AstroBox](https://github.com/AstralSightStudios/AstroBox-Repo/blob/main/devices_v2.json)

### Mi Fitness с меню отладки

Если ваша версия Mi Fitness предоставляет установку сторонних приложений, откройте **Профиль → О приложении → Debug → Third-Party Apps**, выберите **Install third app** и укажите RPK. Доступность этого метода зависит от версии Mi Fitness и прошивки часов. Установку этого кошелька этим способом не проверяли.

[Инструкция Xiaomi Vela по установке RPK](https://iot.mi.com/vela/quickapp/en/guide/other/faq.html#how-to-upload-the-rpk-to-the-watch-real-device-for-running)

Пакет называется `x.vladgba.cards`. При обновлении этой версии поверх установленной карты сохраняются. Ранние сборки с пакетом `x.vladgba.firemooncards` часы считают отдельным приложением. Карты из него автоматически в новый кошелёк не переносятся.

## Использование

Нажмите «Добавить», чтобы создать свою карточку, или выберите шаблон в разделе «Магазины». Сохраните содержимое исходного кода карты в соответствующем формате. Шаблон подставляет название и известные настройки. При необходимости формат можно изменить в редакторе.

Чтобы открыть код, нажмите на название карты. На экране кода яркость повышается до максимума. Касание переключает её между прежним и максимальным уровнем, а при выходе восстанавливаются прежние настройки. Свайп вверх или вниз переключает карты, свайп вправо возвращает к списку. Карты хранятся локально на часах. Для кодов, которые обновляются в приложении магазина, сохранённое значение действует только пока его принимает касса.

## Сборка

Нужны Node.js 24 и npm. Из корня репозитория выполните:

```bash
npm ci --ignore-scripts
npm test
npm run build
```

Команда `npm run build` запускает AIoT Toolkit в режиме development. RPK подписывается отладочным сертификатом. Путь к результату:

```text
dist/x.vladgba.cards.debug.1.0.0.rpk
```

### Release-сборка

Поместите ключ подписи Vela `private.pem` и сертификат `certificate.pem` в папку `sign/release/`. Для последующих обновлений используйте тот же сертификат. [Инструкция Xiaomi Vela по созданию подписи](https://iot.mi.com/vela/quickapp/en/guide/start/use-ide.html).

```bash
npm run release
```

Команда запускает AIoT Toolkit в режиме production. Результат сохраняется в `dist/x.vladgba.cards.release.1.0.0.rpk`.

Команда сборки также проверяет запуск собранных страниц в тестовой среде. Автоматические тесты проверяют валидацию и отрисовку, а совместимость с конкретной прошивкой и кассовым сканером проверяется отдельно.

## Thanks to

- [MelianMiko и ZeppOS Wallet](https://github.com/melianmiko/ZeppOS-Wallet/blob/ee502a765010047595cf80ccfa466e7e95a5faea/utils/database.js) за каталог магазинных шаблонов. Уведомление об адаптации и Apache 2.0 включены в проект. [Сведения об источнике](src/common/zeppos-wallet-notice.txt) · [Apache 2.0](src/common/zeppos-wallet-license.txt).
- Авторам [JsBarcode](https://github.com/lindell/JsBarcode), [PDF417 Generator](https://github.com/pkoretic/pdf417-generator), [datamatrix-svg-ts](https://www.npmjs.com/package/datamatrix-svg-ts) и [Sythos Barcode Universal](https://github.com/Sythos/JS_Barcode_Universal) за кодировщики. [Лицензии сторонних компонентов](src/common/licenses/).
- Авторам [Gadgetbridge](https://gadgetbridge.org/) и [Xiaomi Vela](https://iot.mi.com/vela/quickapp/en/guide/) за инструменты установки и платформу.
