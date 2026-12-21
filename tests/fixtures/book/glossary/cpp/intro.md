id: integer-division
term: integer division
also: whole-number division, truncation, ceiling division @ mas.constexpr
section: intro.division
def: Dividing one whole number by another drops everything after the point, so 7 / 2 is 3. Turn one side into a double first to keep the decimals.
example:
  int plates = 7 / 2;      // 3
  double each = 7.0 / 2;   // 3.5
see: remainder, static-cast

id: function
term: function
also: functions
section: intro.functions
def: A recipe with a name. It takes values, does some work and can hand one value back. You write it once and call it as often as you like.
kind: item
example:
  int perimeter(int w, int h) { return 2 * (w + h); }
  int fence = perimeter(3, 4);   // 14
see: parameter, return-value, void
