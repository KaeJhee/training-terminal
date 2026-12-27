## A row of boxes {#ama.vectors}

A baking tray holds a dozen buns, and nobody gives each bun a name. They are the first one, the second one, the burnt one. Your programs have needed a name for every single box so far. Twelve trays would have meant twelve names.

A [[vector]] is a whole row of boxes under one name:

```cpp body id=first-row
std::vector<int> buns = {6, 9, 8};
std::cout << buns[2];
```

```output
8
```

Read the first line as "buns is a vector of int". The type between `<` and `>` is the [[element-type|element type]]. Each box in the row is called an element, and all of them have that same type. A row of `int` has no room for a text, or for half a bun.

The number in square brackets is the [[index]]. It says which box you mean, and it counts from 0. So `buns[0]` is the first element and `buns[2]` is the third. That looks odd for a day or two. It helps to ask how many boxes you have to walk past. For the first one, that is none.

One element works like any other box. You can look inside it, do sums with it, and store a new value in it.

### Braces or parentheses

There are two common ways to fill a row. Braces list the elements, one after the other. Parentheses hold an order for the kitchen instead: how many, and what goes in each.

```cpp body id=two-ways
std::vector<int> cups = {5, 2};
std::vector<int> mugs(5, 2);
mugs[1] = 7;
std::cout << cups[1] << ' '
          << mugs[1];
```

```output
2 7
```

The same two numbers, and two very different rows. Step through them.

```widget scene id=row follows=two-ways
title: Two rows from the same numbers
step: Braces make a list. This row holds a 5 and a 2, and that is all.
  line: 1
  row cups 5!new 2!new
step: Parentheses say how many, then which value. Five boxes, with a 2 in each.
  line: 2
  row cups 5 2
  row mugs 2!new 2!new 2!new 2!new 2!new
step: Index 1 is the second box. A 7 goes in, and its neighbours never notice.
  line: 3
  row cups 5 2
  row mugs 2 7!write 2 2 2
step: The second box of each row is read. The same index, but another row.
  line: 4
  row cups 5 2!read
  row mugs 2 7!read 2 2 2
  screen 2 7
```

A row may also start with nothing in it: `std::vector<int> none;`. Do not mix that up with a box that has no value. This is a row with no boxes, and it knows that. The next section fills such a row.

```widget predict id=brace-or-round
prompt: Each line prints the first element of its row. What do you see?
code:
  std::vector<int> pies = {4, 1};
  std::vector<int> tarts(4, 1);
  std::cout << pies[0] << ' ';
  std::cout << tarts[0];
option: 4 4
  why: The second row has parentheses. There the 4 is a count, not an element.
option: 4 1 (x)
  why: Yes. The braces hold a list, 4 and 1. The parentheses make four boxes with a 1 in each.
option: 1 1
  why: Braces are a list, so pies starts with its 4.
```

### One step too far

A row of three has the indices 0, 1 and 2. There is no `buns[3]`. Ask for it anyway, and you are [[out-of-range|out of range]]. C++ does not check this for you, and it does not have to warn you. It is undefined behaviour again: the program may print rubbish, stop, or seem fine until the inspector comes. The last index is the count minus one. Say it twice, and stick it on the fridge.

Now build a row yourself.

```widget cell id=flour-shelves
title: Five shelves for flour
task: Make a vector of double named shelf_kg with five elements, each 0.0. On the next line, store 2.5 in the third one.
ctx: fn void _q()
start: std::vector<double> shelf_kg
key:
  std::vector<double> shelf_kg(5, 0.0);
  shelf_kg[2] = 2.5;
accept: std::vector<double> shelf_kg(5); shelf_kg[2] = 2.5;
accept: std::vector<double> shelf_kg(5, 0); shelf_kg[2] = 2.5;
accept: std::vector<double> shelf_kg = {0.0, 0.0, 0.0, 0.0, 0.0}; shelf_kg[2] = 2.5;
accept: std::vector<double> shelf_kg{0.0, 0.0, 0.0, 0.0, 0.0}; shelf_kg[2] = 2.5;
accept: std::vector<double> shelf_kg = {0, 0, 0, 0, 0}; shelf_kg[2] = 2.5;
accept: std::vector<double> shelf_kg{0, 0, 0, 0, 0}; shelf_kg[2] = 2.5;
accept: std::vector<double> shelf_kg = std::vector<double>(5, 0.0); shelf_kg[2] = 2.5;
accept: std::vector<double> shelf_kg(5, 0.0); shelf_kg.at(2) = 2.5;
accept: auto shelf_kg = std::vector<double>(5, 0.0); shelf_kg[2] = 2.5;
accept: std::vector shelf_kg(5, 0.0); shelf_kg[2] = 2.5;
reject: std::vector<double> shelf_kg{5, 0.0}; shelf_kg[2] = 2.5; => structure mismatch
reject: std::vector<double> shelf_kg(5, 0.0); shelf_kg[3] = 2.5; => structure mismatch
reject: std::vector<double> shelf_kg(0.0, 5); shelf_kg[2] = 2.5; => structure mismatch
reject: std::vector<int> shelf_kg(5, 0); shelf_kg[2] = 2.5; => structure mismatch
reject: std::vector<double> shelf_kg(5, 0.0); => structure mismatch
reject: std::vector<double> shelf_kg(5, 0.0); shelf_kg(2) = 2.5; => structure mismatch
reject: std::vector<double> shelf_kg(5, 0.0); shelf_kg[2] = 2.5 => missing `;`
coach: shelf_kg\s*=?\s*[({][^(){};]*[)}]\s*shelf_kg => The first line needs its own ;
coach: \{\s*5\s*, => Braces make a list. You want a count and a value: parentheses.
coach: \(\s*0(\.0*)?\s*, => The count comes first, then the value.
coach: shelf_kg\s*\[\s*3\s*\] => That is the fourth. Count from 0.
coach: shelf_kg\s*\(\s*2\s*\) => An index goes in square brackets.
coach: <\s*(int|float)\s*> => The element type is double here.
coach: ;\s*(std::vector|double)\b => The row exists already. Its name is enough.
coach: shelf_kg\s*\(\s*5(\s*,\s*0(\.0)?)?\s*\)\s*;\s*shelf_kg\s*\[\s*2\s*\]\s*=\s*2\.5\s*$ => One mark is missing at the very end.
miss: First the row: how many, which value. Then name, index, value.
hint: Look at the mugs above.
hint: The third box has two others in front of it.
says: Two and a half kilos, on the middle shelf.
```

