## A form for every find {#exp.classes}

Pip has written cards for the register all morning. On three of them the weight is missing. On a fourth it stands under `'wieght'`. A dict does not mind how a key is spelt. Mrs Thimble does mind. So she has a form printed, and a form asks for the same things every time.

In Python, such a blank form is called a [[class]].

```python item id=find-form
class Find:
    def __init__(self, thing, kg):
        self.thing = thing
        self.kg = kg
```

```python body id=first-hat uses=find-form
hat = Find('hat', 1)
print(hat.thing)
print(hat.kg)
```

```output
hat
1
```

The first part only makes the blank form. Nothing has been found yet. Then `Find('hat', 1)` fills one in, and `hat` is the tag tied to it. A form that is filled in is called an [[instance]] of the class, or an object. Make as many as you like. Each is a form of its own.

By custom, the name of a class starts with a capital letter.

What stands on a form are its [[attribute|attributes]], or fields. You read one with a dot: `hat.thing`. There are no square brackets, and no quote marks. You can also change one, with `hat.kg = 2`.

### Who fills it in?

Inside the class stands a function. Its name is `__init__`, with two underscores on each side, and it is short for "initialise". Many people call it the [[constructor]]. You never call it yourself here. When you write `Find('hat', 1)`, Python makes an empty object, and then calls `__init__` to fill it in.

You hand over two values, and yet there are three parameters. The first one, [[self]], is the new object. Python puts it there. Outside, this form will soon be called `hat`. In here nobody knows that yet. So it is called `self`: this form, the one on the desk.

Now read `self.thing = thing` aloud: "On this form, under thing, write what was handed in as thing." The one on the left stays on the form. The one on the right is gone when the call is over.

```widget anatomy id=the-form
code:
  class Find:
      def __init__(self, thing, kg):
          self.thing = thing
          self.kg = kg
piece: class Find: | the head | A new kind of thing.
piece: def __init__ | the function | Runs when an object is made.
piece: (self, | this form | Python puts it in.
piece: thing, kg): | your two values | From Find('hat', 1).
piece: self.thing = thing | the first field | Goes on the form.
piece: self.kg = kg | the second field | Goes on the form too.
```

```widget scene id=fill-the-form follows=first-hat
title: One form is filled in
step: The call makes an object. Nothing stands on it yet.
  line: 1
  object form Find new
step: Python calls `__init__`, and hands it the form as self.
  line: 1
  frame __init__ self=form thing='hat' kg=1 new
  object form Find
step: The first field is written.
  line: 1
  frame __init__ self=form thing='hat' kg=1
  object form Find thing='hat' write
step: And the second one.
  line: 1
  frame __init__ self=form thing='hat' kg=1
  object form Find thing='hat' kg=1 write
step: The call is over. The tag hat is tied to the form, and two lines read it.
  line: 3
  object form Find thing='hat' kg=1 read
  label hat -> form new
  screen 1
```

`self` is not a keyword. Another name would work too, but everybody writes `self`, and readers look for it.

One warning. Facts belong in `__init__`, behind `self`. A list that stands straight in the class is one list for all objects. Then a note about Olive's hat turns up on Hugo's form.

```widget predict id=two-forms
title: Two hats, one is wet
prompt: What does this print?
code:
  class Find:
      def __init__(self, thing, kg):
          self.thing = thing
          self.kg = kg
  a = Find('hat', 1)
  b = Find('hat', 1)
  b.kg = 2
  print(a.kg)
option: 1 (x)
  why: Yes. Two calls, two forms. Only the one with the tag b has changed.
option: 2
  why: So it is with two tags on one form. Here Find was called twice.
option: 3
  why: The two are never added.
```

```widget spot id=no-self-there
title: Something was not written down
prompt: The last line stops: the bag has no kg. Which line is to blame?
code:
  class Find:
      def __init__(self, thing, kg):
          self.thing = thing
          kg = kg
  bag = Find('bag', 4)
  print(bag.kg)
answer: 4
why: Without self, nothing goes on the form. Later, Python says: 'Find' object has no attribute 'kg'.
because: stops elsewhere
fixed: self.kg = kg
```

```widget cell id=a-drum
title: Somebody forgot a drum
task: Make a Find for a drum of 3 kilos, and tie the name found to it. Then print its thing, and on the next line its kg.
code:
  class Find:
      def __init__(self, thing, kg):
          self.thing = thing
          self.kg = kg

  found =
key:
  class Find:
      def __init__(self, thing, kg):
          self.thing = thing
          self.kg = kg

  found = Find('drum', 3)
  print(found.thing)
  print(found.kg)
expect:
  drum
  3
coach: found\s*=\s*(\n|$) => The last line is not finished yet.
coach: found\s*=\s*find\b => Capital letter: Find.
coach: found\s*=\s*Find\s*[\[{] => Round brackets go behind Find.
coach: found\s*=\s*Find\s*\(\s*self => Python puts self in. Hand over two values.
coach: found\s*=\s*Find\s*\(\s*drum => drum is a text and needs quote marks.
coach: found\s*=\s*Find\s*\(\s*['"]\w+['"]\s*\) => The form asks for two values.
coach: found\s*=\s*Find\s*\(\s*\d => The thing comes first.
coach: print\s*\(\s*(thing|kg)\b => Whose? Put found and a dot in front.
coach: print\s*\(\s*(self|Find)\. => The filled-in form is called found.
coach: found\s*\[ => A form takes a dot, not square brackets.
coach: print\s*\(\s*found\s*\) => That prints the whole object. Ask for one field.
miss: One line makes the object. Two more print its fields.
hint: It has the shape of the three lines about the hat.
```

You can now design a form, fill in as many as you need, and read what stands on them. The questions about classes begin with <<qid:py_exp_01>>, and the next section has the rest of what it needs.

```checkpoint
choose: What is `self` in `__init__`?
  ( ) The class, so the blank form | Nobody writes on that one here.
  ( ) The first value in the brackets of the call | You never hand it over. Python does.
  (x) The object that is being filled in | Yes. This form, the one on the desk.
predict: What does this print?
  code:
    class Bag:
        def __init__(self, kg):
            self.kg = kg
    bag = Bag(4)
    bag.kg += 2
    print(bag.kg)
  answer: 6
  wrong: 4 => One line has changed the form since then.
  why: The field held 4, and then 2 were added.
choose: How many values do you hand over in `Find('hat', 1)`?
  ( ) One | There is a comma between them.
  (x) Two | Yes. Python adds the object itself.
  ( ) Three, with self | `self` comes from Python, not from you.
```

