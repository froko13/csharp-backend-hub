// Учебная программа: C# Backend Hub (C#, ASP.NET Core, PostgreSQL/EF, Git, Docker, Linux)
window.STUDY_DATA = {
  modules: [
    {
      id: "csharp-mindset",
      order: 1,
      title: "Мышление на C#",
      badge: "C#",
      color: "#6366f1",
      summary: "Переключаем голову с Python/C++ на идиоматичный C#: типы, контракты, LINQ и async/await.",
      lessons: [
        {
          id: "cs-types-records",
          title: "Типы, record и nullable",
          duration: "15 мин",
          goal: "Перестать гонять словари и начать моделировать предметную область строгими типами.",
          theory: [
            {
              heading: "Почему C# — не Python с фигурными скобками",
              text: "В Python удобно передать словарь `{\"amount\": 500, \"category\": \"Food\"}`. В C# так не делают: компилятор — твой главный напарник. Если описать модель данных явно, опечатки и неверные типы ловятся ещё до запуска программы."
            },
            {
              heading: "Используй record для данных и decimal для денег",
              text: "Для денег в C# всегда бери `decimal` (а не `double`/`float`, чтобы не терять копейки при округлении). Для неизменяемых моделей данных идеально подходит `record` — он сам генерирует конструктор, `ToString()` и сравнение по значению.",
              codeLang: "csharp",
              code: `// Короткая и чистая модель данных
public record Expense(decimal Amount, string Category, DateTime Date);

var coffee = new Expense(350m, "Еда", DateTime.Today);
var coffeeCopy = coffee with { Amount = 400m }; // создаёт копию с новым значением

Console.WriteLine(coffee); // Expense { Amount = 350, Category = Еда, ... }`
            },
            {
              heading: "Осознанный null (Nullable Reference Types)",
              text: "В современном C# тип `string` означает «строка точно не null», а `string?` — «может быть null, проверь перед использованием». Это защищает от самой частой ошибки в .NET — `NullReferenceException`.",
              codeLang: "csharp",
              code: `Expense? FindLastByCategory(List<Expense> items, string category)
{
    return items.LastOrDefault(e => e.Category == category);
}

var last = FindLastByCategory(expenses, "Такси");
// Безопасный доступ через ?. и ??
Console.WriteLine(last?.Amount ?? 0m);`
            }
          ],
          quiz: [
            {
              id: "q1",
              question: "Какой тип в C# правильно использовать для хранения денежных сумм?",
              options: ["float", "double", "decimal", "int"],
              correct: 2,
              explanation: "`decimal` хранит десятичные дроби точно (base-10), без погрешностей двоичной арифметики `double` и `float`."
            },
            {
              id: "q2",
              question: "Что означает тип возвращаемого значения `Expense?` у метода?",
              options: [
                "Метод асинхронный",
                "Метод может вернуть null, и вызывающий код должен это учесть",
                "Метод возвращает список трат",
                "Это устаревший синтаксис из C++"
              ],
              correct: 1,
              explanation: "Суффикс `?` явно сообщает компилятору и разработчику, что значение может отсутствовать (`null`)."
            }
          ],
          practice: {
            title: "Создай проект и модель Expense в VS Code",
            description: "Открой терминал в VS Code, создай консольный проект `dotnet new console -n ExpenseTracker` и опиши модель `Expense` (сумма, категория, дата, необязательный комментарий `string?`). Создай 3 траты и выведи их в консоль.",
            checklist: [
              "Создан проект через `dotnet new console -n ExpenseTracker`",
              "Для суммы использован тип `decimal` (с суффиксом `m`)",
              "Комментарий объявлен как `string?` и безопасно выводится через `?? \"без комментария\"`",
              "Код запускается командой `dotnet run` без предупреждений"
            ],
            hint: "Чтобы создать новую модель на основе существующего `record`, можно использовать `with { Comment = \"...\" }`. Не забудь суффикс `m` у литералов `decimal`: `250.50m`.",
            solution: `public record Expense(
    decimal Amount,
    string Category,
    DateTime Date,
    string? Comment = null
);

var items = new List<Expense>
{
    new(450m, "Еда", DateTime.Today, "Обед"),
    new(1200m, "Транспорт", DateTime.Today),
    new(890.50m, "Книги", DateTime.Today, "ASP.NET Core")
};

foreach (var e in items)
{
    Console.WriteLine($"{e.Date:dd.MM} | {e.Category}: {e.Amount} ₽ ({e.Comment ?? "без комментария"})");
}`
          }
        },
        {
          id: "cs-classes-encapsulation",
          title: "Классы, свойства и инкапсуляция",
          duration: "20 мин",
          goal: "Научиться защищать состояние объекта от невалидных данных.",
          theory: [
            {
              heading: "Свойства вместо публичных полей",
              text: "В C# поля класса почти всегда `private` (и именуются с `_camelCase`), а наружу выставляются свойства (`PascalCase`) с `get` и `set` / `init`. Если нужно запретить изменение снаружи — используй `private set`."
            },
            {
              heading: "Не позволяй объекту оказаться в сломанном состоянии",
              text: "Хороший класс сам следит за своими правилами (инвариантами). Например, нельзя добавить трату с отрицательной суммой — проверяй это сразу при добавлении.",
              codeLang: "csharp",
              code: `public class ExpenseBook
{
    private readonly List<Expense> _items = new();

    // Наружу отдаём только чтение, чтобы никто не сделал book.Items.Clear()
    public IReadOnlyList<Expense> Items => _items;

    public void Add(Expense expense)
    {
        if (expense.Amount <= 0)
            throw new ArgumentOutOfRangeException(nameof(expense), "Сумма должна быть больше 0");

        if (string.IsNullOrWhiteSpace(expense.Category))
            throw new ArgumentException("Категория не может быть пустой", nameof(expense));

        _items.Add(expense);
    }
}`
            }
          ],
          quiz: [
            {
              id: "q1",
              question: "Зачем возвращать `IReadOnlyList<Expense>` вместо `List<Expense>` из класса?",
              options: [
                "Так программа работает в 10 раз быстрее",
                "Чтобы внешний код мог читать список, но не мог напрямую добавить/удалить элементы в обход валидации",
                "В C# нельзя возвращать List из свойств",
                "IReadOnlyList автоматически сохраняет данные в файл"
              ],
              correct: 1,
              explanation: "Инкапсуляция: внешний код не сможет сломать внутренний список, обойдя проверки метода `Add`."
            }
          ],
          practice: {
            title: "Напиши класс ExpenseService с защитой данных",
            description: "Вынеси хранение списка трат в отдельный файл `ExpenseService.cs`. Запрети добавление траты с суммой `<= 0` или пустой категорией. Проверь обработку ошибки в `Program.cs` через `try / catch`.",
            checklist: [
              "Список `_expenses` объявлен как `private readonly`",
              "Метод `Add` проверяет сумму и категорию",
              "В `Program.cs` есть проверка, что невалидная трата действительно отклоняется"
            ],
            hint: "Создай отдельный файл `ExpenseService.cs` в той же папке проекта — в современном .NET все `.cs` файлы в папке проекта подхватываются автоматически.",
            solution: `public class ExpenseService
{
    private readonly List<Expense> _expenses = new();

    public IReadOnlyList<Expense> GetAll() => _expenses;

    public void Add(decimal amount, string category, string? comment = null)
    {
        if (amount <= 0)
            throw new ArgumentOutOfRangeException(nameof(amount), "Сумма должна быть > 0");
        if (string.IsNullOrWhiteSpace(category))
            throw new ArgumentException("Укажите категорию", nameof(category));

        _expenses.Add(new Expense(amount, category.Trim(), DateTime.Now, comment));
    }
}`
          }
        },
        {
          id: "cs-interfaces",
          title: "Интерфейсы и мышление контрактами",
          duration: "20 мин",
          goal: "Понять, зачем в C# интерфейсы почти везде, и как они готовят код к ASP.NET Core.",
          theory: [
            {
              heading: "Интерфейс = обещание, что объект умеет делать X",
              text: "В C# интерфейсы принято называть с буквы `I`: `IExpenseRepository`, `INotifier`. Сервис бизнес-логики не должен знать, лежат ли данные в памяти, в JSON-файле или в PostgreSQL — он работает только через интерфейс.",
              codeLang: "csharp",
              code: `public interface IExpenseRepository
{
    void Save(Expense expense);
    IReadOnlyList<Expense> GetAll();
}

// Реализация №1: в памяти (удобно для тестов и старта)
public class InMemoryExpenseRepository : IExpenseRepository
{
    private readonly List<Expense> _items = new();
    public void Save(Expense expense) => _items.Add(expense);
    public IReadOnlyList<Expense> GetAll() => _items;
}

// Сервис зависит от интерфейса, а не от конкретного класса!
public class ExpenseService(IExpenseRepository repository)
{
    public void AddExpense(decimal amount, string category)
    {
        if (amount <= 0) throw new ArgumentOutOfRangeException(nameof(amount));
        repository.Save(new Expense(amount, category, DateTime.Now));
    }

    public decimal GetTotal() => repository.GetAll().Sum(e => e.Amount);
}`
            }
          ],
          quiz: [
            {
              id: "q1",
              question: "Главное преимущество передачи `IExpenseRepository` в конструктор `ExpenseService`?",
              options: [
                "Меньше строк кода",
                "Можно заменить хранилище (память → файл → PostgreSQL), не меняя код ExpenseService",
                "Интерфейсы работают без выделения памяти",
                "Без интерфейсов C# не компилируется"
              ],
              correct: 1,
              explanation: "Это основа слабой связанности (loose coupling) и Dependency Injection в ASP.NET Core."
            }
          ],
          practice: {
            title: "Раздели логику и хранилище через интерфейс",
            description: "Создай интерфейс `IExpenseRepository`, реализацию `InMemoryExpenseRepository` и передай её в `ExpenseService` через конструктор.",
            checklist: [
              "Создан интерфейс `IExpenseRepository`",
              "`InMemoryExpenseRepository` реализует этот интерфейс",
              "`ExpenseService` принимает `IExpenseRepository` в конструкторе и не создаёт `new InMemoryExpenseRepository()` внутри себя"
            ],
            hint: "В C# 12+ можно использовать первичный конструктор прямо в объявлении класса: `public class ExpenseService(IExpenseRepository repo)`.",
            solution: `public interface IExpenseRepository
{
    void Add(Expense expense);
    IReadOnlyList<Expense> GetAll();
}

public class InMemoryExpenseRepository : IExpenseRepository
{
    private readonly List<Expense> _data = new();
    public void Add(Expense expense) => _data.Add(expense);
    public IReadOnlyList<Expense> GetAll() => _data;
}`
          }
        },
        {
          id: "cs-linq",
          title: "LINQ: декларативная работа с данными",
          duration: "20 мин",
          goal: "Заменить громоздкие циклы чистыми и понятными цепочками LINQ.",
          theory: [
            {
              heading: "Что такое LINQ",
              text: "LINQ (Language Integrated Query) — одна из главных суперсил C#. Она позволяет фильтровать, группировать, сортировать и преобразовывать коллекции в едином стиле — и точно так же потом писать запросы к базе данных в Entity Framework Core.",
              codeLang: "csharp",
              code: `// Фильтрация + сортировка + выборка
var bigFoodExpenses = expenses
    .Where(e => e.Category == "Еда" && e.Amount >= 500m)
    .OrderByDescending(e => e.Amount)
    .ToList();

// Группировка: сумма трат по каждой категории
var totalsByCategory = expenses
    .GroupBy(e => e.Category)
    .Select(g => new
    {
        Category = g.Key,
        Total = g.Sum(x => x.Amount),
        Count = g.Count()
    })
    .OrderByDescending(x => x.Total);`
            },
            {
              heading: "Важная особенность: отложенное выполнение",
              text: "Методы `Where`, `Select`, `OrderBy` не выполняются сразу — они строят запрос. Реальное выполнение происходит, когда ты вызываешь `ToList()`, `Count()`, `Sum()`, `FirstOrDefault()` или начинаешь `foreach`."
            }
          ],
          quiz: [
            {
              id: "q1",
              question: "Какой метод LINQ безопасно вернёт первый подходящий элемент или `null`, если ничего не найдено?",
              options: ["First()", "Single()", "FirstOrDefault()", "FindAll()"],
              correct: 2,
              explanation: "`First()` выбросит исключение, если элементов нет, а `FirstOrDefault()` вернёт `null` (или значение по умолчанию)."
            },
            {
              id: "q2",
              question: "Какой метод LINQ нужен, чтобы посчитать сумму трат отдельно для каждой категории?",
              options: ["Select", "GroupBy", "Distinct", "Take"],
              correct: 1,
              explanation: "`GroupBy(e => e.Category)` разбивает коллекцию на группы по ключу, после чего в каждой группе можно вызвать `Sum()`."
            }
          ],
          practice: {
            title: "Добавь аналитику в ExpenseService через LINQ",
            description: "Добавь в `ExpenseService` 3 метода на LINQ (без ручных циклов `for`/`foreach`): 1) `GetByCategory(string category)`, 2) `GetTotal()`, 3) `GetTotalsByCategory()` — возвращает `Dictionary<string, decimal>`.",
            checklist: [
              "`GetByCategory` сравнивает категории без учёта регистра (`StringComparison.OrdinalIgnoreCase`)",
              "`GetTotal` использует `.Sum(...)`",
              "`GetTotalsByCategory` использует `.GroupBy(...).ToDictionary(...)`"
            ],
            hint: "Для `Dictionary`: `.GroupBy(e => e.Category).ToDictionary(g => g.Key, g => g.Sum(e => e.Amount))`.",
            solution: `public IReadOnlyList<Expense> GetByCategory(string category) =>
    repository.GetAll()
        .Where(e => e.Category.Equals(category, StringComparison.OrdinalIgnoreCase))
        .OrderByDescending(e => e.Date)
        .ToList();

public decimal GetTotal() =>
    repository.GetAll().Sum(e => e.Amount);

public Dictionary<string, decimal> GetTotalsByCategory() =>
    repository.GetAll()
        .GroupBy(e => e.Category)
        .ToDictionary(g => g.Key, g => g.Sum(e => e.Amount));`
          }
        },
        {
          id: "cs-async-json",
          title: "async / await и работа с JSON",
          duration: "20 мин",
          goal: "Понять асинхронность в .NET и научиться сохранять данные в JSON-файл.",
          theory: [
            {
              heading: "Зачем в бэкенде async / await",
              text: "Когда сервер ждёт ответа от диска, базы данных или внешнего API, синхронный поток просто простаивает. `async / await` освобождает поток, чтобы он обслуживал другие запросы. Правило простое: всё, что работает с диском, сетью или БД — делай `async` и возвращай `Task` или `Task<T>`."
            },
            {
              heading: "Сериализация в JSON встроенным System.Text.Json",
              text: "В современном .NET не нужно ставить внешние библиотеки для JSON — `System.Text.Json` быстрый и встроен из коробки.",
              codeLang: "csharp",
              code: `using System.Text.Json;

public class JsonExpenseRepository(string filePath)
{
    private static readonly JsonSerializerOptions Options = new() { WriteIndented = true };

    public async Task<List<Expense>> LoadAsync()
    {
        if (!File.Exists(filePath)) return new List<Expense>();
        var json = await File.ReadAllTextAsync(filePath);
        return JsonSerializer.Deserialize<List<Expense>>(json) ?? new List<Expense>();
    }

    public async Task SaveAllAsync(List<Expense> items)
    {
        var json = JsonSerializer.Serialize(items, Options);
        await File.WriteAllTextAsync(filePath, json);
    }
}`
            }
          ],
          quiz: [
            {
              id: "q1",
              question: "Почему в бэкенде нельзя вызывать `.Result` или `.Wait()` у Task вместо `await`?",
              options: [
                "Это не скомпилируется в .NET 8+",
                "Это блокирует поток (thread starvation) и может привести к дедлоку",
                "`.Result` работает только с числами",
                "Никакой разницы нет"
              ],
              correct: 1,
              explanation: "Блокировка потоков через `.Result`/`.Wait()` убивает масштабируемость веб-сервера. Везде используй `async/await`."
            }
          ],
          practice: {
            title: "Подключи JsonExpenseRepository к своему трекеру",
            description: "Сделай вторую реализацию `IExpenseRepository` (или `IAsyncExpenseRepository`), которая сохраняет траты в файл `expenses.json`. Убедись, что после перезапуска `dotnet run` старые траты остаются на месте.",
            checklist: [
              "Используется `System.Text.Json` и `File.ReadAllTextAsync` / `File.WriteAllTextAsync`",
              "Если файла ещё нет, программа не падает, а возвращает пустой список",
              "После перезапуска программы ранее добавленные траты читаются с диска"
            ],
            hint: "Чтобы вызывать `await` прямо в `Program.cs` (top-level statements), просто напиши `await service.AddAsync(...)` — C# сам сделает `Main` асинхронным.",
            solution: `public interface IExpenseRepository
{
    Task AddAsync(Expense expense);
    Task<IReadOnlyList<Expense>> GetAllAsync();
}

public class JsonExpenseRepository(string filePath) : IExpenseRepository
{
    private static readonly JsonSerializerOptions Options = new() { WriteIndented = true };

    public async Task<IReadOnlyList<Expense>> GetAllAsync()
    {
        if (!File.Exists(filePath)) return [];
        var json = await File.ReadAllTextAsync(filePath);
        return JsonSerializer.Deserialize<List<Expense>>(json) ?? [];
    }

    public async Task AddAsync(Expense expense)
    {
        var list = (await GetAllAsync()).ToList();
        list.Add(expense);
        var json = JsonSerializer.Serialize(list, Options);
        await File.WriteAllTextAsync(filePath, json);
    }
}`
          }
        }
      ]
    },
    {
      id: "aspnet-core",
      order: 2,
      title: "ASP.NET Core Web API",
      badge: "ASP.NET",
      color: "#8b5cf6",
      summary: "Переносим наш трекер в настоящий веб-сервис: HTTP, REST, Dependency Injection и Swagger.",
      lessons: [
        {
          id: "asp-http-minimal",
          title: "HTTP, REST и первый Web API",
          duration: "20 мин",
          goal: "Понять базовую структуру ASP.NET Core и поднять первый HTTP-эндпоинт.",
          theory: [
            {
              heading: "Что такое REST API в 4 строках",
              text: "Клиент (браузер, мобилка, Swagger) шлёт HTTP-запросы на URL-ресурсы, а метод говорит, что сделать:\n• `GET /api/expenses` — получить список\n• `POST /api/expenses` — создать новую запись (данные в JSON-теле)\n• `PUT /api/expenses/5` — обновить запись\n• `DELETE /api/expenses/5` — удалить запись"
            },
            {
              heading: "Минимальный Web API в Program.cs",
              text: "В современном ASP.NET Core сервер поднимается за 10 строк кода:",
              codeLang: "csharp",
              code: `var builder = WebApplication.CreateBuilder(args);

// Подключаем генерацию OpenAPI / Swagger
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();
app.UseSwagger();
app.UseSwaggerUI();

app.MapGet("/api/health", () => Results.Ok(new { status = "ok", time = DateTime.UtcNow }));

app.Run();`
            }
          ],
          quiz: [
            {
              id: "q1",
              question: "Какой HTTP-статус принято возвращать после успешного создания нового ресурса через `POST`?",
              options: ["200 OK", "201 Created", "204 No Content", "404 Not Found"],
              correct: 1,
              explanation: "`201 Created` явно говорит клиенту, что новый ресурс создан (часто с заголовком `Location`)."
            }
          ],
          practice: {
            title: "Подними свой первый ASP.NET Core Web API",
            description: "Выполни `dotnet new webapi -n ExpenseApi`, запусти `dotnet run` и открой Swagger (или отправь запрос через `curl` / файл `.http` в VS Code).",
            checklist: [
              "Создан проект `ExpenseApi`",
              "Добавлен эндпоинт `GET /api/health`",
              "Эндпоинт успешно отвечает JSON с кодом `200 OK`"
            ],
            hint: "В VS Code можно создать файл `requests.http` и прямо оттуда кликать «Send Request» на `GET http://localhost:5000/api/health`.",
            solution: `app.MapGet("/api/health", () => Results.Ok(new
{
    service = "ExpenseApi",
    utc = DateTime.UtcNow
}));`
          }
        },
        {
          id: "asp-di",
          title: "Dependency Injection (DI) в .NET",
          duration: "25 мин",
          goal: "Понять встроенный DI-контейнер и времена жизни сервисов (Transient, Scoped, Singleton).",
          theory: [
            {
              heading: "Как работает DI в ASP.NET Core",
              text: "Ты регистрируешь пары «Интерфейс → Реализация» в `builder.Services`, а ASP.NET Core сам создаёт нужные объекты и передаёт их в конструкторы сервисов и контроллеров.",
              codeLang: "csharp",
              code: `// Регистрация в Program.cs
builder.Services.AddSingleton<IExpenseRepository>(
    new JsonExpenseRepository("expenses.json"));
builder.Services.AddScoped<ExpenseService>();

// Использование в эндпоинте — DI сам подставит ExpenseService!
app.MapGet("/api/expenses", async (ExpenseService service) =>
{
    var items = await service.GetAllAsync();
    return Results.Ok(items);
});`
            },
            {
              heading: "Три времени жизни (Lifetime) — выучи раз и навсегда",
              text: "• **Transient** — новый экземпляр при каждом обращении (лёгкие сервисы без состояния).\n• **Scoped** — один экземпляр на один HTTP-запрос (стандарт для бизнес-сервисов и `DbContext`!).\n• **Singleton** — один экземпляр на всё время работы приложения (кэш, конфигурация, хранилище в памяти)."
            }
          ],
          quiz: [
            {
              id: "q1",
              question: "Какое время жизни (Lifetime) используется по умолчанию для `DbContext` и сервисов, работающих с БД?",
              options: ["Singleton", "Scoped", "Transient", "Static"],
              correct: 1,
              explanation: "`Scoped` создаёт один экземпляр на весь HTTP-запрос и корректно освобождает соединение с БД после завершения запроса."
            }
          ],
          practice: {
            title: "Перенеси ExpenseService в Web API через DI",
            description: "Зарегистрируй `IExpenseRepository` и `ExpenseService` в `builder.Services`. Реализуй 3 эндпоинта: `GET /api/expenses`, `POST /api/expenses`, `GET /api/expenses/summary`.",
            checklist: [
              "Сервисы зарегистрированы в `builder.Services`, нигде нет ручного `new ExpenseService()`",
              "`POST /api/expenses` принимает JSON-тело и возвращает `201 Created`",
              "`GET /api/expenses/summary` возвращает сумму трат по категориям"
            ],
            hint: "Для `POST` создай отдельный DTO-record `CreateExpenseRequest(decimal Amount, string Category, string? Comment)` — не смешивай входные данные API с внутренними моделями.",
            solution: `public record CreateExpenseRequest(decimal Amount, string Category, string? Comment);

app.MapPost("/api/expenses", async (CreateExpenseRequest req, ExpenseService service) =>
{
    if (req.Amount <= 0 || string.IsNullOrWhiteSpace(req.Category))
        return Results.BadRequest(new { error = "Сумма должна быть > 0, категория обязательна" });

    var created = await service.AddAsync(req.Amount, req.Category, req.Comment);
    return Results.Created($"/api/expenses/{created.Id}", created);
});`
          }
        },
        {
          id: "asp-middleware-errors",
          title: "Middleware, валидация и обработка ошибок",
          duration: "20 мин",
          goal: "Понять конвейер обработки запросов и научиться возвращать понятные ошибки вместо 500.",
          theory: [
            {
              heading: "Что такое Middleware",
              text: "Каждый HTTP-запрос проходит через цепочку «слоёв» (Middleware): логирование → обработка ошибок → аутентификация → твой эндпоинт → обратно. Порядок регистрации `app.Use...()` в `Program.cs` критически важен!",
              codeLang: "csharp",
              code: `// Простой middleware для логирования времени запроса
app.Use(async (context, next) =>
{
    var sw = System.Diagnostics.Stopwatch.StartNew();
    await next(); // передаём запрос дальше по цепочке
    sw.Stop();
    Console.WriteLine($"{context.Request.Method} {context.Request.Path} -> {context.Response.StatusCode} ({sw.ElapsedMilliseconds} ms)");
});`
            },
            {
              heading: "Стандартные коды ошибок",
              text: "• `400 Bad Request` — клиент прислал кривые данные.\n• `401 Unauthorized` — не вошёл в аккаунт (нет токена).\n• `403 Forbidden` — вошёл, но прав не хватает.\n• `404 Not Found` — запись не найдена.\n• `500 Internal Server Error` — упало что-то у нас на сервере (не отдавай стектрейс наружу в проде!)."
            }
          ],
          quiz: [
            {
              id: "q1",
              question: "В чём разница между HTTP `401` и `403`?",
              options: [
                "401 — сервер упал, 403 — не найден URL",
                "401 — пользователь не аутентифицирован, 403 — аутентифицирован, но нет прав на действие",
                "Это синонимы",
                "403 используется только для GET-запросов"
              ],
              correct: 1,
              explanation: "401 = «кто ты?» (нет валидного токена/пароля), 403 = «я знаю, кто ты, но тебе сюда нельзя»."
            }
          ],
          practice: {
            title: "Добавь логирование и 404 при поиске по Id",
            description: "Добавь эндпоинт `GET /api/expenses/{id:guid}` (возвращает `404 NotFound`, если траты нет) и простой Middleware, который печатает метод, путь, статус и время выполнения в миллисекундах.",
            checklist: [
              "Middleware печатает время выполнения каждого запроса",
              "При несуществующем Id возвращается `404 Not Found`",
              "При сумме `<= 0` в POST возвращается `400 Bad Request`"
            ],
            hint: "Для `ProblemDetails` (стандартный формат ошибок RFC 7807) в .NET можно вызывать `Results.Problem(...)` или `Results.ValidationProblem(...)`.",
            solution: `app.MapGet("/api/expenses/{id:guid}", async (Guid id, ExpenseService service) =>
{
    var expense = await service.GetByIdAsync(id);
    return expense is null ? Results.NotFound() : Results.Ok(expense);
});`
          }
        }
      ]
    },
    {
      id: "db-efcore",
      order: 3,
      title: "PostgreSQL и EF Core",
      badge: "SQL / EF",
      color: "#0ea5e9",
      summary: "Подключаем настоящую реляционную базу данных, пишем миграции и базовую JWT-авторизацию.",
      lessons: [
        {
          id: "sql-basics",
          title: "SQL-база для бэкендера",
          duration: "25 мин",
          goal: "Уверенно читать и писать SQL-запросы, понимать JOIN, индексы и транзакции.",
          theory: [
            {
              heading: "Почему нельзя учить только ORM без SQL",
              text: "Entity Framework генерирует SQL за тебя, но когда запрос начнёт тормозить или ИИ нагенерирует проблему N+1, спасать проект придётся, глядя на реальный SQL.",
              codeLang: "sql",
              code: `-- Сумма трат по категориям за последний месяц
SELECT c.name AS category, SUM(e.amount) AS total
FROM expenses e
JOIN categories c ON c.id = e.category_id
WHERE e.created_at >= NOW() - INTERVAL '30 days'
GROUP BY c.name
ORDER BY total DESC;

-- Индекс, чтобы поиск по пользователю и дате был мгновенным
CREATE INDEX idx_expenses_user_date ON expenses (user_id, created_at DESC);`
            },
            {
              heading: "Транзакции (ACID)",
              text: "Если операция меняет 2 таблицы (например, списать деньги с одного счёта и зачислить на другой), оборачивай её в `BEGIN ... COMMIT`. Если посередине случится сбой — база откатит всё целиком (`ROLLBACK`), и данные не разойдутся."
            }
          ],
          quiz: [
            {
              id: "q1",
              question: "Что делает индекс (`CREATE INDEX`) в PostgreSQL?",
              options: [
                "Сжимает таблицу на диске в 2 раза",
                "Ускоряет поиск и фильтрацию (`WHERE`, `JOIN`), немного замедляя вставку/обновление",
                "Автоматически делает бэкап таблицы",
                "Удаляет дубликаты строк"
              ],
              correct: 1,
              explanation: "Индекс работает как оглавление книги: искать по нему намного быстрее, но при добавлении новых записей оглавление приходится обновлять."
            }
          ],
          practice: {
            title: "Напиши 3 SQL-запроса вручную",
            description: "Подними PostgreSQL (локально или через Docker из Модуля 5) и выполни в консоли `psql` или расширении SQLTools: создание таблицы `expenses`, вставку 5 строк и `SELECT` с `GROUP BY` по категории.",
            checklist: [
              "Создана таблица с `PRIMARY KEY`, `NUMERIC(12,2)` для суммы и `TIMESTAMPTZ` для даты",
              "Вставлено минимум 5 тестовых записей",
              "Написан запрос с `GROUP BY` и `ORDER BY`"
            ],
            hint: "В PostgreSQL аналог C# `decimal` — это `NUMERIC(12, 2)`, а для даты с часовым поясом всегда бери `TIMESTAMPTZ`.",
            solution: `CREATE TABLE expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    category TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

SELECT category, COUNT(*), SUM(amount)
FROM expenses
GROUP BY category
ORDER BY SUM(amount) DESC;`
          }
        },
        {
          id: "ef-core-setup",
          title: "Entity Framework Core и миграции",
          duration: "25 мин",
          goal: "Подключить PostgreSQL к ASP.NET Core через EF Core и заменить JSON-файл на БД.",
          theory: [
            {
              heading: "DbContext и провайдер Npgsql",
              text: "Поставь пакеты `Npgsql.EntityFrameworkCore.PostgreSQL` и `Microsoft.EntityFrameworkCore.Design`. Затем создай `AppDbContext`, который свяжет твои C#-классы с таблицами PostgreSQL.",
              codeLang: "csharp",
              code: `public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<ExpenseEntity> Expenses => Set<ExpenseEntity>();
}

// Регистрация в Program.cs:
builder.Services.AddDbContext<AppDbContext>(opt =>
    opt.UseNpgsql(builder.Configuration.GetConnectionString("Default")));`
            },
            {
              heading: "Миграции через CLI",
              text: "Миграции — это версионирование схемы базы данных в виде C#-кода (как Git для таблиц).",
              codeLang: "bash",
              code: `dotnet ef migrations add InitialCreate
dotnet ef database update`
            }
          ],
          quiz: [
            {
              id: "q1",
              question: "Зачем добавлять `.AsNoTracking()` к `GET`-запросам в EF Core?",
              options: [
                "Чтобы отключить логирование",
                "Чтобы EF не тратил память на отслеживание изменений объектов, которые мы только читаем",
                "Без него запросы не работают в PostgreSQL",
                "Чтобы разрешить чтение удалённых строк"
              ],
              correct: 1,
              explanation: "Для read-only запросов `AsNoTracking()` ощутимо экономит память и ускоряет чтение."
            }
          ],
          practice: {
            title: "Переведи ExpenseApi на PostgreSQL",
            description: "Создай `EfExpenseRepository : IExpenseRepository`, использующий `AppDbContext`. Примени миграцию и проверь, что `POST` и `GET` теперь работают с реальной таблицей в PostgreSQL.",
            checklist: [
              "Строка подключения вынесена в `appsettings.Development.json` (а не захардкожена в коде)",
              "Успешно выполнены `dotnet ef migrations add` и `dotnet ef database update`",
              "Запросы на чтение используют `.AsNoTracking()`"
            ],
            hint: "Если `dotnet ef` не найден, установи его один раз глобально: `dotnet tool install --global dotnet-ef`.",
            solution: `public class EfExpenseRepository(AppDbContext db) : IExpenseRepository
{
    public async Task<IReadOnlyList<Expense>> GetAllAsync() =>
        await db.Expenses
            .AsNoTracking()
            .OrderByDescending(e => e.Date)
            .Select(e => new Expense(e.Amount, e.Category, e.Date, e.Comment))
            .ToListAsync();

    public async Task AddAsync(Expense expense)
    {
        db.Expenses.Add(new ExpenseEntity { ... });
        await db.SaveChangesAsync();
    }
}`
          }
        },
        {
          id: "asp-jwt-auth",
          title: "Авторизация через JWT (основы)",
          duration: "20 мин",
          goal: "Понять, как работает безсессионная аутентификация в REST API.",
          theory: [
            {
              heading: "Как работает JWT в 3 шага",
              text: "1. Пользователь шлёт логин и пароль на `POST /api/auth/login`.\n2. Сервер проверяет хэш пароля (никогда не храни пароли в открытом виде — используй `BCrypt` или `PasswordHasher<T>`!) и выдаёт подписанный **JWT-токен**.\n3. На все защищённые запросы клиент шлёт заголовок `Authorization: Bearer <токен>`. Middleware ASP.NET Core проверяет подпись и пускает в эндпоинт с `.RequireAuthorization()`.",
              codeLang: "csharp",
              code: `// Защита эндпоинта
app.MapGet("/api/expenses", async (ClaimsPrincipal user, ExpenseService service) =>
{
    var userId = user.FindFirstValue(ClaimTypes.NameIdentifier);
    return Results.Ok(await service.GetForUserAsync(userId!));
}).RequireAuthorization();`
            }
          ],
          quiz: [
            {
              id: "q1",
              question: "Можно ли хранить секретный пароль пользователя внутри payload JWT-токена?",
              options: [
                "Да, JWT зашифрован",
                "Нет! Payload JWT просто закодирован в Base64, его может прочитать любой",
                "Да, если используется HTTPS",
                "Только если токен живёт меньше часа"
              ],
              correct: 1,
              explanation: "JWT *подписан* (его нельзя подделать без секрета), но **не зашифрован** — любой может декодировать его содержимое на jwt.io."
            }
          ],
          practice: {
            title: "Закрой эндпоинты трат авторизацией",
            description: "Добавь пакет `Microsoft.AspNetCore.Authentication.JwtBearer`, настрой проверку JWT в `Program.cs` и закрой `/api/expenses` через `.RequireAuthorization()`. Убедись, что без токена возвращается `401 Unauthorized`.",
            checklist: [
              "Пароли хэшируются (не хранятся в открытом виде)",
              "Секретный ключ подписи не закоммичен в Git (лежит в User Secrets или `.env`)",
              "Без токена API отвечает `401`, с валидным токеном — `200`"
            ],
            hint: "Для хранения секретов локально в .NET удобно использовать `dotnet user-secrets init` и `dotnet user-secrets set \"Jwt:Key\" \"...\"`.",
            solution: `// В Program.cs порядок критичен:
app.UseAuthentication(); // сначала "кто ты?"
app.UseAuthorization();  // потом "можно ли тебе сюда?"`
          }
        }
      ]
    },
    {
      id: "git-essentials",
      order: 4,
      title: "Git каждый день",
      badge: "Git",
      color: "#f97316",
      summary: "Только те команды Git, которые реально нужны в работе: ветки, PR и безопасный откат.",
      lessons: [
        {
          id: "git-core",
          title: "Базовый цикл и .gitignore",
          duration: "15 мин",
          goal: "Навести порядок в репозитории и никогда не коммитить `bin/`, `obj/` и секреты.",
          theory: [
            {
              heading: "Ежедневный цикл работы",
              text: "В Git 3 зоны: рабочая папка → индекс (staging, куда добавляет `git add`) → история коммитов (`git commit`).",
              codeLang: "bash",
              code: `git init
dotnet new gitignore   # создаёт идеальный .gitignore для C#/.NET!
git status
git add .
git commit -m "feat: add initial Expense model"
git remote add origin https://github.com/USERNAME/expense-api.git
git push -u origin main`
            },
            {
              heading: "Золотое правило .NET-разработчика",
              text: "Всегда запускай `dotnet new gitignore` в самом начале проекта. Папки `bin/`, `obj/`, `.vs/` и файлы `.env` **никогда** не должны попадать в Git."
            }
          ],
          quiz: [
            {
              id: "q1",
              question: "Какая команда создаст готовый `.gitignore` со всеми правилами для C# и .NET?",
              options: ["git ignore dotnet", "dotnet new gitignore", "dotnet git init", "npm init gitignore"],
              correct: 1,
              explanation: "`dotnet new gitignore` мгновенно создаёт официальный шаблон `.gitignore` для .NET-проектов."
            }
          ],
          practice: {
            title: "Выложи свой ExpenseTracker на GitHub",
            description: "Инициализируй Git в папке проекта, создай `.gitignore` через `dotnet new gitignore`, сделай первый коммит и запушь на GitHub.",
            checklist: [
              "В репозитории на GitHub НЕТ папок `bin/` и `obj/`",
              "Есть осмысленное сообщение коммита",
              "`git status` показывает чистое рабочее дерево (`nothing to commit`)"
            ],
            hint: "Проверить, какие файлы отслеживает Git, можно командой `git ls-files`.",
            solution: `dotnet new gitignore
git init
git add .
git commit -m "chore: initial ExpenseTracker setup"
git branch -M main
git remote add origin <URL_твоего_репо>
git push -u origin main`
          }
        },
        {
          id: "git-branches",
          title: "Ветки, Merge и Pull Request",
          duration: "15 мин",
          goal: "Привыкнуть разрабатывать каждую новую фичу в отдельной ветке, как в команде.",
          theory: [
            {
              heading: "Правило чистой ветки main",
              text: "В `main` всегда лежит рабочий код. Новую задачу делаешь в отдельной ветке, пушишь её на GitHub, открываешь Pull Request (даже сам себе — отлично тренирует саморевью!) и вливаешь.",
              codeLang: "bash",
              code: `# Создать ветку и сразу переключиться в неё
git switch -c feature/linq-analytics

# ... пишешь код, делаешь коммиты ...
git add .
git commit -m "feat: add category summary with LINQ"
git push -u origin feature/linq-analytics

# После мержа на GitHub — вернуться в main и забрать изменения
git switch main
git pull`
            }
          ],
          quiz: [
            {
              id: "q1",
              question: "Какая современная команда создаёт новую ветку и сразу переключает тебя на неё?",
              options: ["git branch -new name", "git switch -c name", "git merge -c name", "git pull -b name"],
              correct: 1,
              explanation: "`git switch -c <имя>` (или старый аналог `git checkout -b <имя>`) создаёт ветку и переходит в неё."
            }
          ],
          practice: {
            title: "Сделай фичу через ветку и Pull Request",
            description: "Создай ветку `feature/add-summary`, добавь новый метод в проект, запушь ветку на GitHub, открой Pull Request, просмотри свой же diff и смержи в `main`.",
            checklist: [
              "Изменения сделаны в отдельной ветке, а не напрямую в `main`",
              "На GitHub создан и смержен Pull Request",
              "Локальный `main` обновлён через `git pull`"
            ],
            hint: "Чтобы пройти тренажёр по веткам за 1 вечер, открой сайт learngitbranching.js.org.",
            solution: `git switch -c feature/add-summary
git add .
git commit -m "feat: add totals by category"
git push -u origin feature/add-summary`
          }
        },
        {
          id: "git-undo",
          title: "Спасение: stash, diff, revert",
          duration: "15 мин",
          goal: "Не бояться сломать код и уметь аккуратно откатывать изменения.",
          theory: [
            {
              heading: "4 команды, которые спасают нервы",
              text: "• `git diff` — посмотреть, что именно ты поменял до коммита.\n• `git stash` / `git stash pop` — временно спрятать недоделанные правки, чтобы переключить ветку.\n• `git restore file.cs` — отменить незакоммиченные правки в файле.\n• `git revert <hash>` — безопасно отменить старый коммит новым «обратным» коммитом (не переписывая историю!).",
              codeLang: "bash",
              code: `git stash push -m "wip: testing swagger"
git switch main
git pull
git switch feature/linq-analytics
git stash pop`
            }
          ],
          quiz: [
            {
              id: "q1",
              question: "Какую команду безопаснее использовать, чтобы отменить коммит, который уже запушен в общую ветку `main`?",
              options: ["git reset --hard", "git revert <hash>", "git clean -fd", "git stash"],
              correct: 1,
              explanation: "`git revert` создаёт новый коммит, отменяющий изменения, не ломая историю у других разработчиков."
            }
          ],
          practice: {
            title: "Потренируй stash и restore",
            description: "Внеси тестовое изменение в `Program.cs`, посмотри `git diff`, спрячь его через `git stash`, верни обратно через `git stash pop` и затем отмени через `git restore Program.cs`.",
            checklist: [
              "Увидел свои правки в `git diff`",
              "Спрятал и восстановил правки через `stash` / `stash pop`",
              "Откатил файл к последнему коммиту через `git restore`"
            ],
            hint: "Список всех «карманов» stash можно посмотреть командой `git stash list`.",
            solution: `git diff
git stash
git stash list
git stash pop
git restore Program.cs`
          }
        }
      ]
    },
    {
      id: "docker-basics",
      order: 5,
      title: "Docker для бэкенда",
      badge: "Docker",
      color: "#2563eb",
      summary: "Поднимаем PostgreSQL за 10 секунд, упаковываем ASP.NET Core и склеиваем всё в Docker Compose.",
      lessons: [
        {
          id: "docker-postgres",
          title: "Образ, Контейнер и запуск PostgreSQL",
          duration: "15 мин",
          goal: "Понять разницу между Image и Container и больше никогда не ставить PostgreSQL «вручную» на Windows.",
          theory: [
            {
              heading: "Аналогия из C#",
              text: "• **Image (Образ)** — это как **Класс** (чертёж, шаблон файловой системы и программы).\n• **Container (Контейнер)** — это **Экземпляр класса** (запущенный изолированный процесс).\n• **Volume (Том)** — постоянный диск, чтобы данные базы не пропали после удаления контейнера.",
              codeLang: "bash",
              code: `# Запустить PostgreSQL 16 в фоне на порту 5432
docker run -d --name expenses-db ^
  -e POSTGRES_USER=admin ^
  -e POSTGRES_PASSWORD=secret ^
  -e POSTGRES_DB=expenses ^
  -p 5432:5432 ^
  -v expenses_pgdata:/var/lib/postgresql/data ^
  postgres:16-alpine

# Посмотреть запущенные контейнеры и логи
docker ps
docker logs expenses-db`
            }
          ],
          quiz: [
            {
              id: "q1",
              question: "Зачем при запуске контейнера с PostgreSQL указывать `-v` (Volume)?",
              options: [
                "Чтобы база работала быстрее",
                "Чтобы данные базы сохранились после остановки и удаления контейнера",
                "Чтобы открыть порт в интернет",
                "Чтобы включить русский язык"
              ],
              correct: 1,
              explanation: "Файловая система контейнера временная. Без volume при удалении контейнера вся база данных сотрётся."
            }
          ],
          practice: {
            title: "Подними PostgreSQL в Docker и зайди в psql",
            description: "Запусти контейнер с `postgres:16-alpine` и подключись к нему прямо внутрь контейнера командой `docker exec -it expenses-db psql -U admin -d expenses`.",
            checklist: [
              "Контейнер отображается в `docker ps` со статусом `Up`",
              "Удалось зайти в `psql` через `docker exec -it`",
              "Создан volume, чтобы данные не терялись"
            ],
            hint: "В PowerShell перенос строки делается символом `` ` `` (обратный апостроф), а в Bash/Linux — `\\`.",
            solution: `docker run -d --name expenses-db -e POSTGRES_USER=admin -e POSTGRES_PASSWORD=secret -e POSTGRES_DB=expenses -p 5432:5432 -v expenses_pgdata:/var/lib/postgresql/data postgres:16-alpine
docker exec -it expenses-db psql -U admin -d expenses`
          }
        },
        {
          id: "docker-dockerfile",
          title: "Multi-stage Dockerfile для ASP.NET Core",
          duration: "20 мин",
          goal: "Научиться упаковывать свой C# Web API в лёгкий production-образ.",
          theory: [
            {
              heading: "Зачем нужен multi-stage build",
              text: "Чтобы *собрать* C#-проект, нужен тяжёлый `.NET SDK` (~800 МБ). Но чтобы *запустить* уже скомпилированный API, достаточно лёгкого `aspnet` runtime (~200 МБ). Multi-stage Dockerfile использует SDK на первом этапе и копирует только готовый результат во второй.",
              codeLang: "dockerfile",
              code: `# Этап 1: сборка
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src
COPY *.csproj ./
RUN dotnet restore
COPY . ./
RUN dotnet publish -c Release -o /app/publish

# Этап 2: лёгкий образ для запуска
FROM mcr.microsoft.com/dotnet/aspnet:9.0
WORKDIR /app
COPY --from=build /app/publish .
EXPOSE 8080
ENTRYPOINT ["dotnet", "ExpenseApi.dll"]`
            }
          ],
          quiz: [
            {
              id: "q1",
              question: "Почему в Dockerfile сначала копируют `*.csproj` и делают `dotnet restore`, и только потом копируют весь остальной код?",
              options: [
                "Иначе `dotnet publish` выдаст ошибку",
                "Чтобы кэшировать слой с NuGet-пакетами и не скачивать их заново при каждом изменении кода",
                "Из соображений безопасности",
                "Это требование Linux"
              ],
              correct: 1,
              explanation: "Docker кэширует каждый шаг. Пока `.csproj` не менялся, пакеты берутся из кэша за миллисекунды."
            }
          ],
          practice: {
            title: "Собери Docker-образ своего ExpenseApi",
            description: "Добавь `Dockerfile` и `.dockerignore` (исключи `bin/`, `obj/`) в корень `ExpenseApi`. Собери образ командой `docker build -t expense-api .` и запусти его.",
            checklist: [
              "Создан `.dockerignore` с `bin/` и `obj/`",
              "Образ успешно собирается через `docker build -t expense-api .`",
              "Контейнер отвечает на `http://localhost:8080/api/health`"
            ],
            hint: "Не забудь указать правильное имя `.dll` в `ENTRYPOINT` — оно совпадает с именем твоего `.csproj` файла.",
            solution: `docker build -t expense-api .
docker run --rm -p 8080:8080 expense-api`
          }
        },
        {
          id: "docker-compose",
          title: "Docker Compose: API + PostgreSQL одной командой",
          duration: "20 мин",
          goal: "Запускать всю инфраструктуру проекта одной командой `docker compose up`.",
          theory: [
            {
              heading: "Связка сервисов в docker-compose.yml",
              text: "Внутри сети Docker Compose контейнеры находят друг друга по **имени сервиса**. То есть для твоего API хостом базы будет не `localhost`, а `db`!",
              codeLang: "yaml",
              code: `services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: admin
      POSTGRES_PASSWORD: secret
      POSTGRES_DB: expenses
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data

  api:
    build: .
    ports:
      - "8080:8080"
    environment:
      ConnectionStrings__Default: "Host=db;Port=5432;Database=expenses;Username=admin;Password=secret"
    depends_on:
      - db

volumes:
  pgdata:`
            }
          ],
          quiz: [
            {
              id: "q1",
              question: "Какой `Host` нужно указать в строке подключения API к БД внутри одного `docker-compose.yml`, если сервис базы называется `db`?",
              options: ["localhost", "127.0.0.1", "db", "postgres.local"],
              correct: 2,
              explanation: "Внутри контейнера `api` адрес `localhost` указывает на сам контейнер `api`. К другому контейнеру обращаются по имени его сервиса (`db`)."
            }
          ],
          practice: {
            title: "Подними API + PostgreSQL через docker compose",
            description: "Создай `docker-compose.yml` рядом с `Dockerfile`, запусти `docker compose up --build` и проверь, что запросы в API реально пишут данные в PostgreSQL.",
            checklist: [
              "`docker compose up --build` запускает оба сервиса без ошибок",
              "Строка подключения передаётся через переменные окружения (`ConnectionStrings__Default`)",
              "После `docker compose down` и повторного `up` данные в БД сохраняются"
            ],
            hint: "Двойное подчёркивание `__` в переменных окружения .NET заменяет двоеточие `:` из `appsettings.json` (`ConnectionStrings:Default`).",
            solution: `docker compose up --build -d
docker compose logs -f api
docker compose down`
          }
        }
      ]
    },
    {
      id: "linux-backend",
      order: 6,
      title: "Linux для бэкендера",
      badge: "Linux",
      color: "#10b981",
      summary: "WSL 2, уверенная работа в терминале, процессы, порты и деплой на настоящий сервер.",
      lessons: [
        {
          id: "linux-files-perms",
          title: "WSL 2, файлы, поиск и права",
          duration: "20 мин",
          goal: "Комфортно ориентироваться в Linux-терминале без страха.",
          theory: [
            {
              heading: "Поставь WSL 2 прямо на Windows",
              text: "Одна команда в PowerShell (от администратора): `wsl --install` — и у тебя полноценная Ubuntu внутри Windows, в которой можно открывать проекты VS Code командой `code .`."
            },
            {
              heading: "Базовые команды навигации и поиска",
              text: "Это 80% того, чем пользуется бэкендер в консоли каждый день:",
              codeLang: "bash",
              code: `pwd                  # где я сейчас
ls -la               # список файлов со скрытыми и правами
mkdir -p app/logs    # создать вложенные папки
cat appsettings.json # вывести файл целиком
less app.log         # листать большой лог (выход: q)
grep -rn "Error" ./logs   # найти текст "Error" во всех файлах
chmod +x deploy.sh   # сделать скрипт исполняемым`
            }
          ],
          quiz: [
            {
              id: "q1",
              question: "Какая команда найдёт все упоминания слова `Exception` во всех файлах внутри текущей папки?",
              options: ["ls -a Exception", "grep -rn \"Exception\" .", "chmod -r Exception .", "cat Exception"],
              correct: 1,
              explanation: "`grep -rn` ищет рекурсивно (`-r`) и сразу показывает номера строк (`-n`)."
            }
          ],
          practice: {
            title: "Освой базовый цикл в терминале Ubuntu (WSL)",
            description: "Открой терминал Ubuntu (WSL), создай папку `~/projects/test-logs`, создай там файл с несколькими строками текста (включая слово `ERROR`) и найди его через `grep`.",
            checklist: [
              "Установлен и открыт WSL (Ubuntu)",
              "Попробованы `pwd`, `ls -la`, `mkdir -p`, `cat`, `grep -n`",
              "Знаешь, что `~` — это твоя домашняя директория"
            ],
            hint: "Записать текст в файл прямо из терминала можно так: `echo \"2026 ERROR db timeout\" >> app.log`.",
            solution: `mkdir -p ~/projects/test-logs
cd ~/projects/test-logs
echo "INFO server started" > app.log
echo "ERROR connection refused" >> app.log
grep -n "ERROR" app.log`
          }
        },
        {
          id: "linux-processes-ports",
          title: "Процессы, порты и сети",
          duration: "15 мин",
          goal: "Мгновенно отвечать на вопрос «почему порт 8080 занят и что сейчас крутится на сервере».",
          theory: [
            {
              heading: "Диагностика работающего сервера",
              text: "Когда бэкенд не запускается с ошибкой `Address already in use` или не отвечает — вот твой набор инструментов:",
              codeLang: "bash",
              code: `# Кто слушает какие порты?
ss -tulpn

# Найти процесс dotnet
ps aux | grep dotnet

# Аккуратно остановить процесс по PID (или принудительно -9)
kill 12345

# Проверить, отвечает ли твой API прямо из консоли
curl -i http://localhost:8080/api/health

# Посмотреть переменные окружения
env | grep ASPNETCORE`
            }
          ],
          quiz: [
            {
              id: "q1",
              question: "Какая команда покажет, какой процесс сейчас занимает порт 8080 в Linux?",
              options: ["ping 8080", "ss -tulpn", "chmod 8080", "df -h"],
              correct: 1,
              explanation: "`ss -tulpn` выводит все прослушиваемые TCP/UDP порты и PID процессов, которые их заняли."
            }
          ],
          practice: {
            title: "Проверь свой API через curl и ss",
            description: "Запусти свой ASP.NET Core API, в соседнем окне терминала найди его порт через `ss -tulpn` и отправь GET- и POST-запрос через `curl`.",
            checklist: [
              "Увидел свой порт в выводе `ss -tulpn`",
              "Отправил `curl -i http://localhost:.../api/health` и увидел заголовки + JSON",
              "Отправил `POST` с JSON через `curl -X POST -H \"Content-Type: application/json\" -d '{...}'`"
            ],
            hint: "Флаг `-i` у `curl` показывает не только тело ответа, но и HTTP-статус с заголовками.",
            solution: `curl -i -X POST http://localhost:8080/api/expenses \
  -H "Content-Type: application/json" \
  -d '{"amount": 350, "category": "Food"}'`
          }
        },
        {
          id: "linux-ssh-deploy",
          title: "SSH и деплой на реальный VPS",
          duration: "20 мин",
          goal: "Пройти полный путь настоящего бэкендера: код на компьютере → работающий сервис в интернете.",
          theory: [
            {
              heading: "Деплой на Linux-сервер в 4 шага",
              text: "Когда у тебя есть Git + Docker Compose, выкатить проект на любой сервер (VPS) занимает 5 минут:",
              codeLang: "bash",
              code: `# 1. Подключаемся к серверу по SSH
ssh root@YOUR_SERVER_IP

# 2. Клонируем репозиторий с GitHub
git clone https://github.com/USERNAME/expense-api.git
cd expense-api

# 3. Создаём .env с реальными паролями (не из Git!)
nano .env

# 4. Запускаем всё в фоне через Docker Compose
docker compose up -d --build
docker compose ps`
            }
          ],
          quiz: [
            {
              id: "q1",
              question: "Зачем в команде `docker compose up -d` нужен флаг `-d`?",
              options: [
                "Удалить старые контейнеры",
                "Запустить в фоновом режиме (detached), чтобы сервис продолжил работать после закрытия SSH-сессии",
                "Включить режим отладки",
                "Скачать свежую версию Docker"
              ],
              correct: 1,
              explanation: "Без `-d` контейнеры остановятся сразу, как только ты закроешь терминал SSH."
            }
          ],
          practice: {
            title: "Собери финальный чек-лист деплоя",
            description: "Подготовь свой репозиторий так, чтобы его можно было развернуть на чистом сервере за 3 команды: добавь `.env.example` (без реальных паролей!) и короткую инструкцию запуска в `README.md`.",
            checklist: [
              "В репозитории есть `README.md` с командами запуска через `docker compose up`",
              "Секреты вынесены в `.env`, а в Git лежит только `.env.example`",
              "Проект поднимается на чистой машине (или в WSL) одной командой"
            ],
            hint: "Такой оформленный репозиторий с `Dockerfile`, `docker-compose.yml`, тестами и `README.md` — уже сильный проект для резюме Junior .NET.",
            solution: `# Пример .env.example
POSTGRES_USER=admin
POSTGRES_PASSWORD=change_me
POSTGRES_DB=expenses
JWT_KEY=super_secret_key_at_least_32_chars`
          }
        }
      ]
    }
  ],

  cheatsheet: [
    {
      category: ".NET CLI",
      tag: "C#",
      items: [
        { cmd: "dotnet new console -n MyApp", desc: "Создать новое консольное приложение" },
        { cmd: "dotnet new webapi -n MyApi", desc: "Создать проект ASP.NET Core Web API" },
        { cmd: "dotnet run", desc: "Собрать и запустить текущий проект" },
        { cmd: "dotnet watch", desc: "Запустить с автоперезагрузкой при сохранении файлов" },
        { cmd: "dotnet add package Npgsql.EntityFrameworkCore.PostgreSQL", desc: "Установить NuGet-пакет" },
        { cmd: "dotnet new gitignore", desc: "Создать правильный .gitignore для .NET" },
        { cmd: "dotnet ef migrations add Init", desc: "Создать новую миграцию EF Core" },
        { cmd: "dotnet ef database update", desc: "Применить миграции к базе данных" }
      ]
    },
    {
      category: "Git",
      tag: "Git",
      items: [
        { cmd: "git status", desc: "Посмотреть изменённые и подготовленные файлы" },
        { cmd: "git switch -c feature/name", desc: "Создать ветку и перейти в неё" },
        { cmd: "git add . && git commit -m \"feat: ...\"", desc: "Добавить файлы и зафиксировать коммит" },
        { cmd: "git push -u origin feature/name", desc: "Отправить новую ветку на GitHub" },
        { cmd: "git pull", desc: "Скачать свежие изменения из текущей ветки" },
        { cmd: "git diff", desc: "Посмотреть незакоммиченные изменения построчно" },
        { cmd: "git stash / git stash pop", desc: "Спрятать незакоммиченные правки / вернуть обратно" },
        { cmd: "git revert <commit-hash>", desc: "Безопасно отменить старый коммит новым коммитом" }
      ]
    },
    {
      category: "Docker",
      tag: "Docker",
      items: [
        { cmd: "docker ps -a", desc: "Показать все контейнеры (включая остановленные)" },
        { cmd: "docker build -t my-api .", desc: "Собрать Docker-образ из Dockerfile в текущей папке" },
        { cmd: "docker logs -f <container>", desc: "Смотреть логи контейнера в реальном времени" },
        { cmd: "docker exec -it <container> sh", desc: "Зайти в терминал внутрь запущенного контейнера" },
        { cmd: "docker compose up -d --build", desc: "Собрать и поднять все сервисы в фоне" },
        { cmd: "docker compose down", desc: "Остановить и удалить контейнеры проекта (volumes останутся)" }
      ]
    },
    {
      category: "Linux",
      tag: "Linux",
      items: [
        { cmd: "ls -la", desc: "Показать все файлы, включая скрытые, и их права" },
        { cmd: "grep -rn \"text\" .", desc: "Найти текст во всех файлах текущей папки с номерами строк" },
        { cmd: "ss -tulpn", desc: "Посмотреть, какие процессы слушают какие порты" },
        { cmd: "ps aux | grep dotnet", desc: "Найти запущенные процессы dotnet" },
        { cmd: "chmod +x script.sh", desc: "Дать права на выполнение скрипта" },
        { cmd: "curl -i http://localhost:8080/api/health", desc: "Отправить HTTP GET-запрос и увидеть заголовки" },
        { cmd: "ssh user@ip-address", desc: "Подключиться к удалённому Linux-серверу" }
      ]
    }
  ]
};
