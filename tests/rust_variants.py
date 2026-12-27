#!/usr/bin/env python3
"""Rust grader cases beyond the per-question `qa` blocks.

Two groups:

  * BASIC: type ascriptions and comments (v4.0.5).
  * CORPUS: the 2026 audit's learner corpus — idiomatic answers that compile
    and satisfy the prompt, plus inputs that do not compile. Before the
    v4.0.6 grader repair only 8 of the 62 idiomatic answers were accepted
    and 6 of the 8 bad inputs were.

Each case is (qid, source, expect_ok, expect_msg_or_None[, reason]).
`reason` is required by tests/rust_compile_gate.py when a rejected case
compiles: it says why the grader rejects it anyway.
"""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from qa_harness import (  # noqa: E402
    TEMPLATE_PATH,
    canonical_form,
    extract_alt_library,
    extract_rust_questions,
    grade_pattern,
    mask_literals,
    unmask_literals,
)


def questions_by_id():
    template = TEMPLATE_PATH.read_text(encoding='utf-8')
    tiers = extract_rust_questions(template, extract_alt_library(template))
    out = {}
    for tier_qs in tiers.values():
        for q in tier_qs:
            out[q['id']] = q
    return out


BASIC = [
    ('rs_intro_01', 'let shop_open: bool = true;', True, None),
    ('rs_intro_01', 'let shop_open = true; // open', True, None),
    ('rs_intro_01', 'let shop_open = true; /* open */', True, None),
    ('rs_intro_01', 'let shop_open = true // open', False, 'missing `;`'),
    ('rs_intro_01', 'let shop_open: bool = true', False, 'missing `;`'),
    ('rs_intro_02', 'let mut counter: i32 = 0;', True, None),
    ('rs_ama_02', 'let greeting = String::from("Hello");', True, None),
    ('rs_ama_02', 'let greeting: String = String::from("Hello");', True, None),
    ('rs_exp_10', 'fn parse_lr(s: &str) -> Result<f64, std::num::ParseFloatError> { let v: f64 = s.parse()?; Ok(v) }', True, None),
    ('rs_mas_06', 'let x: i32 = 42; let p = &x as *const i32; let y = unsafe { *p };', True, None),
    ('rs_mas_08', 'let layers: Vec<Box<dyn Fn(f64) -> f64>> = vec![Box::new(|x: f64| x * 2.0)];', True, None),
    # Annotations are checked against the type the code has (binding_types /
    # closure_types), not dropped.
    ('rs_int_06', 'let ss: f64 = xs.iter().map(|x: &_| x * x).sum();', True, None),
    ('rs_int_07', 'let total: f64 = xs.iter().fold(0.0, |acc, x: &f64| acc + x);', True, None),
    ('rs_int_05', 'let positive = weights.iter().filter(|&w: &&f64| *w > 0.0).count();', True, None),
    ('rs_int_04', 'let doubled = xs.iter().map(|x: &i32| x * 2).collect::<Vec<i32>>();', True, None),
    ('rs_int_08', 'let weights = vec![0.1, 0.2, 0.3]; let print_weights: _ = move || println!("{:?}", weights); print_weights();', True, None),
    ('rs_ama_04', 'let maybe_first: Option<u8> = Some(42);', True, None),
    ('rs_mas_10', 'let dot: f64 = a.iter().zip(b.iter()).map(|(x, y): (f64, f64)| x * y).sum();', False, 'closure parameter type'),
    ('rs_int_10', 'let scaled: Vec<f64> = logits.iter().map(|x: &&f64| x * scale).collect();', False, 'closure parameter type'),
    ('rs_int_03', 'let total: _ = xs.iter().sum();', False, 'missing `i32`'),
    ('rs_int_08', 'let weights: Vec<f32> = vec![0.1, 0.2, 0.3]; let print_weights = move || println!("{:?}", weights); print_weights();', False, 'type of `weights` should be `Vec<f64>`', 'the prompt asks for a Vec<f64>'),
]