## What a find can do {#exp.methods}

The hooks in the wall hold 4 kilos. Mrs Thimble knows, because she has put one of them back up. So for each find there is a question: may it hang? The kilos stand on the form. Then the form can answer.

```python item id=form-that-answers
class Find:
    def __init__(self, thing, kg):
        self.thing = thing
        self.kg = kg

    def may_hang(self):
        return self.kg <= 4

hat = Find('hat', 1)
trunk = Find('trunk', 23)
```

```python body id=two-questions uses=form-that-answers
print(hat.may_hang())
print(trunk.may_hang())
```

```output
True
False
```

A function that belongs to a class is called a [[method]]. You have called methods for a while now. In `shelf.append('hat')`, `append` is one. Somebody wrote it once, and every list has it. Now you have written one for every `Find`.

The comparison is already `True` or `False`, so `may_hang` returns it as it is. No `if` is needed. The answer is handed back, and not printed. So the same method will also serve in an `if`.

### Whose kilos?

The method says `self.kg`. Which form is that? It is the one in front of the dot. In `hat.may_hang()`, Python hands over `hat` as `self`. One line later it hands over `trunk`.

```widget scene id=who-is-asking follows=two-questions
title: One method, two forms
step: The question goes to hat. So self is that form.
  line: 1
  object hat Find thing='hat' kg=1 read
  object trunk Find thing='trunk' kg=23
  frame may_hang self=hat new
step: Its kg is 1, and that is at most 4.
  line: 1
  object hat Find thing='hat' kg=1
  object trunk Find thing='trunk' kg=23
  screen True
step: The same method again. This time self is the trunk.
  line: 2
  object hat Find thing='hat' kg=1
  object trunk Find thing='trunk' kg=23 read
  frame may_hang self=trunk new
step: Its kg is 23. The hook stays on the wall.
  line: 2
  object hat Find thing='hat' kg=1
  object trunk Find thing='trunk' kg=23
  screen False
```

A method can ask for more values. They stand behind `self`. With `def fits(self, limit):` you would call `hat.fits(9)`, and hand over only the 9. Inside a method, you can call another one: `self.may_hang()`.

It may also change its form. Suppose a method `gets_wet` with the line `self.kg += 1`. Then `hat.gets_wet()` makes this hat a kilo heavier. The other finds stay dry.

### Two slips

Leave out the brackets behind `trunk.may_hang`, and you get the method itself, not its answer. That is no error, and in a question it counts as yes. So `if trunk.may_hang:` hangs up the trunk. Mind your feet, and look for the brackets.

The other slip is the forgotten `self`. (This class has nothing to fill in, so it needs no `__init__`.)

```widget spot id=silent-bell
title: Nobody gave it anything
prompt: Python stops at the last line. But which line has the slip?
code:
  class Bell:
      def ring():
          return 'Ding'
  bell = Bell()
  print(bell.ring())
answer: 2
why: `self` is missing. Python says: Bell.ring() takes 0 positional arguments but 1 was given. The 1 is the bell.
because: stops elsewhere
fixed: def ring(self):
```

```widget predict id=four-kilos
title: Four kilos exactly
prompt: What does this print?
code:
  class Case:
      def __init__(self, kg):
          self.kg = kg
      def may_hang(self):
          return self.kg <= 4
  case = Case(4)
  print(case.may_hang())
option: True (x)
  why: Yes. The edge is let in.
option: False
  why: The = in the sign lets the 4 in.
option: 4
  why: The method hands back an answer, not the kilos.
```

```widget cell id=fetch-the-trolley
title: Does Pip need the trolley?
task: Above 20 kilos, Pip takes the trolley. Write is_heavy. It returns whether kg is above 20.
code:
  class Find:
      def __init__(self, kg):
          self.kg = kg

      # your method goes here

  print(Find(20).is_heavy())
  print(Find(23).is_heavy())
key:
  class Find:
      def __init__(self, kg):
          self.kg = kg

      def is_heavy(self):
          return self.kg > 20

  print(Find(20).is_heavy())
  print(Find(23).is_heavy())
expect:
  False
  True
coach: ^(?![\s\S]*\bdef\s+(?!__init__)) => is_heavy is still missing.
coach: \ndef\s+is_heavy => It belongs to the class. Move it four spaces in.
coach: def\s+is_heavy\s*\(\s*\) => self is missing between the brackets.
coach: def\s+is_heavy[^\n:]*(\n|$) => A colon goes at the end of the def line.
coach: (return|if)\s+[(]?(kg\b|20\s*<\s*kg) => Whose kg? Write self.kg.
coach: is_heavy[\s\S]*self\.kg\s*(>=|=>) => 20 itself is not above 20.
coach: is_heavy[\s\S]*self\.kg\s*< => That asks for light finds.
coach: \n[ \t]+print\s*\( => Do not print it. Hand it back with return.
coach: def\s+is_heavy\s*\(\s*self\s*\)\s*:\s*[(]?self\.kg => The word return is missing.
coach: def\s+(?!is_heavy\b|__init__)\w+ => Letter for letter: is_heavy.
miss: Two lines: def with self, and a return with the question.
hint: Look at may_hang.
```

You can now let an object answer for itself. That is the second half of <<qid:py_exp_01>>.

```checkpoint
predict: What does this print?
  code:
    class Hat:
        def __init__(self, size):
            self.size = size
        def bigger(self):
            return self.size + 1
    a = Hat(56)
    b = Hat(60)
    print(b.bigger())
  answer: 61
  wrong: 57 => What stands in front of the dot?
  wrong: 60 => The method adds something.
  why: b is asked, so `self.size` is 60.
choose: What is `case.may_hang`, without brackets?
  (x) The method itself | Yes. Nobody has called it yet.
  ( ) True or False | For the answer, you have to call it.
  ( ) An error | Python allows it.
fill: What belongs in the brackets?
  code:
    class Bell:
        def ring([[1]]):
            return 'Ding'
    print(Bell().ring())
  output: Ding
  blank: self | the first parameter
  wrong: Bell => That is the class, not the one bell.
  why: Python hands the object over, so a parameter must be there.
```

## How a find introduces itself {#exp.display}

Ask Python to print a number, and you see the number. Ask it to print one of your finds, and you see something like `<Find object at 0x...>`, perhaps with a `__main__.` in it. That is the name of the class, and a place in the memory of the computer. It is as if you asked a guest for a name, and got the number of a seat. Python means well. But it cannot know which of your fields matter to people.

So tell your class how its finds should introduce themselves:

