import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { samples } from '../test/fixtures.mjs';

const saved = { title: 'Market', format: 'EAN13', content: '5901234123457' };
const initialCards = [saved, ...samples];
const stack = [];
let written;
const current = () => stack.at(-1);
const router = {
    push({ uri, params }) { open(uri === '/code' ? 'pages/scan' : uri, params); },
    back() {
        const page = stack.pop();
        page.onHide?.();
        page.onDestroy?.();
        current()?.onShow?.();
    }
};
const file = {
    readText({ uri, success, fail }) {
        if (uri.endsWith('/wallet.mjson')) {
            if (written) success({ text: JSON.stringify(written) });
            else fail(null, 301);
            return;
        }
        assert.ok(uri.endsWith('/wallet.json'));
        success({ text: JSON.stringify(initialCards) });
    },
    writeText({ uri, text, success }) {
        assert.ok(uri.endsWith('/wallet.mjson'));
        written = JSON.parse(text);
        success();
    }
};
const brightness = {
    value: 73,
    mode: 1,
    getValue({ success }) { success({ value: this.value }); },
    getMode({ success }) { success({ mode: this.mode }); },
    setValue({ value, success }) { this.value = value; success(); },
    setMode({ mode, success }) { this.mode = mode; success(); }
};
const runtime = {
    setTimeout, clearTimeout,
    $app_require$: name => ({
        '@app-module/system.file': file,
        '@app-module/system.router': router,
        '@app-module/system.brightness': brightness
    })[name] || {},
    aiot: {
        __ce__: (tag, props, children) => ({
            tag, text: typeof props.__opts__.value === 'function' ? props.__opts__.value() : props.__opts__.value,
            click: props.__opts__.events?.click,
            swipe: props.__opts__.events?.swipe,
            classes: props.__opts__.classList || [],
            children
        }),
        __ci__: (props, render) => props.__opts__.shown() ? render() : [],
        __cf__: (props, render) => props.__opts__.exp().map((row, i) => render(i, row))
    }
};

// The watch runtime lacks this ES2022 method.
runInNewContext('Object.hasOwn = undefined', runtime);

function open(uri, params) {
    const name = uri.split('/').at(-1);
    const source = readFileSync(`build/${uri}/${name}.js`, 'utf8');
    if (name !== 'scan') assert.doesNotMatch(source, /encoders.generated|pdf417-generator/);
    if (name === 'scan') assert.doesNotMatch(source, /setKeepScreenOn/);
    if (name === 'index') assert.doesNotMatch(source, /keyRows/);
    const handler = runInNewContext(source.replace('export default function', '(function') + ')', runtime);
    const exports = {};
    handler(runtime, runtime, {}, exports, () => {});
    exports.entry(exports);

    const page = exports.default;
    const state = { ...page, ...page.data, ...params, uri };
    for (const [key, fn] of Object.entries(page.computed || {})) {
        Object.defineProperty(state, key, { get: () => fn.call(state) });
    }
    current()?.onHide?.();
    stack.push(state);
    state.onInit?.();
    state.onShow?.();
    return state;
}

function find(node, text) {
    if (Array.isArray(node)) {
        for (const child of node) {
            const match = find(child, text);
            if (match) return match;
        }
    } else if (node) {
        if (node.text === text) return node;
        const child = find(node.children, text);
        if (child && !child.click && node.click) return { ...child, click: node.click };
        return child;
    }
}

function press(label) {
    const key = find(current().template(current()), label);
    assert.ok(key?.click, label);
    key.click({});
}