# The audit's idiomatic, compiling answers.
CORPUS_OK = [
    ('rs_intro_02', 'let mut counter = 0u32;'),
    ('rs_intro_03', 'let rate = 0.0_f64;'),
    ('rs_intro_03', 'let rate: f64 = 0.;'),
    ('rs_intro_06', "let shop_name: &'static str = \"Terminal Auto\";"),
    ('rs_intro_07', 'if cost > 1000 { println!("High") } else { println!("Low") }'),
    ('rs_intro_07', 'if cost > 1000 {\n    println!("High");\n} else {\n    println!("Low");\n}'),
    ('rs_intro_08', 'fn double(x: i32) -> i32 { 2 * x }'),
    ('rs_intro_08', 'fn double(x: i32) -> i32 { return x * 2 }'),
    ('rs_ama_01', 'let mut scores = Vec::new(); scores.push(5);'),
    ('rs_ama_01', 'let mut scores = Vec::<i32>::new(); scores.push(5);'),
    ('rs_ama_01', 'let mut scores: Vec<i32> = Vec::new();\nscores.push(5);'),
    ('rs_ama_02', 'let greeting = String::from("Hello");'),
    ('rs_ama_02', 'let greeting = "Hello".to_string();'),
    ('rs_ama_02', 'let greeting: String = "Hello".into();'),
    ('rs_ama_05', 'if let Some(c) = confidence { println!("conf: {}", c) }'),
    ('rs_ama_05', 'if let Some(c) = confidence { println!("conf: {c}"); }'),
    ('rs_ama_06', 'let label = match kind { None => "none", Some(_) => "some" };'),
    ('rs_ama_08', 'let score = prediction.unwrap_or(0.);'),
    ('rs_int_02', 'fn add_five(items: &mut Vec<i32>) { items.push(5) }'),
    ('rs_int_03', 'let total = xs.iter().sum::<i32>();'),
    ('rs_int_04', 'let doubled = xs.iter().map(|x| x * 2).collect::<Vec<i32>>();'),
    ('rs_int_04', 'let doubled: Vec<i32> = xs.iter().map(|x| 2 * x).collect();'),
    ('rs_int_04', 'let doubled: Vec<_> = xs.iter().map(|x| x * 2).collect();'),
    ('rs_int_05', 'let positive = weights.iter().filter(|&&w| w > 0.0).count();'),
    ('rs_int_05', 'let positive = weights.iter().filter(|w| **w > 0.0).count();'),
    ('rs_int_05', 'let positive: usize = weights.iter().filter(|&&w| w > 0.0).count();'),
    ('rs_int_06', 'let ss: f64 = xs.iter().map(|x| x * x).sum();'),
    ('rs_int_06', 'let ss = xs.iter().map(|x| x * x).sum::<f64>();'),
    ('rs_int_06', 'let ss: f64 = xs.iter().map(|x| x.powi(2)).sum();'),
    ('rs_int_07', 'let total: f64 = xs.iter().fold(0.0, |acc, x| acc + x);'),
    ('rs_int_08', 'let weights = vec![0.1, 0.2, 0.3];\nlet print_weights = move || println!("{weights:?}");\nprint_weights();'),
    ('rs_int_08', 'let weights = vec![0.1, 0.2, 0.3];\nlet print_weights = move || { println!("{:?}", weights); };\nprint_weights();'),
    ('rs_int_09', 'let high = scores.iter().filter(|&&s| s > 0.5).count();'),
    ('rs_int_10', 'let scaled: Vec<f64> = logits.iter().map(|x| x * scale).collect();'),
    ('rs_exp_01', 'pub trait Greeter { fn greet(&self) -> String; }'),
    ('rs_exp_03', 'fn identity<T>(value: T) -> T { value }'),
    ('rs_exp_04', "struct Doc<'a> { content: &'a str }"),
    ('rs_exp_04', "pub struct Doc<'a> { pub text: &'a str }"),
    ('rs_exp_05', 'fn same_type<T: Copy>(x: T, y: T) -> (T, T) { (x, y) }'),
    ('rs_exp_05', 'fn same_type<T>(a: T, b: T) -> (T, T) where T: Copy { (a, b) }'),
    ('rs_exp_07', 'fn larger<T>(a: T, b: T) -> T where T: Copy + PartialOrd { if a > b { a } else { b } }'),
    ('rs_exp_09', 'impl Iterator for EpochIter { type Item = usize; fn next(&mut self) -> Option<Self::Item> { if self.current < self.max { let epoch = self.current; self.current += 1; Some(epoch) } else { None } } }'),
    ('rs_exp_09', 'impl Iterator for EpochIter { type Item = usize; fn next(&mut self) -> Option<usize> { if self.current >= self.max { return None; } self.current += 1; Some(self.current - 1) } }'),
    ('rs_exp_10', 'fn parse_lr(s: &str) -> Result<f64, std::num::ParseFloatError> { Ok(s.parse()?) }'),
    ('rs_exp_10', 'fn parse_lr(s: &str) -> Result<f64, std::num::ParseFloatError> { let lr = s.parse()?; Ok(lr) }'),
    ('rs_exp_10', 'fn parse_lr(s: &str) -> Result<f64, std::num::ParseFloatError> { let v = s.parse::<f64>()?; Ok(v) }'),
    ('rs_exp_10', 'fn parse_lr(s: &str) -> Result<f64, std::num::ParseFloatError> { let v: f64 = s.parse()?; Ok(v) }'),
    ('rs_mas_03', 'let layer: Box<dyn Activation> = Box::new(Relu {});'),
    ('rs_mas_04', 'use std::rc::Rc;\nlet table = Rc::new(vec![0.1, 0.2]);\nlet table_ref = Rc::clone(&table);'),
    ('rs_mas_04', 'let table: Rc<Vec<f64>> = Rc::new(vec![0.1, 0.2]); let table_ref = Rc::clone(&table);'),
    ('rs_mas_05', 'use std::sync::Arc;\nlet weights = Arc::new(vec![0.5, 0.6]);'),
    ('rs_mas_06', 'let x = 42;\nlet p = &x as *const i32;\nlet y = unsafe { *p };'),
    ('rs_mas_06', 'let x: i32 = 42; let p = &x as *const i32; let y = unsafe { *p };'),
    ('rs_mas_07', '#[unsafe(no_mangle)]\npub extern "C" fn relu(x: f64) -> f64 { if x > 0.0 { x } else { 0.0 } }'),
    ('rs_mas_07', '#[no_mangle]\npub extern "C" fn relu(x: f64) -> f64 { if x > 0.0 { x } else { 0.0 } }'),
    ('rs_mas_08', 'let layers: Vec<Box<dyn Fn(f64) -> f64>> = vec![Box::new(|x: f64| x * 2.0)];'),
    ('rs_mas_09', 'let predicted = logits.iter().enumerate().max_by(|a, b| a.1.partial_cmp(b.1).unwrap()).map(|(i, _)| i);'),
    ('rs_mas_09', 'let predicted = logits.iter().enumerate().max_by(|(_, a), (_, b)| a.partial_cmp(b).unwrap()).map(|(i, _)| i);'),
    ('rs_mas_10', 'let dot: f64 = a.iter().zip(b).map(|(x, y)| x * y).sum();'),
    ('rs_mas_10', 'let dot = a.iter().zip(b.iter()).map(|(x, y)| x * y).sum::<f64>();'),
    ('rs_mas_10', 'let dot: f64 = a.iter().zip(b.iter()).map(|(x, y)| x * y).sum();'),
]

