type ReferenceTable = { caption: string; headers: string[]; rows: string[][] }

export const referenceTables: Record<string, ReferenceTable> = {
  'js-basics-1': {
    caption: 'Результати typeof',
    headers: ['Значення', 'Результат'],
    rows: [['"a"', '"string"'], ['28', '"number"'], ['28n', '"bigint"'], ['true', '"boolean"'], ['undefined', '"undefined"'], ['Symbol()', '"symbol"'], ['null', '"object"'], ['{}', '"object"'], ['[]', '"object"'], ['() => {}', '"function"']],
  },
  'js-continuation-3': {
    caption: 'Способи обміну даними',
    headers: ['Спосіб', 'Напрямок', 'З’єднання', 'Застосування'],
    rows: [
      ['HTTP / fetch', 'Клієнт → сервер', 'Запит і відповідь', 'CRUD'],
      ['WebSocket', 'Клієнт ↔ сервер', 'Тривале', 'Двобічні оновлення'],
      ['SSE', 'Сервер → клієнт', 'Потік HTTP', 'Сповіщення'],
      ['Polling', 'Клієнт → сервер', 'Повторні запити', 'Перевірка статусу'],
      ['Long polling', 'Клієнт → сервер', 'Відкладена відповідь', 'Оновлення через HTTP'],
      ['WebRTC', 'Peer ↔ peer', 'P2P або ретранслятор', 'Відео та аудіо'],
      ['GraphQL', 'Клієнт → сервер', 'Переважно HTTP', 'Вибір полів'],
      ['GraphQL subscriptions', 'Сервер → клієнт', 'Наприклад WebSocket', 'Потік оновлень'],
      ['gRPC / gRPC-Web', 'Залежить від RPC', 'HTTP/2 або gRPC-Web', 'Типізовані виклики'],
    ],
  },
  'js-continuation-5': {
    caption: 'Вибір циклу',
    headers: ['Цикл', 'Що перебирає', 'Типовий сценарій'],
    rows: [
      ['for', 'Індекс або умова', 'Контроль кроку'],
      ['for...in', 'Перелічувані рядкові ключі, включно з успадкованими', 'Ключі об’єкта'],
      ['for...of', 'Значення iterable', 'Масив, рядок, Set, Map або generator'],
    ],
  },
}