```python item id=polite-find
class Find:
    def __init__(self, thing, kg):
        self.thing = thing
        self.kg = kg

    def __str__(self):
        return f'one {self.thing}'
```

```python body id=how-do-you-do uses=polite-find
hat = Find('hat', 1)
print(hat)
print('Found: ' + str(hat))
```

```output
one hat
Found: one hat
```

Nobody in this program writes the word `__str__` behind a dot. Python calls it when it needs a text: for `print`, for `str`, and also between the curly braces of an f-string. A method with two underscores on each side of its name is meant for such calls. It is called a [[dunder-method|dunder method]], short for "double underscore". `__init__` was your first one.

```widget scene id=asks-by-itself
title: Who calls whom?
step: print needs a text, and hat is none. So it asks str for one.
  expr {print(hat)}
  object hat Find thing='hat' kg=1
step: str finds `__str__` in the class and calls it.
  expr {str(hat)}
  object hat Find thing='hat' kg=1 read
  frame __str__ self=hat new
step: The text goes back, and print shows it.
  expr print({'one hat'})
  object hat Find thing='hat' kg=1
  screen one hat
```

There is one rule. `__str__` must return a text. It does not print it. Where the text goes is somebody else's job.

```widget spot id=prints-it
title: Shy, but loud
prompt: Python stops at the last line. Which line is to blame?
code:
  class Hat:
      def __str__(self):
          print('one hat')
  print(Hat())
answer: 3
why: It returns None. Python wants a text back: `__str__` returned non-string (type NoneType).
because: stops elsewhere
fixed: return 'one hat'
```

### Inside a list

A list of finds looks odd again, even with a fine `__str__`. For the things in it, a list asks another method, `__repr__`. What it returns is the [[repr]] of a thing. It is meant for programmers, so it is exact rather than pretty. You decide what goes in. You have seen the difference before: `print('hat')` shows no quote marks, and `print(['hat'])` does.

If a class has only `__repr__`, `print` uses that too. So if you want to write only one of the two, write `__repr__`.

```widget predict id=hat-in-a-list
title: A hat in a list
prompt: What does this print?
code:
  class Hat:
      def __str__(self):
          return 'one hat'
      def __repr__(self):
          return 'Hat()'
  print([Hat()])
option: [one hat]
  why: That is for the hat alone. Here the list is printed.
option: ['one hat']
  why: Quote marks are for texts.
option: [Hat()] (x)
  why: Yes. A list asks `__repr__`.
```

```widget cell id=with-its-weight
title: Say how heavy
task: Write the method that lets print show each find like this: hat (1 kg)
code:
  class Find:
      def __init__(self, thing, kg):
          self.thing = thing
          self.kg = kg

      # your method goes here

  print(Find('hat', 1))
  print(Find('drum', 3))
key:
  class Find:
      def __init__(self, thing, kg):
          self.thing = thing
          self.kg = kg

      def __str__(self):
          return f'{self.thing} ({self.kg} kg)'

  print(Find('hat', 1))
  print(Find('drum', 3))
expect:
  hat (1 kg)
  drum (3 kg)
coach: \ndef\s => It belongs to the class. Move it four spaces in.
coach: def\s+(?!__str__\s*\()_*str(ing)?_*\s*\( => Two underscores on each side: `__str__`
coach: def\s+__str__\s*\(\s*\) => self is missing between the brackets.
coach: def\s+__str__[^\n:]*(\n|$) => A colon goes at the end of the def line.
coach: \n[ \t]+print\s*\( => Do not print it. Return it.
coach: \{\s*(thing|kg)\s*\}|return\s+(thing|kg)\b => Whose? Write self. in front.
coach: return\s*['"][^'"\n]*\{ => An f is missing in front of the quote mark.
coach: \+\s*self\.kg|self\.kg\s*\+ => kg is a number. Use an f-string.
coach: \}\(\{|\}kg => A gap is missing.
coach: def\s+__str__\s*\(\s*self\s*\)\s*:\s*f?['"] => The word return is missing.
miss: Return one f-string: the thing, a gap, the kilos in round brackets.
hint: Round brackets in a text are signs like any other.
```

You can now choose the words with which your objects show themselves. <<qid:py_exp_05>> asks for them.

```checkpoint
predict: What does this print?
  code:
    class Boot:
        def __init__(self, side):
            self.side = side
        def __str__(self):
            return f'{self.side} one'
    print(Boot('left'))
  answer: left one
  why: `print` asks for a text, and `__str__` returns it.
choose: What must `__str__` do?
  ( ) Print a text | `print` does that, once it has the text.
  (x) Return a text | Yes. Then `print` can show it.
  ( ) Change a field | It introduces the object, and leaves it alone.
choose: You print a list of your own objects. Which method does the list ask?
  ( ) `__str__` | That is for the object alone.
  (x) `__repr__` | Yes, also when there is a `__str__`.
  ( ) `__init__` | That one ran long ago.
```

## Methods in disguise {#exp.properties}

What does a find cost today? Whoever comes within a day pays nothing. Everybody else pays 2 coins for each day, and 5 for the form. You could write the fee on the form, next to the days. But tomorrow the days are one more, and the fee is wrong. What follows from other facts is better worked out when somebody asks.

```python item id=fee-form
class Find:
    def __init__(self, days):
        self.days = days

    @property
    def fee(self):
        if self.days <= 1:
            return 0
        return 2 * self.days + 5
```

```python body id=ask-the-fee uses=fee-form
hat = Find(3)
print(hat.fee)
```

```output
11
```

`fee` is a method, and yet there are no brackets behind `hat.fee`. You read it like a field. That is a [[property]]. Who reads the fee need not know that there is a sum behind it. That has a nice side. Today `fee` may be an ordinary field. If you make it a property tomorrow, the lines that read it stay as they are. But keep the work in it short. Whoever reads a field does not expect to wait.

Read `@property` as a label on the method below it. It says how the method wants to be used. Chapter 6 shows what a label does.

```widget anatomy id=the-label
title: A label and its method
because: fragment
code:
  @property
  def fee(self):
piece: @property | the label | Read this method without brackets.
piece: def fee | the method | It is read like a field.
piece: (self): | the object | A property gets nothing else.
```

```widget predict id=two-more-days
title: Ask twice
prompt: What does this print?
code:
  class Find:
      def __init__(self, days):
          self.days = days
      @property
      def fee(self):
          return 2 * self.days + 5
  bag = Find(2)
  print(bag.fee)
  bag.days = 3
  print(bag.fee)
option: 9 ⏎ 11 (x)
  why: Yes. It is worked out each time you read it.
option: 9 ⏎ 9
  why: The fee is stored nowhere. Asking again brings a new sum.
option: 9 ⏎ 20
  why: The old fee is not added.
```