# Corpus answers that compile but are still rejected, with the reason.
CORPUS_INTENTIONAL = [
    ('rs_mas_07', 'pub extern "C" fn relu(x: f64) -> f64 { x.max(0.0) }', 'missing `if x > 0.0`',
     'same result, but the prompt specifies the if/else body'),
    ('rs_exp_10', 'fn parse_lr(s: &str) -> Result<f64, std::num::ParseFloatError> { let v = s.parse().unwrap(); Ok(v) }',
     'missing `?`', 'panics on bad input; the prompt asks for ? to propagate the error'),
]

# Corpus inputs that do not compile.
CORPUS_BAD = [
    # The message names what is wrong, not the sign beside it.
    ('rs_intro_05', 'let values = vec![1 2 3];', 'first difference near `2`'),
    ('rs_intro_05', 'let values: Vec<i32> = vec![1 2 3];', 'first difference near `2`'),
    ('rs_intro_03', 'let rate: f64 = 0;', 'first difference near `0`'),
    ('rs_int_05', 'let positive = weights.iter().filter(|&w| w > 0.0).count();', 'wrong borrow syntax'),
    ('rs_int_05', 'let positive = weights.iter().filter(|w| *w > 0.0).count();', 'wrong borrow syntax'),
    ('rs_int_09', 'let high = scores.iter().filter(|&s| s > 0.5).count();', 'wrong borrow syntax'),
    ('rs_int_06', 'let ss: f64 = xs.iter().map(|&&x| x * x).sum();', 'wrong borrow syntax'),
    ('rs_int_07', 'let total: f64 = xs.iter().fold(0.0, |acc, &&x| acc + x);', 'wrong borrow syntax'),
    ('rs_int_10', 'let scaled: Vec<f64> = logits.iter().map(|&&x| x * scale).collect();', 'wrong borrow syntax'),
    ('rs_ama_02', 'let greeting: String = String::from("Hello")', 'missing `;`'),
    ('rs_ama_02', 'let greeting = "Hello".into();', 'structure mismatch'),
    ('rs_int_04', 'let doubled = xs.iter().map(|x| x * 2).collect();', 'needs its type'),
    ('rs_ama_03', 'let count: i32 = items.len();', 'type of `count`'),
]

# Attributes, comments, `pub`, `use` and white space (v5 chunk 11). What the
# engine drops before it compares must be real Rust: the compile gate builds
# every line of the first list, and refuses every line of the second.
LEX_OK = [
    ('rs_intro_01', '#[allow(unused_variables)]\nlet shop_open = true;'),
    ('rs_intro_01', '#[allow(unused_variables, unused_mut)] let shop_open = true;'),
    ('rs_intro_01', '#[allow(unused, reason = "a demo")] let shop_open = true;'),
    ('rs_intro_01', '#[expect(unused_variables)] #[warn(clippy::all)] let shop_open = true;'),
    ('rs_intro_01', '#![allow(unused)]\nlet shop_open = true;'),
    ('rs_intro_01', '#[rustfmt::skip] #[must_use] let shop_open = true;'),
    ('rs_intro_01', '/* a /* b */ c */ let shop_open = true;'),
    ('rs_intro_01', 'let shop_open = true; /* open /* all day */ */ // yes'),
    ('rs_intro_01', '/***/ let /**/ shop_open = true;'),
    ('rs_intro_08', '#[inline]\npub fn double(x: i32) -> i32 { x * 2 }'),
    ('rs_intro_08', '#[inline(always)] #[must_use] pub(crate) fn double(x: i32) -> i32 { x * 2 }'),
    ('rs_intro_08', '/// Twice x.\n#[cold]\nfn double(x: i32,) -> i32 { x * 2 }'),
    ('rs_intro_08', '#[doc = "Twice x."] #[deprecated] fn double(x: i32) -> i32 { x * 2 }'),
    ('rs_intro_10', 'let position = ( 3 , 5 , );'),
    ('rs_ama_01', 'use std::vec::Vec;\nlet mut scores: Vec<i32> = Vec :: new(); scores . push(5);'),
    ('rs_exp_01', 'trait Greeter { #[must_use] fn greet(&self) -> String; }'),
    ('rs_exp_02', 'impl Greeter for Person { #[inline] fn greet(&self) -> String { String::from("hi") } }'),
    ('rs_exp_04', "#[derive(Debug)]\nstruct Doc<'a> { text: &'a str }"),
    ('rs_exp_04', "#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Default)]\n#[allow(dead_code)]\npub struct Doc<'a> { #[allow(dead_code)] pub(crate) text: &'a str }"),
    ('rs_exp_04', "#[repr(C)] #[non_exhaustive] #[must_use] struct Doc<'a> { text: &'a str, }"),
    ('rs_mas_04', 'use std::{rc::Rc, fmt};\nlet table = Rc::new(vec![0.1, 0.2]);\nlet table_ref = Rc::clone(&table);'),
]

