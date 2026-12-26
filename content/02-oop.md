---
id: oop
title: Object-Oriented Programming
order: 2
level: Year 2
area: Programming
summary: Organise larger programs around objects that hold their own data and behaviour. Covers classes, encapsulation, inheritance, polymorphism and good design.
outcomes: Design a class from a written description; Protect data with encapsulation; Use inheritance only where it fits; Explain polymorphism with an example; Read and draw a class diagram
prereq: programming
---
# Classes and objects | 25
In plain procedural code, data sits in one place and the functions that change it sit in another. As a program grows, any function can damage any data. Object-oriented programming (OOP) puts data and the code that manages it **in the same unit**.

- A **class** is a plan: what data each thing has and what it can do.
- An **object** is one real thing built from the plan.

```diagram One class, many objects. Each object has its own data
size 640 210
box c 130 105 "class Student\n----------------\nname\nmarks\n----------------\nadd_mark()\naverage()" a
box o1 460 55 "name = Chanda\nmarks = [70, 80]" w=210
box o2 460 155 "name = Luyando\nmarks = [55]" w=210
edge c o1 "creates"
edge c o2 "creates"
```

```py run
class Student:
    def __init__(self, name):     # constructor: runs when an object is made
        self.name = name
        self.marks = []

    def add_mark(self, mark):
        self.marks.append(mark)

    def average(self):
        if len(self.marks) == 0:
            return 0
        return sum(self.marks) / len(self.marks)

a = Student("Chanda")
b = Student("Luyando")
a.add_mark(70)
a.add_mark(80)
b.add_mark(55)
print(a.name, a.average())
print(b.name, b.average())
```

:::why What self means
`a.add_mark(70)` is really `Student.add_mark(a, 70)`. `self` is the object that was in front of the dot. That is how one piece of code can work on many objects without mixing up their data. C++ and Java call it `this` and pass it silently.
:::

The same class in C++:
```cpp
class Student {
private:
    string name;
    vector<double> marks;
public:
    Student(string n) : name(n) {}
    void addMark(double m) { marks.push_back(m); }
    double average() const {
        if (marks.empty()) return 0;
        double total = 0;
        for (double m : marks) total += m;
        return total / marks.size();
    }
};
```

:::mistakes
- Forgetting `self.` so a value becomes a local variable that disappears.
- Writing `marks = []` directly under `class Student:`. That list is shared by **every** student.
- Confusing the class (the plan for a house) with the object (the house).
:::

?? In a banking program, which of these are classes and which are objects: Account, Mr Banda's account, Customer?
>> `Account` and `Customer` are classes, since they describe a kind of thing. Mr Banda's account is one object of class Account.

# Encapsulation | 20
**Encapsulation** means an object guards its own data. Outside code asks the object to do something. It does not reach in and change values.

```py run
class Account:
    def __init__(self, owner):
        self.owner = owner
        self._balance = 0          # underscore: "please do not touch"

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("Deposit must be positive")
        self._balance = self._balance + amount

    def withdraw(self, amount):
        if amount > self._balance:
            return False
        self._balance = self._balance - amount
        return True

    def balance(self):
        return self._balance

acc = Account("Natasha")
acc.deposit(500)
print(acc.withdraw(800))
print(acc.withdraw(200))
print(acc.balance())
```

:::why Why not just make everything public?
The rule "the balance never goes below zero" is an **invariant**, a fact that must always be true. If any line in the program can write to the balance, you must check every line to be sure the rule holds. If only two methods can, you check two methods. Encapsulation shrinks the area where a bug can hide.
:::

| Access | C++ / Java keyword | Python habit | Who can use it |
|---|---|---|---|
| Public | `public` | `name` | everyone |
| Protected | `protected` | `_name` | this class and its children |
| Private | `private` | `__name` | this class only |

:::mistakes
Writing a "getter" and "setter" for every field and calling it encapsulation. A setter with no checks is the same as a public variable. Offer meaningful actions such as `deposit` instead.
:::

?? A Temperature class stores Celsius privately and offers a fahrenheit() method. What can you now change without breaking other code?
>> You could store Kelvin inside instead. Callers only see the methods, so the inside is free to change. This freedom is the real prize of encapsulation.

# Inheritance and composition | 25
**Inheritance** lets a class start from another class and add or change what is different. The child class *is a* kind of the parent class.

```diagram Class diagram. The arrow points from the child to the parent
size 620 230
box p 310 50 "Vehicle\n-----------\nplate, speed\nmove()" a
box c 120 175 "Car\n-----------\ndoors" w=130
box t 310 175 "Truck\n-----------\nload_limit\nmove()" w=130
box b 500 175 "Bicycle\n-----------\ngears" w=130
edge c p
edge t p "is a"
edge b p
```