All this works in one direction only. `bag.fee = 3` stops with an error, because there is nothing to write on. (There are ways to allow that. You will not need any of them in this book.)

```widget spot id=one-pair-too-many
title: One pair too many
prompt: Which line makes Python stop?
code:
  class Bag:
      @property
      def fee(self):
          return 5
  bag = Bag()
  print(bag.fee)
  print(bag.fee())
answer: 7
why: The brackets try to call the 5, and Python says: 'int' object is not callable.
```

### A method without an object

Mr Bellows wants every notice in capitals. That takes a text, and no form at all. But the job belongs to the notices, so it may live in their class.

```python item id=notices
class Notice:
    @staticmethod
    def loud(text):
        return text.upper() + '!'
```

```python body id=mind-monty uses=notices
print(Notice.loud('mind Monty'))
```

```output
MIND MONTY!
```

`@staticmethod` is another label. A [[static-method|static method]] has no `self`, and you can call it on the class itself: `Notice.loud(...)`. An object of the class can call it too. An ordinary function would do as well. In the class it is only easier to find, next to the other things about notices.

```widget cell id=tidy-tag
title: Too many gaps
task: Give Tag a static method tidy. It takes a text and returns it without the spaces at both ends.
code:
  class Tag:
      # your method goes here

  print(Tag.tidy('  Maud ') + '!')
  print(Tag().tidy(' Hugo') + '!')
key:
  class Tag:
      @staticmethod
      def tidy(text):
          return text.strip()

  print(Tag.tidy('  Maud ') + '!')
  print(Tag().tidy(' Hugo') + '!')
expect:
  Maud!
  Hugo!
coach: \n[ \t]+\w+\.strip\s*\([^\n]*\)[ \t]*\n\s*return => strip hands back a new text. Return that one.
coach: ^(?![\s\S]*(\bdef\b|@)) => The class still needs its method.
coach: ^(?![\s\S]*@) => The label is missing above def: @staticmethod
coach: \n(def|@staticmethod) => That belongs to the class. Move it four spaces in.
coach: @\s*(static_method|static|StaticMethod|staticMethod)\b => One word, small letters: @staticmethod
coach: def\s+tidy\s*\(\s*self => A static method has no self.
coach: def\s+tidy\s*\(\s*\) => The text comes in through the brackets.
coach: def\s+tidy[^\n:]*(\n|$) => A colon goes at the end of the def line.
coach: \n[ \t]+print\s*\( => Do not print it. Return it.
coach: \.strip\b(?!\s*\() => strip needs its brackets.
coach: \.(lstrip|rstrip)\b => That does one end only.
coach: \.trim\b => In Python it is called strip.
coach: def\s+tidy\s*\(\s*\w+\s*\)\s*:\s*\w+\.strip => The word return is missing.
miss: Three lines: the label, def with one parameter, and return.
hint: Texts have a method of their own for this: strip.
```

You can now hide a sum behind a plain name, and keep a small tool inside a class. Try <<qid:py_exp_06>>, then <<qid:py_exp_07>>.

```checkpoint
choose: When is a property worked out?
  ( ) Once, when the object is made | Then it would be out of date after a change.
  ( ) When you write brackets behind it | It takes none.
  (x) Each time you read it | Yes. So it always fits the fields.
choose: What does a static method lack?
  ( ) A name | You need one to call it.
  ( ) A return | It may well have one.
  (x) `self` | Yes. It looks at no object.
predict: What does this print?
  code:
    class Pair:
        def __init__(self, left):
            self.left = left
        @property
        def both(self):
            return self.left * 2
    boots = Pair(4)
    print(boots.both)
  answer: 8
  why: Reading `both` runs the method, and 4 times 2 is 8.
```

## The same, but with a handle {#exp.inheritance}

An umbrella is a find like any other. It has a weight, and it waits for its owner. Only it drips, so it goes in the stand and not on the shelf. Does Pip need a whole new form for that? No. It is enough to say: "Like the other one, except here." And then to write only what is different.

```python item id=parent-and-child
class Find:
    def __init__(self, kg):
        self.kg = kg

    def place(self, nr):
        return f'shelf {nr}'

class Umbrella(Find):
    def place(self, nr):
        return f'stand {nr}'
```

```python body id=where-to uses=parent-and-child
hat = Find(1)
brolly = Umbrella(2)
print(hat.place(3))
print(brolly.place(1))
print(brolly.kg)
```

```output
shelf 3
stand 1
2
```

(`nr` is short for number, and a brolly is an umbrella.) The class in the brackets is the parent, and `Umbrella` is its child. The child has everything that the parent has. This is called [[inheritance]], and nobody had to die for it. `Umbrella` has no `__init__` of its own, and still `Umbrella(2)` works and keeps the kilos.

`place` is another matter. The child has one of its own, and for umbrellas that one counts. To replace a method of the parent is to [[override]] it. A plain `Find` does not notice. It still goes on the shelf. Both answer the same call, each in its own way. So whoever asks need not know what kind of find it is.

Is a child what you need? Ask whether it is one of the parent's kind. An umbrella is a find, so yes. A shelf is no find. It has finds on it. So give a shelf a list of them, and leave the family out of it.

```widget scene id=look-up
title: First the child, then the parent
step: Umbrella(2) needs an `__init__`. Umbrella itself has none.
  tile Umbrella "place" read
  tile Find "__init__, place"
step: So it looks in the parent, and there it is.
  tile Umbrella "place"
  tile Find "__init__, place" read
  object brolly Umbrella kg=2 new
step: Now brolly.place(1). Umbrella has one, so that runs.
  tile Umbrella "place" read
  tile Find "__init__, place"
  object brolly Umbrella kg=2
step: The parent is not asked.
  tile Umbrella "place"
  tile Find "__init__, place"
  object brolly Umbrella kg=2
  screen stand 1
```

```widget predict id=boots-and-caps
title: Two children
prompt: What does this print?
code:
  class Find:
      def place(self, nr):
          return f'shelf {nr}'
  class Boot(Find):
      def place(self, nr):
          return f'floor {nr}'
  class Cap(Find):
      def fits(self, head):
          return head <= 58
  print(Boot().place(2))
  print(Cap().place(2))
option: floor 2 ⏎ shelf 2 (x)
  why: Yes. Cap has no place of its own, so the parent's counts.
option: floor 2 ⏎ floor 2
  why: Boot and Cap know nothing of each other.
option: shelf 2 ⏎ shelf 2
  why: Boot has its own.
```