LEX_BAD = [
    ('rs_intro_01', '#[x] let shop_open = true;', '`#[x]` does not belong here'),
    ('rs_intro_01', '#![x] let shop_open = true;', '`#![x]` does not belong here'),
    ('rs_intro_01', '#[inline] let shop_open = true;', 'does not belong here'),
    ('rs_intro_01', '#[derive(Debug)] let shop_open = true;', 'does not belong here'),
    ('rs_intro_01', 'let #[allow(unused)] shop_open = true;', 'does not belong here'),
    ('rs_intro_01', 'let shop_open = #[allow(unused)] true;', 'does not belong here'),
    ('rs_intro_01', 'let shop_open = true; #[allow(unused)]', 'does not belong here'),
    ('rs_intro_01', '#[allow(3)] let shop_open = true;', 'does not belong here'),
    ('rs_intro_01', '#[cfg(test)] let shop_open = true;', 'does not belong here', 'the line is only there in a test build'),
    ('rs_intro_01', 'let shop_open = true; /*', 'never ends'),
    ('rs_intro_01', 'let shop_open = true; /* open', 'never ends'),
    ('rs_intro_01', '/* a /* b */ let shop_open = true;', 'never ends'),
    ('rs_intro_01', 'let shop_open = true; */', 'missing `;`'),
    ('rs_intro_01', 'let shop_open: = true;', 'structure mismatch'),
    ('rs_intro_01', 'pub let shop_open = true;', 'structure mismatch'),
    ('rs_intro_01', 'use x; let shop_open = true;', 'structure mismatch'),
    ('rs_intro_01', 'let shop_open = = true;', 'structure mismatch'),
    ('rs_intro_03', 'let rate: f64 = 0. 0;', 'structure mismatch'),
    ('rs_intro_03', 'let rate: f64 = 0 .0;', 'structure mismatch'),
    ('rs_intro_08', '#[derive(Debug)] fn double(x: i32) -> i32 { x * 2 }', 'does not belong here'),
    ('rs_intro_08', '#[inline(often)] fn double(x: i32) -> i32 { x * 2 }', 'does not belong here'),
    ('rs_intro_08', '#[test] fn double(x: i32) -> i32 { x * 2 }', 'does not belong here', 'the function is only there in a test build'),
    ('rs_intro_08', 'fn double(pub x: i32) -> i32 { x * 2 }', 'structure mismatch'),
    ('rs_intro_08', 'fn double(x: i32) - > i32 { x * 2 }', 'missing `->`'),
    ('rs_intro_09', 'let label = match n { 1 => "one", 2 => "two", _ => "many"; };', 'structure mismatch'),
    ('rs_intro_09', 'let label = match n { 1 = > "one", 2 => "two", _ => "many" };', 'missing `1 =>`'),
    ('rs_ama_01', 'let mut scores: Vec<i32> = Vec: :new(); scores.push(5);', 'missing `Vec::new()`'),
    ('rs_ama_01', 'let mut scores: Vec<i32> = Vec::new(,); scores.push(5);', 'missing `Vec::new()`'),
    ('rs_exp_04', "#[derive(Copy)] struct Doc<'a> { text: &'a str }", 'does not belong here'),
    ('rs_exp_04', "#[derive(Debug, Debug)] struct Doc<'a> { text: &'a str }", 'does not belong here'),
    ('rs_exp_04', "#[derive(Shiny)] struct Doc<'a> { text: &'a str }", 'does not belong here'),
    ('rs_exp_04', "struct Doc<'a> { text: pub &'a str }", 'structure mismatch'),
]

# `return` and the comma at the end of a block (v5 chunk 11). `return e` reads as `e` only at the tail of
# a function or closure, and a comma before `}` goes only in a list of fields, variants or arms.
RETURN_OK = [
    ('rs_intro_08', 'fn double(x: i32) -> i32 { return x * 2; }'),
    ('rs_int_04', 'let doubled: Vec<i32> = xs.iter().map(|x| { return x * 2; }).collect();'),
    ('rs_exp_02', 'impl Greeter for Person { fn greet(&self) -> String { return String::from("hi"); } }'),
    ('rs_exp_04', "struct Doc<'a> { text: &'a str, }"),
    ('rs_exp_07', 'fn larger<T: Copy + PartialOrd>(a: T, b: T) -> T { if a > b { a } else { return b; } }'),
    ('rs_exp_07', 'fn larger<T: Copy + PartialOrd>(a: T, b: T) -> T { return if a > b { a } else { b }; }'),
    ('rs_ama_06', 'let label = match kind { Some(_) => "some", None => "none", };'),
]

RETURN_BAD = [
    ('rs_intro_07', 'if cost > 1000 { println!("High"), } else { println!("Low"), }', 'structure mismatch'),
    ('rs_intro_08', 'fn double(x: i32) -> i32 { x * 2, }', 'structure mismatch'),
    ('rs_intro_08', 'fn double(x: i32) -> i32 { return x * 2, }', 'structure mismatch'),
    ('rs_ama_07', 'fn load() -> Result<i32, String> { return Ok(42), }', 'structure mismatch'),
    ('rs_int_04', 'let doubled: Vec<i32> = xs.iter().map(|x| { x * 2, }).collect();', 'structure mismatch'),
    ('rs_exp_02', 'impl Greeter for Person { return fn greet(&self) -> String { String::from("hi") } }', 'structure mismatch'),
    ('rs_exp_02', 'impl Greeter for Person { fn greet(&self) -> String { String::from("hi") }, }', 'structure mismatch'),
    ('rs_exp_04', "struct Doc<'a> { return text: &'a str }", 'structure mismatch'),
    ('rs_exp_06', 'trait Activation { fn apply(&self, x: f64) -> f64; return fn name(&self) -> &str { "activation" } }', 'structure mismatch'),
    ('rs_exp_07', 'fn larger<T: Copy + PartialOrd>(a: T, b: T) -> T { if a > b { a } return else { b } }', 'structure mismatch'),
    ('rs_exp_08', 'impl Accumulator { return fn add(&mut self, x: f64) { self.total += x; } }', 'structure mismatch'),
]

# The other way round, and what no pass may swallow (v5 second blast). `a < b` reads as `b > a` where both
# are plain operands. The mirrored `else` is not the same: a NaN takes the other branch.
FLIP_OK = [
    ('rs_intro_07', 'if 1000 < cost { println!("High"); } else { println!("Low"); }'),
    ('rs_int_05', 'let positive = weights.iter().filter(|&&w| 0.0 < w).count();'),
    ('rs_int_05', 'let positive = weights.iter().filter(|w| 0.0 < **w).count();'),
    ('rs_int_09', 'let high = scores.iter().filter(|&&s| 0.5 < s).count();'),
    ('rs_exp_07', 'fn larger<T: Copy + PartialOrd>(a: T, b: T) -> T { if b < a { a } else { b } }'),
    ('rs_exp_09', 'impl Iterator for EpochIter { type Item = usize; fn next(&mut self) -> Option<usize> { if self.max > self.current { let e = self.current; self.current += 1; Some(e) } else { None } } }'),
    ('rs_mas_07', 'pub extern "C" fn relu(x: f64) -> f64 { if 0.0 < x { x } else { 0.0 } }'),
    ('rs_mas_04', 'use std::rc::{Rc, Weak}; let table = Rc::new(vec![0.1, 0.2]); let table_ref = Rc::clone(&table);'),
]