You can now make a vector in two ways and reach one element by its index. <<qid:cpp_ama_01>> asks for the first way, and <<qid:cpp_ama_09>> for the second.

```checkpoint
choose: `std::vector<int> a = {3, 8};` and `std::vector<int> b(3, 8);` How many elements does each one have?
  ( ) a has 3, b has 3 | Braces do not count. They list.
  (x) a has 2, b has 3 | Yes. The braces list 3 and 8. The parentheses ask for three times 8.
  ( ) a has 2, b has 2 | Parentheses mean "how many, and which value".
choose: Which index does the first element have?
  (x) 0 | Yes. No boxes to walk past.
  ( ) 1 | That is the second one.
  ( ) It depends on the row | Every vector starts to count in the same way.
spot: Which line reaches past the end of the row?
  code:
    std::vector<int> jams(4, 6);
    jams[0] = 5;
    std::cout << jams[3];
    std::cout << jams[4];
  answer: 4
  why: Four elements have the indices 0 to 3. Nothing is promised for jams[4].
  because: danger
  fixed: std::cout << jams[2];
```

## Rows that grow {#ama.growing}

It is Saturday. The queue reaches the corner, and the list of orders gets longer by the minute. You cannot know in the morning how many there will be. A vector does not mind.

```cpp body id=new-order
std::vector<int> orders = {6, 2};
orders.push_back(10);
std::cout << orders.size();
```

```output
3
```

[[push-back|push_back]] puts one more element at the end of the row. The new value goes in the parentheses. The [[dot-operator|dot]] says whom you are talking to: "orders, take a 10." A function behind a dot belongs to the thing in front of it.

`size()` hands back the [[container-size|size]], the number of elements. It needs nothing from you, but the parentheses stay. Without them there is no call.

How does a full row take one more? It cheats a little.

```widget scene id=grow
title: A full shelf takes one more
step: The shelf has two places, and both are taken. Here comes a 10.
  row orders 6 2
step: The vector gets a longer shelf. How much longer is up to the library.
  row orders 6 2
  row longer _ _ _ _
step: The elements are carried over, in the same order.
  row orders 6!read 2!read
  row longer 6!new 2!new _ _
step: Now there is room, and the 10 goes in behind the others.
  row orders 6 2
  row longer 6 2 10!new _
step: The old shelf goes away. The new one answers to the old name.
  row orders 6 2 10 _
```

This is a [[reallocation]]. You never have to ask for one. But remember that the boxes may stand somewhere else afterwards.

```widget predict id=two-more
prompt: What does this print?
code:
  std::vector<int> jars(3, 0);
  jars.push_back(8);
  jars.push_back(8);
  std::cout << jars.size();
option: 2
  why: Two came in. How many were there before?
option: 5 (x)
  why: Yes. Three jars with a 0, and two more behind them.
option: 16
  why: size() counts the elements. It never adds up their values.
```

### A number that is never negative

The size is not an `int`. It is a [[size-t|std::size_t]], the type C++ uses for sizes and counts. It holds whole numbers from 0 upwards. Below 0 there is nothing, since nobody owns minus two rolls. So what is 0 minus 1?

```cpp body id=no-cups
std::vector<int> cups;
if (cups.size() - 1 > 1000) {
    std::cout << "So many cups!";
}
```

```output
So many cups!
```

There is not one cup in the house. But 0 minus 1 cannot be -1 here, so it wraps round to the largest number the type can hold. Think of the counter in a car, turned back past zero. The cure is never to take 1 away from a size.

An `int` has an end too. On common machines it is a little over two billion, above and below 0. And it does not promise to wrap round. A sum that goes past its end is undefined behaviour.

You need a size as soon as a loop walks along a row. Its counter is the index:

```cpp body id=by-index
std::vector<int> bills = {4, 9};
for (std::size_t k = 0;
     k < bills.size(); ++k) {
    std::cout << bills[k] << ' ';
}
```

```output
4 9
```

`k` starts at 0, and the `<` stops it before it steps off the end. Need every element but the last? Then add on the other side: `k + 1 < bills.size()`, not `k < bills.size() - 1`. The counter is a `std::size_t` too. Compare an `int` with a size, and a compiler with its warnings on will usually complain.

```widget cell id=one-more-guest
title: One more guest
given: std::vector<int> ages = {34, 8};
task: A guest of 21 walks in. Put 21 at the end of ages.
ctx: fn void _q(std::vector<int>& ages)
start: ages
key: ages.push_back(21);
accept: ages.emplace_back(21);
accept: ages.insert(ages.end(), 21);
accept: ages.push_back({21});
accept: ages.resize(3, 21);
accept: ages.push_back(int{21});
reject: ages.push_back(21) => missing `;`
reject: ages[2] = 21; => structure mismatch
reject: push_back(21); => structure mismatch
reject: ages.push_back = 21; => structure mismatch
reject: ages += 21; => structure mismatch
reject: ages.push_back("21"); => structure mismatch
reject: ages.push_front(21); => structure mismatch
coach: ^\s*ages\s*\[ => That box does not exist yet. push_back makes it.
coach: ^\s*push_back => Say who should do it: ages, then a dot.
coach: push_back\s*(=|21) => The value goes in parentheses.
coach: "21"|'21' => In quotes it is text. Leave them out.
coach: ages\s*(\+|=) => A vector does not know that sign for this. Use its function, behind a dot.
coach: ^\s*ages\s*\.\s*push_back\s*\(\s*21\s*\)\s*$ => One mark is missing at the very end.
miss: Fill this in: name, dot, push_back, the value in parentheses, semicolon.
hint: Look at the 10 at the top of this section.
says: Three guests now. Put the kettle on.
```

You can now add to a vector, count it, and compare the count safely. Try <<qid:cpp_ama_02>> and <<qid:cpp_ama_07>>.