const home = open('pages/index');
const menu = home.template(home);
assert.ok(find(menu, 'Добавить') && find(menu, 'Магазины'));
for (const hidden of ['Тесты', 'Импорт', 'vladgba', 'Карты']) assert.equal(find(menu, hidden), undefined);
press('Добавить');
assert.equal(current().uri, 'pages/editor');
press('2D ›');
assert.equal(current().draftFormat, 'EAN13');
press('EAN13 ›');
assert.equal(current().draftFormat, 'EAN8');
press('EAN/UPC ›');
assert.equal(current().draftFormat, 'CODE128');
press('CODE128 ›');
assert.equal(current().draftFormat, 'CODE39');
assert.ok(find(current().template(current()), 'Ввод кода'));
press('Название');
assert.ok(find(current().template(current()), 'Ввод названия'));
assert.ok(find(current().template(current()), 'Название').classes.includes('focused'));
assert.ok(!find(current().template(current()), 'Код').classes.includes('focused'));
assert.equal(current().keyRows[0].join(''), 'qwertyuiop');
press('⇧');
press('Q');
press('РУ');
assert.equal(current().keyRows[0].join(''), 'йцукенгшщзх');
press('й');
press('Пробел');
press('123');
press('1');
press('#+=');
press('/');
press('⌫');
assert.equal(current().draftTitle, 'Qй 1');
press('‹ Назад');
assert.equal(current(), home);
press('Правка');
assert.equal(current().keyboard, 'numbers');
assert.equal(current().draftContent, saved.content);
press('⌫');
press('8');
press('Сохранить');
assert.equal(current().message, 'Неверная контрольная цифра');
assert.equal(written, undefined);
press('⌫');
press('7');
press('Сохранить');
assert.equal(current(), home);
assert.deepEqual(written, initialCards);
press('Магазины');
for (const [region, store, format] of [
    ['Россия', 'Пятёрочка', 'QR'], ['Украина', 'Сільпо', 'QR'],
    ['Беларусь', 'Евроопт · Еплюс', 'CODE128'], ['Беларусь', 'Белмаркет', ''], ['Другие', 'BILLA', 'EAN13']
]) {
    press(region);
    press(store);
    assert.equal(current().draftTitle, store);
    assert.equal(current().draftFormat, format);
    assert.equal(current().draftContent, '');
    if (!format) {
        press('Сохранить');
        assert.equal(current().message, 'Выберите формат кода');
        press('2D ›');
        assert.equal(current().draftFormat, 'EAN13');
    }
    router.back();
    press('‹ Назад');
}
press('‹ Назад');
press('Market');
const brightScanner = current();
assert.equal(brightScanner.scanValue, saved.content);
await brightScanner.updateBrightness();
assert.equal(brightness.value, 255);
assert.equal(brightness.mode, 0);
const screen = brightScanner.template(brightScanner).children.flat(Infinity)
    .find(node => node.classes.includes('scan'));
await screen.click({});
assert.equal(brightness.value, 73);
assert.equal(brightness.mode, 1);
await screen.click({});
assert.equal(brightness.value, 255);
router.back();
await brightScanner.updateBrightness();
assert.equal(brightness.value, 73);
assert.equal(brightness.mode, 1);

for (const { format, title } of samples) {
    press(title);
    const scanner = current();
    assert.equal(scanner.uri, 'pages/scan');
    assert.equal(scanner.scanFormat, format);
    assert.equal(scanner.marks.length > 10, format !== 'QR');
    scanner.template(scanner);
    scanner.onHide();
    assert.equal(scanner.marks.length, 0);
    assert.equal(scanner.scanValue, '');
    scanner.onShow();
    assert.equal(scanner.scanFormat, format);
    assert.equal(scanner.marks.length > 10, format !== 'QR');
    router.back();
    assert.equal(scanner.marks.length, 0);
    assert.equal(current(), home);
}
press('Магазины');
press('Россия');
press('Лента');
assert.equal(current().draftFormat, 'CODE128');
assert.equal(current().keyboard, 'numbers');
router.back();
press('Пятёрочка · пластик');
assert.equal(current().draftFormat, 'EAN13');
router.back();
press('Магнит');
assert.equal(current().keyboard, 'numbers');
assert.ok(find(current().template(current()), '16 цифр. E добавится автоматически'));
press('Сохранить');
assert.match(current().message, /16 цифр/);
const magnitNumber = '0123456789012345';
for (const digit of magnitNumber) press(digit);
press('Сохранить');
assert.equal(written.at(-1).content, 'E' + magnitNumber);
press('‹ Назад');
press('‹ Назад');
press('Магнит');
assert.equal(current().scanValue, 'E' + magnitNumber);
router.back();

let exits = 0;
home.$app = { exit() { exits++; } };
press('Магазины');
home.template(home).swipe({ direction: 'right' });
assert.equal(home.view, 'home');
assert.equal(exits, 0);
home.template(home).swipe({ direction: 'up' });
assert.equal(exits, 0);
home.template(home).swipe({ direction: 'right' });
assert.equal(exits, 1);

console.log('Проверено открытие отдельного меню, редактора и всех форматов без Node.js.');