```py run
class Vehicle:
    def __init__(self, plate):
        self.plate = plate

    def move(self):
        return self.plate + " is moving"

class Truck(Vehicle):
    def __init__(self, plate, load_limit):
        super().__init__(plate)       # let the parent set up its part
        self.load_limit = load_limit

    def move(self):                   # override
        return self.plate + " is moving slowly with cargo"

print(Vehicle("ABC 1").move())
print(Truck("XYZ 9", 5000).move())
```

### Is-a or has-a?
Before you inherit, say it aloud:
- "A truck **is a** vehicle" sounds right, so inherit.
- "A car **is an** engine" is silly. "A car **has an** engine" is right, so store an engine object inside the car. This is **composition**.

:::why Why experienced programmers prefer composition
Inheritance ties the child to every detail of the parent for ever. If the parent changes, all children may break. With composition you can swap the part: give a car an electric engine without touching the Car class.
:::

:::example Choosing the relationship
| Pair | Sentence | Use |
|---|---|---|
| Lecturer, Person | A lecturer is a person | Inheritance |
| Library, Book | A library has books | Composition |
| Square, Shape | A square is a shape | Inheritance |
| Order, Customer | An order has a customer | Composition |
:::

?? What does super().__init__(plate) do, and what breaks without it?
>> It runs the parent's constructor so that `self.plate` is created. Without it, the Truck has no plate and `move()` fails with an AttributeError.

# Polymorphism and abstract classes | 25
**Polymorphism** ("many forms") means the same call does the right thing for each kind of object.

```py run
class Shape:
    def area(self):
        raise NotImplementedError("Each shape must define area")

class Rectangle(Shape):
    def __init__(self, w, h):
        self.w = w
        self.h = h
    def area(self):
        return self.w * self.h

class Circle(Shape):
    def __init__(self, r):
        self.r = r
    def area(self):
        return 3.14159 * self.r * self.r

shapes = [Rectangle(3, 4), Circle(2), Rectangle(5, 5)]
total = 0
for s in shapes:
    total = total + s.area()   # no if statement needed
print(round(total, 2))
```

:::why Why this is powerful
Without polymorphism you would write `if kind == "circle" … elif kind == "rectangle" …` everywhere. Adding a triangle would mean finding and editing every one of those chains. With polymorphism you write one new Triangle class, and the loop above works **unchanged**.
:::

### How the computer picks the method
In C++ a class with `virtual` functions has a hidden table (the **vtable**) of addresses. Each object carries a pointer to the table of its real class. A call looks up the address at run time. This is **dynamic binding**.

```cpp
class Shape {
public:
    virtual double area() const = 0;   // "= 0" makes Shape abstract
    virtual ~Shape() {}
};
```

An **abstract class** cannot be used to make objects. It exists to state a promise: "every Shape has an area".

| Term | Meaning | Decided |
|---|---|---|
| Overloading | same name, different parameters | at compile time |
| Overriding | child replaces a parent method | at run time |

:::mistakes
In C++, forgetting `virtual` means the parent version runs even for a child object held through a parent pointer. Write `override` on the child method so the compiler checks for you.
:::

?? Why should Shape not simply return 0 from area()?
>> A child that forgets to define `area` would quietly give 0, a logic error that nobody notices. Failing loudly shows the mistake at once.

# Design principles | 20
### SOLID in plain words

| Letter | Principle | Plain meaning |
|---|---|---|
| S | Single responsibility | A class should have one reason to change |
| O | Open/closed | Add features by adding code, not editing old code |
| L | Liskov substitution | A child must work anywhere its parent works |
| I | Interface segregation | Many small promises beat one huge one |
| D | Dependency inversion | Depend on a promise (abstract class), not a specific class |

:::example A child that breaks its promise
A `Bird` class has `fly()`. Someone writes `class Ostrich(Bird)` and makes `fly()` raise an error. Any code that loops over birds and calls `fly()` now crashes. The Ostrich breaks Liskov's rule. The fix is to rethink the plan: `Bird` keeps `eat()`, and a separate `FlyingBird` adds `fly()`.
:::

### Three patterns worth knowing early
- **Factory**: a function that decides which class to create, so callers do not need to know.
- **Observer**: objects sign up to be told when something changes, as in button clicks.
- **Strategy**: store a behaviour in a variable so it can be swapped, such as different ways to calculate a discount.

### From description to classes
1. Underline the **nouns**. They are candidate classes or fields.
2. Underline the **verbs**. They are candidate methods.
3. Ask who **owns** the data each verb needs. The method belongs there.

?? A class ReportManager loads data, calculates totals, formats HTML and sends email. Which principle does it break?
>> **Single responsibility.** It has four reasons to change. Split it into a loader, a calculator, a formatter and a sender.