```checkpoint
predict: What does this print?
  code:
    std::vector<int> tips = {2};
    tips.push_back(5);
    tips.push_back(5);
    tips.push_back(1);
    std::cout << tips.size();
  answer: 4
  why: One element to begin with, and three more. Their values do not matter.
choose: Which type does `size()` give you?
  ( ) int | Close, but an int can be negative.
  (x) std::size_t | Yes. The type for sizes and counts.
  ( ) double | Nobody has half an element.
spot: There are no tins, and still it prints More. Which line is to blame?
  code:
    std::vector<int> tins;
    std::size_t k = 0;
    if (k < tins.size() - 1) {
        std::cout << "More";
    }
  answer: 3
  why: The size is 0. This type has no -1, so it wraps round to its largest number.
  because: wrong result
  fixed: if (k + 1 < tins.size()) {
```

## Text you can work with {#ama.strings}

The best seller of the bakery is a cake that says Sorry. Behind that comes a name, and it is a different one each time. A text in quotes is fixed when you write it. What you need now is text in a box.

```cpp body id=sorry-cake
std::string top = "Sorry, ";
std::string who = "Nora";
std::string all = top + who + "!";
std::cout << all;
```

```output
Sorry, Nora!
```

A [[std-string|std::string]] holds text of any length. You can change it, and you can ask it things. With `+` you join two texts, and that is called [[concatenation]]. Nothing is put in between. The space before Nora is there because `top` ends in one.

Inside, a string is a row of characters. So you know half of it already: `who[0]` is the `'N'`, and `who.size()` is 4.

### Two bare texts do not add up

```cpp body id=bare-texts error="invalid operands of types"
std::string s = "Open" + " daily";
```

Operands are the two things beside the sign. A text in quotes is not a `std::string` yet. It is something older and plainer, and `+` cannot join two of those. One side has to be a real string. C++ goes from left to right here, so in `top + who + "!"` the first `+` makes a string, and the second one can go on with that.

### Finding and cutting

An order comes in as `tea@7`: tea, for table 7. The program should find the `@` and cut the text there.

```cpp body id=order-slip
std::string slip = "tea@7";
std::size_t spot = slip.find('@');
std::cout << slip.substr(0, spot);
```

```output
tea
```

```widget scene id=letters follows=order-slip
title: Looking for the @
step: Each character has its index, counted from 0.
  line: 1
  row slip t!new e!new a!new @!new 7!new
step: find starts at the front. A t is not an @, so it goes on.
  line: 2
  row slip t!read e a @ 7
step: Index 3 fits. find stops there and hands back the 3.
  line: 2
  row slip t e a @!read 7
  box spot std::size_t 3 new
step: substr starts at 0 and takes three characters. The slip itself stays whole.
  line: 3
  row slip t!read e!read a!read @ 7
  box spot std::size_t 3 read
  screen tea
```

[[string-find|find]] gives the index of the first match. `substr` copies out a [[substring|part of the text]]. You tell it where to start and how many characters to take. Leave out the second number, and it goes on to the end.

What if there is no match? Then `find` has no index to give. It hands back a special value called [[npos|std::string::npos]], which means "nowhere". Ask for it before you trust the answer:

```widget predict id=no-p
title: Is there a p in the soup?
prompt: What does this print?
code:
  std::string soup = "leek";
  if (soup.find('p') ==
      std::string::npos) {
      std::cout << "No p";
  } else {
      std::cout << "Found p";
  }
option: No p (x)
  why: Yes. Nothing in leek matches, so find says "nowhere".
option: Found p
  why: Go through leek letter by letter. Which one is a p?
option: Nothing, it is an error
  why: Not finding something is a normal answer, not a mistake.
```

```widget cell id=street-sign
title: Write the delivery label
given:
  std::string street = "Elm Road";
  std::string town = "Ashby";
task: Make a std::string named sign. It holds street, then a comma and a space, then town.
ctx: fn void _q(std::string street, std::string town)
start: std::string sign =
key: std::string sign = street + ", " + town;
accept: std::string sign = street + "," + " " + town;
accept: std::string sign = street + ',' + ' ' + town;
accept: std::string sign = street + "," + ' ' + town;
accept: std::string sign = street + ',' + " " + town;
accept: std::string sign; sign = street + ", " + town;
accept: std::string sign = (street + ", ") + town;
accept: std::string sign = street + (", " + town);
accept: std::string sign{street + ", " + town};
accept: std::string sign(street + ", " + town);
accept: std::string sign = {street + ", " + town};
accept: auto sign = street + ", " + town;
accept: std::string sign = street; sign += ", "; sign += town;
accept: std::string sign = street; sign += ", " + town;
accept: std::string sign = street + ", "; sign += town;
reject: std::string sign = street + town; => structure mismatch
reject: std::string sign = street + "," + town; => structure mismatch
reject: std::string sign = "street" + ", " + "town"; => structure mismatch
reject: std::string sign = street + ", " + town => missing `;`
reject: std::string sign = street ", " town; => structure mismatch
reject: std::string sign = street << ", " << town; => structure mismatch
reject: std::string sign = street + ', ' + town; => structure mismatch
reject: sign = street + ", " + town; => structure mismatch
coach: "\s*(street|town)\s*" => In quotes you get the word itself. The boxes go without.
coach: ', ' => Single quotes hold one character. This is two, so use double quotes.
coach: (","|',')\s*\+\s*town\s*; => The space is missing.
coach: street\s*\+\s*town => Nothing comes in between by itself. Join ", " too.
coach: << => That sign prints. To join texts, use +
coach: ^\s*sign\b => Start with the type of the new box.
coach: ^\s*string\b => string lives in the toolbox: std::string
coach: ^\s*std::string\s+sign\s*=\s*street\s*\+\s*", "\s*\+\s*town\s*$ => One mark is missing at the very end.
miss: Fill this in: type name = street + the comma and space + town;
hint: Three texts need two plus signs.
says: Elm Road, Ashby. The cake will get there.
```

You can now join strings, find a character and cut out a part. You will need that in <<qid:cpp_ama_03>> and <<qid:cpp_ama_10>>.

```checkpoint
predict: What does this print?
  code:
    std::string rest = "crumb";
    std::cout << rest.find('r');
  answer: 1
  why: c has index 0, so r has index 1.
choose: Nothing matches. What does `find` give you?
  ( ) 0 | That would mean: found, at the very front.
  ( ) An empty text | find deals in indices, not in texts.
  (x) std::string::npos | Yes. Read it as "nowhere".
spot: Which line does the compiler refuse?
  code:
    std::string pie = "Plum";
    std::string big = pie + " pie";
    std::string hot = "Hot" + " tea";
    std::cout << big;
  answer: 3
  why: Both sides are bare texts in quotes. One of them has to be a std::string.
```