### A field more

Suppose that a form for umbrellas also says whether they are wet. Then the child needs an `__init__` of its own, and that one overrides the parent's. So who writes down the kilos? Ask the parent to do its part. [[super|super()]] reaches it:

```python item id=wet-umbrella uses=parent-and-child
class WetUmbrella(Find):
    def __init__(self, kg, wet):
        super().__init__(kg)
        self.wet = wet
```

First the parent's `__init__` runs, on this same object. Then the child adds its own field. If the parent's part changes one day, the child gets the change for free.

```widget spot id=nobody-asked-the-parent
title: Nobody asked the parent
prompt: The last line stops: brolly has no kg. Which line should call the parent?
code:
  class Find:
      def __init__(self, kg):
          self.kg = kg
  class Umbrella(Find):
      def __init__(self, kg):
          print('It drips')
  brolly = Umbrella(2)
  print(brolly.kg)
answer: 6
why: The child's `__init__` overrides the parent's, and nobody writes the kilos down.
because: stops elsewhere
fixed: super().__init__(kg)
```

```widget cell id=heavy-with-rain
title: Heavy with rain
task: Write a class Umbrella that is built on Find. Its one method, wet_kg, takes rain and returns its kg plus rain.
code:
  class Find:
      def __init__(self, kg):
          self.kg = kg

  # your class goes here

  brolly = Umbrella(2)
  print(brolly.wet_kg(1))
  print(brolly.wet_kg(1))
key:
  class Find:
      def __init__(self, kg):
          self.kg = kg

  class Umbrella(Find):
      def wet_kg(self, rain):
          return self.kg + rain

  brolly = Umbrella(2)
  print(brolly.wet_kg(1))
  print(brolly.wet_kg(1))
expect:
  3
  3
coach: ^(?![\s\S]*\b[cC]lass\s+(?!Find\b)) => Your class is still missing.
coach: self\.kg\s*(\+=|=\s*self\.kg) => That changes the form. Only return the sum.
coach: class\s+umbrella|class\s+Umbrella\s*\(\s*find => Capital letters: Umbrella and Find.
coach: class\s+Umbrella\s*(\(\s*\))?\s*:[^\n]*\n\s*def\s+wet_kg => The parent goes in brackets behind the name.
coach: (class\s+Umbrella|def\s+wet_kg)[^\n:]*(\n|$) => A colon is missing at the end of a line.
coach: \ndef\s+wet_kg => It belongs to the class. Move it four spaces in.
coach: def\s+wet_kg\s*\(\s*(rain\s*)?\) => self is missing between the brackets.
coach: def\s+wet_kg\s*\(\s*self\s*\) => rain goes behind self.
coach: return\s+(kg\b|rain\s*\+\s*kg\b) => Whose kg? Write self.kg.
coach: self\.rain => rain is handed in, so no self.
coach: (super\(\)|Find)\s*\.\s*kg => The kilos are self.kg.
coach: \n[ \t]+print\s*\( => Do not print it. Return it.
miss: Three lines: class, def, return.
hint: The parent sees to the kilos.
```

You can now build a class on another one, and write down only what differs. <<qid:py_exp_03>> adds one method to a parent.

```checkpoint
choose: Python looks for a method of an umbrella. Where does it start?
  (x) In the child | Yes. The parent comes next.
  ( ) In the parent | Then a child could never have its own way.
  ( ) In both at once | One after the other.
predict: What does this print?
  code:
    class Find:
        def ask(self):
            return 'whose?'
    class Fan(Find):
        def cool(self, who):
            return f'ah, {who}'
    print(Fan().ask())
  answer: whose?
  why: Fan has no `ask`, so Python takes the one of the parent.
choose: What does `super().__init__(kg)` do in a child?
  (x) It runs the parent's `__init__` on this object | Yes. Then the child adds its part.
  ( ) It makes a second object | There is only one.
  ( ) It makes a new class | The class is there already.
```

## Trouble you see coming {#exp.exceptions}

Hugo fills in a form. Behind "days" he writes `'three'`. That is perfectly clear to everybody, except to `int`. Up to now the program stops there, and with it the whole queue stops, all the way out to the pavement. But this trouble you can see coming. So say what should happen then.

```python body id=digits-please
days = 'three'
try:
    print(2 * int(days) + 5)
    print('Thank you')
except ValueError:
    print('Digits, please')
print('Next, please')
```

```output
Digits, please
Next, please
```

Python tries the block below `try`. When a line in it stops with a `ValueError`, Python jumps to the block below `except`. The rest of the `try` block is skipped, and nobody comes back for it. After that, the program goes on. This is called [[try-except|catching]] the error.

If all goes well, it is the other way round. The whole `try` block runs, and the `except` block is skipped.

Keep the `try` block short. The more lines stand in it, the less you know about which one stopped.

```widget scene id=jump follows=digits-please
title: Out of one block, into the other
step: Python starts with the try block.
  line: 3
  expr print(2 * {int(days)} + 5)
  tile "try block" "running" new
step: int cannot do it. That is a ValueError.
  line: 3
  expr print(2 * {int(days)} + 5)
  tile "try block" "ValueError"
step: The rest of the block is skipped. Nobody says thank you.
  line: 4
  tile "try block" "left" gone
step: except names this very error, so its block runs.
  line: 6
  tile "except block" "running" new
  screen Digits, please
step: The program goes on below.
  line: 7
  screen Next, please
```

```widget predict id=which-lines
title: Which lines get their turn?
prompt: What does this print?
code:
  try:
      print('hat')
      print(int('bag'))
      print('fan')
  except ValueError:
      print('oh')
  print('end')
option: hat ⏎ oh ⏎ end (x)
  why: Yes. What is printed stays, and then Python jumps.
option: oh ⏎ end
  why: The first line had done its job by then.
option: hat ⏎ oh ⏎ fan ⏎ end
  why: Python does not go back into the try block.
```

### Name the one you expect

An `except` catches the kind that it names. A misspelt name gives a `NameError`, and that still stops the program, as it should. You want to hear about it. If you expect two kinds of trouble, write two `except` blocks, one below the other. Python takes the first one that fits. If you want to see the words of the error, write `except ValueError as e:`. Then the tag `e` is tied to the error, and `print(e)` shows its message.

