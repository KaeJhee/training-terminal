## SQL cells {#beg.cells}

```widget cell id=rows
title: Three makes
code:
  SELECT 1 AS id, 'Honda' AS make
  UNION ALL SELECT 2, NULL
  UNION ALL SELECT 3, '<b>Ford</b>';
```

```widget cell id=forever
title: A query that never ends
code:
  WITH RECURSIVE n(x) AS (
    SELECT 1 UNION ALL SELECT x + 1 FROM n
  )
  SELECT COUNT(*) FROM n;
```

```widget cell id=long
title: A very long text
code:
  SELECT hex(zeroblob(1000000)) AS h, 7 AS n;
```

```widget cell id=many
title: Sixty rows
task: Count to 60.
code:
  WITH RECURSIVE n(x) AS (
    SELECT 1 UNION ALL
    SELECT x + 1 FROM n WHERE x < 60
  )
  SELECT x FROM n;
```