## A second name for the same box {#ama.references}

Elizabeth, Liz and Grandma can all be one person. When Liz eats the last bun, Grandma is no longer hungry. A box can have a second name as well.

```cpp body id=two-names
int buns = 8;
int& same = buns;
int copy = buns;
same = 5;
std::cout << buns << ' ' << copy;
```

```output
5 8
```

Behind a type, the `&` makes a [[reference]]. That is not a new box. It is another name for a box that is there already. `copy`, on the other hand, is a box of its own.

```widget scene id=two-labels follows=two-names
title: One box, two labels
step: One box, with one label on it.
  line: 1
  box buns int 8 new
step: int& makes no box. It sticks a second label on this one.
  line: 2
  box buns int 8
  label same -> buns new
step: Without the & you get a new box, with a copy of the 8.
  line: 3
  box buns int 8 read
  label same -> buns
  box copy int 8 new
step: Storing 5 through same changes the one box. The copy has its own life.
  line: 4
  box buns int 5 write
  label same -> buns
  box copy int 8
```

A reference needs its box from the start: `int& lost;` is refused. And it stays with that box for good. A later `same = 3;` never means "look at another box". It stores a 3 in this one.

### Handing over the real box

When you call a function, it gets copies. Mostly that is what you want, like showing a photo of your lunch instead of handing over the plate. But a function that should change your box needs the box itself. An `&` in the parameter does that:

```cpp item id=two-visitors
void nibble_copy(int cookies) {
    cookies -= 1;
}
void nibble_real(int& cookies) {
    cookies -= 1;
}
```

```cpp body id=visit uses=two-visitors
int jar = 10;
nibble_copy(jar);
std::cout << jar << ' ';
nibble_real(jar);
std::cout << jar;
```

```output
10 9
```

The second one takes its value [[pass-by-reference|by reference]]. Look at the two calls. They have the same shape, so only the function's first line tells you who gets at the jar.

```widget predict id=who-eats
title: Two ways to fold napkins
prompt: What does this print?
given:
  void fold_a(int n) {
      n += 5;
  }
  void fold_b(int& n) {
      n += 2;
  }
code:
  int napkins = 1;
  fold_a(napkins);
  fold_b(napkins);
  std::cout << napkins;
option: 8
  why: fold_a has no &. Its 5 goes into a copy, and the box never hears of it.
option: 3 (x)
  why: Yes. Only fold_b works on the real box: 1 + 2.
option: 1
  why: fold_b has an &, so its change stays.
```

### Look, but do not touch

Copying an `int` costs next to nothing. Copying a long text takes time, and a function that only reads it needs no copy. For that there is the [[const-reference|const reference]]: `const std::string& text`. The `&` saves the copy, and `const` promises not to write in it. As a rule, take small things by value and big things by const reference. Use a plain `&` only to change something.

One trap remains. The boxes that a function makes are gone when it ends. Hand back a reference to one, and you hold a label that sticks to nothing. That is a [[dangling-reference|dangling reference]], and using it is undefined behaviour.

```widget cell id=empty-tray
title: Clear the tray
task: Write a function named empty_tray that takes an int by reference, named buns, and stores 0 in it. It returns nothing.
ctx: item
start: void empty_tray(
key: void empty_tray(int& buns) { buns = 0; }
accept: void empty_tray(int& buns) { buns = 0; return; }
accept: void empty_tray(int& buns) { buns -= buns; }
accept: void empty_tray(int& buns) { buns = buns - buns; }
accept: void empty_tray(int& buns) { buns *= 0; }
accept: void empty_tray(int& buns) { buns = {0}; }
accept: auto empty_tray(int& buns) -> void { buns = 0; }
reject: void empty_tray(int buns) { buns = 0; } => structure mismatch
reject: int empty_tray(int& buns) { buns = 0; } => structure mismatch
reject: void empty_tray(int& buns) { return 0; } => structure mismatch
reject: void empty_tray(int& buns) { int buns = 0; } => structure mismatch
reject: void empty_tray(const int& buns) { buns = 0; } => structure mismatch
reject: void empty_tray(int& buns) { buns == 0; } => structure mismatch
reject: void empty_tray(int& buns) { buns = 0 } => missing `;`
reject: void empty_tray(buns) { buns = 0; } => structure mismatch
coach: int\s+buns\s*&|&\s*int\b => The & goes behind int.
coach: \(\s*int\s+buns => That empties a copy. The caller's tray stays full.
coach: ^\s*int\b => It gives nothing back. Which word says that?
coach: \bconst\b => const forbids the very change you want to make.
coach: return\s+0|return\s+buns => Returning is not storing. Put the 0 in buns.
coach: == => Two signs ask. One stores.
coach: \{\s*int\b => That makes a new box inside. buns is there already.
coach: \{[^}]*$ => The { has no partner yet.
coach: \{\s*buns\s*=\s*0\s*\}\s*$ => The statement in the braces needs its own ; at the end.
miss: Fill this in: void name(type& name) { store the 0 }
hint: Look at nibble_real.
says: All gone. Not even crumbs.
```

You can now let a function change your box, or read it without a copy. <<qid:cpp_ama_06>> is waiting for a small `&`.

```checkpoint
predict: What does this print?
  given:
    void refill(int& cups) {
        cups += 6;
    }
  code:
    int cups_left = 3;
    refill(cups_left);
    std::cout << cups_left;
  answer: 9
  why: The & hands over the box itself, so the 6 stays in it.
choose: A function prints a very long text. Which parameter fits best?
  ( ) std::string text | It works, but it copies the whole text first.
  ( ) std::string& text | No copy. But it also asks for the right to change the text.
  (x) const std::string& text | Yes. No copy, and a promise to only read.
spot: Which line hands back a label that sticks to nothing?
  code:
    int& pick(int& mine) {
        int spare = 12;
        spare += mine;
        return spare;
    }
  answer: 4
  why: The box called spare is gone when the function ends. The one called mine belongs to the caller, so that would be fine.
  because: warning
  fixed: return mine;
```

## Visiting every element {#ama.range-for}

At closing time the baker walks along the shelf and looks at every tray. He does not mutter "index 0, index 1, index 2". He takes the next one until there is no next one. C++ has a loop that does the same.

