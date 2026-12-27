id: array
term: array
also: arrays, list of values, element, elements, square brackets
section: intro.arrays
def: Many values in a row under one name. They stand between square brackets, with commas between them. Each value is an element. The order stays as you wrote it.
example:
  const guests = ['Bell', 'Reed']
  console.log(guests[0])   // Bell
see: index, array-length

id: index
term: index
also: indexes, indices, position, last element
section: intro.arrays
def: The number of a room in an array, in square brackets. The count begins at 0, so index 1 is the second element. The last element has the index length minus 1.
example:
  const bells = ['desk', 'door']
  console.log(bells[1])   // door
see: array, array-length, undefined

id: array-length
term: length of an array
also: .length, count the elements
section: intro.length
def: The number of elements in an array. Write a dot and length behind its name, without round brackets. The last index is one less than the length.
example:
  const floors = [0, 1, 2]
  console.log(floors.length)   // 3
see: array, index, undefined

id: undefined
term: undefined
also: nothing there, out of range, one too far
section: intro.length
def: The value JavaScript gives you when there is nothing. You get it when you read an array out of range, one element too far for example, or a drawer that does not exist.
example:
  const floors = [0, 1, 2]
  console.log(floors[3])   // undefined
see: array-length, index, property

id: object
term: object
also: objects, dictionary, hash, nested data
section: intro.objects
def: A cabinet of labelled drawers: values that belong together, each with its own label. A drawer may hold an array or another object. That is nested data, and you open one drawer after the other.
example:
  const lift = { works: false }
  const hotel = { lift: lift }
  console.log(hotel.lift.works)   // false
see: property, array

id: property
term: property
also: properties, key, dot notation
section: intro.objects
def: One drawer of an object. Its label is the key, and behind the colon stands its value. Dot notation opens it: the object, a dot, the key.
example:
  const room = { beds: 2 }
  console.log(room.beds)   // 2
see: object, undefined

id: concatenation
term: concatenation
also: concatenate, joining texts
section: intro.text
def: To join texts with +. The result is one longer text. No spaces are added, so put them in the quote marks yourself.
example:
  console.log('Room ' + 7)   // Room 7
see: text-vs-number, template-literal

id: method-call
term: method call
also: methods, call a method
section: intro.text
def: A value, a dot, a name and round brackets. It asks the value to do something for you and gives you the result. Without the brackets nothing is done.
example:
  const sign = 'mind the step'
  console.log(sign.toUpperCase())
see: string-methods, function

id: string-methods
term: string methods
also: toUpperCase, toLowerCase, trim, string length
section: intro.text
def: What a text can do for you, such as toUpperCase, toLowerCase and trim. Each gives you a new text, and the old one stays the same. The string length, with .length, counts the letters, signs and spaces.
example:
  console.log('Tea'.toUpperCase())   // TEA
  console.log('Tea'.length)          // 3
see: method-call, string-literal

id: type-conversion
term: type conversion
also: convert, Number(), String()
section: intro.text
def: To make a value of another type out of a value. Number('12') gives the number 12, and String(12) gives the text '12'. When a text is not a number, as 'soap' or '12 beds', Number gives [[nan|NaN]]. An empty text gives 0.
example:
  console.log(Number('12') + 1)   // 13
  console.log(String(12) + 1)     // 121
see: text-vs-number, type

id: template-literal
term: template literal
also: template, templates, backtick, backticks, interpolation, ${}
section: intro.templates
def: A text between backticks, with holes in it. A hole begins with ${ and ends with }. Interpolation means that JavaScript works out what is in the hole and puts the value there.
example:
  const beds = 2
  console.log(`${beds} beds`)   // 2 beds
see: concatenation, expression

id: logical-operators
term: and, or, not (&&, ||, !)
also: &&, ||, !, logical operators, short circuit
section: intro.logic
def: && is true when both sides are. || needs only one. ! turns true and false round. Short circuit means that the right side is skipped when the left one has settled it.
example:
  console.log(true && false)   // false
  console.log(true || false)   // true
  console.log(!true)           // false
see: condition, truthy, boolean

id: conditional-operator
term: conditional operator (? :)
also: ? :, ternary, conditional operator
section: intro.logic
def: A question that gives one of two values. In front of ? stands the question. Then comes the value for yes, a colon, and the value for no.
example:
  const wet = true
  console.log(wet ? 'in' : 'out')   // in
see: if-statement, condition

id: truthy
term: truthy
also: falsy, counts as true, counts as false
section: intro.logic
def: A truthy value counts as true where a yes or no is wanted, for example in an if. A falsy one counts as false. 0, the empty text '' and undefined are falsy, and '0' is truthy.
example:
  console.log(0 ? 'yes' : 'no')     // no
  console.log('0' ? 'yes' : 'no')   // yes
see: boolean, condition, logical-operators

id: function
term: function
also: functions, function call, calling a function
section: intro.functions
def: A piece of program with a name. A function call, its name with round brackets, runs it. You write it once and call it as often as you like.
example:
  function wake(guest) {
    return 'Morning, ' + guest
  }
  console.log(wake('Bell'))   // Morning, Bell
see: parameter, return-value

id: parameter
term: parameter
also: parameters, argument, arguments
section: intro.functions
def: A box between the brackets of a function. It is filled when you call. The value you hand over is the argument. In twice(4), the 4 is the argument.
example:
  function twice(n) {
    return n + n
  }
  console.log(twice(4))   // 8
see: function, return-value

id: return-value
term: return value
also: return, returns, hand back, missing return
section: intro.functions
def: The value a function gives back with return. It takes the place of the call. return also ends the function. With a missing return you get undefined.
example:
  function beds(rooms) {
    return rooms * 2
  }
  console.log(beds(12))   // 24
see: function, undefined, console-log
