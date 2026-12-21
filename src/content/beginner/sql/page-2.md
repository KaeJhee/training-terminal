# ASKING FOR COLUMNS

  A question to a table is a <<bold>>query<</bold>>. This
  one asks for a single column:

      <<amber>>SELECT<</amber>> name <<amber>>FROM<</amber>> tools;

      <<amber>>SELECT<</amber>>   show me
      name     this column
      <<amber>>FROM<</amber>>     look in
      tools    this table
      ;        the query ends here

  The answer is a small table too:

      name
      ------
      Jack
      Wrench
      Lamp

  A star asks for every column:

      <<amber>>SELECT<</amber>> * <<amber>>FROM<</amber>> tools;

  SELECT and FROM are <<bold>>keywords<</bold>>, words
  that SQL knows. Every letter has to be
  there. Capitals are only a habit: small
  letters work too, in keywords and in
  names.

  The order never changes: SELECT first,
  then FROM. A long query may run over
  several lines. The ; mark, a dot above
  a comma, says that it is complete.

  From here on you also ask the garage's
  own tables. The table tools is not one
  of them. Type <<teal>>schema<</teal>> at any time to see
  their names and their columns.