```cpp body id=closing-time
std::vector<int> rack = {4, 9, 6};
for (int t : rack) {
    std::cout << t << ' ';
}
```

```output
4 9 6
```

This is the [[range-for|range-based for]]. Read the colon as "in": for each int t in rack. There is no counter, so there is no last index to get wrong. The name `t` is yours to choose.

You can leave the type to the compiler. Write [[auto]], and it takes the type from the value it finds: `for (auto t : rack)`. That works outside a loop too. After `auto lamps = 4;` the box is an `int`, and it stays one for life. The compiler has filled in the word for you, nothing more.

### A copy, or the thing itself

In each round, `t` gets the next value from the row. But is `t` a [[loop-copy|copy]] of the element, or the element itself? You know the sign that decides.

```widget scene id=walk
title: The same += with and without an &
step: With auto t, the loop makes a box called t. The first element is copied into it.
  row rack 4!read 9
  box t int 4 new
step: t += 1 changes that box. The row knows nothing about it.
  row rack 4 9
  box t int 5 write
step: With auto& t there is no extra box. t is a second name for the first element.
  row rack 4 9
  label t -> rack[0] new
step: Now t += 1 lands in the row.
  row rack 5!write 9
  label t -> rack[0]
```

That gives you three forms, and you will use all of them:

- `auto t` is a copy. It is fine for small things that you only read.
- `auto& t` is the element itself. Take it when the row should change.
- `const auto& t` is the element, for reading only. Take it for long texts, since it copies nothing.

The common slip is a missing `&`. The loop then works hard on its copies and drops every one of them. No change, no error, and often no warning. If a loop seems to do nothing, look there first.

```widget predict id=pans
prompt: Two loops, one small difference. What does this print?
code:
  std::vector<int> pans = {1, 2};
  for (auto p : pans) {
      p += 5;
  }
  for (auto& p : pans) {
      p += 1;
  }
  std::cout << pans[0] << ' '
            << pans[1];
option: 7 8
  why: The first loop adds 5 to copies.
option: 1 2
  why: The second loop has an &, so it reaches the row.
option: 2 3 (x)
  why: Yes. Only the second loop changes the row.
```

One warning for the road: do not use `push_back` on a row while such a loop walks along it. The row may change shelves, and the loop would go on along the old one.

```widget cell id=two-years-on
title: Two years later
given: std::vector<int> ages = {34, 8};
task: Everybody in ages gets two years older. Write a range-based for that changes the row, and call the element age.
ctx: fn void _q(std::vector<int>& ages)
start: for (
key: for (auto& age : ages) { age += 2; }
accept: for (auto& age : ages) age += 2;
accept: for (int& age : ages) { age += 2; }
accept: for (int& age : ages) age += 2;
accept: for (auto&& age : ages) { age += 2; }
accept: for (auto& age : ages) { ++age; ++age; }
accept: for (int& age : ages) { ++age; ++age; }
reject: for (auto age : ages) { age += 2; } => structure mismatch
reject: for (int age : ages) { age += 2; } => structure mismatch
reject: for (const auto& age : ages) { age += 2; } => structure mismatch
reject: for (auto& age : ages) { age + 2; } => structure mismatch
reject: for (auto& age : ages) { ages += 2; } => structure mismatch
reject: for (auto& age : ages) { age += 2 } => missing `;`
reject: for (auto& age in ages) { age += 2; } => structure mismatch
reject: for (auto& age : ages) { age = 2; } => structure mismatch
coach: \bconst\b => const lets you look, but not write.
coach: \b(auto|int)\s+age\s*: => Without its & that is a copy. The row stays as it was.
coach: &\s*(?!age\b)\w+\s*: => Call it age.
coach: \bin\b => C++ writes a colon where you say "in".
coach: ages\s*\+= => You add to one element at a time: age.
coach: age\s*=\s*2 => That makes everybody two years old. Add instead.
coach: \{\s*age\s*\+\s*2 => That works out the sum and stores it nowhere.
coach: \{[^}]*$ => The { has no partner yet.
coach: \{\s*age\s*\+=\s*2\s*\}\s*$ => The statement in the braces needs its own ; at the end.
miss: Fill this in: for ( type and name : row ) { add 2 }
hint: You want the element itself. Which sign says so?
says: 36 and 10. They look great.
```

You can now visit every element, as a copy, as itself, or only to read. <<qid:cpp_ama_04>> and <<qid:cpp_ama_05>> each want one of these forms.

```checkpoint
predict: What does this print?
  code:
    std::vector<int> cans = {7, 4};
    for (auto c : cans) {
        c = 0;
    }
    std::cout << cans[0] << ' '
              << cans[1];
  answer: 7 4
  why: There is no &, so each c is a copy. The row keeps its 7 and its 4.
fill: This loop should set the row itself to 0. What is missing?
  code:
    std::vector<int> bins = {3, 6};
    for (auto[[1]] b : bins) {
        b = 0;
    }
  blank: & | one sign
  wrong: * => That sign belongs to another tool.
  why: With auto& the name b stands for the element itself.
choose: You print a row of long texts. Which form fits best?
  ( ) for (auto s : texts) | It works, but it copies every text first.
  ( ) for (auto& s : texts) | No copies. But it also lets you change the texts.
  (x) for (const auto& s : texts) | Yes. No copies, and only for reading.
```

## Let the library do the loop {#ama.algorithms}

You can count the votes for the cake of the month yourself. Or you hand the pile to somebody who has done it a million times. The standard library is full of such helpers. They are finished loops, called [[standard-algorithm|standard algorithms]]. One of them sorts, with the smallest value first:

```cpp body id=sort-row
std::vector<int> row = {3, 1, 2};
std::sort(row.begin(), row.end());
for (int r : row) {
    std::cout << r << ' ';
}
```

```output
1 2 3
```

`std::sort` wants to know where to start and where to stop. That is what `begin()` and `end()` are for. Each gives you an [[iterator]], a marker that stands at a place in the row. `begin()` marks the first element. `end()` marks the place behind the last one, like the wall at the end of a shelf. No element lives there.

Look at the call once more. The name of the row stands before each dot, because the markers belong to that row.

So the work goes from `begin()` up to `end()`, without `end()` itself. Such a stretch is called a [[half-open-range|half-open range]]. It saves a lot of trouble. In an empty row the two markers stand on the same spot, and the loop knows at once that it can go home.

