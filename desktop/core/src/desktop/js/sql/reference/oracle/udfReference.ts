// Licensed to Cloudera, Inc. under one
// or more contributor license agreements.  See the NOTICE file
// distributed with this work for additional information
// regarding copyright ownership.  Cloudera, Inc. licenses this file
// to you under the Apache License, Version 2.0 (the
// "License"); you may not use this file except in compliance
// with the License.  You may obtain a copy of the License at
//
//     http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

import { UdfCategory, UdfCategoryFunctions } from 'sql/reference/types';
import I18n from 'utils/i18n';

const STRING_FUNCTIONS: UdfCategoryFunctions = {
  upper: {
    name: 'upper',
    returnTypes: ['VARCHAR2'],
    arguments: [[{ type: 'VARCHAR2' }]],
    signature: 'upper(char)',
    draggable: 'upper()',
    description: 'Returns char with all letters uppercase.'
  },
  lower: {
    name: 'lower',
    returnTypes: ['VARCHAR2'],
    arguments: [[{ type: 'VARCHAR2' }]],
    signature: 'lower(char)',
    draggable: 'lower()',
    description: 'Returns char with all letters lowercase.'
  },
  initcap: {
    name: 'initcap',
    returnTypes: ['VARCHAR2'],
    arguments: [[{ type: 'VARCHAR2' }]],
    signature: 'initcap(char)',
    draggable: 'initcap()',
    description:
      'Returns char with the first letter of each word uppercase and all other letters lowercase.'
  },
  trim: {
    name: 'trim',
    returnTypes: ['VARCHAR2'],
    arguments: [[{ type: 'VARCHAR2' }]],
    signature: 'trim([leading|trailing|both] trim_character from string)',
    draggable: 'trim()',
    description:
      'Returns string with all leading or trailing characters removed. If no trim_character is specified, spaces are removed.'
  },
  ltrim: {
    name: 'ltrim',
    returnTypes: ['VARCHAR2'],
    arguments: [[{ type: 'VARCHAR2' }], [{ type: 'VARCHAR2', optional: true }]],
    signature: 'ltrim(char [, set])',
    draggable: 'ltrim()',
    description:
      'Removes characters from the left of char, with all the leftmost characters that appear in set removed.'
  },
  rtrim: {
    name: 'rtrim',
    returnTypes: ['VARCHAR2'],
    arguments: [[{ type: 'VARCHAR2' }], [{ type: 'VARCHAR2', optional: true }]],
    signature: 'rtrim(char [, set])',
    draggable: 'rtrim()',
    description:
      'Removes characters from the right of char, with all the rightmost characters that appear in set removed.'
  },
  lpad: {
    name: 'lpad',
    returnTypes: ['VARCHAR2'],
    arguments: [
      [{ type: 'VARCHAR2' }],
      [{ type: 'NUMBER' }],
      [{ type: 'VARCHAR2', optional: true }]
    ],
    signature: 'lpad(string, padded_length [, pad_string])',
    draggable: 'lpad()',
    description:
      'Returns string, padded on the left to length padded_length with the sequence of characters in pad_string.'
  },
  rpad: {
    name: 'rpad',
    returnTypes: ['VARCHAR2'],
    arguments: [
      [{ type: 'VARCHAR2' }],
      [{ type: 'NUMBER' }],
      [{ type: 'VARCHAR2', optional: true }]
    ],
    signature: 'rpad(string, padded_length [, pad_string])',
    draggable: 'rpad()',
    description:
      'Returns string, padded on the right to length padded_length with the sequence of characters in pad_string.'
  },
  substr: {
    name: 'substr',
    returnTypes: ['VARCHAR2'],
    arguments: [[{ type: 'VARCHAR2' }], [{ type: 'NUMBER' }], [{ type: 'NUMBER', optional: true }]],
    signature: 'substr(char, position [, substring_length])',
    draggable: 'substr()',
    description:
      'Returns a portion of char, beginning at the character specified by position, with the number of characters specified by substring_length.'
  },
  instr: {
    name: 'instr',
    returnTypes: ['NUMBER'],
    arguments: [
      [{ type: 'VARCHAR2' }],
      [{ type: 'VARCHAR2' }],
      [{ type: 'NUMBER', optional: true }],
      [{ type: 'NUMBER', optional: true }]
    ],
    signature: 'instr(string, substring [, position [, occurrence]])',
    draggable: 'instr()',
    description:
      'Searches string for substring and returns the position of the first character found, or 0 if not found.'
  },
  length: {
    name: 'length',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'VARCHAR2' }]],
    signature: 'length(char)',
    draggable: 'length()',
    description: 'Returns the length of char in characters.'
  },
  replace: {
    name: 'replace',
    returnTypes: ['VARCHAR2'],
    arguments: [
      [{ type: 'VARCHAR2' }],
      [{ type: 'VARCHAR2' }],
      [{ type: 'VARCHAR2', optional: true }]
    ],
    signature: 'replace(char, search_string [, replacement_string])',
    draggable: 'replace()',
    description:
      'Returns char with every occurrence of search_string replaced by replacement_string. If replacement_string is omitted, all occurrences of search_string are removed.'
  },
  translate: {
    name: 'translate',
    returnTypes: ['VARCHAR2'],
    arguments: [[{ type: 'VARCHAR2' }], [{ type: 'VARCHAR2' }], [{ type: 'VARCHAR2' }]],
    signature: 'translate(expr, from_string, to_string)',
    draggable: 'translate()',
    description:
      'Replaces each character in expr that appears in from_string with the corresponding character in to_string.'
  },
  concat: {
    name: 'concat',
    returnTypes: ['VARCHAR2'],
    arguments: [[{ type: 'VARCHAR2' }], [{ type: 'VARCHAR2' }]],
    signature: 'concat(char1, char2)',
    draggable: 'concat()',
    description:
      'Returns char1 concatenated with char2. Equivalent to the concatenation operator ||.'
  },
  ascii: {
    name: 'ascii',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'VARCHAR2' }]],
    signature: 'ascii(char)',
    draggable: 'ascii()',
    description: 'Returns the database character set code value of the first character of char.'
  },
  chr: {
    name: 'chr',
    returnTypes: ['VARCHAR2'],
    arguments: [[{ type: 'NUMBER' }]],
    signature: 'chr(n)',
    draggable: 'chr()',
    description: 'Returns the character having the binary equivalent to n as a VARCHAR2 value.'
  },
  reverse: {
    name: 'reverse',
    returnTypes: ['VARCHAR2'],
    arguments: [[{ type: 'VARCHAR2' }]],
    signature: 'reverse(string)',
    draggable: 'reverse()',
    description: 'Returns string with the order of the characters reversed.'
  },
  regexp_like: {
    name: 'regexp_like',
    returnTypes: ['BOOLEAN'],
    arguments: [
      [{ type: 'VARCHAR2' }],
      [{ type: 'VARCHAR2' }],
      [{ type: 'VARCHAR2', optional: true }]
    ],
    signature: 'regexp_like(source, pattern [, match_param])',
    draggable: 'regexp_like()',
    description:
      'Returns true if source matches the regular expression pattern, and false otherwise.'
  },
  regexp_substr: {
    name: 'regexp_substr',
    returnTypes: ['VARCHAR2'],
    arguments: [
      [{ type: 'VARCHAR2' }],
      [{ type: 'VARCHAR2' }],
      [{ type: 'NUMBER', optional: true }],
      [{ type: 'NUMBER', optional: true }],
      [{ type: 'VARCHAR2', optional: true }]
    ],
    signature: 'regexp_substr(source, pattern [, position [, occurrence [, match_param]]])',
    draggable: 'regexp_substr()',
    description: 'Returns the substring that matches the regular expression pattern.'
  },
  regexp_replace: {
    name: 'regexp_replace',
    returnTypes: ['VARCHAR2'],
    arguments: [
      [{ type: 'VARCHAR2' }],
      [{ type: 'VARCHAR2' }],
      [{ type: 'VARCHAR2', optional: true }],
      [{ type: 'NUMBER', optional: true }],
      [{ type: 'NUMBER', optional: true }],
      [{ type: 'VARCHAR2', optional: true }]
    ],
    signature:
      'regexp_replace(source, pattern [, replacement [, position [, occurrence [, match_param]]]])',
    draggable: 'regexp_replace()',
    description:
      'Returns source with every occurrence of the regular expression pattern replaced by replacement.'
  },
  regexp_instr: {
    name: 'regexp_instr',
    returnTypes: ['NUMBER'],
    arguments: [
      [{ type: 'VARCHAR2' }],
      [{ type: 'VARCHAR2' }],
      [{ type: 'NUMBER', optional: true }],
      [{ type: 'NUMBER', optional: true }],
      [{ type: 'NUMBER', optional: true }],
      [{ type: 'VARCHAR2', optional: true }]
    ],
    signature:
      'regexp_instr(source, pattern [, position [, occurrence [, return_option [, match_param]]]])',
    draggable: 'regexp_instr()',
    description: 'Returns the position of the matched substring within source.'
  },
  regexp_count: {
    name: 'regexp_count',
    returnTypes: ['NUMBER'],
    arguments: [
      [{ type: 'VARCHAR2' }],
      [{ type: 'VARCHAR2' }],
      [{ type: 'NUMBER', optional: true }],
      [{ type: 'VARCHAR2', optional: true }]
    ],
    signature: 'regexp_count(source, pattern [, position [, match_param]])',
    draggable: 'regexp_count()',
    description: 'Returns the number of times pattern matches source.'
  }
};

