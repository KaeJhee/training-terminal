id: truth
term: truth
section: quality.truth
lang: sql
def: The answers that you hold a check against, such as the papers that the customers signed. Without them you can count flags, but you cannot say whether they are right.
example:
  SELECT id FROM audit
  WHERE wrong;
see: positive, random-sample

id: positive
term: positive
section: quality.truth
lang: sql
def: The thing you look for. If you look for wrong slips, a wrong slip is the positive. The word is no praise. A report should always say what its positive is.
example:
  SELECT COUNT(*) FROM audit
  WHERE wrong;
see: true-positive, base-rate

id: true-positive
term: true positive
also: true positives
section: quality.truth
lang: sql
def: The check raised a flag, and the row really is what you look for. In short: caught.
example:
  SELECT id FROM audit
  WHERE flagged AND wrong;
see: false-positive, precision, recall

id: false-positive
term: false positive
also: false positives
section: quality.truth
lang: sql
def: The check raised a flag, but the row is in order. A false alarm. It costs the time of the person who looks into it.
example:
  SELECT id FROM audit
  WHERE flagged AND NOT wrong;
see: true-positive, precision

id: false-negative
term: false negative
also: false negatives
section: quality.truth
lang: sql
def: The row is what you look for, but it has no flag. It was missed. You only find such rows if you also look where the check was quiet.
example:
  SELECT id FROM audit
  WHERE wrong AND NOT flagged;
see: true-negative, recall

id: true-negative
term: true negative
also: true negatives
section: quality.truth
lang: sql
def: No flag, and nothing was the matter. Left alone, and rightly so. This is mostly the largest of the four boxes, and it flatters a check that says little.
example:
  SELECT COUNT(*) FROM audit
  WHERE NOT flagged
    AND NOT wrong;
see: false-negative, accuracy

id: confusion-matrix
term: confusion matrix
section: quality.truth
lang: sql
def: The table of the four counts: caught, false alarm, missed and left alone. All the other measures are worked out from it. Books differ in which side stands in the rows, so read the labels first.
example:
  SELECT flagged, wrong, COUNT(*)
  FROM audit
  GROUP BY flagged, wrong;
see: true-positive, precision, recall

id: accuracy
term: accuracy
section: quality.accuracy
lang: sql
def: The share of all answers that are right. If the thing you look for is rare, a check that never says anything has a high accuracy too. So put that lazy check beside it.
example:
  SELECT AVG(flagged = wrong)
  FROM audit;
see: base-rate, precision, recall

id: base-rate
term: base rate
section: quality.accuracy
lang: sql
def: How common the thing you look for is, among all rows. The lazy check that never raises a flag has 1 minus the base rate as its accuracy.
example:
  SELECT AVG(wrong) FROM audit;
see: accuracy, positive

id: precision
term: precision
section: quality.precision-recall
lang: sql
def: Of the rows with a flag, the share that deserved it. It says how far you can trust a flag, and nothing about what was missed. With no flags at all, it is not defined.
example:
  SELECT AVG(wrong) FROM audit
  WHERE flagged;
see: recall, false-positive, f1

id: recall
term: recall
section: quality.precision-recall
lang: sql
def: Of the rows that you look for, the share that has a flag. A check that flags everything has a full recall, so show the precision beside it.
example:
  SELECT AVG(flagged) FROM audit
  WHERE wrong;
see: precision, false-negative, f1

id: f1
term: F1
section: quality.cost
lang: python
def: One number made from precision P and recall R: 2PR / (P + R). It is low if one of the two is low. It treats both alike, so it does not know which mistake costs you more.
example:
  p, r = 0.75, 0.6
  print(round(2 * p * r
              / (p + r), 2))
see: precision, recall, limit

id: limit
term: limit
also: threshold
section: quality.cost
lang: python
def: The score from which on a row gets a flag. A lower one mostly catches more and raises more false alarms. Choose it by what the mistakes cost, and measure it on fresh rows. Other books say threshold.
example:
  scores, limit = [3, 2, 1, 0], 2
  print([s for s in scores
         if s >= limit])
see: precision, recall, f1

id: random-sample
term: random sample
also: random samples
section: quality.sample
lang: python
def: Some rows that chance has chosen, each with the same chance to be in. It lets you judge a pile by a handful. The first rows of a file are not one.
example:
  import random
  random.seed(4)
  ids = range(1, 21)
  print(random.sample(ids, 3))
see: seed, strata, wilson-interval

id: seed
term: seed
section: quality.sample
lang: python
def: The number from which a program starts its chance. The same seed gives the same draw, if the list is in the same order too. Another version of Python may still draw others, so keep the ids that you drew.
example:
  import random
  random.seed(7)
  print(random.randint(1, 6))
see: random-sample

id: strata
term: strata
also: stratum
section: quality.sample
lang: python
def: Piles that you draw from one by one, so that a small pile is not lost. Give each its own seed. One of them is a stratum. To speak about the whole, give each pile its weight again.
example:
  slips = ['W1', 'W2', 'P1']
  web = [s for s in slips
         if s[0] == 'W']
  print(web)
see: weight, random-sample

id: weight
term: weight
also: weights
section: quality.sample
lang: python
def: How many rows one checked row stands for. If you check 50 of 900, each stands for 18. Without weights, a pile that you looked at closely speaks too loudly.
example:
  print(900 / 50, 100 / 50)
see: strata, random-sample

id: wilson-interval
term: Wilson interval
section: quality.range
lang: python
def: A range for a share that you know from a random sample. Of many such 95 percent ranges, about 95 in 100 hold the true share, sometimes fewer if the sample is small. It knows only about luck: an unfair sample stays unfair.
example:
  # The low end, if all n fit.
  z, n = 1.96, 10
  print(round(
      1 / (1 + z * z / n), 2))
see: random-sample, recall

id: kappa
term: Cohen's kappa
also: kappa
section: quality.agree
lang: python
def: How far two people agree beyond luck. A 1 is full agreement, 0 is no more than luck. It can be low although they agree on nearly all, if one answer is rare. Show the agreement beside it.
example:
  agree, luck = 0.85, 0.6
  print(round((agree - luck)
              / (1 - luck), 3))
see: chance-agreement, truth

id: chance-agreement
term: agreement by luck
also: chance agreement
section: quality.agree
lang: python
def: The share on which two people would agree by chance alone. Each keeps their own share of yes and no, but throws dice for each row. Both say wrong, or both say right: work out the two shares, and add them.
example:
  a, b = 0.25, 0.3
  print(round(a * b
        + (1 - a) * (1 - b), 3))
see: kappa