### Adding up a row

[[accumulate|std::accumulate]] walks along the row and keeps a total. To accumulate means to pile up, as crumbs do in a keyboard. Beside the two markers it wants a third thing: the value to start from.

```cpp body id=pies-sold
std::vector<int> pies = {4, 7, 2};
int sold = std::accumulate(
    pies.begin(), pies.end(), 0);
std::cout << sold;
```

```output
13
```

```widget scene id=fold follows=pies-sold
title: A marker walks, a total grows
step: The total starts at 0. The marker stands on the first element.
  line: 2
  row pies 4 7 2 _
  label here -> pies[0] new
  label end -> pies[3] new
  box "so far" int 0 new
step: 0 + 4 is 4. The marker goes one place on.
  line: 2
  row pies 4!read 7 2 _
  label here -> pies[1]
  label end -> pies[3]
  box "so far" int 4 write
step: 4 + 7 is 11, and on it goes.
  line: 2
  row pies 4 7!read 2 _
  label here -> pies[2]
  label end -> pies[3]
  box "so far" int 11 write
step: 11 + 2 is 13. Now the marker has reached end, so the walk is over.
  line: 2
  row pies 4 7 2!read _
  label here -> pies[3]
  label end -> pies[3]
  box "so far" int 13 write
step: The total went into sold, and now it is on the screen.
  line: 4
  row pies 4 7 2 _
  box sold int 13 read
  screen 13
```

The start value has a second job, and that one bites. Its type is the type of the total. Start from `0`, and the total is an `int`, even when the row is full of decimals.

```widget predict id=half-kilos
title: Four half kilos
prompt: What does this print?
code:
  std::vector<double> kg(4, 0.5);
  std::cout << std::accumulate(
      kg.begin(), kg.end(), 0);
  std::cout << " and ";
  std::cout << std::accumulate(
      kg.begin(), kg.end(), 0.0);
option: 2 and 2
  why: The first total is an int, because it starts from 0.
option: 0 and 2 (x)
  why: Yes. 0 + 0.5 goes into an int box as 0, four times over.
option: 0 and 0
  why: The second total starts from 0.0, so it has room for the halves.
```

### The larger of two

[[std-max|std::max]] takes two values and hands back the larger one: `std::max(3, 8)` is 8. Hand it two values of the same type.

```cpp body id=mixed-max error="no matching function"
std::cout << std::max(3, 4.5);
```

The compiler knows a max, but none that takes one `int` and one `double`. It could settle on either type, and it will not guess. Write `std::max(3.0, 4.5)`, and everybody is happy.

```widget cell id=cake-votes
title: Cake of the month
given: std::vector<int> votes = {9, 5};
task: Make an int named tally and fill it with all the votes together. Let std::accumulate do the work.
ctx: fn void _q(std::vector<int>& votes)
start: int tally =
key: int tally = std::accumulate(votes.begin(), votes.end(), 0);
accept: int tally = std::accumulate(votes.cbegin(), votes.cend(), 0);
accept: int tally = std::accumulate(std::begin(votes), std::end(votes), 0);
accept: int tally{std::accumulate(votes.begin(), votes.end(), 0)};
accept: int tally(std::accumulate(votes.begin(), votes.end(), 0));
accept: int tally = {std::accumulate(votes.begin(), votes.end(), 0)};
accept: auto tally = std::accumulate(votes.begin(), votes.end(), 0);
accept: int tally = 0; tally = std::accumulate(votes.begin(), votes.end(), 0);
accept: int tally; tally = std::accumulate(votes.begin(), votes.end(), 0);
accept: int tally = 0; tally = std::accumulate(votes.begin(), votes.end(), tally);
reject: int tally = std::accumulate(votes.begin(), votes.end()); => structure mismatch
reject: int tally = std::accumulate(votes, 0); => structure mismatch
reject: int tally = std::accumulate(votes.begin(), votes.end(), 0.0); => structure mismatch
reject: int tally = std::accumulate(votes.begin(), votes.end(), 1); => structure mismatch
reject: int tally = std::accumulate(votes.end(), votes.begin(), 0); => structure mismatch
reject: int tally = std::accumulate(votes.begin, votes.end, 0); => structure mismatch
reject: int tally = accumulate(votes.begin(), votes.end(), 0); => needs `std::`
reject: int tally = std::accumulate(votes.begin(), votes.end(), 0) => missing `;`
coach: \(\s*votes\.begin\s*\(\s*\)\s*,\s*votes\.end\s*\(\s*\)\s*\)\s*;?\s*$ => One thing is missing: the value to start from.
coach: accumulate\s*\(\s*votes\s*, => It wants two markers, not the row: begin and end.
coach: \b(begin|end)\s*, => begin and end are calls. They need their own ( ).
coach: ,\s*0?\.\d*f?\s*\) => This gives 14 too, but whole votes want a whole 0.
coach: ,\s*[1-9]\d*\s*\) => Before the first vote is counted, the total is nothing.
coach: accumulate\s*\(\s*votes\.end => First where to start, then where to stop.
coach: (=|[({])\s*accumulate => It lives in the toolbox: std::
coach: ^\s*int\s+tally\s*=\s*std::accumulate\s*\(\s*votes\.begin\(\)\s*,\s*votes\.end\(\)\s*,\s*0\s*\)\s*$ => One mark is missing at the very end.
miss: Fill this in: int tally = std::accumulate(start, stop, first value);
hint: Look at the pies.
says: 14 votes. The lemon tart wins again.
```

You can now sort a row, total it from the right start value, and read `begin()` and `end()`. Adding up a row is what <<qid:cpp_ama_08>> is about.

```checkpoint
predict: Mind the start value. What does this print?
  code:
    std::vector<double> kg(3, 1.5);
    std::cout << std::accumulate(
        kg.begin(), kg.end(), 0);
  answer: 3
  why: The total is an int. 0 + 1.5 is kept as 1, then 2.5 as 2, then 3.5 as 3.
choose: Where does `end()` point?
  ( ) At the last element | Then the last one would never be counted.
  (x) One place behind the last element | Yes. The work stops there.
  ( ) At index -1 | A row has no such place.
spot: The scales say 1.1, the program prints 0. Which line is to blame?
  code:
    std::vector<double> kg = {0.4, 0.7};
    double all = std::accumulate(
        kg.begin(), kg.end(), 0);
    std::cout << all;
  answer: 3
  why: The total starts from the int 0, so it drops what is behind the point. Start from 0.0.
  because: wrong result
  fixed: kg.begin(), kg.end(), 0.0);
```