const NUMERIC_FUNCTIONS: UdfCategoryFunctions = {
  abs: {
    name: 'abs',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }]],
    signature: 'abs(n)',
    draggable: 'abs()',
    description: 'Returns the absolute value of n.'
  },
  ceil: {
    name: 'ceil',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }]],
    signature: 'ceil(n)',
    draggable: 'ceil()',
    description: 'Returns the smallest integer greater than or equal to n.'
  },
  floor: {
    name: 'floor',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }]],
    signature: 'floor(n)',
    draggable: 'floor()',
    description: 'Returns the largest integer less than or equal to n.'
  },
  mod: {
    name: 'mod',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }], [{ type: 'NUMBER' }]],
    signature: 'mod(n1, n2)',
    draggable: 'mod()',
    description: 'Returns the remainder of n1 divided by n2.'
  },
  power: {
    name: 'power',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }], [{ type: 'NUMBER' }]],
    signature: 'power(n1, n2)',
    draggable: 'power()',
    description: 'Returns n1 raised to the n2 power.'
  },
  sqrt: {
    name: 'sqrt',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }]],
    signature: 'sqrt(n)',
    draggable: 'sqrt()',
    description: 'Returns the square root of n.'
  },
  round: {
    name: 'round',
    returnTypes: ['NUMBER', 'DATE'],
    arguments: [[{ type: 'NUMBER' }], [{ type: 'NUMBER', optional: true }]],
    signature: 'round(number [, decimals])',
    draggable: 'round()',
    description:
      'Returns number rounded to decimals places to the right of the decimal point. When used with a date, rounds the date to the unit specified by the format model.'
  },
  trunc: {
    name: 'trunc',
    returnTypes: ['NUMBER', 'DATE'],
    arguments: [[{ type: 'NUMBER' }], [{ type: 'NUMBER', optional: true }]],
    signature: 'trunc(number [, decimals])',
    draggable: 'trunc()',
    description:
      'Returns number truncated to decimals decimal places. When used with a date, truncates the date to the unit specified by the format model.'
  },
  sign: {
    name: 'sign',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }]],
    signature: 'sign(n)',
    draggable: 'sign()',
    description: 'Returns 1 if n is positive, -1 if n is negative, and 0 if n is zero.'
  },
  exp: {
    name: 'exp',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }]],
    signature: 'exp(n)',
    draggable: 'exp()',
    description: 'Returns e raised to the nth power.'
  },
  ln: {
    name: 'ln',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }]],
    signature: 'ln(n)',
    draggable: 'ln()',
    description: 'Returns the natural logarithm of n.'
  },
  log: {
    name: 'log',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }], [{ type: 'NUMBER' }]],
    signature: 'log(base, number)',
    draggable: 'log()',
    description: 'Returns the logarithm of number to the base.'
  },
  sin: {
    name: 'sin',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }]],
    signature: 'sin(n)',
    draggable: 'sin()',
    description: 'Returns the sine of n (n in radians).'
  },
  cos: {
    name: 'cos',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }]],
    signature: 'cos(n)',
    draggable: 'cos()',
    description: 'Returns the cosine of n (n in radians).'
  },
  tan: {
    name: 'tan',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }]],
    signature: 'tan(n)',
    draggable: 'tan()',
    description: 'Returns the tangent of n (n in radians).'
  },
  asin: {
    name: 'asin',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }]],
    signature: 'asin(n)',
    draggable: 'asin()',
    description: 'Returns the arc sine of n.'
  },
  acos: {
    name: 'acos',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }]],
    signature: 'acos(n)',
    draggable: 'acos()',
    description: 'Returns the arc cosine of n.'
  },
  atan: {
    name: 'atan',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }]],
    signature: 'atan(n)',
    draggable: 'atan()',
    description: 'Returns the arc tangent of n.'
  },
  atan2: {
    name: 'atan2',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }], [{ type: 'NUMBER' }]],
    signature: 'atan2(n1, n2)',
    draggable: 'atan2()',
    description: 'Returns the arc tangent of n1 and n2.'
  },
  remainder: {
    name: 'remainder',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }], [{ type: 'NUMBER' }]],
    signature: 'remainder(n1, n2)',
    draggable: 'remainder()',
    description: 'Returns the remainder of n1 divided by n2.'
  },
  width_bucket: {
    name: 'width_bucket',
    returnTypes: ['NUMBER'],
    arguments: [
      [{ type: 'NUMBER' }],
      [{ type: 'NUMBER' }],
      [{ type: 'NUMBER' }],
      [{ type: 'NUMBER' }]
    ],
    signature: 'width_bucket(expr, min_value, max_value, num_buckets)',
    draggable: 'width_bucket()',
    description:
      'Returns the bucket number to which expr would be assigned in an equiwidth histogram.'
  },
  bitand: {
    name: 'bitand',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }], [{ type: 'NUMBER' }]],
    signature: 'bitand(expr1, expr2)',
    draggable: 'bitand()',
    description: 'Computes the bitwise AND of two numeric expressions.'
  }
};

