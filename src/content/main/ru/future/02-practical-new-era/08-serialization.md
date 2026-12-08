# 8. Универсальный алгоритм записи полей

> **Будущая концепция (0.0.22).** Это сценарий проектирования, не готовая программа. Синтаксис из проектных INC и новые учебные комбинации отмечены как перспективные; схемы моделируют смысл, а не запускают компилятор.

Если тип уже известен при компиляции, не всегда нужен runtime обход метаданных. Можно специализировать обычный алгоритм записи полей для конкретных типов.


```cvolo
// Prospective descriptor API:
void WriteFields<T>(ref T value, refvar Writer writer)
{
    val fields = typeof<T>().Fields;

    foreach (val field in fields)
    {
        writer.Write(field.Get(ref value));
    }
}
```

Это пример из Compile-time Reflection Core. Writer — условный тип библиотечного writer, а ToDescriptors и Get — кандидаты. Последовательность дескрипторов не равна пакету имён и типов: она должна сохранять идентичность реального поля и доступ. Для Player с доступными Id, Name и Health модель раскрытия соответствует вызовам Write для каждого поля в определённом статическом порядке.


```diagram cvis
diagram "От дескриптора к вызову"
{
    control stage "Этап": steps
    {
        default = 0;
        options = [{ label = "Компиляция"; value = 0; }, { label = "Write Id"; value = 1; }, { label = "Write Name"; value = 2; }, { label = "Write Health"; value = 3; }];
    }

    column
    {
        gap = 14;

        code
        {
            language = "cvolo";
            code = "writer.Write(value.Id);\nwriter.Write(value.Name);\nwriter.Write(value.Health);";
            highlightLines = stage == 0 ? [] : [stage];
            width = 540;
        }

        row
        {
            gap = 8;
            children = ["Id", "Name", "Health"].map((field, index) => {
                kind = "node";
                id = concat("call-", index);
                title = field;
                text = stage > index ? "Записано" : "Ожидает";
                tone = stage > index ? "success" : "read";
                width = 150;
            });
        }

        node
        {
            title = "Writer";
            text = stage == 0 ? "Нет runtime-эффектов" : stage == 1 ? "Id" : stage == 2 ? "Id · Name" : "Id · Name · Health";
            tone = stage == 0 ? "neutral" : "owner";
            width = 500;
        }
    }
}
```

Компилятор не записывает данные во время статического раскрытия. Get не означает скрытую копию ресурса: доступ должен соблюдать Copy/Move, receiver, borrow и lifetime. Недоступное поле или отсутствие допустимой перегрузки Write не обходится runtime строкой. Открытые решения включают статическое связывание дескрипторов, ошибки, control flow, defer и ограничения вычисления.

Это не готовая универсальная сериализация. Порядок и формат записи, ошибки writer, версии схемы, безопасность входных данных и явный выбор сериализуемых полей остаются задачей библиотеки. Runtime reflection нужен для иных задач — например, инспектора, который получает имя поля от пользователя после запуска.

См. [рефлексию](../01-new-era/05-reflection.md) и [статическое вычисление](../01-new-era/06-guarantees.md).

**Связанные INC:** [Compile-time Reflection Core](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compile-time%20Reflection%20Core.md) · [Compile-time Evaluation and Static Iteration](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compile-time%20Evaluation%20and%20Static%20Iteration.md) · [Compiler Capabilities and Constraint Templates](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compiler%20Capabilities%20and%20Constraint%20Templates.md) · [Runtime Reflection](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Runtime%20Reflection.md).