FLIP_BAD = [
    ('rs_intro_07', 'if 1000 > cost { println!("High"); } else { println!("Low"); }', None, 'asks the opposite'),
    ('rs_intro_07', 'if 1000 <= cost { println!("High"); } else { println!("Low"); }', None, 'lets 1000 in'),
    ('rs_intro_07', 'if 1000 < < cost { println!("High"); } else { println!("Low"); }', None),
    ('rs_int_05', 'let positive = weights.iter().filter(|w| 0.0 < *w).count();', None),
    ('rs_int_05', 'let positive = weights.iter().filter(|&&w| 0 < w).count();', None),
    ('rs_exp_07', 'fn larger<T: Copy + PartialOrd>(a: T, b: T) -> T { if a < b { b } else { a } }', None, 'with a NaN it hands back a, not b'),
    ('rs_mas_07', 'pub extern "C" fn relu(x: f64) -> f64 { if x <= 0.0 { 0.0 } else { x } }', None, 'a NaN comes back as NaN, not as 0.0'),
    ('rs_intro_04', 'println!("Shop open"};', 'a bracket has no partner'),
    ('rs_intro_07', 'if cost > 1000 { println!("High"] } else { println!("Low") }', 'a bracket has no partner'),
    ('rs_exp_04', "struct Doc<'a> { type: &'a str }", 'structure mismatch'),
    ('rs_exp_05', 'fn same_type<T>(a: T, b: T) -> (T, T) where =T: Copy { (a, b) }', None),
    ('rs_mas_04', 'use std::sync::Rc; let table = Rc::new(vec![0.1, 0.2]); let table_ref = Rc::clone(&table);', 'structure mismatch'),
    ('rs_mas_05', 'use std::*sync::Arc; let weights = Arc::new(vec![0.5, 0.6]);', 'structure mismatch'),
]

# A comma in front of `]` ends a list of values. In a type, in an index and around an attribute it is no Rust.
# `return` hands back one value: in front of an `if` that more lines follow, it is another program.
EPOCH = 'impl Iterator for EpochIter { type Item = usize; fn next(&mut self) -> Option<usize> { %s } }'
COMMA_OK = [
    ('rs_mas_04', 'use std::rc::Rc; let table = Rc::new(vec![0.1, 0.2,]); let table_ref = Rc::clone(&table);'),
    ('rs_intro_05', 'let values: Vec<i32> = vec![1, 2, 3,];'),
    ('rs_intro_08', 'pub(self) fn double(x: i32,) -> i32 { x * 2 }'),
    ('rs_mas_08', 'let layers: Vec<Box<dyn Fn(f64) -> f64>> = vec![Box::new(|x| x * 2.0),];'),
    ('rs_exp_09', EPOCH % 'if self.current >= self.max { return None; } self.current += 1; return Some(self.current - 1);'),
    ('rs_exp_07', 'fn larger<T: Copy + PartialOrd>(a: T, b: T) -> T { return if a > b { a } else { b } }'),
]
COMMA_BAD = [
    ('rs_int_01', 'fn count(items: &[i32,]) -> usize { items.len() }', None),
    ('rs_int_01', 'fn count(items: &[i32, ]) -> usize { items.len() }', None),
    ('rs_intro_08', 'pub(crate,) fn double(x: i32) -> i32 { x * 2 }', None),
    ('rs_intro_08', 'pub(cra,te) fn double(x: i32) -> i32 { x * 2 }', None),
    ('rs_exp_04', "struct Doc<'a> { pub(creat) text: &'a str }", None),
    ('rs_mas_04', 'use std::rc::{,Rc}; let table = Rc::new(vec![0.1, 0.2]); let table_ref = Rc::clone(&table);', None),
    ('rs_mas_07', '#[no_mangle,] pub extern "C" fn relu(x: f64) -> f64 { if x > 0.0 { x } else { 0.0 } }', None),
    ('rs_mas_07', '#[unsafe(no_mangle,)] pub extern "C" fn relu(x: f64) -> f64 { if x > 0.0 { x } else { 0.0 } }', None),
    ('rs_mas_07', '#[unsafe(no_mangle ,)] pub extern "C" fn relu(x: f64) -> f64 { if x > 0.0 { x } else { 0.0 } }', None),
    ('rs_mas_07', '# [ unsafe ( no_mangle, ) ] pub extern "C" fn relu(x: f64) -> f64 { if x > 0.0 { x } else { 0.0 } }', None),
    ('rs_intro_08', 'pub ( crate, ) fn double(x: i32) -> i32 { x * 2 }', None),
    ('rs_mas_07', '#[unsafe(no_mangle),] pub extern "C" fn relu(x: f64) -> f64 { if x > 0.0 { x } else { 0.0 } }', None),
    ('rs_intro_05', 'let values: Vec<i32> = vec![1, 2, 3,,];', None),
    ('rs_exp_09', EPOCH % 'return if self.current >= self.max { return None; } self.current += 1; Some(self.current - 1)', None),
    ('rs_exp_09', EPOCH % 'if self.current >= self.max { return None; } return self.current += 1; Some(self.current - 1)', None),
]