const DATE_AND_TIME_FUNCTIONS: UdfCategoryFunctions = {
  sysdate: {
    name: 'sysdate',
    returnTypes: ['DATE'],
    arguments: [],
    signature: 'sysdate',
    draggable: 'sysdate',
    description: 'Returns the current database server date and time.'
  },
  current_date: {
    name: 'current_date',
    returnTypes: ['DATE'],
    arguments: [],
    signature: 'current_date',
    draggable: 'current_date',
    description:
      'Returns the current date in the session time zone, in a value in the Gregorian calendar of data type DATE.'
  },
  current_timestamp: {
    name: 'current_timestamp',
    returnTypes: ['TIMESTAMP'],
    arguments: [],
    signature: 'current_timestamp',
    draggable: 'current_timestamp',
    description:
      'Returns the current date and time in the session time zone, in a value of data type TIMESTAMP WITH TIME ZONE.'
  },
  systimestamp: {
    name: 'systimestamp',
    returnTypes: ['TIMESTAMP'],
    arguments: [],
    signature: 'systimestamp',
    draggable: 'systimestamp',
    description:
      'Returns the system date, including fractional seconds and time zone, of the database.'
  },
  localtimestamp: {
    name: 'localtimestamp',
    returnTypes: ['TIMESTAMP'],
    arguments: [],
    signature: 'localtimestamp',
    draggable: 'localtimestamp',
    description:
      'Returns the current date and time in the session time zone in a value of data type TIMESTAMP.'
  },
  add_months: {
    name: 'add_months',
    returnTypes: ['DATE'],
    arguments: [[{ type: 'DATE' }], [{ type: 'NUMBER' }]],
    signature: 'add_months(date, months)',
    draggable: 'add_months()',
    description: 'Returns the date that is months months after date.'
  },
  months_between: {
    name: 'months_between',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'DATE' }], [{ type: 'DATE' }]],
    signature: 'months_between(date1, date2)',
    draggable: 'months_between()',
    description: 'Returns the number of months between date1 and date2.'
  },
  last_day: {
    name: 'last_day',
    returnTypes: ['DATE'],
    arguments: [[{ type: 'DATE' }]],
    signature: 'last_day(date)',
    draggable: 'last_day()',
    description: 'Returns the date of the last day of the month that contains date.'
  },
  next_day: {
    name: 'next_day',
    returnTypes: ['DATE'],
    arguments: [[{ type: 'DATE' }], [{ type: 'VARCHAR2' }]],
    signature: 'next_day(date, weekday)',
    draggable: 'next_day()',
    description: 'Returns the date of the first weekday named by weekday that is later than date.'
  },
  extract: {
    name: 'extract',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'VARCHAR2' }], [{ type: 'T' }]],
    signature: 'extract(field from source)',
    draggable: 'extract()',
    description:
      'Extracts a specified field (such as YEAR, MONTH, DAY, HOUR, MINUTE, SECOND) from a datetime or interval value.'
  },
  numtodsinterval: {
    name: 'numtodsinterval',
    returnTypes: ['INTERVAL'],
    arguments: [[{ type: 'NUMBER' }], [{ type: 'VARCHAR2' }]],
    signature: 'numtodsinterval(n, interval_unit)',
    draggable: 'numtodsinterval()',
    description:
      'Converts n to an INTERVAL DAY TO SECOND literal, where interval_unit can be DAY, HOUR, MINUTE, or SECOND.'
  },
  numtoyminterval: {
    name: 'numtoyminterval',
    returnTypes: ['INTERVAL'],
    arguments: [[{ type: 'NUMBER' }], [{ type: 'VARCHAR2' }]],
    signature: 'numtoyminterval(n, interval_unit)',
    draggable: 'numtoyminterval()',
    description:
      'Converts n to an INTERVAL YEAR TO MONTH literal, where interval_unit can be YEAR or MONTH.'
  },
  dbtimezone: {
    name: 'dbtimezone',
    returnTypes: ['VARCHAR2'],
    arguments: [],
    signature: 'dbtimezone',
    draggable: 'dbtimezone',
    description: 'Returns the value of the database time zone.'
  },
  sessiontimezone: {
    name: 'sessiontimezone',
    returnTypes: ['VARCHAR2'],
    arguments: [],
    signature: 'sessiontimezone',
    draggable: 'sessiontimezone',
    description: 'Returns the value of the current session time zone.'
  }
};