## Addresses and pointers {#ama.pointers}

A card on the wall says: shelf 2. You cannot eat the card, although a new helper once tried. But it tells you where the bread is. And if somebody changes the bread on shelf 2, the card is still right.

Think of the computer's memory as one very long shelf with numbered places. Every box stands somewhere on it, and the number of its place is its [[address]]. Put an `&` in front of a name, and you get that number.

```cpp body id=card
int buns = 8;
int* p = &buns;
*p = 9;
std::cout << buns;
```

```output
9
```

The box `p` is a [[pointer]]. It holds no buns. It holds an address, like the card on the wall. Its type is `int*`, a pointer to an int. A star in front of the pointer means: go there. `*p` is the box at the other end, and going there is called [[dereference|dereferencing]].

```widget scene id=arrow follows=card
title: A box that holds the number of another box
step: buns gets a place in memory. Here it is place 2.
  line: 1
  row memory _ _ 8!new _ _
  label buns -> memory[2] new
step: p is a box as well, on place 4. What it holds is the number of the other place.
  line: 2
  row memory _ _ 8 _ 2!new
  label buns -> memory[2]
  label p -> memory[4] new
step: *p means: read the card first. It says 2.
  line: 3
  row memory _ _ 8 _ 2!read
  label buns -> memory[2]
  label p -> memory[4]
step: Then go to place 2 and store the 9 there.
  line: 3
  row memory _ _ 9!write _ 2
  label buns -> memory[2]
  label p -> memory[4]
step: Line 3 never mentioned the name buns, and yet its value is new.
  line: 4
  row memory _ _ 9!read _ 2
  label buns -> memory[2]
  label p -> memory[4]
  screen 9
```

Real addresses are much longer than 2, and they can differ from run to run. You hardly ever need the number itself. You only need to follow it.

Two signs do double duty here, so look at where they stand. Behind a type, `&` makes a reference and `*` makes a pointer. In front of a name, `&` asks for the address and `*` follows it. Between two numbers, the star is still plain old times. C++ is thrifty with its keyboard.

```widget predict id=eggs-by-post
prompt: What does this print?
code:
  int eggs = 6;
  int* p = &eggs;
  *p = 9;
  eggs += 1;
  std::cout << *p;
option: 9
  why: Something happens to eggs after that. p still leads to the same box.
option: 7
  why: The 9 went into eggs as well. There is only one box of eggs.
option: 10 (x)
  why: Yes. The names eggs and *p stand for the same box: 6, then 9, then 10.
```

### A card that says nowhere

A reference gets its box at once, and keeps it. A pointer may have none, and you can aim it at another box later. For "points at nothing" there is [[nullptr]]. Never follow that one. It is undefined behaviour, and most of the time the program stops on the spot. Ask first. And give every pointer a value at once, an address or `nullptr`. A bare `int* p;` holds neither, and asking will not help you.

```widget spot id=empty-card
title: Nobody home
prompt: This follows a pointer that points at nothing. In which line?
code:
  int trays = 5;
  int* p = nullptr;
  if (trays > 9) {
      p = &trays;
  }
  std::cout << *p;
answer: 6
why: 5 is not above 9, so p still holds nullptr when the star follows it.
why 2: Holding nullptr is fine. It is an honest "nothing yet".
why 4: This line would even help, but it does not run.
because: danger
fixed: if (p != nullptr) { std::cout << *p; }
```

### Walking along a row

C++ has an older kind of row, the [[built-in-array|built-in array]]. Its length is fixed when you write it, and there is no dot and no `push_back`. If you hand its name to a pointer, the pointer gets the address of the first element. From there, `p[1]` means one element further on:

```cpp body id=three-tins
int tins[3] = {5, 6, 7};
int* p = tins;
std::cout << p[0] << ' ' << p[2];
```

```output
5 7
```

```widget scene id=walk-pointer follows=three-tins
title: Counting on from where p points
step: p holds the address of the first tin.
  line: 2
  row tins 5 6 7
  label p -> tins[0] new
step: p[0] is no steps away. That is the same box as *p.
  line: 3
  row tins 5!read 6 7
  label p[0] -> tins[0]
step: p[2] is two elements further on. p itself has not moved.
  line: 3
  row tins 5 6 7!read
  label p -> tins[0]
  label p[2] -> tins[2]
  screen 5 7
```

This is [[pointer-indexing|indexing through a pointer]]. The pointer does not know where the row stops. So a function that takes a pointer to a row usually takes the length too. And a `const int*` lets it read the row, but not write in it.

You can now say what an address is, follow a pointer, and index through one. The last tier hands you its rows in this way. If you are curious, peek at <<qid:cpp_mas_08>> and <<qid:cpp_mas_09>>. They are a long way off, so wave and walk on.

```checkpoint
predict: What does this print?
  code:
    int x = 4;
    int y = 7;
    int* p = &x;
    *p = y;
    std::cout << x;
  answer: 7
  why: The pointer leads to x, so the 7 from y is stored in x.
choose: What does `&x` give you?
  ( ) A copy of x | A copy would be a new box. This is a number for a place.
  (x) The address of x | Yes. The place where the box stands.
  ( ) A second name for x | That takes an & behind a type. Here it stands in front of a name.
choose: p points to the first element of a row. What is `p[2]`?
  (x) The third element | Yes. Two further on from the first.
  ( ) The second element | p[1] is the second.
  ( ) The address of the third element | p[2] has already gone there. It is the element itself.
```

## Where std:: comes from {#ama.headers}

By now you have typed `std::` more often than your own name. Time to see where these tools live, and how to build a program without this page.

The tools are sorted into cupboards, and each cupboard has a [[header]]. It is the file you name in an `#include` line, and it tells the compiler which tools exist.

- `<iostream>` brings `std::cout`.
- `<vector>` and `<string>` bring the types of the same name.
- `<algorithm>` brings `std::sort` and `std::max`.
- `<numeric>` brings `std::accumulate`.

A whole program:

```cpp program id=flour-total
#include <iostream>
#include <numeric>
#include <vector>

int main() {
    std::vector<int> kg = {3, 4};
    std::cout << std::accumulate(
        kg.begin(), kg.end(), 0);
}
```