# The last comma in every other kind of list: type parameters and arguments, parameters, calls, macros, closures,
# patterns, tuples, `where` (v5 leftovers, 29). Then the commas next door that are no Rust.
LARGER = 'fn larger%s(a: T, b: T%s) -> T%s { if a > b { a } else { b } }'
COMMA_OK += [
    ('rs_exp_07', 'fn larger<T: Copy + PartialOrd,>(a: T, b: T,) -> T { if a > b { a } else { b } }'),
    ('rs_exp_07', LARGER % ('<T: Copy + PartialOrd , >', '\n', '')),
    ('rs_exp_07', LARGER % ('<T,>', ',', ' where T: PartialOrd + Copy,')),
    ('rs_exp_03', 'fn identity<T,>(x: T,) -> T { x }'),
    ('rs_exp_04', "struct Doc<'a,> { text: &'a str, }"),
    ('rs_exp_05', 'fn same_type<T: Copy,>(a: T, b: T,) -> (T, T,) { (a, b,) }'),
    ('rs_exp_05', 'fn same_type<T,>(a: T, b: T,) -> (T, T,) where T: Copy, { (a, b,) }'),
    ('rs_exp_02', 'impl Greeter for Person { fn greet(&self,) -> String { String::from("hi",) } }'),
    ('rs_exp_08', 'impl Accumulator { fn add(&mut self, x: f64,) { self.total += x; } }'),
    ('rs_exp_09', EPOCH.replace('<usize>', '<Self::Item,>') % 'if self.current < self.max { let e = self.current; self.current += 1; Some(e,) } else { None }'),
    ('rs_exp_10', 'fn parse_lr(s: &str,) -> Result<f64, std::num::ParseFloatError,> { let v = s.parse::<f64,>()?; Ok(v,) }'),
    ('rs_intro_04', 'println!("Shop open",);'),
    ('rs_intro_05', 'let values: Vec<i32,>= vec![1, 2, 3,];'),
    ('rs_intro_10', 'let position: (i32, i32,) = (3, 5,);'),
    ('rs_ama_01', 'let mut scores = Vec::<i32,>::new(); scores.push(5,);'),
    ('rs_ama_05', 'if let Some(c,) = confidence { println!("conf: {}", c,); }'),
    ('rs_ama_06', 'let label = match kind { Some(_,) => "some", None => "none", };'),
    ('rs_ama_07', 'fn load() -> Result<i32, String,> { Ok(42,) }'),
    ('rs_int_01', 'fn count(items: &Vec<i32,>,) -> usize { items.len() }'),
    ('rs_int_01', 'fn count(items: &[i32],) -> usize { items.len() }'),
    ('rs_int_03', 'let total = xs.iter().sum::<i32,>();'),
    ('rs_int_04', 'let doubled: Vec<_,> = xs.iter().map(|x,| x * 2,).collect();'),
    ('rs_int_04', 'let doubled = xs.iter().map(|x: &i32,| x * 2,).collect::<Vec<i32,>,>();'),
    ('rs_int_05', 'let positive = weights.iter().filter(|&&w,| w > 0.0,).count();'),
    ('rs_int_07', 'let total: f64 = xs.iter().fold(0.0, |acc, &x,| acc + x,);'),
    ('rs_mas_03', 'let layer: Box<dyn Activation,> = Box::new(Relu,);'),
    ('rs_mas_08', 'let layers: Vec<Box<dyn Fn(f64,) -> f64,>,> = vec![Box::new(|x,| x * 2.0,),];'),
    ('rs_mas_09', 'let predicted = logits.iter().enumerate().max_by(|(_, a,), (_, b,),| a.total_cmp(b,),).map(|(i, _,),| i,);'),
    ('rs_mas_10', 'let dot: f64 = a.iter().zip(b.iter(),).map(|(x, y,): (&f64, &f64,),| x * y,).sum();'),
]
COMMA_BAD += [
    ('rs_exp_07', LARGER % ('<T: Copy + PartialOrd,,>', '', ''), None),
    ('rs_exp_07', LARGER % ('<T: Copy + PartialOrd, ,>', '', ''), None),
    ('rs_exp_07', LARGER % ('<,T: Copy + PartialOrd>', '', ''), None),
    ('rs_exp_07', LARGER % ('<T: Copy, + PartialOrd>', '', ''), None),
    ('rs_exp_07', LARGER % ('<T: Copy + PartialOrd>,', '', ''), None),
    ('rs_exp_07', LARGER % ('<T: Copy + PartialOrd>', ',,', ''), None),
    ('rs_exp_07', LARGER % ('<T: Copy + PartialOrd>', '', ','), None),
    ('rs_exp_07', LARGER % ('<T>', '', ' where T: Copy + PartialOrd,,'), None),
    ('rs_exp_07', LARGER % ('<T>', '', ' where , T: Copy + PartialOrd'), None),
    ('rs_exp_07', (LARGER % ('<T: Copy + PartialOrd>', '', '')).replace('a > b', 'a ,> b'), None),
    ('rs_exp_07', (LARGER % ('<T: Copy + PartialOrd>', '', '')).replace('a > b', 'a >, b'), None),
    ('rs_exp_07', (LARGER % ('<T: Copy + PartialOrd>', '', '')).replace('-> T', '-,> T'), None),
    ('rs_exp_03', 'fn identity<T>(x: T) -> (T,) { x }', None),
    ('rs_exp_03', 'fn identity<,>(x: T) -> T { x }', None),
    ('rs_exp_04', "struct Doc<'a> { text: &'a str,, }", None),
    ('rs_exp_05', 'fn same_type<T: Copy>(a: T, b: T) -> (T, T,,) { (a, b) }', None),
    ('rs_exp_05', 'fn same_type<T: Copy>(a: T, b: T) -> (T, T) { (a, b), }', None),
    ('rs_exp_02', 'impl Greeter for Person { fn greet(&self,,) -> String { String::from("hi") } }', None),
    ('rs_exp_02', 'impl Greeter for Person { fn greet(,&self) -> String { String::from("hi") } }', None),
    ('rs_intro_04', 'println!("Shop open",,);', None),
    ('rs_intro_04', 'println!(,"Shop open");', None),
    ('rs_intro_05', 'let values: Vec<i32,,> = vec![1, 2, 3];', None),
    ('rs_intro_05', 'let values: Vec<,i32> = vec![1, 2, 3];', None),
    ('rs_intro_05', 'let values: Vec<i32>, = vec![1, 2, 3];', None),
    ('rs_intro_07', 'if cost ,> 1000 { println!("High"); } else { println!("Low"); }', None),
    ('rs_intro_10', 'let position = (3, 5,,);', None),
    ('rs_intro_10', 'let position = (, 3, 5);', None),
    ('rs_ama_01', 'let mut scores: Vec<i32> = Vec::new(,); scores.push(5);', None),
    ('rs_ama_06', 'let label = match kind { Some(_) => "some", None =,> "none" };', None),
    ('rs_ama_06', 'let label = match kind { Some(_) => "some", None => "none",, };', None),
    ('rs_int_03', 'let total = xs.iter().sum::<i32,,>();', None),
    ('rs_int_03', 'let total: i32 = xs.iter().sum::<,>();', None),
    ('rs_int_04', 'let doubled: Vec<i32> = xs.iter().map(|x,,| x * 2).collect();', None),
    ('rs_int_04', 'let doubled: Vec<i32> = xs.iter().map(|,x| x * 2).collect();', None),
    ('rs_int_04', 'let doubled: Vec<i32> = xs.iter().map(|x|, x * 2).collect();', None),
    ('rs_int_05', 'let positive = weights.iter().filter(|&&w| w ,> 0.0).count();', None),
    ('rs_int_08', 'let weights = vec![0.1, 0.2, 0.3]; let print_weights = move |,| println!("{:?}", weights); print_weights();', None),
    ('rs_int_08', 'let weights = vec![0.1, 0.2, 0.3]; let print_weights = move || println!("{:?}", weights); print_weights(,);', None),
    ('rs_mas_06', 'let x = 42; let p = &x as *const i32; let y = unsafe { *p, };', None),
    ('rs_mas_10', 'let dot: f64 = a.iter().zip(b.iter()).map(|(x, y,,)| x * y).sum();', None),
]