const CONVERSION_FUNCTIONS: UdfCategoryFunctions = {
  to_char: {
    name: 'to_char',
    returnTypes: ['VARCHAR2'],
    arguments: [
      [{ type: 'T' }],
      [{ type: 'VARCHAR2', optional: true }],
      [{ type: 'VARCHAR2', optional: true }]
    ],
    signature: 'to_char(expr [, fmt [, nlsparam]])',
    draggable: 'to_char()',
    description:
      'Converts a number or date expression to a VARCHAR2 value using the optional format model fmt.'
  },
  to_date: {
    name: 'to_date',
    returnTypes: ['DATE'],
    arguments: [
      [{ type: 'VARCHAR2' }],
      [{ type: 'VARCHAR2', optional: true }],
      [{ type: 'VARCHAR2', optional: true }]
    ],
    signature: 'to_date(char [, fmt [, nlsparam]])',
    draggable: 'to_date()',
    description: 'Converts char to a value of data type DATE using the optional format model fmt.'
  },
  to_number: {
    name: 'to_number',
    returnTypes: ['NUMBER'],
    arguments: [
      [{ type: 'T' }],
      [{ type: 'VARCHAR2', optional: true }],
      [{ type: 'VARCHAR2', optional: true }]
    ],
    signature: 'to_number(expr [, fmt [, nlsparam]])',
    draggable: 'to_number()',
    description: 'Converts expr to a value of data type NUMBER using the optional format model fmt.'
  },
  to_timestamp: {
    name: 'to_timestamp',
    returnTypes: ['TIMESTAMP'],
    arguments: [
      [{ type: 'VARCHAR2' }],
      [{ type: 'VARCHAR2', optional: true }],
      [{ type: 'VARCHAR2', optional: true }]
    ],
    signature: 'to_timestamp(char [, fmt [, nlsparam]])',
    draggable: 'to_timestamp()',
    description:
      'Converts char to a value of data type TIMESTAMP using the optional format model fmt.'
  },
  to_clob: {
    name: 'to_clob',
    returnTypes: ['CLOB'],
    arguments: [[{ type: 'T' }]],
    signature: 'to_clob(expr)',
    draggable: 'to_clob()',
    description: 'Converts a character value to a CLOB value.'
  },
  to_blob: {
    name: 'to_blob',
    returnTypes: ['BLOB'],
    arguments: [[{ type: 'T' }]],
    signature: 'to_blob(expr)',
    draggable: 'to_blob()',
    description: 'Converts a RAW value to a BLOB value.'
  },
  cast: {
    name: 'cast',
    returnTypes: ['T'],
    arguments: [[{ type: 'T' }], [{ type: 'T' }]],
    signature: 'cast(expr as type)',
    draggable: 'cast()',
    description: 'Converts expr to the specified built-in data type or collection type.'
  },
  convert: {
    name: 'convert',
    returnTypes: ['VARCHAR2'],
    arguments: [
      [{ type: 'VARCHAR2' }],
      [{ type: 'VARCHAR2' }],
      [{ type: 'VARCHAR2', optional: true }]
    ],
    signature: 'convert(char, dest_char_set [, source_char_set])',
    draggable: 'convert()',
    description: 'Converts char from one character set to another.'
  },
  hextoraw: {
    name: 'hextoraw',
    returnTypes: ['RAW'],
    arguments: [[{ type: 'VARCHAR2' }]],
    signature: 'hextoraw(char)',
    draggable: 'hextoraw()',
    description: 'Converts char containing hexadecimal digits to a RAW value.'
  },
  rawtohex: {
    name: 'rawtohex',
    returnTypes: ['VARCHAR2'],
    arguments: [[{ type: 'RAW' }]],
    signature: 'rawtohex(raw)',
    draggable: 'rawtohex()',
    description: 'Converts raw to a character value containing its hexadecimal representation.'
  },
  asciistr: {
    name: 'asciistr',
    returnTypes: ['VARCHAR2'],
    arguments: [[{ type: 'VARCHAR2' }]],
    signature: 'asciistr(string)',
    draggable: 'asciistr()',
    description:
      'Converts a string in the database character set to a string in the ASCII character set.'
  },
  unistr: {
    name: 'unistr',
    returnTypes: ['VARCHAR2'],
    arguments: [[{ type: 'VARCHAR2' }]],
    signature: 'unistr(string)',
    draggable: 'unistr()',
    description:
      'Returns string in the national character set, allowing Unicode characters to be specified with \\xxxx escapes.'
  },
  rowidtochar: {
    name: 'rowidtochar',
    returnTypes: ['VARCHAR2'],
    arguments: [[{ type: 'ROWID' }]],
    signature: 'rowidtochar(rowid)',
    draggable: 'rowidtochar()',
    description: 'Converts a ROWID value to a VARCHAR2 value.'
  },
  chartorowid: {
    name: 'chartorowid',
    returnTypes: ['ROWID'],
    arguments: [[{ type: 'VARCHAR2' }]],
    signature: 'chartorowid(char)',
    draggable: 'chartorowid()',
    description: 'Converts char containing a character representation of a rowid to a ROWID value.'
  },
  bin_to_num: {
    name: 'bin_to_num',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER', multiple: true }]],
    signature: 'bin_to_num(expr1 [, expr2]...)',
    draggable: 'bin_to_num()',
    description:
      'Returns a NUMBER value converted from a bit vector of up to 128 bits, where each expr is 0 or 1.'
  }
};