```output
7
```

The common slip is a forgotten header. Sometimes the program still works, because one header may bring in another. That is luck, and on another compiler it can run out. So name a header for each tool you use.

```widget spot id=empty-cupboard
title: A tool without a cupboard
prompt: Which line uses something that no header here has brought?
code:
  #include <iostream>
  #include <vector>
  int main() {
      std::vector<int> v = {2, 5};
      std::cout << v[0] << '\n';
      std::cout << std::accumulate(v.begin(), v.end(), 0);
  }
answer: 6
why: The tool std::accumulate lives in <numeric>, and nobody has opened that one. Add its #include line at the top.
why 4: <vector> is there, so this is fine.
why 5: <iostream> brought std::cout, and that is all this line needs.
```

### The family name

Two bakeries may sell a plum cake. So you ask for Miller's. `std` is such a family name, short for standard. The word for it is [[namespace]]. Read `std::cout` as "std's cout".

If you are tired of typing it, say once whom you mean. `using std::cout;` is a [[using-declaration|using declaration]]. Below it, `cout` alone will do, and every other name keeps its `std::`. You will also meet `using namespace std;`, which lets in the whole family at once. Then one of them may clash with yours. Better invite them one by one.

```widget cell id=call-me-cout
title: On first-name terms
given:
  using std::cout;
  int rye = 4;
  int spelt = 7;
task: In one statement, let std::max find the larger of rye and spelt, and print it. Thanks to the using line, cout may go without its std:: here.
ctx: fn void _q(int rye, int spelt)
key: cout << std::max(rye, spelt);
accept: cout << std::max(spelt, rye);
accept: cout << std::max(rye, spelt) << '\n';
accept: cout << std::max(rye, spelt) << "\n";
accept: cout << std::max(spelt, rye) << "\n";
accept: cout << std::max(spelt, rye) << '\n';
accept: cout << std::max({rye, spelt});
accept: cout << (std::max(rye, spelt));
accept: cout << std::max<int>(rye, spelt);
accept: int best = std::max(rye, spelt); cout << best;
reject: cout << max(rye, spelt); => needs `std::`
reject: cout << std::max(rye, spelt) => missing `;`
reject: cout << 7; => structure mismatch
reject: cout << spelt; => structure mismatch
reject: std::max(rye, spelt); => structure mismatch
reject: cout << std::max(rye spelt); => structure mismatch
reject: cout << std::max(rye); => structure mismatch
reject: cout << "std::max(rye, spelt)"; => structure mismatch
reject: cout << std::min(rye, spelt); => structure mismatch
coach: \busing\b[^;]*?(\n|$) => The using line needs its own ;
coach: (^|[^:\w])max\b => The using line invited cout, and nobody else.
coach: "\s*std => In quotes that is only text.
coach: \bmin\b => That finds the smaller one.
coach: ^\s*cout\s*<<\s*(7|spelt)\s*; => True today, but let the program find out.
coach: ^\s*std::max => It finds the 7, and tells nobody.
coach: \(\s*rye\s*\) => Larger than what? It needs two.
coach: ^\s*cout\s*<<\s*std::max\s*\(\s*(rye\s*,\s*spelt|spelt\s*,\s*rye)\s*\)\s*$ => One mark is missing at the very end.
miss: Fill this in: cout, the arrows, then std::max with both names.
hint: One of the two tools has a using line. The other has not.
says: 7. Only the name in the using line may drop its prefix.
```

### Building it at home

So far this page has checked your lines. On your own computer you can run them. Save the text in a file, say `main.cpp`. Open a command window in the same folder, a window where you type orders. One line calls the compiler: the [[build-command|build command]]. This one is for g++, which is free to install.

```widget anatomy id=build-line
title: One line builds the bakery
code: g++ -std=c++17 -Wall -Wextra main.cpp -o bakery
because: fragment
piece: g++ | the compiler | It reads your text and builds the program.
piece: -std=c++17 | the edition | Which C++ you write. This book uses the one from 2017.
piece: -Wall | warnings, please | Asks for more warnings.
piece: -Wextra | and then some | A few more on top.
piece: main.cpp | your text | The file to read.
piece: -o bakery | the name | What the finished program will be called.
```

The name `-Wall` sounds like all warnings. It is not, or nobody would have needed `-Wextra`. Turn both on. Afterwards `./bakery` runs your program on Linux or a Mac, and `.\bakery` on Windows.

You can now pick the header a name needs, and build a program yourself. In <<qid:cpp_ama_08>> you use a tool from `<numeric>`.

```checkpoint
choose: Which header brings `std::accumulate`?
  ( ) <algorithm> | A good guess. That one has std::sort and std::max.
  (x) <numeric> | Yes. The cupboard for sums.
  ( ) <vector> | That one brings the row, not the adding up.
choose: What does `-Wall` ask for?
  ( ) A faster program | It changes what the compiler tells you, not how fast the program is.
  (x) More warnings | Yes. And -Wextra asks for a few on top.
  ( ) A program without mistakes | Nobody sells that. Warnings are the next best thing.
spot: Which line does the compiler refuse?
  code:
    #include <iostream>
    int main() {
        std::cout << "Ham ";
        cout << "and eggs\n";
    }
  answer: 4
  why: There is no using line, so cout needs its std:: each time.
```

## Recap {#ama.recap}

You came in with single boxes. You leave with whole shelves.

- Braces list the elements, parentheses say how many: <<sec:cpp:ama.vectors|A row of boxes>>.
- `push_back` adds one at the end. A size never goes below 0: <<sec:cpp:ama.growing|Rows that grow>>.
- `+` joins strings, `find` looks for a character: <<sec:cpp:ama.strings|Text you can work with>>.
- `&` behind a type makes a second name: <<sec:cpp:ama.references|A second name for the same box>>.
- `auto` copies, `auto&` does not: <<sec:cpp:ama.range-for|Visiting every element>>.
- `end()` stands behind the last element: <<sec:cpp:ama.algorithms|Let the library do the loop>>.
- `*p` goes where `p` points: <<sec:cpp:ama.pointers|Addresses and pointers>>.
- Each tool has its header: <<sec:cpp:ama.headers|Where std:: comes from>>.

Try these next. The Amateur tier has ten questions, from <<qid:cpp_ama_01>> to <<qid:cpp_ama_10>>.
