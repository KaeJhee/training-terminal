id: null
term: NULL
also: IS NULL, IS NOT NULL
section: ama.null
def: The sign for a value that is not there. It is not 0, and not an empty text. A test such as = never says yes to it. Ask with IS NULL instead.
example:
  SELECT id FROM vehicles
  WHERE customer_id IS NULL;
see: where, equals