const AGGREGATE_FUNCTIONS: UdfCategoryFunctions = {
  count: {
    name: 'count',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'T' }]],
    signature: 'count([distinct|all] expr)',
    draggable: 'count()',
    description:
      'Returns the number of rows returned by the query. count(*) counts all rows including NULLs; count(expr) counts rows where expr is not NULL.'
  },
  sum: {
    name: 'sum',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }]],
    signature: 'sum([distinct|all] expr)',
    draggable: 'sum()',
    description: 'Returns the sum of the non-NULL values of expr.'
  },
  avg: {
    name: 'avg',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }]],
    signature: 'avg([distinct|all] expr)',
    draggable: 'avg()',
    description: 'Returns the average of the non-NULL values of expr.'
  },
  min: {
    name: 'min',
    returnTypes: ['T'],
    arguments: [[{ type: 'T' }]],
    signature: 'min([distinct|all] expr)',
    draggable: 'min()',
    description: 'Returns the minimum value of expr.'
  },
  max: {
    name: 'max',
    returnTypes: ['T'],
    arguments: [[{ type: 'T' }]],
    signature: 'max([distinct|all] expr)',
    draggable: 'max()',
    description: 'Returns the maximum value of expr.'
  },
  listagg: {
    name: 'listagg',
    returnTypes: ['VARCHAR2'],
    arguments: [[{ type: 'T' }], [{ type: 'VARCHAR2', optional: true }]],
    signature: 'listagg(measure_expr [, delimiter]) within group (order by order_by_clause)',
    draggable: 'listagg()',
    description:
      'Orders data within each group specified in the ORDER BY clause and then concatenates the values of the measure column, separated by delimiter.'
  },
  median: {
    name: 'median',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }]],
    signature: 'median(expr)',
    draggable: 'median()',
    description: 'Returns the median of the non-NULL values of expr.'
  },
  stddev: {
    name: 'stddev',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }]],
    signature: 'stddev([distinct|all] expr)',
    draggable: 'stddev()',
    description: 'Returns the sample standard deviation of expr.'
  },
  variance: {
    name: 'variance',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }]],
    signature: 'variance([distinct|all] expr)',
    draggable: 'variance()',
    description: 'Returns the sample variance of expr.'
  },
  stddev_pop: {
    name: 'stddev_pop',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }]],
    signature: 'stddev_pop(expr)',
    draggable: 'stddev_pop()',
    description: 'Returns the population standard deviation of expr.'
  },
  stddev_samp: {
    name: 'stddev_samp',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }]],
    signature: 'stddev_samp(expr)',
    draggable: 'stddev_samp()',
    description: 'Returns the sample standard deviation of expr.'
  },
  var_pop: {
    name: 'var_pop',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }]],
    signature: 'var_pop(expr)',
    draggable: 'var_pop()',
    description: 'Returns the population variance of expr.'
  },
  var_samp: {
    name: 'var_samp',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }]],
    signature: 'var_samp(expr)',
    draggable: 'var_samp()',
    description: 'Returns the sample variance of expr.'
  },
  percentile_cont: {
    name: 'percentile_cont',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }]],
    signature: 'percentile_cont(expr) within group (order by order_by_clause)',
    draggable: 'percentile_cont()',
    description:
      'Returns the interpolated value that would fall at the specified percentile of the ordered values.'
  },
  percentile_disc: {
    name: 'percentile_disc',
    returnTypes: ['T'],
    arguments: [[{ type: 'NUMBER' }]],
    signature: 'percentile_disc(expr) within group (order by order_by_clause)',
    draggable: 'percentile_disc()',
    description:
      'Returns the first value in the ordered values whose cumulative distribution is at least the specified percentile.'
  }
};

