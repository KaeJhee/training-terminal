id: print
term: print
also: println
section: beg.printing
def: To show something on the screen. In Rust the name has a ! at its end.
example:
  println!("Open");       // Open
  println!("{}", 2 + 3);  // 5
see: variable

id: variable
term: variable
also: variables
section: beg.variables
def: A name for a value. It owns the value until you give it away.
example:
  let jars = 4;
  let more = jars + 1;   // 5
see: print