```widget spot id=wrong-net
title: The wrong net
prompt: This program stops all the same. Which line lets the error through?
code:
  try:
      print(int('two'))
  except TypeError:
      print('Digits, please')
  print('Next, please')
answer: 3
why: `int` complains with a ValueError, and nobody catches that one.
because: stops elsewhere
fixed: except ValueError:
```

Python also takes `except:` with no name. That one catches everything: your own slips, and even the signal that somebody wants to stop the program. Then a typing slip in your code says "Digits, please" as well, and you look for it until midnight.

### Stopping on purpose

Sometimes your own function is asked for nonsense. Then it is better to stop than to hang a coat on hook minus three. [[raise]] does that, with an error of your choice and a few words to go with it. Choose the words well. Somebody will read them on a bad day, and in a hurry.

```python item id=hook-number
def hook(number):
    if number < 1:
        raise ValueError(
            'hooks start at 1')
    return f'Hook {number}'
```

```python body id=minus-three uses=hook-number error="ValueError: hooks start at 1"
print(hook(7))
print(hook(-3))
```

```output
Hook 7
```

```widget cell id=how-many-days
title: Three forms, one of them vague
task: Line 2 stops at the second note. Catch that error, print no number in its place, and go on with the third.
code:
  for note in ['4', 'a few', '9']:
      print(int(note))
key:
  for note in ['4', 'a few', '9']:
      try:
          print(int(note))
      except ValueError:
          print('no number')
expect:
  4
  no number
  9
coach: \btry\s*:\s*\n\s*for\b => That ends the loop. Put try inside it.
coach: \bcatch\b => In Python the word is except.
coach: \b(try|except[^\n:]*)[ \t]*\n => One of the colons is missing.
coach: except\s+(?!ValueError|Exception)\w+ => int complains with a ValueError.
coach: \btry\b(?![\s\S]*\bexcept\b) => Now say what happens then: except.
coach: \bexcept\b(?![\s\S]*no number) => Print no number below except, letter for letter.
coach: print\s*\(\s*no\b => no number is a text and needs quote marks.
coach: \n([ \t]*)(try|except)[^\n]*:\s*\n\1\S => What stands below try and except goes four spaces further in.
miss: try and except stand at the same edge, and each has its own block.
hint: It has the shape of the first program of this section.
```

You can now let a program go on after an error that you expected. <<qid:py_exp_04>> does it with a division.

```checkpoint
predict: What does this print?
  code:
    try:
        print(int('hat'))
        print('done')
    except ValueError:
        print('no')
  answer: no
  wrong: done => That line comes after the one that stops.
  why: The first line stops, so Python jumps to `except`.
choose: Why is `except:` without a name a bad habit?
  ( ) Python refuses it | It is allowed. That is the trouble.
  ( ) It is slower | Speed is not the trouble.
  (x) It hides mistakes that you did not expect | Yes. You would not hear about them.
choose: A line in the `try` block has stopped. What happens to the lines below it in that block?
  (x) They are skipped | Yes. Python does not come back for them.
  ( ) They run after `except` | The program goes on below both blocks.
  ( ) They run before `except` | Python jumps there at once.
```

## The counter on the counter {#exp.counter}

Every evening Mrs Thimble makes a list on the counter: a stroke for each hat, a stroke for each bag. You could write a loop for that. But Python has a ready-made tool, and it is called [[counter|Counter]]. So tonight there is a counter on the counter.

```python body id=strokes
from collections import Counter

finds = ['hat', 'bag', 'hat']
tally = Counter(finds)
print(tally)
print(tally['hat'])
print(tally.most_common(1))
```

```output
Counter({'hat': 2, 'bag': 1})
2
[('hat', 2)]
```

Hand it a list, and it counts how often each value comes up. What you get works like a dict. The things are the keys, and behind each one stands its count.

`most_common(1)` gives you a list with the top pair in it, and `most_common(3)` gives the top three. On a wet evening you can save yourself the trouble. It is umbrellas.

Its capital letter says that Counter is a class. So `Counter(finds)` makes an object, as `Find('hat', 1)` did, and `most_common` is one of its methods. You could have written it yourself. Somebody was kind enough to do it first.

### Fetching a tool

`print` and `len` are always at hand. Most tools are not. They wait in [[module|modules]], and a module is a file full of tools. Many of them come with Python, so there is nothing to install. An [[import]] line fetches what you need.

```widget anatomy id=fetch-it
code: from collections import Counter
piece: from collections | the module | In which file to look.
piece: import | the word | Fetch it from there.
piece: Counter | the tool | Now this name is known.
```

Write the line at the top. Once is enough for the whole program.

```widget spot id=too-early-again
title: Somebody was too fast again
prompt: Which line makes Python stop?
code:
  shelf = ['cap', 'fan', 'cap']
  print(Counter(shelf))
  from collections import Counter
answer: 2
why: The name comes in one line later. Python says: name 'Counter' is not defined.
```

The line brings in the one name `Counter`, and not the name `collections`. There is a second form, `import collections`. It does the opposite: then you have to write `collections.Counter(finds)`. Both are fine. Do not mix them.

```widget predict id=never-seen
title: Ask for something it never saw
prompt: What does this print?
code:
  from collections import Counter
  tally = Counter(['cap', 'cap'])
  print(tally['cap'])
  print(tally['crown'])
option: 2 ⏎ 0 (x)
  why: Yes. No strokes means 0. A Counter does not stop for that.
option: 2, and then a KeyError
  why: A plain dict would do that. A Counter answers.
option: 2 ⏎ None
  why: You get a number.
```

```widget cell id=black-again
title: The colour of the evening
task: These are the umbrellas of one evening. Count the colours, and print the most common one with its count, as most_common gives it.
code:
  colours = ['black', 'red',
             'black', 'blue',
             'black']
key:
  from collections import Counter
  colours = ['black', 'red',
             'black', 'blue',
             'black']
  tally = Counter(colours)
  print(tally.most_common(1))
expect: [('black', 3)]
coach: ^(?![\s\S]*import) => Counter has to be fetched first.
coach: import\s+counter|\bcounter\s*\( => Capital letter: Counter.
coach: from\s+(collection|Collections|counter)\b => The module is called collections.
coach: import\s+collections\s*\n(?![\s\S]*collections\.Counter) => After that line, the name is collections.Counter.
coach: colours\s*\.\s*most_common => A list has no such method. A Counter does.
coach: most_common\b(?!\s*\(\s*1) => It needs round brackets, with a 1 in them.
coach: most_common\s*\(\s*1\s*\)\s*\[ => Leave the pair in its list.
coach: ^(?![\s\S]*print) => Now print it.
coach: ^(?![\s\S]*most_common) => Ask the Counter for most_common(1).
miss: Fetch Counter, count colours, and print most_common(1).
hint: The first program of this section has all three steps.
```