const ANALYTIC_FUNCTIONS: UdfCategoryFunctions = {
  row_number: {
    name: 'row_number',
    returnTypes: ['NUMBER'],
    arguments: [],
    signature: 'row_number() over ([partition_by_clause] order_by_clause)',
    draggable: 'row_number() over ()',
    description:
      'Assigns a unique number to each row, starting at 1 for each partition, in the order specified by the ORDER BY clause.'
  },
  rank: {
    name: 'rank',
    returnTypes: ['NUMBER'],
    arguments: [],
    signature: 'rank() over ([partition_by_clause] order_by_clause)',
    draggable: 'rank() over ()',
    description:
      'Returns the rank of each row within its partition, leaving gaps after ties. Also used with KEEP (DENSE_RANK FIRST/LAST ORDER BY ...) to return the first or last ranked row per group.'
  },
  dense_rank: {
    name: 'dense_rank',
    returnTypes: ['NUMBER'],
    arguments: [],
    signature: 'dense_rank() over ([partition_by_clause] order_by_clause)',
    draggable: 'dense_rank() over ()',
    description:
      'Returns the rank of each row within its partition without gaps after ties. Also used with KEEP (DENSE_RANK FIRST/LAST ORDER BY ...) to return the first or last ranked row per group.'
  },
  lag: {
    name: 'lag',
    returnTypes: ['T'],
    arguments: [
      [{ type: 'T' }],
      [{ type: 'NUMBER', optional: true }],
      [{ type: 'T', optional: true }]
    ],
    signature: 'lag(expr [, offset] [, default]) over ([partition_by_clause] order_by_clause)',
    draggable: 'lag() over ()',
    description:
      'Returns the value of expr from the row that precedes the current row by offset rows in the partition.'
  },
  lead: {
    name: 'lead',
    returnTypes: ['T'],
    arguments: [
      [{ type: 'T' }],
      [{ type: 'NUMBER', optional: true }],
      [{ type: 'T', optional: true }]
    ],
    signature: 'lead(expr [, offset] [, default]) over ([partition_by_clause] order_by_clause)',
    draggable: 'lead() over ()',
    description:
      'Returns the value of expr from the row that follows the current row by offset rows in the partition.'
  },
  first_value: {
    name: 'first_value',
    returnTypes: ['T'],
    arguments: [[{ type: 'T' }]],
    signature: 'first_value(expr) over ([partition_by_clause] order_by_clause [window_clause])',
    draggable: 'first_value() over ()',
    description: 'Returns the value of expr from the first row in the window.'
  },
  last_value: {
    name: 'last_value',
    returnTypes: ['T'],
    arguments: [[{ type: 'T' }]],
    signature: 'last_value(expr) over ([partition_by_clause] order_by_clause [window_clause])',
    draggable: 'last_value() over ()',
    description: 'Returns the value of expr from the last row in the window.'
  },
  nth_value: {
    name: 'nth_value',
    returnTypes: ['T'],
    arguments: [[{ type: 'T' }], [{ type: 'NUMBER' }]],
    signature: 'nth_value(expr, n) over ([partition_by_clause] order_by_clause [window_clause])',
    draggable: 'nth_value() over ()',
    description: 'Returns the value of expr from the nth row in the window.'
  },
  ntile: {
    name: 'ntile',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }]],
    signature: 'ntile(expr) over ([partition_by_clause] order_by_clause)',
    draggable: 'ntile() over ()',
    description:
      'Divides an ordered partition into expr groups and assigns a group number to each row.'
  },
  ratio_to_report: {
    name: 'ratio_to_report',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'T' }]],
    signature: 'ratio_to_report(expr) over ([partition_by_clause])',
    draggable: 'ratio_to_report() over ()',
    description: 'Returns the ratio of expr to the sum of expr over the partition.'
  },
  cume_dist: {
    name: 'cume_dist',
    returnTypes: ['NUMBER'],
    arguments: [],
    signature: 'cume_dist() over ([partition_by_clause] order_by_clause)',
    draggable: 'cume_dist() over ()',
    description:
      'Returns the cumulative distribution of a value in a group of values, between 0 and 1.'
  },
  percent_rank: {
    name: 'percent_rank',
    returnTypes: ['NUMBER'],
    arguments: [],
    signature: 'percent_rank() over ([partition_by_clause] order_by_clause)',
    draggable: 'percent_rank() over ()',
    description: 'Returns the relative rank of a value within a group of values, between 0 and 1.'
  }
};