# Tasks
## Build a Rectangle class | Easy | 8 marks
Write a class `Rectangle` with a width and a height, methods `area()` and `perimeter()`, and a method `is_square()`. Create one object and show all three results.
### Solution
```py run
class Rectangle:
    def __init__(self, width, height):
        self.width = width
        self.height = height

    def area(self):
        return self.width * self.height

    def perimeter(self):
        return 2 * (self.width + self.height)

    def is_square(self):
        return self.width == self.height

r = Rectangle(6, 4)
print(r.area(), r.perimeter(), r.is_square())
```
Output: `24 20 False`. Note that `is_square` returns the comparison itself. Writing `if ...: return True else: return False` works but adds nothing.
### Marking key
- 1 | Class declared correctly
- 2 | Constructor stores both values on self
- 1 | area correct
- 1 | perimeter correct
- 1 | is_square returns a Boolean
- 1 | Object created properly
- 1 | Methods called and output shown

## Explain the four pillars | Medium | 8 marks
Define abstraction, encapsulation, inheritance and polymorphism. Give a short example of each from a mobile-money system.
### Solution
- **Abstraction**: showing only what matters. A user sees `send(amount, number)`, not the network messages behind it.
- **Encapsulation**: data is kept with the code that protects it. The wallet balance changes only through `deposit` and `send`, which check the rules.
- **Inheritance**: a class takes over features of another. `AgentAccount` extends `Account` and adds commission.
- **Polymorphism**: one call, different behaviour. `account.fee(amount)` returns a different fee for an agent and an ordinary customer, with no if statement in the calling code.
### Marking key
- 1 | Abstraction defined
- 1 | Abstraction example fits
- 1 | Encapsulation defined, mentions protection of data
- 1 | Encapsulation example fits
- 1 | Inheritance defined
- 1 | Inheritance example fits the is-a test
- 1 | Polymorphism defined
- 1 | Polymorphism example shows same call, different result

## Employee payroll | Hard | 16 marks
A company has salaried staff (fixed monthly pay) and hourly staff (hours × rate, with time and a half after 160 hours). Design an abstract `Employee` and two child classes. Write a loop that prints the total monthly payroll without testing the type of each employee.
### Solution
The words "without testing the type" are a request for polymorphism.
```py run
class Employee:
    def __init__(self, name):
        self.name = name
    def pay(self):
        raise NotImplementedError()

class Salaried(Employee):
    def __init__(self, name, salary):
        super().__init__(name)
        self.salary = salary
    def pay(self):
        return self.salary

class Hourly(Employee):
    def __init__(self, name, hours, rate):
        super().__init__(name)
        self.hours = hours
        self.rate = rate
    def pay(self):
        normal = min(self.hours, 160)
        extra = max(self.hours - 160, 0)
        return normal * self.rate + extra * self.rate * 1.5

staff = [Salaried("Mwansa", 9000), Hourly("Joseph", 170, 50)]
total = 0
for person in staff:
    print(person.name, person.pay())
    total = total + person.pay()
print("Total", total)
```
Joseph: 160 × 50 = 8000, plus 10 × 75 = 750, giving 8750. Total 9000 + 8750 = **17750**.
### Marking key
- 2 | Employee parent class with shared name
- 2 | pay is abstract or fails loudly in the parent
- 2 | Both children call the parent constructor
- 2 | Salaried pay correct
- 3 | Hourly pay handles overtime correctly
- 3 | Loop uses person.pay() with no type tests
- 2 | Correct total of 17750

# Quiz
Q. An object is best described as
- A function inside a class
* One instance built from a class
- A file of classes
- A type of variable name
! The class is the plan. The object is a thing built from it.

Q. Which relationship is composition?
- Dog and Animal
* Car and Engine
- Circle and Shape
- Nurse and Person
! A car has an engine. The others are is-a relationships.

Q. The main benefit of private data is that
- Programs run faster
- Less memory is used
* Rules about the data are enforced in one place
- It cannot be read by hackers
! Only the class's own methods can change it, so the checks cannot be skipped.

Q. A child class replacing a parent's method is called
- Overloading
* Overriding
- Overflowing
- Encapsulating
! Overloading is the same name with different parameters.

Q. What makes a C++ class abstract?
- The keyword static
- Private constructors
* At least one pure virtual function
- No data members
! A function declared with "= 0" has no body, so no object can be made.

Q. "A class should have only one reason to change" is the
* Single responsibility principle
- Open/closed principle
- Liskov principle
- Dependency inversion principle
! It is the S in SOLID.

Q. In Python, a list written directly in the class body is
- Private to each object
* Shared by all objects of the class
- Not allowed
- Copied for each object
! It belongs to the class. Create it inside __init__ to give each object its own.