You can now fetch a tool, and let it count for you. That is all that <<qid:py_exp_09>> needs.

```checkpoint
choose: The program begins with `from collections import Counter`. Which name can you use?
  (x) Counter | Yes. That is the one it brought in.
  ( ) collections | That is only where Python looked.
  ( ) Both | Only what stands behind `import`.
predict: What does this print?
  code:
    from collections import Counter
    tally = Counter('abba')
    print(tally['b'])
  answer: 2
  why: A text works too. Then the letters are counted.
choose: A Counter never saw a crown. What does `tally['crown']` give?
  ( ) A KeyError | That is what a plain dict does.
  ( ) None | You get a number.
  (x) 0 | Yes. No strokes.
```

## A shelf for each colour {#exp.grouping}

A lady has lost something red. She is not sure what it was. If everything lies on one long shelf, Pip has to walk along all of it. With a shelf for each colour, it takes one look. (It was a fan.)

In Python that is a dict of lists. The colour is the key, and the things of that colour are the value. There is one snag. Before the first red thing can go on the red shelf, somebody has to put up a red shelf. A plain dict stops with a `KeyError` if it is not there. A [[defaultdict]] puts it up for you, the first time somebody asks.

```python item id=fetch-it-first
from collections import defaultdict
```

```python body id=by-colour uses=fetch-it-first
shelves = defaultdict(list)
shelves['red'].append('hat')
shelves['blue'].append('bag')
shelves['red'].append('fan')
print(shelves['red'])
```

```output
['hat', 'fan']
```

Between the brackets stands `list`, with no brackets of its own. So you hand over the tool itself, not a list. When a key is missing, defaultdict calls the tool and puts the answer there. For `list` that is an empty list. For `int` it is 0, which is handy for counting.

```widget scene id=new-shelf follows=by-colour
title: A shelf when you need it
step: No shelves so far.
  line: 1
  tile shelves "empty" new
step: Red is missing, so an empty list is put there.
  line: 2
  tile red "[]" new
step: Now the hat goes in.
  line: 2
  tile red "['hat']" write
step: The same for blue, and its bag.
  line: 3
  tile red "['hat']"
  tile blue "['bag']" new
step: The fan joins the hat, and red is printed.
  line: 5
  tile red "['hat', 'fan']" write
  tile blue "['bag']"
  screen ['hat', 'fan']
```

Three lines for three things is a lot of typing. With a loop, one line does it for any number of them:

```python body id=a-whole-list
from collections import defaultdict

shelves = defaultdict(list)
finds = [('red', 'hat'),
         ('blue', 'bag')]
for colour, thing in finds:
    shelves[colour].append(thing)
print(dict(shelves))
```

```output
{'red': ['hat'], 'blue': ['bag']}
```

`dict(...)` makes a plain dict of it. That prints more nicely, and it puts up no more shelves. To go from shelf to shelf, walk through the pairs, as with any dict: `for colour, things in shelves.items():`.

### Looking puts one up, too

Python cannot tell why you ask. So a mere look into the square brackets adds the missing key.

```widget predict id=only-looking
title: Only looking
prompt: What does this print?
code:
  import collections
  by = collections.defaultdict(list)
  by['red'].append('hat')
  print(by['green'])
  print(len(by))
option: [] ⏎ 1
  why: The question has left something behind.
option: [] ⏎ 2 (x)
  why: Yes. Reading green has put up a green shelf.
option: A KeyError
  why: That is for a plain dict.
```

If you only want to know, ask with `in` or with `.get('green')`. They put up nothing.

```widget cell id=first-letters
title: From A to Z
task: In each round, put find on the shelf of its first letter.
code:
  from collections import defaultdict

  finds = ['hat', 'bag', 'hood']
  shelves = defaultdict(list)
  for find in finds:
      print(find)
  print(shelves['h'])
  print(shelves['b'])
key:
  from collections import defaultdict

  finds = ['hat', 'bag', 'hood']
  shelves = defaultdict(list)
  for find in finds:
      shelves[find[0]].append(find)
  print(shelves['h'])
  print(shelves['b'])
expect:
  ['hat', 'hood']
  ['bag']
coach: \n[ \t]+if\b => No if is needed. The letter picks the shelf.
coach: \n[ \t]+print\s*\( => Your line replaces the print in the loop.
coach: shelves\s*\[\s*find\s*\]\s*\. => Take only the first letter of find.
coach: shelves\s*\[\s*find\s*\[\s*1\s*\] => The first place is 0.
coach: shelves\s*\[\s*['"]h['"]\s*\]\s*\.append => Then every find is behind the h.
coach: shelves\s*\[[^\n]*\]\s*=\s*find => That replaces the shelf. Use append.
coach: \.append\s*\(\s*find\s*\[\s*0 => That puts on the letter, not the find.
coach: shelves\s*\.\s*append => On which shelf? The letter goes in square brackets.
coach: append\s*\[ => Round brackets go behind append.
coach: \nshelves\s*\[ => The line belongs to the loop. Move it four spaces in.
miss: The shelf of the first letter, append, and the find.
hint: The first letter of find is find[0].
```

You can now sort things into groups without putting up each group first. <<qid:py_exp_10>> uses `int` in place of `list`, and counts.

```checkpoint
predict: What does this print?
  code:
    import collections
    by = collections.defaultdict(list)
    by['Maud'].append('scarf')
    by['Ravi'].append('cap')
    by['Maud'].append('boot')
    print(len(by['Maud']))
  answer: 2
  wrong: 3 => One of the three belongs to Ravi.
  why: A scarf and a boot stand behind the key 'Maud'.
choose: What does `defaultdict(list)` put behind a key that is missing?
  (x) An empty list | Yes. It calls `list` and keeps the answer.
  ( ) None | That is what `.get` hands back.
  ( ) The word 'list' | It calls the tool.
choose: And a plain dict, with `shelves['red'].append('hat')` and no key 'red'?
  ( ) It makes the list, too | Only a defaultdict does.
  ( ) It does nothing | Python does not skip over that.
  (x) It stops with a KeyError | Yes. It has to read the key first.
```

## Numbers on the hooks {#exp.enumerate}

The coats hang on hooks, and the hooks have numbers. When Pip calls out who hangs where, two things are needed in each round: the owner and the number. You could keep a number of your own, and add 1 in each round. [[enumerate]] does that for you.