# One comma, between « and », in code that no question asks for: True when the grader reads the code as if it were not
# there. (False, reason) is Rust, but another program. tests/rust_compile_gate.py compiles these too.
SPOTS = [
    ('struct P<T«,»>(T);', True),
    ('struct P<T>(T«,»);', True),
    ('enum E<T> { A(T«,»), B }', True),
    ('enum E { A, B«,» }', True),
    ('struct P<T>(T); impl<T: Copy«,»> P<T> { fn get(&self) -> T { self.0 } }', True),
    ('struct P<T>(T); impl<T: Copy> P<T«,»> { fn get(&self) -> T { self.0 } }', True),
    ('trait Tr<A«,»> { type B; } struct S; impl Tr<i32> for S { type B = i32; }', True),
    ('trait Tr<A> { type B; } struct S; impl Tr<i32«,»> for S { type B = i32; }', True),
    ('type M<K«,»> = std::collections::HashMap<K, i32>;', True),
    ('type M<K> = std::collections::HashMap<K, Vec<i32>«,»>;', True),
    ('fn f<const N: usize«,»>(x: [i32; N]) -> usize { x.len() }', True),
    ('fn f(g: &dyn Fn(i32, i32«,») -> i32) -> i32 { g(1, 2) }', True),
    ('fn f(g: fn(i32«,») -> i32) -> i32 { g(1) }', True),
    ("fn f<F>(g: F) -> usize where F: for<'a«,»> Fn(&'a str) -> usize { g(\"a\") }", True),
    ('fn f(it: impl Iterator<Item = i32«,»>) -> usize { it.count() }', True),
    ('fn f<T: Into<i32>>(x: T) -> i32 { <T as Into<i32«,»>>::into(x) }', True),
    ('fn f<T: Into<i32>>(x: T) -> i32 { <T as Into<i32>«,»>::into(x) }', False),
    ('fn f() -> usize { std::mem::size_of::<(i32, f64«,»)>() }', True),
    ('fn f() -> usize { std::mem::size_of::<(i32, f64)«,»>() }', True),
    ('fn f(m: (std::collections::HashMap<i32, i32>, i32«,»)) -> i32 { m.1 }', True),
    ('fn f() { let (a, b«,») = (1, 2); }', True),
    ('fn f() { let (a, ..«,») = (1, 2); }', True),
    ('fn f() { let [a, b«,»] = [1, 2]; }', True),
    ('fn f(a: i32, b: i32) -> (bool, i32) { (a < b, b«,») }', True),
    ('fn f(g: [fn(i32) -> i32; 1]) -> i32 { g[0](1«,») }', True),
    ('struct S { x: i32, y: i32 } fn f() -> S { S { x: 1, y: 2«,» } }', True),
    ('struct S { x: i32, y: i32 } fn f(s: S) -> i32 { let S { x, y«,» } = s; x + y }', True),
    ('struct S { x: i32, y: i32 } fn f(b: S) -> S { S { x: 1, ..b«,» } }', False),
    ('struct S { x: i32, y: i32 } fn f(s: S) -> i32 { let S { x, ..«,» } = s; x }', False),
    ('#[derive(Debug, Clone«,»)] struct S { x: i32 }', True),
    ('#[allow(dead_code«,»)] fn f() {}', True),
    ('#[inline«,»] fn f() {}', False),
    ('use std::{fmt, rc::Rc«,»};', True),
    ('fn f() { assert_eq!(1, 1«,»); }', True),
    ('fn f(x: i32) -> i32 { match x { 1 => { 2 } _ => { 3 }«,» } }', True),
    ('fn f(x: i32) -> (i32«,») { (x,) }', (False, 'one value and a comma is a tuple')),
    ('fn f(x: (i32,)) -> i32 { let (a«,») = x; a }', (False, 'one name and a comma is a tuple')),
    ('fn f(x: i32) { let y = (x«,»); }', (False, 'one value and a comma is a tuple')),
    ('fn f(m: (std::collections::HashMap<i32, i32>«,»)) {}', (False, 'one type and a comma is a tuple')),
    ('fn f(a: i32, b: i32) -> i32 { (a + b«,») * 2 }', False),
    ('fn f(a: i32) -> i32 { if (a > 0«,») { 1 } else { 2 } }', False),
    ('fn f(a: i32) -> i32 { if !(a > 0«,») { 1 } else { 2 } }', False),
    ('fn f(a: &[i32]) -> i32 { a[0«,»] }', False),
    ('fn f(a: Option<&[i32]>) -> Option<i32> { Some(a?[0«,»]) }', False),
    ('fn f() -> [i32; 3] { [0; 3«,»] }', False),
    ('fn f() -> Vec<i32> { vec![0; 3«,»] }', False),
    ('fn f(a: [i32; 3«,»]) {}', False),
    ("fn f<'a>(a: &'a [String«,»]) {}", False),
    ("fn f<'a>(a: &'a mut [String«,»]) {}", False),
    ("fn f<'a>(a: &'a (i32«,»)) {}", (False, 'one type and a comma is a tuple')),
    ("fn f<'a>(a: &'a (i32, String«,»)) {}", True),
    ('fn f(a: i32) -> i32 { { a«,» } }', False),
    ('fn f(a: i32) -> i32 { loop { break a«,» } }', False),
    ('fn f(a: i32) -> i32 { return { a«,» }; }', False),
    ('fn f() { let a = async { 1«,» }; }', False),
    ('fn f() { let a = const { 1«,» }; }', False),
    ('fn f(a: bool, b: bool) -> bool { a |«,»| b }', False),
    ('fn f(a: i32, b: i32) -> i32 { a | b«,»| 1 }', False),
    ('fn g(a: bool, b: bool) {} fn f(a: i32, b: i32) { g(a < b, a«,» > b) }', False),
    ('const MAX: i32 = 9; fn g(a: bool, b: bool) {} fn f(a: i32, b: i32) { g(MAX < b, a«,» > b) }', False),
    ('fn f(a: i32) -> bool { a«,» >= 0 }', False),
    ('fn f() -> Vec<i32> { vec![«,»] }', False),
    ('enum E { «,» }', False),
    ('pub(in crate«,») fn f() {}', False),
]


