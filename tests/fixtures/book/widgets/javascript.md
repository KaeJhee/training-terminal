## JavaScript cells {#beg.cells}

```widget cell id=hello
task: Print the number 6.
code:
  console.log(2 + 3);
key: console.log(6);
expect: 6
hint: Change the 3.
```

```widget cell id=forever
title: A loop that never ends
code:
  while (true) {}
```

```widget cell id=many
title: Many lines
code:
  for (let i = 1; i <= 10000; i++) {
    console.log("line " + i);
  }
```

```widget cell id=words
title: Quotes in a text
code:
  console.log(`hi`);
```

```widget cell id=broken
title: A name that is not there
code:
  console.log("before");
  loaves();
```