```python body id=who-hangs-where
coats = ['Olive', 'Hugo', 'Maud']
for hook, who in enumerate(coats):
    print(f'{hook}: {who}')
```

```output
0: Olive
1: Hugo
2: Maud
```

In each round, `enumerate` hands out a tuple with two things in it: the position, and then the value. The two names in the `for` line take it apart. The positions begin at 0, like the places in a list. And like `zip`, it hands them out one by one, and then it is empty.

You may see `for k in range(len(coats)):` in other people's programs. That works. But then you still have to fetch the value yourself, and there is one more place to slip.

```widget scene id=hooks follows=who-hangs-where
title: A number for each coat
step: Three coats, in the order of the list.
  line: 1
  row coats 'Olive' 'Hugo' 'Maud'
step: The first pair is 0 and Olive.
  line: 3
  row coats 'Olive'!read 'Hugo' 'Maud'
  tile hook 0 new
  tile who 'Olive' new
  screen 0: Olive
step: Next round, next pair.
  line: 3
  row coats 'Olive' 'Hugo'!read 'Maud'
  tile hook 1 write
  tile who 'Hugo' write
  screen 1: Hugo
step: The last one. Then the loop ends.
  line: 3
  row coats 'Olive' 'Hugo' 'Maud'!read
  tile hook 2 write
  tile who 'Maud' write
  screen 2: Maud
```

People rarely start counting at 0. For them there is `start=1`. Any whole number will do. If the second row begins at hook 100, say `start=100`. Only the numbers change. The list stays as it is.

```widget predict id=start-at-one
title: For people
prompt: `list(...)` collects the pairs. What does this print?
code:
  bags = ['red', 'blue']
  rows = enumerate(bags, start=1)
  print(list(rows))
option: [(0, 'red'), (1, 'blue')]
  why: That is what you get without start=1.
option: [(1, 'red'), (2, 'blue')] (x)
  why: Yes. Only the numbers begin later.
option: [('red', 1), ('blue', 2)]
  why: The number comes first.
```

```widget spot id=wrong-way-round
title: The wrong way round
prompt: This says "0 is on Olive". Which line is to blame?
code:
  coats = ['Olive', 'Hugo']
  for who, hook in enumerate(coats):
      print(f'{who} is on {hook}')
answer: 2
why: The number comes first, whatever the names say.
because: wrong result
fixed: for hook, who in enumerate(coats):
output:
  Olive is on 0
  Hugo is on 1
```

### One small step, and then the next

Mrs Thimble wants a numbered list, with the heaviest thing on top. That sounds like a lot. So ask what has to come first. The numbers depend on the order, so sort first, and number afterwards.

```python body id=heaviest-first
finds = [('hat', 1), ('case', 9),
         ('bag', 4)]
top = sorted(finds, reverse=True,
             key=lambda f: f[1])
rows = enumerate(top, start=1)
for nr, find in rows:
    print(f'{nr}. {find[0]}')
```

```output
1. case
2. bag
3. hat
```

You know each of these lines. Take a long job apart like this, and give every step a name of its own. If the result is wrong, print `top` on its own. Then you see whether the sorting went astray, or the numbering.

```widget cell id=numbered-list
title: A list for the wall
task: Number the three finds from 1, each on its own line, like this: 1. cap
code:
  finds = ['cap', 'fan', 'boot']
  for find in finds:
      print(find)
key:
  finds = ['cap', 'fan', 'boot']
  for nr, find in enumerate(
          finds, start=1):
      print(f'{nr}. {find}')
expect:
  1. cap
  2. fan
  3. boot
coach: for\s+find\s*,\s*\w+\s+in\s+enumerate => The number comes first, and then the find.
coach: for\s+find\s+in\s+enumerate => Each round brings two things. Give it two names.
coach: for\s+\w+\s*,\s*\w+\s+in\s+finds => Put enumerate(...) around finds.
coach: for\s+\w+\s+\w+\s+in => A comma goes between the two names.
coach: \brange\s*\(\s*(len\b|\d\s*\))(?![\s\S]*\+\s*1) => That starts at 0. People start at 1.
coach: enumerate\s*\(\s*finds\s*\)\s*:(?![\s\S]*\+\s*1) => That starts at 0. Say start=1.
coach: print\s*\(\s*['"][^\n]*\{ => An f is missing in front of the quote mark.
coach: \.\{ => A gap goes behind the point.
coach: enumerate[\s\S]*\{find\[ => find is a text already. No square brackets here.
coach: print\s*\(\s*\w+\s*,\s*\w+\s*\) => The point is missing. An f-string can hold it.
miss: enumerate(finds, start=1), two names, and an f-string with a point.
hint: Look at the program above.
```

You can now walk through a list with a number in your hand. Try <<qid:py_exp_08>>. And for a longer job, sorted first and numbered afterwards, there is <<qid:py_mas_01>> in the next tier.

```checkpoint
predict: What does this print?
  code:
    rows = list(enumerate(['cap']))
    print(rows[0])
  ( ) (1, 'cap') | It would, with `start=1`.
  (x) (0, 'cap') | Yes. The position comes first, and it is 0.
  ( ) ('cap', 0) | The other way round.
choose: You did not write `start=`. What number does the first pair get?
  (x) 0 | Yes, like the first place in a list.
  ( ) 1 | Only if you ask for it.
  ( ) -1 | That is the last place in a list.
choose: You want a numbered list with the heaviest thing first. What comes first?
  (x) Sorting | Yes. The numbers follow the order.
  ( ) Numbering | Then sorting would shuffle the numbers.
  ( ) Either will do | Not with three bags. Try it.
```

## Recap {#exp.recap}

One chapter ago, `self` was somebody else.

- A class is a blank form, and `self` is the one being filled in: <<sec:python:exp.classes>>.
- What stands in front of the dot becomes `self`: <<sec:python:exp.methods>>.
- `__str__` returns a text for `print`: <<sec:python:exp.display>>.
- A property is read without brackets: <<sec:python:exp.properties>>.
- Python looks in the child first: <<sec:python:exp.inheritance>>.
- Name the error that you want to catch: <<sec:python:exp.exceptions>>.
- `import` fetches a tool, such as `Counter`: <<sec:python:exp.counter>>. A defaultdict puts up missing shelves: <<sec:python:exp.grouping>>.
- `enumerate` brings the number along: <<sec:python:exp.enumerate>>.

The Experienced tier has ten questions, from <<qid:py_exp_01>> to <<qid:py_exp_10>>.