const NULL_HANDLING_FUNCTIONS: UdfCategoryFunctions = {
  nvl: {
    name: 'nvl',
    returnTypes: ['T'],
    arguments: [[{ type: 'T' }], [{ type: 'T' }]],
    signature: 'nvl(expr1, expr2)',
    draggable: 'nvl()',
    description:
      'Returns expr2 if expr1 is NULL; otherwise returns expr1. The arguments must have compatible data types.'
  },
  nvl2: {
    name: 'nvl2',
    returnTypes: ['T'],
    arguments: [[{ type: 'T' }], [{ type: 'T' }], [{ type: 'T' }]],
    signature: 'nvl2(expr1, expr2, expr3)',
    draggable: 'nvl2()',
    description:
      'Returns expr2 if expr1 is not NULL; otherwise returns expr3. expr1 can have any data type.'
  },
  coalesce: {
    name: 'coalesce',
    returnTypes: ['T'],
    arguments: [[{ type: 'T' }], [{ type: 'T', optional: true, multiple: true }]],
    signature: 'coalesce(expr1 [, expr2]...)',
    draggable: 'coalesce()',
    description: 'Returns the first non-NULL expr in the expression list.'
  },
  nullif: {
    name: 'nullif',
    returnTypes: ['T'],
    arguments: [[{ type: 'T' }], [{ type: 'T' }]],
    signature: 'nullif(expr1, expr2)',
    draggable: 'nullif()',
    description: 'Returns NULL if expr1 and expr2 are equal; otherwise returns expr1.'
  },
  lnnvl: {
    name: 'lnnvl',
    returnTypes: ['BOOLEAN'],
    arguments: [[{ type: 'T' }]],
    signature: 'lnnvl(condition)',
    draggable: 'lnnvl()',
    description:
      'Returns true if condition is false or unknown (NULL), and false if condition is true.'
  },
  nanvl: {
    name: 'nanvl',
    returnTypes: ['NUMBER'],
    arguments: [[{ type: 'NUMBER' }], [{ type: 'NUMBER' }]],
    signature: 'nanvl(n1, n2)',
    draggable: 'nanvl()',
    description: 'Returns n1 if n1 is not NaN; otherwise returns n2.'
  }
};

