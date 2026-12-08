# 7. Пользовательский RingBuffer и состояние живости

> **Будущая концепция (0.0.22).** Это сценарий проектирования, не готовая программа. Синтаксис из проектных INC и новые учебные комбинации отмечены как перспективные; схемы моделируют смысл, а не запускают компилятор.

Обычный List описывает живой префикс через count. Кольцевому буферу этого недостаточно: живые элементы могут переходить через конец выделенной памяти. Новый storage contract должен позволять сохранить собственное представление, а не требовать от каждого контейнера одинаковые поля.

## Инвариант примера

Для учебной ёмкости 4, head=3 и count=2 живы позиции 3 и 0. Tail=(head+count) mod 4 равен 1. Enqueue и Take меняют реальное состояние живости; их кнопки недоступны при полном и пустом буфере соответственно. Модель не задаёт публичный синтаксис RingBuffer или реализацию allocator.


```diagram cvis
diagram "Кольцевой буфер: живость и порядок"
{
    control head "Head": number
    {
        min = 0;
        max = 3;
        default = 3;
        visibleWhen = false;
    }

    control count "Count": number
    {
        min = 0;
        max = 4;
        default = 2;
        visibleWhen = false;
    }

    action push "Enqueue" when (count < 4)
    {
        count += 1;
    }

    action pop "Take" when (count > 0)
    {
        head = ((head + 1) % 4);
        count -= 1;
    }

    action resetValues "Сброс"
    {
        reset head;
        reset count;
    }

    column
    {
        gap = 12;
        children = [
            { kind = "row"; gap = 10; children = [{ kind = "metric"; title = "Head"; code = concat(head); width = 150; }, { kind = "metric"; title = "Count"; code = concat(count); width = 150; }, { kind = "metric"; title = "Tail"; code = concat(((head + count) % 4)); width = 150; }]; },
            { kind = "row"; gap = 8; children = [{ kind = "node"; id = "ring-0"; title = "[0]"; text = (((((0 - head) + 4) % 4) < count) ? "Живой" : "Свободен"); tone = (((((0 - head) + 4) % 4) < count) ? "owner" : "neutral"); width = 135; }, { kind = "node"; id = "ring-1"; title = "[1]"; text = (((((1 - head) + 4) % 4) < count) ? "Живой" : "Свободен"); tone = (((((1 - head) + 4) % 4) < count) ? "owner" : "neutral"); width = 135; }, { kind = "node"; id = "ring-2"; title = "[2]"; text = (((((2 - head) + 4) % 4) < count) ? "Живой" : "Свободен"); tone = (((((2 - head) + 4) % 4) < count) ? "owner" : "neutral"); width = 135; }, { kind = "node"; id = "ring-3"; title = "[3]"; text = (((((3 - head) + 4) % 4) < count) ? "Живой" : "Свободен"); tone = (((((3 - head) + 4) % 4) < count) ? "owner" : "neutral"); width = 135; }]; },
            { kind = "node"; title = "Распределение"; text = "Все четыре слота остаются выделенными."; tone = "read"; width = 540; },
            { kind = "text"; text = "Четыре слота. Моделируются только head/count и живость, не содержимое и не borrow."; }
        ];
    }
}
```

## Что должен описывать контракт

| Операция | Обязательное изменение |
| --- | --- |
| Enqueue | Допустимый свободный слот становится живым, без drop неинициализированного payload |
| Take | Передаёт живой объект, прежний слот становится недоступным |
| Destroy | Уничтожает живой объект ровно один раз |
| Borrow | Даёт ссылку с доказанным происхождением и lifetime, не переносит ownership |
| Relocate | Переносит уникальное владение, инвалидирует затронутые ссылки |

Пустой Take не имеет эффекта успешного извлечения; потреблённые независимо от результата аргументы не восстанавливаются автоматически. При wraparound нельзя ошибочно считать живым весь префикс. Доказанная живость не является доказательством bounds, alignment, provenance или отсутствия пересекающегося borrow. Указатель и предикат сами по себе не доказывают корректность контейнера.

Кандидатные OwningStorage, StorageExtent, ElementState и method effect attributes описаны в [главе коллекций](../01-new-era/07-collections.md). Для RingBuffer не фиксируем имена полей и форму атрибутов: аргументы, purity, проверка инвариантов, error outcomes и ABI ещё открыты. Нет обязательного bitmap, GC или скрытого объекта на слот. Модель не доказывает возможность проверить произвольный алгоритм.

**Связанные INC:** [Extensible Storage and Ownership Contracts](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Extensible%20Storage%20and%20Ownership%20Contracts.md).