def spot_texts():
    """[(with the comma, without it, True when both read the same, reason or None)]"""
    for src, want in SPOTS:
        same, reason = want if isinstance(want, tuple) else (want, None)
        yield src.replace('«,»', ','), src.replace('«,»', ''), same, reason


# Rust, but another program: T has no bound, and Copy is the name of a second type.
KEY_COMMA_OTHER = {'fn same_type<T: ,Copy>(a: T, b: T) -> (T, T) { (a, b) }': 'an empty bound, and a second type called Copy'}


def key_commas(key):
    """The key with one comma more, in front of each of its signs and words in turn."""
    m, lits = mask_literals(key)
    for i in range(1, len(m)):
        if m[i] not in ' \n' and m[i - 1] != '\x01' and m[i] != '\x02' and not (_word(m[i - 1]) and _word(m[i])):
            yield unmask_literals(m[:i] + ',' + m[i:], lits)


def _word(c):
    return c.isalnum() or c in "_'"


CASES = (
    BASIC
    + [(q, s, True, None) for q, s in CORPUS_OK]
    + [(q, s, False, m, why) for q, s, m, why in CORPUS_INTENTIONAL]
    + [(q, s, False, m) for q, s, m in CORPUS_BAD]
    + [c if len(c) > 2 else (*c, True, None) for c in LEX_OK + RETURN_OK + FLIP_OK + COMMA_OK]
    + [(q, s, False, *rest) for q, s, *rest in LEX_BAD + RETURN_BAD + FLIP_BAD + COMMA_BAD]
)


def main():
    by_id = questions_by_id()
    failed = 0
    ok_corpus = sum(1 for q, s in CORPUS_OK if grade_pattern(s, by_id[q]).get('ok'))
    for case in CASES:
        qid, src, expect_ok, expect_msg = case[:4]
        q = by_id[qid]
        result = grade_pattern(src, q)
        ok = bool(result.get('ok'))
        detail = result.get('detail') or ''
        bad = ok != expect_ok or (expect_msg and expect_msg not in detail)
        status = 'FAIL' if bad else 'ok'
        if bad:
            failed += 1
        first = detail.split('\n')[0]
        print(f'  {status:4}  {qid:12} ok={ok!s:5}  {src!r}' + (f'  -> {first}' if first else ''))
    for src, bare, same, _ in spot_texts():
        if (canonical_form(src) == canonical_form(bare)) != same:
            failed += 1
            print(f'  FAIL  the comma should {"go" if same else "stay"}: {src!r}')
    print()
    print(f'audit corpus: {ok_corpus}/{len(CORPUS_OK)} idiomatic answers accepted; '
          f'{len(CORPUS_INTENTIONAL)} compiling answers rejected on purpose; '
          f'{len(CORPUS_BAD)} non-compiling inputs checked')
    print(f'attributes, comments, white space: {len(LEX_OK)} good, {len(LEX_BAD)} bad lines')
    print(f'return and commas: {len(RETURN_OK)} good, {len(RETURN_BAD)} bad lines')
    print(f'last commas: {len(COMMA_OK)} good, {len(COMMA_BAD)} bad lines, {len(SPOTS)} single places')
    if failed:
        print(f'{failed} variant case(s) failed')
        return 1
    print(f'ALL GREEN ({len(CASES)} variant cases)')
    return 0


if __name__ == '__main__':
    sys.exit(main())