const CONDITIONAL_FUNCTIONS: UdfCategoryFunctions = {
  decode: {
    name: 'decode',
    returnTypes: ['T'],
    arguments: [
      [{ type: 'T' }],
      [{ type: 'T' }],
      [{ type: 'T' }],
      [{ type: 'T', optional: true, multiple: true }]
    ],
    signature: 'decode(expr, search1, result1 [, search2, result2...] [, default])',
    draggable: 'decode()',
    description:
      'Compares expr to each search value one by one and returns the corresponding result. If no match is found, returns default, or NULL if default is omitted.'
  },
  greatest: {
    name: 'greatest',
    returnTypes: ['T'],
    arguments: [[{ type: 'T', multiple: true }]],
    signature: 'greatest(expr1 [, expr2]...)',
    draggable: 'greatest()',
    description: 'Returns the greatest of the list of one or more expressions.'
  },
  least: {
    name: 'least',
    returnTypes: ['T'],
    arguments: [[{ type: 'T', multiple: true }]],
    signature: 'least(expr1 [, expr2]...)',
    draggable: 'least()',
    description: 'Returns the least of the list of one or more expressions.'
  }
};

const HIERARCHICAL_FUNCTIONS: UdfCategoryFunctions = {
  sys_connect_by_path: {
    name: 'sys_connect_by_path',
    returnTypes: ['VARCHAR2'],
    arguments: [[{ type: 'T' }], [{ type: 'VARCHAR2' }]],
    signature: 'sys_connect_by_path(column, delimiter)',
    draggable: 'sys_connect_by_path()',
    description:
      'Returns a delimited string representing the path from the root to the current row in a hierarchical query.'
  },
  connect_by_root: {
    name: 'connect_by_root',
    returnTypes: ['T'],
    arguments: [[{ type: 'T' }]],
    signature: 'connect_by_root(expr)',
    draggable: 'connect_by_root()',
    description: 'Returns the value of expr from the root row of the current hierarchy.'
  },
  connect_by_isleaf: {
    name: 'connect_by_isleaf',
    returnTypes: ['NUMBER'],
    arguments: [],
    signature: 'connect_by_isleaf',
    draggable: 'connect_by_isleaf',
    description: 'Returns 1 if the current row is a leaf of the tree, and 0 otherwise.'
  },
  connect_by_iscycle: {
    name: 'connect_by_iscycle',
    returnTypes: ['NUMBER'],
    arguments: [],
    signature: 'connect_by_iscycle',
    draggable: 'connect_by_iscycle',
    description:
      'Returns 1 if the current row has a child which is also its ancestor, and 0 otherwise.'
  }
};

export const UDF_CATEGORIES: UdfCategory[] = [
  { name: I18n('Aggregate Functions'), isAggregate: true, functions: AGGREGATE_FUNCTIONS },
  { name: I18n('Analytic Functions'), isAnalytic: true, functions: ANALYTIC_FUNCTIONS },
  { name: I18n('Conditional Functions'), functions: CONDITIONAL_FUNCTIONS },
  { name: I18n('Conversion Functions'), functions: CONVERSION_FUNCTIONS },
  { name: I18n('Date and Time Functions'), functions: DATE_AND_TIME_FUNCTIONS },
  { name: I18n('Hierarchical Functions'), functions: HIERARCHICAL_FUNCTIONS },
  { name: I18n('Null Handling Functions'), functions: NULL_HANDLING_FUNCTIONS },
  { name: I18n('Numeric Functions'), functions: NUMERIC_FUNCTIONS },
  { name: I18n('String Functions'), functions: STRING_FUNCTIONS }
];
